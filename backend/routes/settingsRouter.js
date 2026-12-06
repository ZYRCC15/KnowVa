import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getSettings, updateSettings } from '../controllers/settingsController.js';

const router = express.Router();

// System settings routes
router.get('/', requireAuth, getSettings);
router.patch('/', requireAuth, updateSettings);

export default router;
