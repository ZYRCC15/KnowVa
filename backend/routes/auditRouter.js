import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getAuditLogs } from '../controllers/auditController.js';

const router = express.Router();

// Admin-only audit log route
router.get('/', requireAuth, getAuditLogs);

export default router;
