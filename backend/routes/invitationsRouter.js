import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
    getInvitations,
    validateInvitation,
    acceptInvitation,
} from '../controllers/invitationsController.js';

const router = express.Router();

// Invitation routes
router.get('/', requireAuth, getInvitations);
router.get('/validate', validateInvitation);
router.post('/accept', requireAuth, acceptInvitation);

export default router;
