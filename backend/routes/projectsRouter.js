import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
    getProjects,
    createProject,
    updateProject,
} from '../controllers/projectsController.js';
import { createProjectInvitation } from '../controllers/invitationsController.js';

const router = express.Router();

// Research project routes (all require an authenticated session)
router.get('/', requireAuth, getProjects);
router.post('/', requireAuth, createProject);
router.patch('/:id', requireAuth, updateProject);
router.post('/:id/invitations', requireAuth, createProjectInvitation);

export default router;
