import express from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';

const router = express.Router();
const prisma = new PrismaClient();

const generateVerificationCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const sendVerificationEmail = async (email: string, code: string) => {
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });

  const mailOptions = {
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: email,
    subject: 'Подтверждение почты MIN',
    text: `Ваш код подтверждения: ${code}`
  };

  await transporter.sendMail(mailOptions);
};

router.post('/register', async (req, res) => {
  try {
    console.log('Register request:', req.body);
    const { email, password, name } = req.body;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationCode = generateVerificationCode();
    
    const user = await prisma.user.create({
      data: { 
        email, 
        password: hashedPassword, 
        name,
        verificationCode,
        isVerified: false
      }
    });

    try {
      await sendVerificationEmail(email, verificationCode);
      console.log('Verification email sent to:', email);
    } catch (emailError) {
      console.log('Email send error:', emailError);
      return res.status(500).json({ error: 'Failed to send verification email. Please check email configuration.' });
    }

    res.json({ message: 'Verification code sent to email', userId: user.id });
  } catch (error) {
    console.log('Register error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

router.post('/verify', async (req, res) => {
  try {
    console.log('Verify request:', req.body);
    const { userId, code } = req.body;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.verificationCode !== code) {
      return res.status(400).json({ error: 'Invalid verification code' });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { 
        isVerified: true,
        verificationCode: null
      }
    });

    const token = jwt.sign({ userId: updatedUser.id }, process.env.JWT_SECRET || 'your-secret-key', { expiresIn: '7d' });
    console.log('User verified:', updatedUser.id);
    res.json({ token, user: { id: updatedUser.id, email: updatedUser.email, name: updatedUser.name } });
  } catch (error) {
    console.log('Verify error:', error);
    res.status(500).json({ error: 'Verification failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    console.log('Login request:', req.body);
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    if (!user.isVerified) {
      return res.status(403).json({ error: 'Email not verified' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET || 'your-secret-key', { expiresIn: '7d' });
    console.log('User logged in:', user.id);
    res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
  } catch (error) {
    console.log('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

export default router;
