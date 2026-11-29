const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./db');
const authRoutes = require('./routes/auth');
const jobRoutes = require('./routes/jobs')
const profileRoutes = require('./routes/profile');
const applicationRoutes = require('./routes/applications');
const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.get('/api/jobs/test', (req, res) => {
    res.json({
        success: true,
        message: 'Jobs route is registered'
    });
});
app.use('/api/profile', profileRoutes);
app.use('/api/applications', applicationRoutes);


app.get('/', (req, res) => {
    res.json({
        message: 'Job Portal Backend is running'
    });
});


app.get('/api/test-db', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT NOW() AS current_time'
        );
        res.json({
            success: true,
            message: 'PostgreSQL connection successful',
            database_time: result.rows[0].current_time
        });
    } catch (error) {
        console.error(
            'Database connection error:',
            error
        );
        res.status(500).json({
            success: false,
            message: 'PostgreSQL connection failed',
            error: error.message
        });
    }
});

const PORT = process.env.PORT || 5000;

app.listen(
    PORT,
    () => {
        console.log(
            `Job Portal backend running on port ${PORT}`
        );
    }
);