import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
    getMeetings,
    createMeeting,
    updateMeeting,
    deleteMeeting,
} from '../controllers/mentorshipController.js';

const router = express.Router();

// Mentorship meeting CRUD routes
router.get('/meetings', requireAuth, getMeetings);
router.post('/meetings', requireAuth, createMeeting);
router.patch('/meetings/:id', requireAuth, updateMeeting);
router.delete('/meetings/:id', requireAuth, deleteMeeting);

export default router;
