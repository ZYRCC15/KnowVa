import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getReviews, submitEvaluation } from '../controllers/reviewsController.js';

const router = express.Router();

// Peer review and evaluation routes
router.get('/', requireAuth, getReviews);
router.post('/:projectId/evaluation', requireAuth, submitEvaluation);

export default router;
