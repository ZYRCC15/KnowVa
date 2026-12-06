import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { createMeeting } from '../controllers/mentorshipController.js';

const router = express.Router();

// Mentorship routes
router.post('/meetings', requireAuth, createMeeting);

export default router;
