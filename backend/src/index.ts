import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { PrismaClient } from '@prisma/client';
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import postRoutes from './routes/posts';
import friendshipRoutes from './routes/friendships';
import communityRoutes from './routes/communities';
import chatRoutes from './routes/chats';
import path from 'path';

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3001;
const WS_PORT = parseInt(process.env.WS_PORT || '3002', 10);

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/friendships', friendshipRoutes);
app.use('/api/communities', communityRoutes);
app.use('/api/chats', chatRoutes);

const server = createServer(app);
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

const wss = new WebSocketServer({ port: WS_PORT });
console.log(`WebSocket server running on port ${WS_PORT}`);

const clients = new Map<string, WebSocket>();

wss.on('connection', (ws: WebSocket) => {
  ws.on('message', async (data: Buffer) => {
    try {
      const message = JSON.parse(data.toString());
      
      if (message.type === 'auth') {
        clients.set(message.userId, ws);
        console.log(`User ${message.userId} connected to WebSocket`);
      }
      
      if (message.type === 'message') {
        const { conversationId, senderId, receiverId, content } = message;
        
        const newMessage = await prisma.message.create({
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

        const receiverWs = clients.get(receiverId);
        if (receiverWs && receiverWs.readyState === WebSocket.OPEN) {
          receiverWs.send(JSON.stringify({
            type: 'new_message',
            message: newMessage
          }));
        }

        const senderWs = clients.get(senderId);
        if (senderWs && senderWs.readyState === WebSocket.OPEN) {
          senderWs.send(JSON.stringify({
            type: 'new_message',
            message: newMessage
          }));
        }
      }
    } catch (error) {
      console.log('WebSocket error:', error);
    }
  });

  ws.on('close', () => {
    for (const [userId, client] of clients.entries()) {
      if (client === ws) {
        clients.delete(userId);
        console.log(`User ${userId} disconnected from WebSocket`);
        break;
      }
    }
  });
});
