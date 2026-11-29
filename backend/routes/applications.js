
const express = require('express');
const pool = require('../db');

const router = express.Router();
const authenticateToken = require('../middleware/auth');

// Apply for a job
router.post('/', authenticateToken, async (req, res) => {
    const { job_id } = req.body;
    const candidate_id = req.user.userId;

    if (req.user.role !== 'JOB_SEEKER') {
      return res.status(403).json({
        success: false,
        message: 'Only job seekers can apply for jobs.'
      });
    }

    if (!job_id || !candidate_id) {
        return res.status(400).json({
            success: false,
            message: 'Job ID and candidate ID are required.'
        });
    }

    try {
        // Check that the job exists
        const jobResult = await pool.query(
            'SELECT job_id FROM jobs WHERE job_id = $1',
            [job_id]
        );

        if (jobResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Job not found.'
            });
        }

        // Check that the candidate is a job seeker
        const candidateResult = await pool.query(
            `SELECT user_id
             FROM users
             WHERE user_id = $1
               AND role = 'JOB_SEEKER'`,
            [candidate_id]
        );

        if (candidateResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Job seeker not found.'
            });
        }

        // Prevent duplicate applications
        const existingApplication = await pool.query(
            `SELECT application_id
             FROM applications
             WHERE job_id = $1
               AND candidate_id = $2`,
            [job_id, candidate_id]
        );

        if (existingApplication.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'You have already applied for this job.'
            });
        }

        // Save the application
        const result = await pool.query(
            `INSERT INTO applications
                (job_id, candidate_id, application_date, status)
             VALUES ($1, $2, CURRENT_TIMESTAMP, $3)
             RETURNING application_id, job_id, candidate_id,
                       application_date, status`,
            [job_id, candidate_id, 'APPLIED']
        );

        return res.status(201).json({
            success: true,
            message: 'Application submitted successfully.',
            application: result.rows[0]
        });

    } catch (error) {
        console.error('Apply for job error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to submit application.',
            error: error.message
        });
    }
});



router.get('/recruiter/me', authenticateToken, async (req, res) => {
    if (req.user.role !== 'RECRUITER') {
        return res.status(403).json({
            success: false,
            message: 'Only recruiters can view these applications.'
        });
    }

    try {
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
                a.application_id,
                a.job_id,
                a.candidate_id,
                a.application_date,
                a.status,
                j.job_title,
                j.company_name,
                u.name AS candidate_name,
                u.email AS candidate_email
             FROM applications a
             JOIN jobs j ON j.job_id = a.job_id
             JOIN users u ON u.user_id = a.candidate_id
             WHERE j.recruiter_id = $1
             ORDER BY a.application_date DESC`,
            [recruiterId]
        );

        return res.json({
            success: true,
            count: result.rows.length,
            applications: result.rows
        });
    } catch (error) {
        console.error('Get recruiter applications error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve recruiter applications.'
        });
    }
});




router.get('/my-applications', authenticateToken, async (req, res) => {
    if (req.user.role !== 'JOB_SEEKER') {
        return res.status(403).json({
            success: false,
            message: 'Only job seekers can view their applications.'
        });
    }

    try {
        const result = await pool.query(
            `SELECT
                a.application_id,
                a.job_id,
                a.candidate_id,
                a.application_date,
                a.status,
                j.job_title,
                j.company_name,
                j.location,
                j.employment_type
             FROM applications a
             JOIN jobs j ON j.job_id = a.job_id
             WHERE a.candidate_id = $1
             ORDER BY a.application_date DESC`,
            [req.user.userId]
        );

        return res.json({
            success: true,
            count: result.rows.length,
            applications: result.rows
        });
    } catch (error) {
        console.error('Get my applications error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve applications.'
        });
    }
});





router.put('/:applicationId/status', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'RECRUITER') {
            return res.status(403).json({
                success: false,
                message: 'Only recruiters can update application statuses.'
            });
        }

        const applicationId = Number(req.params.applicationId);
        const { status } = req.body;

        if (!Number.isInteger(applicationId) || applicationId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid application ID.'
            });
        }

        const allowedStatuses = [
            'APPLIED',
            'SHORTLISTED',
            'REJECTED',
            'HIRED'
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid application status.'
            });
        }

        // Find the recruiter profile belonging to the logged-in user.
        const recruiterResult = await pool.query(
            `SELECT recruiter_id
             FROM recruiters
             WHERE user_id = $1`,
            [req.user.userId]
        );

        if (recruiterResult.rows.length === 0) {
            return res.status(403).json({
                success: false,
                message: 'Recruiter profile not found.'
            });
        }

        const recruiterId = recruiterResult.rows[0].recruiter_id;

        // Update only applications for jobs owned by this recruiter.
        const result = await pool.query(
            `UPDATE applications a
             SET status = $1
             FROM jobs j
             WHERE a.application_id = $2
               AND a.job_id = j.job_id
               AND j.recruiter_id = $3
             RETURNING a.application_id, a.status`,
            [status, applicationId, recruiterId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Application not found for your jobs.'
            });
        }

        return res.json({
            success: true,
            message: 'Application status updated successfully.',
            application: result.rows[0]
        });
    } catch (error) {
        console.error('Update application status error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to update application status.'
        });
    }
});






module.exports = router;
