import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

router.post('/', authMiddleware, async (req, res) => {
  try {
    console.log('Create community:', (req as any).userId, req.body);
    const { name, description, avatar } = req.body;
    const community = await prisma.community.create({
      data: { name, description, avatar, adminId: (req as any).userId },
      include: { admin: { select: { id: true, name: true, avatar: true } } }
    });
    res.json(community);
  } catch (error) {
    console.log('Create community error:', error);
    res.status(500).json({ error: 'Failed to create community' });
  }
});

router.get('/', async (req, res) => {
  try {
    console.log('Get all communities');
    const communities = await prisma.community.findMany({
      include: { admin: { select: { id: true, name: true, avatar: true } }, _count: { select: { members: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(communities);
  } catch (error) {
    console.log('Get communities error:', error);
    res.status(500).json({ error: 'Failed to get communities' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    console.log('Get community:', req.params.id);
    const community = await prisma.community.findUnique({
      where: { id: req.params.id },
      include: { admin: { select: { id: true, name: true, avatar: true } }, members: { include: { user: { select: { id: true, name: true, avatar: true } } } } }
    });
    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    const authHeader = req.headers.authorization;
    let isBlocked = false;
    if (authHeader) {
      try {
        const token = authHeader.replace('Bearer ', '');
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        const userId = decoded.userId;

        const blockedUser = await prisma.blockedUser.findUnique({
          where: {
            communityId_userId: {
              communityId: req.params.id,
              userId: userId
            }
          }
        });

        isBlocked = !!blockedUser;
      } catch (error) {
        // Token invalid or missing, ignore
      }
    }

    res.json({ ...community, isBlocked });
  } catch (error) {
    console.log('Get community error:', error);
    res.status(500).json({ error: 'Failed to get community' });
  }
});

router.post('/:id/join', authMiddleware, async (req, res) => {
  try {
    console.log('Join community:', (req as any).userId, req.params.id);
    
    const blockedUser = await prisma.blockedUser.findUnique({
      where: {
        communityId_userId: {
          communityId: req.params.id,
          userId: (req as any).userId
        }
      }
    });

    if (blockedUser) {
      return res.status(403).json({ error: 'You are blocked from this community' });
    }

    const membership = await prisma.communityMember.create({
      data: { communityId: req.params.id, userId: (req as any).userId },
      include: { community: true, user: { select: { id: true, name: true, avatar: true } } }
    });
    res.json(membership);
  } catch (error) {
    console.log('Join community error:', error);
    res.status(500).json({ error: 'Failed to join community' });
  }
});

router.post('/:id/leave', authMiddleware, async (req, res) => {
  try {
    console.log('Leave community:', (req as any).userId, req.params.id);
    await prisma.communityMember.deleteMany({
      where: { communityId: req.params.id, userId: (req as any).userId }
    });
    res.json({ message: 'Left community' });
  } catch (error) {
    console.log('Leave community error:', error);
    res.status(500).json({ error: 'Failed to leave community' });
  }
});

router.get('/:id/members', async (req, res) => {
  try {
    console.log('Get community members:', req.params.id);
    const members = await prisma.communityMember.findMany({
      where: { communityId: req.params.id },
      include: { user: { select: { id: true, name: true, avatar: true, bio: true } } }
    });
    res.json(members.map(m => m.user));
  } catch (error) {
    console.log('Get members error:', error);
    res.status(500).json({ error: 'Failed to get members' });
  }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    console.log('Delete community:', req.params.id);
    const community = await prisma.community.findUnique({ where: { id: req.params.id } });
    if (!community || community.adminId !== (req as any).userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    await prisma.community.delete({ where: { id: req.params.id } });
    res.json({ message: 'Community deleted' });
  } catch (error) {
    console.log('Delete community error:', error);
    res.status(500).json({ error: 'Failed to delete community' });
  }
});

router.post('/:id/block/:userId', authMiddleware, async (req, res) => {
  try {
    console.log('Block user from community:', (req as any).userId, req.params.id, req.params.userId);
    const community = await prisma.community.findUnique({ where: { id: req.params.id } });
    if (!community || community.adminId !== (req as any).userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await prisma.post.deleteMany({
      where: {
        communityId: req.params.id,
        authorId: req.params.userId
      }
    });

    await prisma.communityMember.deleteMany({
      where: {
        communityId: req.params.id,
        userId: req.params.userId
      }
    });

    await prisma.blockedUser.create({
      data: {
        communityId: req.params.id,
        userId: req.params.userId
      }
    });

    res.json({ message: 'User blocked and posts deleted' });
  } catch (error) {
    console.log('Block user error:', error);
    res.status(500).json({ error: 'Failed to block user' });
  }
});

router.delete('/:id/posts/:postId', authMiddleware, async (req, res) => {
  try {
    console.log('Delete post from community:', req.params.id, req.params.postId);
    const community = await prisma.community.findUnique({ where: { id: req.params.id } });
    if (!community || community.adminId !== (req as any).userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const post = await prisma.post.findUnique({ where: { id: req.params.postId } });
    if (!post || post.communityId !== req.params.id) {
      return res.status(404).json({ error: 'Post not found' });
    }

    await prisma.post.delete({ where: { id: req.params.postId } });
    res.json({ message: 'Post deleted' });
  } catch (error) {
    console.log('Delete post error:', error);
    res.status(500).json({ error: 'Failed to delete post' });
  }
});

export default router;
