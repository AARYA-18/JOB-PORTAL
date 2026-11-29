const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const pool = require('../db');

const router = express.Router();



router.post('/register', async (req, res) => {

    const {
        name,
        email,
        password,
        role
    } = req.body;



    if (
        !name ||
        !email ||
        !password ||
        !role
    ) {

        return res.status(400).json({
            success: false,
            message: 'All fields are required.'
        });

    }


    if (
        role !== 'JOB_SEEKER' &&
        role !== 'RECRUITER'
    ) {

        return res.status(400).json({
            success: false,
            message: 'Invalid registration role.'
        });

    }


    if (password.length < 6) {

        return res.status(400).json({
            success: false,
            message:
                'Password must contain at least 6 characters.'
        });

    }


    const normalizedEmail =
        email.trim().toLowerCase();


    const client = await pool.connect();


    try {

        const existingUser =
            await client.query(
                `SELECT user_id
                 FROM users
                 WHERE email = $1`,
                [normalizedEmail]
            );


        if (existingUser.rows.length > 0) {

            return res.status(409).json({
                success: false,
                message:
                    'An account with this email already exists.'
            });

        }



        const hashedPassword =
            await bcrypt.hash(password, 12);


        await client.query('BEGIN');



        const userResult =
            await client.query(
                `INSERT INTO users
                (
                    name,
                    email,
                    password,
                    role
                )
                VALUES
                (
                    $1,
                    $2,
                    $3,
                    $4
                )
                RETURNING
                    user_id,
                    name,
                    email,
                    role,
                    created_at`,
                [
                    name.trim(),
                    normalizedEmail,
                    hashedPassword,
                    role
                ]
            );


        const user =
            userResult.rows[0];



        if (role === 'JOB_SEEKER') {

            await client.query(
                `INSERT INTO job_seeker_profiles
                (
                    user_id
                )
                VALUES
                ($1)`,
                [user.user_id]
            );

        }


        if (role === 'RECRUITER') {

            await client.query(
                `INSERT INTO recruiters
                (
                    user_id,
                    company_name
                )
                VALUES
                (
                    $1,
                    $2
                )`,
                [
                    user.user_id,
                    'Company Not Added'
                ]
            );

        }


        await client.query('COMMIT');



        return res.status(201).json({

            success: true,

            message:
                'Registration successful.',

            user: {
                user_id: user.user_id,
                name: user.name,
                email: user.email,
                role: user.role
            }

        });

    } catch (error) {

        await client.query('ROLLBACK');

        console.error(
            'Registration error:',
            error
        );

        return res.status(500).json({

            success: false,

            message:
                'Registration failed.'
        });

    } finally {

        client.release();

    }

});



router.post('/login', async (req, res) => {

    const {
        email,
        password
    } = req.body;


    if (
        !email ||
        !password
    ) {

        return res.status(400).json({

            success: false,

            message:
                'Email and password are required.'
        });

    }


    const normalizedEmail =
        email.trim().toLowerCase();


    try {


        const result =
            await pool.query(
                `SELECT
                    user_id,
                    name,
                    email,
                    password,
                    role
                 FROM users
                 WHERE email = $1`,
                [normalizedEmail]
            );


        if (result.rows.length === 0) {

            return res.status(401).json({

                success: false,

                message:
                    'Invalid email or password.'
            });

        }


        const user =
            result.rows[0];


        const passwordMatches =
            await bcrypt.compare(
                password,
                user.password
            );


        if (!passwordMatches) {

            return res.status(401).json({

                success: false,

                message:
                    'Invalid email or password.'
            });

        }


        const token =
            jwt.sign(
                {
                    userId: user.user_id,
                    role: user.role,
                    email: user.email
                },

                process.env.JWT_SECRET,

                {
                    expiresIn: '2h'
                }
            );


        return res.json({

            success: true,

            message:
                'Login successful.',

            token,

            user: {
                user_id: user.user_id,
                name: user.name,
                email: user.email,
                role: user.role
            }

        });

    } catch (error) {

        console.error(
            'Login error:',
            error
        );

        return res.status(500).json({

            success: false,

            message:
                'Login failed.'
        });

    }

});


module.exports = router;