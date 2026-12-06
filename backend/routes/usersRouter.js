import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
    updateMyProfile,
    listUsers,
    createUser,
    updateUserById,
} from '../controllers/usersController.js';

const router = express.Router();

// Current user profile route
router.patch('/me', requireAuth, updateMyProfile);

// Admin user management routes
router.get('/', requireAuth, listUsers);
router.post('/', requireAuth, createUser);
router.patch('/:id', requireAuth, updateUserById);

export default router;
