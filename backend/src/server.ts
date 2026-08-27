import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import dotenv from 'dotenv';
import { connectDB } from './config/db';
import { errorHandler } from './middlewares/error';

// Import routes (we will create these next)
import authRoutes from './routes/auth';
import userRoutes from './routes/user';
import applicationRoutes from './routes/application';
import appointmentRoutes from './routes/appointment';
import paymentRoutes from './routes/payment';
import licenseRoutes from './routes/license';
import rtoRoutes from './routes/rto';
import grievanceRoutes from './routes/grievance';
import adminRoutes from './routes/admin';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
    credentials: true
  }
});

const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet({
  crossOriginResourcePolicy: false // Allows loading images from backend locally in frontend
}));
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Static Uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Socket.IO connection handling
export let activeSockets = new Map<string, string>(); // Maps userId -> socketId

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);
  
  socket.on('register_user', (userId: string) => {
    activeSockets.set(userId, socket.id);
    console.log(`User registered: ${userId} -> Socket: ${socket.id}`);
  });

  socket.on('disconnect', () => {
    for (const [userId, socketId] of activeSockets.entries()) {
      if (socketId === socket.id) {
        activeSockets.delete(userId);
        console.log(`User disconnected: ${userId}`);
        break;
      }
    }
  });
});

// Real-time status pusher helper
export const pushNotificationToUser = (userId: string, data: { type: string; message: string; payload?: any }) => {
  const socketId = activeSockets.get(userId);
  if (socketId) {
    io.to(socketId).emit('notification', data);
    console.log(`Real-time notification pushed to user ${userId}`);
  } else {
    console.log(`User ${userId} not active. Notification queued.`);
  }
};

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/licenses', licenseRoutes);
app.use('/api/rto-offices', rtoRoutes);
app.use('/api/grievances', grievanceRoutes);
app.use('/api/admin', adminRoutes);

// Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date() });
});

// Error handling
app.use(errorHandler);

// Connect to Database & Start Server
connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  });
});
