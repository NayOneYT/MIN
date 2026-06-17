import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

router.get('/conversations', authMiddleware, async (req, res) => {
  try {
    console.log('Get conversations:', (req as any).userId);
    const userId = (req as any).userId;
    const conversations = await prisma.conversation.findMany({
      where: {
        OR: [{ userId1: userId }, { userId2: userId }]
      },
      include: {
        user1: { select: { id: true, name: true, avatar: true } },
        user2: { select: { id: true, name: true, avatar: true } },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1
        }
      },
      orderBy: { updatedAt: 'desc' }
    });
    res.json(conversations);
  } catch (error) {
    console.log('Get conversations error:', error);
    res.status(500).json({ error: 'Failed to get conversations' });
  }
});

router.get('/conversations/:userId', authMiddleware, async (req, res) => {
  try {
    console.log('Get conversation with user:', (req as any).userId, req.params.userId);
    const currentUserId = (req as any).userId;
    const otherUserId = req.params.userId;

    let conversation = await prisma.conversation.findFirst({
      where: {
        OR: [
          { userId1: currentUserId, userId2: otherUserId },
          { userId1: otherUserId, userId2: currentUserId }
        ]
      },
      include: {
        user1: { select: { id: true, name: true, avatar: true } },
        user2: { select: { id: true, name: true, avatar: true } }
      }
    });

    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: { userId1: currentUserId, userId2: otherUserId },
        include: {
          user1: { select: { id: true, name: true, avatar: true } },
          user2: { select: { id: true, name: true, avatar: true } }
        }
      });
    }

    res.json(conversation);
  } catch (error) {
    console.log('Get conversation error:', error);
    res.status(500).json({ error: 'Failed to get conversation' });
  }
});

router.get('/messages/:conversationId', authMiddleware, async (req, res) => {
  try {
    console.log('Get messages:', req.params.conversationId);
    const messages = await prisma.message.findMany({
      where: { conversationId: req.params.conversationId },
      include: {
        sender: { select: { id: true, name: true, avatar: true } }
      },
      orderBy: { createdAt: 'asc' }
    });
    res.json(messages);
  } catch (error) {
    console.log('Get messages error:', error);
    res.status(500).json({ error: 'Failed to get messages' });
  }
});

router.post('/messages', authMiddleware, async (req, res) => {
  try {
    console.log('Send message:', (req as any).userId, req.body);
    const { conversationId, content, receiverId } = req.body;
    const senderId = (req as any).userId;

    const message = await prisma.message.create({
      data: {
        conversationId,
        senderId,
        receiverId,
        content
      },
      include: {
        sender: { select: { id: true, name: true, avatar: true } }
      }
    });

    await prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() }
    });

    res.json(message);
  } catch (error) {
    console.log('Send message error:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

export default router;
