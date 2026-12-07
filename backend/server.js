import path from "path";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from 'cookie-parser';
import { pool } from './db/pool.js';
import authRoutes from './routes/auth.js';
import usersRouter from './routes/usersRouter.js';
import notificationsRouter from './routes/notificationsRouter.js';
import projectsRouter from './routes/projectsRouter.js';
import directoryRouter from './routes/directoryRouter.js';
import invitationsRouter from './routes/invitationsRouter.js';
import reviewsRouter from './routes/reviewsRouter.js';
import mentorshipRouter from './routes/mentorshipRouter.js';
import settingsRouter from './routes/settingsRouter.js';
import auditRouter from './routes/auditRouter.js';
import { requireAuth } from './middleware/auth.js';
import { getReviewers } from './controllers/reviewsController.js';

dotenv.config()

const app = express();
const PORT = process.env.PORT || 3000;

app.set('trust proxy', 1)
app.use(express.json());
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })); // allow cross-origin avatar/file loading
app.use(morgan("dev")); // log the requests
app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));
app.use(cookieParser());
// Serve uploaded files (e.g., user avatars) statically under /uploaded
app.use('/uploaded', express.static(path.resolve('uploaded')));

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/directory', directoryRouter);
app.use('/api/invitations', invitationsRouter);
app.use('/api/reviews', reviewsRouter);
app.use('/api/mentorship', mentorshipRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/audit', auditRouter);
app.get('/api/reviewers', requireAuth, getReviewers);

// Health check endpoint (returns NeonDB latency, API uptime, and server time)
app.get('/api/health', async (_req, res) => {
    const start = Date.now();
    try {
        const result = await pool.query('SELECT current_database() AS db, NOW() AS server_time');
        res.json({
            ok: true,
            ...result.rows[0],
            latencyMs: Date.now() - start,
            uptimeSeconds: Math.floor(process.uptime()),
            storage: 'Local (/uploaded)',
        });
    } catch (err) {
        console.error('Database health check failed:', err.message);
        res.status(500).json({ ok: false, error: 'Database connection failed' });
    }
});

app.get('/', (req, res) => {
    console.log(res.getHeaders());
    res.send('Hello World!');
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Local:   http://localhost:${PORT}/`);
});