import express from 'express';
import { createMessage, getConversation } from '../controllers/messageController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/:userId', protect, getConversation);
router.post('/', protect, createMessage);

export default router;
