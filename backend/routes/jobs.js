const express = require('express');
const pool = require('../db');
const router = express.Router();
const authenticateToken = require('../middleware/auth');





function normalizeSkill(skill) {
    const cleaned = skill
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ');

    const aliases = {
        // JavaScript
        'js': 'javascript',
        'java script': 'javascript',
        'javascript': 'javascript',

        // TypeScript
        'ts': 'typescript',
        'type script': 'typescript',
        'typescript': 'typescript',

        // Node.js
        'node': 'node.js',
        'nodejs': 'node.js',
        'node js': 'node.js',
        'node.js': 'node.js',

        // Python
        'py': 'python',
        'python3': 'python',
        'python 3': 'python',
        'python': 'python',

        // PostgreSQL
        'postgres': 'postgresql',
        'postgre': 'postgresql',
        'postgre sql': 'postgresql',
        'postgres sql': 'postgresql',
        'postgresql': 'postgresql',

        // React
        'react.js': 'react',
        'react js': 'react',
        'reactjs': 'react',
        'react': 'react',

        // Angular
        'angular.js': 'angular',
        'angular js': 'angular',
        'angularjs': 'angular',
        'angular': 'angular',

        // C#
        'c sharp': 'c#',
        'csharp': 'c#',
        'c#': 'c#',

        // C++
        'cpp': 'c++',
        'c plus plus': 'c++',
        'c++': 'c++',

        // .NET
        'dotnet': '.net',
        'dot net': '.net',
        '.net': '.net',

        // Microsoft SQL Server
        'ms sql': 'sql server',
        'mssql': 'sql server',
        'sql server': 'sql server',

        // Machine Learning
        'ml': 'machine learning',
        'machine-learning': 'machine learning',
        'machine learning': 'machine learning',

        // Artificial Intelligence
        'ai': 'artificial intelligence',
        'artificial intelligence': 'artificial intelligence',

        // Excel
        'ms excel': 'excel',
        'microsoft excel': 'excel',
        'excel': 'excel',

        // Git
        'git version control': 'git',
        'git': 'git'
    };

    return aliases[cleaned] || cleaned;
}




router.get('/recommended', authenticateToken, async (req, res) => {
    if (req.user.role !== 'JOB_SEEKER') {
        return res.status(403).json({
            success: false,
            message: 'Only job seekers can view recommendations.'
        });
    }

    try {
        const profileResult = await pool.query(
            `SELECT skills
             FROM job_seeker_profiles
             WHERE user_id = $1`,
            [req.user.userId]
        );

        if (profileResult.rows.length === 0 ||
            !profileResult.rows[0].skills?.trim()) {
            return res.json({
                success: true,
                message: 'Add your skills to your profile to receive job recommendations.',
                jobs: []
            });
        }

        const seekerSkills = profileResult.rows[0].skills
            .split(/[,;]+/)
            .map(normalizeSkill)
            .filter(Boolean);

        const jobsResult = await pool.query(
            `SELECT
                job_id,
                recruiter_id,
                company_name,
                job_title,
                description,
                skills,
                qualification,
                experience,
                location,
                salary,
                employment_type,
                posted_date
             FROM jobs`
        );

        const jobs = jobsResult.rows.map(job => {
            const requiredSkills = (job.skills || '')
                .split(/[,;]+/)
                .map(normalizeSkill)
                .filter(Boolean);

            const matchedSkills = requiredSkills.filter(skill =>
                seekerSkills.includes(skill)
            );

            const matchPercentage = requiredSkills.length
                ? Math.round(
                    (matchedSkills.length / requiredSkills.length) * 100
                  )
                : 0;

            return {
                ...job,
                match_percentage: matchPercentage,
                matched_skills: matchedSkills
            };
        });

        jobs.sort((a, b) =>
            b.match_percentage - a.match_percentage
        );

        return res.json({
            success: true,
            count: jobs.length,
            jobs
        });
    } catch (error) {
        console.error('Get recommended jobs error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to generate job recommendations.'
        });
    }
});




// Get all jobs for job seekers
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                job_id,
                recruiter_id,
                company_name,
                job_title,
                description,
                skills,
                qualification,
                experience,
                location,
                salary,
                employment_type,
                posted_date
             FROM jobs
             ORDER BY posted_date DESC`
        );

        return res.json({
            success: true,
            count: result.rows.length,
            jobs: result.rows
        });
    } catch (error) {
        console.error('Get all jobs error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve jobs.'
        });
    }
});


router.get('/my-jobs', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'RECRUITER') {
            return res.status(403).json({
                success: false,
                message: 'Only recruiters can view their jobs.'
            });
        }

        const recruiterResult = await pool.query(
            `SELECT recruiter_id
             FROM recruiters
             WHERE user_id = $1`,
            [req.user.userId]
        );

        if (recruiterResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Recruiter profile not found.'
            });
        }

        const recruiterId = recruiterResult.rows[0].recruiter_id;

        const result = await pool.query(
            `SELECT
                job_id,
                recruiter_id,
                company_name,
                job_title,
                description,
                skills,
                qualification,
                experience,
                location,
                salary,
                employment_type,
                posted_date
             FROM jobs
             WHERE recruiter_id = $1
             ORDER BY posted_date DESC`,
            [recruiterId]
        );

        return res.json({
            success: true,
            count: result.rows.length,
            jobs: result.rows
        });
    } catch (error) {
        console.error('Get recruiter jobs error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve your jobs.'
        });
    }
});





router.post('/', authenticateToken, async (req, res) => {
    const {
        company_name,
        job_title,
        description,
        skills,
        qualification,
        experience,
        location,
        salary,
        employment_type
    } = req.body;

    if (req.user.role !== 'RECRUITER') {
        return res.status(403).json({
            success: false,
            message: 'Only recruiters can post jobs.'
        });
    }

    if (
        !company_name?.trim() ||
        !job_title?.trim() ||
        !description?.trim() ||
        !skills?.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: 'Company name, job title, description and skills are required.'
        });
    }

    try {
        // Find the recruiter profile for the authenticated user.
        const recruiterResult = await pool.query(
            `SELECT recruiter_id
             FROM recruiters
             WHERE user_id = $1`,
            [req.user.userId]
        );

        if (recruiterResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Recruiter profile not found.'
            });
        }

        const recruiterId = recruiterResult.rows[0].recruiter_id;

        const result = await pool.query(
            `INSERT INTO jobs (
                recruiter_id,
                company_name,
                job_title,
                description,
                skills,
                qualification,
                experience,
                location,
                salary,
                employment_type
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            RETURNING
                job_id,
                recruiter_id,
                company_name,
                job_title,
                description,
                skills,
                qualification,
                experience,
                location,
                salary,
                employment_type,
                posted_date`,
            [
                recruiterId,
                company_name.trim(),
                job_title.trim(),
                description.trim(),
                skills.trim(),
                qualification || null,
                experience || null,
                location || null,
                salary || null,
                employment_type || 'FULL_TIME'
            ]
        );

        return res.status(201).json({
            success: true,
            message: 'Job posted successfully.',
            job: result.rows[0]
        });
    } catch (error) {
        console.error('Create job error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to create job.'
        });
    }
});





module.exports = router;