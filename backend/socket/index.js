import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import Message from '../models/Message.js';
import User from '../models/User.js';

const connectedUsers = new Map();

const addConnection = (userId, socketId) => {
  const sockets = connectedUsers.get(userId) || new Set();
  sockets.add(socketId);
  connectedUsers.set(userId, sockets);
  return sockets.size;
};

const removeConnection = (userId, socketId) => {
  const sockets = connectedUsers.get(userId);
  if (!sockets) return 0;

  sockets.delete(socketId);
  if (sockets.size === 0) {
    connectedUsers.delete(userId);
  }

  return sockets.size;
};

const broadcastUserStatus = (io, user) => {
  io.emit('user_status', {
    userId: user._id,
    isOnline: user.isOnline,
    lastSeen: user.lastSeen
  });
};

export const setupSocket = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication token missing'));

      const decoded = jwt.verify(token, env.jwtSecret);
      const user = await User.findById(decoded.id).select('name email isOnline lastSeen');
      if (!user) return next(new Error('User not found'));

      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Socket authentication failed'));
    }
  });

  io.on('connection', async (socket) => {
    const userId = String(socket.user._id);
    const connectionCount = addConnection(userId, socket.id);
    socket.join(userId);

    if (connectionCount === 1) {
      const currentUser = await User.findByIdAndUpdate(
        userId,
        { isOnline: true, lastSeen: new Date() },
        { new: true }
      ).select('name email isOnline lastSeen');

      broadcastUserStatus(io, currentUser);
    }

    console.log(`Socket connected: ${socket.user.email}`);

    socket.on('join_room', ({ receiverId }) => {
      if (!receiverId) return;
      socket.join([userId, String(receiverId)].sort().join(':'));
    });

    socket.on('typing', ({ receiverId, isTyping }) => {
      if (!receiverId) return;
      io.to(String(receiverId)).emit('typing', {
        senderId: userId,
        isTyping: Boolean(isTyping)
      });
    });

    socket.on('send_message', async ({ receiverId, message }, callback) => {
      try {
        if (!receiverId || !message?.trim()) {
          throw new Error('Receiver and message are required');
        }

        const savedMessage = await Message.create({
          senderId: userId,
          receiverId,
          message: message.trim()
        });

        const payload = {
          _id: savedMessage._id,
          senderId: savedMessage.senderId,
          receiverId: savedMessage.receiverId,
          message: savedMessage.message,
          timestamp: savedMessage.timestamp,
          createdAt: savedMessage.createdAt
        };

        io.to(String(receiverId)).to(userId).emit('receive_message', payload);
        callback?.({ ok: true, message: payload });
      } catch (error) {
        callback?.({ ok: false, error: error.message });
      }
    });

    socket.on('disconnect', async () => {
      const remainingConnections = removeConnection(userId, socket.id);
      console.log(`Socket disconnected: ${socket.user.email}`);

      if (remainingConnections === 0) {
        const user = await User.findByIdAndUpdate(
          userId,
          { isOnline: false, lastSeen: new Date() },
          { new: true }
        ).select('name email isOnline lastSeen');

        broadcastUserStatus(io, user);
      }
    });
  });
};