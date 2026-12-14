import express from 'express';
import multer from 'multer';
import { requireAuth } from '../middleware/auth.js';
import {
    getProjects,
    createProject,
    updateProject,
    getProjectManuscripts,
    uploadManuscript,
    validateProjectReadiness,
} from '../controllers/projectsController.js';
import { createProjectInvitation } from '../controllers/invitationsController.js';

const router = express.Router();

// Multer middleware: holds uploaded manuscript/supporting doc in memory, 20 MB limit
const ALLOWED_MIME = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain',
];
const uploadDoc = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 20 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        if (ALLOWED_MIME.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Only PDF, DOC, or DOCX files are allowed.'));
        }
    },
});

// Research project routes (all require an authenticated session)
router.get('/', requireAuth, getProjects);
router.post('/', requireAuth, createProject);
router.patch('/:id', requireAuth, updateProject);

// Manuscript upload & version history routes
router.get('/:id/manuscripts', requireAuth, getProjectManuscripts);
router.post('/:id/manuscripts', requireAuth, uploadDoc.single('file'), uploadManuscript);
router.post('/:id/validate', requireAuth, validateProjectReadiness);

// Co-author invitation route
router.post('/:id/invitations', requireAuth, createProjectInvitation);

export default router;
