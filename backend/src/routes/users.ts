import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = express.Router();
const prisma = new PrismaClient();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/avatars';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

router.get('/profile/:id', async (req, res) => {
  try {
    console.log('Get profile:', req.params.id);
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      include: { posts: { orderBy: { createdAt: 'desc' } } }
    });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    const { password, email, ...userWithoutSensitive } = user;
    res.json(userWithoutSensitive);
  } catch (error) {
    console.log('Get profile error:', error);
    res.status(500).json({ error: 'Failed to get profile' });
  }
});

router.get('/me', authMiddleware, async (req, res) => {
  try {
    console.log('Get current user:', (req as any).userId);
    const user = await prisma.user.findUnique({
      where: { id: (req as any).userId },
      include: { posts: { orderBy: { createdAt: 'desc' } } }
    });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    console.log('Get me error:', error);
    res.status(500).json({ error: 'Failed to get user' });
  }
});

router.put('/profile', authMiddleware, async (req, res) => {
  try {
    console.log('Update profile:', (req as any).userId, req.body);
    const { name, bio, avatar } = req.body;
    const user = await prisma.user.update({
      where: { id: (req as any).userId },
      data: { name, bio, avatar }
    });
    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    console.log('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

router.get('/search', async (req, res) => {
  try {
    console.log('Search users:', req.query.q);
    const query = req.query.q as string;
    const currentUserId = req.query.userId as string;
    
    const users = await prisma.user.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { email: { contains: query, mode: 'insensitive' } }
        ]
      },
      select: { id: true, name: true, avatar: true, bio: true }
    });

    let filteredUsers = users.filter(u => u.id !== currentUserId);

    if (currentUserId) {
      const friendships = await prisma.friendship.findMany({
        where: {
          OR: [
            { userId1: currentUserId },
            { userId2: currentUserId }
          ],
          status: 'accepted'
        }
      });

      const friendIds = new Set(
        friendships.map(f => f.userId1 === currentUserId ? f.userId2 : f.userId1)
      );

      filteredUsers = filteredUsers.filter(u => !friendIds.has(u.id));
    }

    res.json(filteredUsers);
  } catch (error) {
    console.log('Search error:', error);
    res.status(500).json({ error: 'Search failed' });
  }
});

router.post('/avatar', authMiddleware, upload.single('avatar'), async (req, res) => {
  try {
    console.log('Upload avatar:', (req as any).userId);
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const avatarUrl = `/uploads/avatars/${req.file.filename}`;
    
    const user = await prisma.user.update({
      where: { id: (req as any).userId },
      data: { avatar: avatarUrl }
    });

    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    console.log('Upload avatar error:', error);
    res.status(500).json({ error: 'Failed to upload avatar' });
  }
});

export default router;
