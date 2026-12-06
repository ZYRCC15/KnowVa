import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { updateMyProfile } from '../controllers/usersController.js';

const router = express.Router();

// Profile routes for the currently authenticated user
router.patch('/me', requireAuth, updateMyProfile);

export default router;
