import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
    getProjects,
    createProject,
    updateProject,
} from '../controllers/projectsController.js';

const router = express.Router();

// Research project routes (all require an authenticated session)
router.get('/', requireAuth, getProjects);
router.post('/', requireAuth, createProject);
router.patch('/:id', requireAuth, updateProject);

export default router;
