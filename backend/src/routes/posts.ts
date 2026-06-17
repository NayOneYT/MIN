import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  try {
    console.log('Get all posts');
    const authHeader = req.headers.authorization;
    let blockedCommunityIds: string[] = [];
    
    if (authHeader) {
      try {
        const token = authHeader.replace('Bearer ', '');
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        const userId = decoded.userId;

        const blockedUsers = await prisma.blockedUser.findMany({
          where: { userId: userId },
          select: { communityId: true }
        });

        blockedCommunityIds = blockedUsers.map(b => b.communityId);
      } catch (error) {
        // Token invalid or missing, ignore
      }
    }

    const posts = await prisma.post.findMany({
      where: blockedCommunityIds.length > 0 ? {
        OR: [
          { communityId: null },
          { communityId: { notIn: blockedCommunityIds } }
        ]
      } : undefined,
      include: { author: { select: { id: true, name: true, avatar: true } }, community: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(posts);
  } catch (error) {
    console.log('Get posts error:', error);
    res.status(500).json({ error: 'Failed to get posts' });
  }
});

router.get('/user/:userId', async (req, res) => {
  try {
    console.log('Get user posts:', req.params.userId);
    const posts = await prisma.post.findMany({
      where: { authorId: req.params.userId, communityId: null },
      include: { author: { select: { id: true, name: true, avatar: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(posts);
  } catch (error) {
    console.log('Get user posts error:', error);
    res.status(500).json({ error: 'Failed to get user posts' });
  }
});

router.get('/community/:communityId', async (req, res) => {
  try {
    console.log('Get community posts:', req.params.communityId);
    const posts = await prisma.post.findMany({
      where: { communityId: req.params.communityId },
      include: { author: { select: { id: true, name: true, avatar: true } }, community: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(posts);
  } catch (error) {
    console.log('Get community posts error:', error);
    res.status(500).json({ error: 'Failed to get community posts' });
  }
});

router.post('/', authMiddleware, async (req, res) => {
  try {
    console.log('Create post:', (req as any).userId, req.body);
    const { content, communityId } = req.body;
    const post = await prisma.post.create({
      data: { content, authorId: (req as any).userId, communityId: communityId || null },
      include: { author: { select: { id: true, name: true, avatar: true } }, community: { select: { id: true, name: true } } }
    });
    res.json(post);
  } catch (error) {
    console.log('Create post error:', error);
    res.status(500).json({ error: 'Failed to create post' });
  }
});

router.put('/:id', authMiddleware, async (req, res) => {
  try {
    console.log('Update post:', req.params.id, req.body);
    const { content } = req.body;
    const post = await prisma.post.findUnique({ where: { id: req.params.id } });
    if (!post || post.authorId !== (req as any).userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    const updatedPost = await prisma.post.update({
      where: { id: req.params.id },
      data: { content },
      include: { author: { select: { id: true, name: true, avatar: true } }, community: { select: { id: true, name: true } } }
    });
    res.json(updatedPost);
  } catch (error) {
    console.log('Update post error:', error);
    res.status(500).json({ error: 'Failed to update post' });
  }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    console.log('Delete post:', req.params.id);
    const post = await prisma.post.findUnique({ where: { id: req.params.id } });
    if (!post || post.authorId !== (req as any).userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    await prisma.post.delete({ where: { id: req.params.id } });
    res.json({ message: 'Post deleted' });
  } catch (error) {
    console.log('Delete post error:', error);
    res.status(500).json({ error: 'Failed to delete post' });
  }
});

export default router;
