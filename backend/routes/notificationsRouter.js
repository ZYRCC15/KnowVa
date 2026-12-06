import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
    getNotifications,
    updateNotificationRead,
    markAllNotificationsRead,
} from '../controllers/notificationsController.js';

const router = express.Router();

// Notification routes for the currently authenticated user
router.get('/', requireAuth, getNotifications);
router.patch('/:id', requireAuth, updateNotificationRead);
router.post('/read-all', requireAuth, markAllNotificationsRead);

export default router;
