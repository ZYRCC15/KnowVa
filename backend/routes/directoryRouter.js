import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getDirectory } from '../controllers/directoryController.js';

const router = express.Router();

// Directory route for authenticated users
router.get('/', requireAuth, getDirectory);

export default router;
