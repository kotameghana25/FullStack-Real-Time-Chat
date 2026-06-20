import Message from '../models/Message.js';
import User from '../models/User.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const getConversation = asyncHandler(async (req, res) => {
  const currentUserId = req.user._id;
  const otherUserId = req.params.userId;

  const otherUser = await User.findById(otherUserId).select('name email isOnline lastSeen');
  if (!otherUser) {
    return res.status(404).json({ message: 'User not found' });
  }

  const messages = await Message.find({
    $or: [
      { senderId: currentUserId, receiverId: otherUserId },
      { senderId: otherUserId, receiverId: currentUserId }
    ]
  }).sort({ timestamp: 1 });

  res.json({ messages, user: otherUser });
});

export const createMessage = asyncHandler(async (req, res) => {
  const { receiverId, message } = req.body;

  if (!receiverId || !message?.trim()) {
    return res.status(400).json({ message: 'Receiver and message are required' });
  }

  const receiver = await User.findById(receiverId);
  if (!receiver) {
    return res.status(404).json({ message: 'Receiver not found' });
  }

  const createdMessage = await Message.create({
    senderId: req.user._id,
    receiverId,
    message: message.trim()
  });

  res.status(201).json({ message: createdMessage });
});
