import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

router.post('/request/:receiverId', authMiddleware, async (req, res) => {
  try {
    console.log('Send friend request:', (req as any).userId, req.params.receiverId);
    const senderId = (req as any).userId;
    const receiverId = req.params.receiverId;

    if (senderId === receiverId) {
      return res.status(400).json({ error: 'Cannot send request to yourself' });
    }

    const existingRequest = await prisma.friendshipRequest.findFirst({
      where: {
        OR: [
          { senderId, receiverId },
          { senderId: receiverId, receiverId: senderId }
        ]
      }
    });

    if (existingRequest) {
      return res.status(400).json({ error: 'Request already exists' });
    }

    const existingFriendship = await prisma.friendship.findFirst({
      where: {
        OR: [
          { userId1: senderId, userId2: receiverId },
          { userId1: receiverId, userId2: senderId }
        ],
        status: 'accepted'
      }
    });

    if (existingFriendship) {
      return res.status(400).json({ error: 'Already friends' });
    }

    const request = await prisma.friendshipRequest.create({
      data: { senderId, receiverId },
      include: { sender: { select: { id: true, name: true, avatar: true } }, receiver: { select: { id: true, name: true, avatar: true } } }
    });
    res.json(request);
  } catch (error) {
    console.log('Send request error:', error);
    res.status(500).json({ error: 'Failed to send request' });
  }
});

router.get('/requests', authMiddleware, async (req, res) => {
  try {
    console.log('Get friend requests:', (req as any).userId);
    const requests = await prisma.friendshipRequest.findMany({
      where: { receiverId: (req as any).userId, status: 'pending' },
      include: { sender: { select: { id: true, name: true, avatar: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(requests);
  } catch (error) {
    console.log('Get requests error:', error);
    res.status(500).json({ error: 'Failed to get requests' });
  }
});

router.post('/accept/:requestId', authMiddleware, async (req, res) => {
  try {
    console.log('Accept friend request:', req.params.requestId);
    const request = await prisma.friendshipRequest.findUnique({
      where: { id: req.params.requestId }
    });

    if (!request || request.receiverId !== (req as any).userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await prisma.friendshipRequest.update({
      where: { id: req.params.requestId },
      data: { status: 'accepted' }
    });

    const friendship = await prisma.friendship.create({
      data: { userId1: request.senderId, userId2: request.receiverId, status: 'accepted' }
    });

    res.json(friendship);
  } catch (error) {
    console.log('Accept request error:', error);
    res.status(500).json({ error: 'Failed to accept request' });
  }
});

router.post('/reject/:requestId', authMiddleware, async (req, res) => {
  try {
    console.log('Reject friend request:', req.params.requestId);
    const request = await prisma.friendshipRequest.findUnique({
      where: { id: req.params.requestId }
    });

    if (!request || request.receiverId !== (req as any).userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await prisma.friendshipRequest.update({
      where: { id: req.params.requestId },
      data: { status: 'rejected' }
    });

    res.json({ message: 'Request rejected' });
  } catch (error) {
    console.log('Reject request error:', error);
    res.status(500).json({ error: 'Failed to reject request' });
  }
});

router.get('/friends', authMiddleware, async (req, res) => {
  try {
    console.log('Get friends:', (req as any).userId);
    const userId = (req as any).userId;
    const friendships = await prisma.friendship.findMany({
      where: {
        OR: [{ userId1: userId }, { userId2: userId }],
        status: 'accepted'
      },
      include: {
        user1: { select: { id: true, name: true, avatar: true, bio: true } },
        user2: { select: { id: true, name: true, avatar: true, bio: true } }
      }
    });

    const friends = friendships.map(f => f.userId1 === userId ? f.user2 : f.user1);
    res.json(friends);
  } catch (error) {
    console.log('Get friends error:', error);
    res.status(500).json({ error: 'Failed to get friends' });
  }
});

router.delete('/friends/:friendId', authMiddleware, async (req, res) => {
  try {
    console.log('Remove friend:', (req as any).userId, req.params.friendId);
    const userId = (req as any).userId;
    const friendId = req.params.friendId;

    await prisma.friendship.deleteMany({
      where: {
        OR: [
          { userId1: userId, userId2: friendId },
          { userId1: friendId, userId2: userId }
        ]
      }
    });

    res.json({ message: 'Friend removed' });
  } catch (error) {
    console.log('Remove friend error:', error);
    res.status(500).json({ error: 'Failed to remove friend' });
  }
});

export default router;
