import express from 'express';
import multer from 'multer';
import { requireAuth } from '../middleware/auth.js';
import {
    updateMyProfile,
    listUsers,
    createUser,
    updateUserById,
    uploadMyAvatar,
    deleteMyAvatar,
} from '../controllers/usersController.js';

const router = express.Router();

// Multer middleware: holds uploaded avatar in memory, enforces 2 MB limit, and restricts to JPG/PNG/WebP
const uploadAvatar = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        if (['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Please choose a JPG, PNG, or WebP image.'));
        }
    },
});

// Current user profile & avatar routes
router.patch('/me', requireAuth, updateMyProfile);
router.put('/me/avatar', requireAuth, uploadAvatar.single('avatar'), uploadMyAvatar);
router.delete('/me/avatar', requireAuth, deleteMyAvatar);

// Admin user management routes
router.get('/', requireAuth, listUsers);
router.post('/', requireAuth, createUser);
router.patch('/:id', requireAuth, updateUserById);

export default router;
