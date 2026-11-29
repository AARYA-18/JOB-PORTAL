const express = require('express');
const pool = require('../db');
const authenticateToken = require('../middleware/auth');
const router = express.Router();



router.get('/company/me', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'RECRUITER') {
            return res.status(403).json({
                success: false,
                message: 'Only recruiters can access company profiles.'
            });
        }

        const result = await pool.query(
            `SELECT
                r.recruiter_id,
                r.user_id,
                r.company_name,
                r.company_details
             FROM recruiters r
             WHERE r.user_id = $1`,
            [req.user.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Recruiter profile not found.'
            });
        }

        return res.json({
            success: true,
            profile: result.rows[0]
        });
    } catch (error) {
        console.error('Get company profile error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to load company profile.'
        });
    }
});

router.put('/company/me', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'RECRUITER') {
            return res.status(403).json({
                success: false,
                message: 'Only recruiters can update company profiles.'
            });
        }

        const companyName = req.body.company_name;
        const companyDetails = req.body.company_details;

        if (typeof companyName !== 'string' || !companyName.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Company name is required.'
            });
        }

        const result = await pool.query(
            `UPDATE recruiters
             SET company_name = $1,
                 company_details = $2
             WHERE user_id = $3
             RETURNING recruiter_id, user_id, company_name, company_details`,
            [
                companyName.trim(),
                typeof companyDetails === 'string'
                    ? companyDetails.trim() || null
                    : null,
                req.user.userId
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Recruiter profile not found.'
            });
        }

        return res.json({
            success: true,
            message: 'Company profile updated successfully.',
            profile: result.rows[0]
        });
    } catch (error) {
        console.error('Update company profile error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to update company profile.'
        });
    }
});




router.get('/:userId', async (req, res) => {

    const userId = Number(req.params.userId);

    if (!userId) {
        return res.status(400).json({
            success: false,
            message: 'Invalid user ID.'
        });
    }

    try {

        const result = await pool.query(
            `SELECT
                u.user_id,
                u.name,
                u.email,
                p.profile_id,
                p.education,
                p.skills,
                p.experience,
                p.phone,
                p.address,
                p.resume
             FROM users u
             LEFT JOIN job_seeker_profiles p
                ON u.user_id = p.user_id
             WHERE u.user_id = $1
               AND u.role = 'JOB_SEEKER'`,
            [userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Job seeker not found.'
            });
        }

        return res.json({
            success: true,
            profile: result.rows[0]
        });

    } catch (error) {

        console.error(
            'Get profile error:',
            error
        );

        return res.status(500).json({
            success: false,
            message: 'Failed to get profile.'
        });
    }
});





router.put('/:userId', async (req, res) => {

    const userId = Number(req.params.userId);

    const {
        education,
        skills,
        experience,
        phone,
        address,
        resume
    } = req.body;

    if (!userId) {
        return res.status(400).json({
            success: false,
            message: 'Invalid user ID.'
        });
    }

    try {

        const userResult = await pool.query(
            `SELECT user_id
             FROM users
             WHERE user_id = $1
               AND role = 'JOB_SEEKER'`,
            [userId]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Job seeker not found.'
            });
        }

        const result = await pool.query(
            `UPDATE job_seeker_profiles
             SET
                education = $1,
                skills = $2,
                experience = $3,
                phone = $4,
                address = $5,
                resume = $6
             WHERE user_id = $7
             RETURNING
                profile_id,
                user_id,
                education,
                skills,
                experience,
                phone,
                address,
                resume`,
            [
                education || null,
                skills || null,
                experience || null,
                phone || null,
                address || null,
                resume || null,
                userId
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Profile not found.'
            });
        }

        return res.json({
            success: true,
            message: 'Profile updated successfully.',
            profile: result.rows[0]
        });

    } catch (error) {

        console.error(
            'Update profile error:',
            error
        );

        return res.status(500).json({
            success: false,
            message: 'Failed to update profile.'
        });
    }
});


module.exports = router;