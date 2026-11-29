import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import publicRoutes from './routes/public.js';
import adminRoutes from './routes/admin.js';
import { errorHandler } from './middleware/errorHandler.js';
import { ENV } from './config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const app = express();

// Security headers with resource policy allowing image previews
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false // Allows admin dashboard CDN fonts/scripts
}));

// CORS setup
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g. mobile apps, curl, server-to-server)
    if (!origin) return callback(null, true);
    if (ENV.CORS_ORIGIN.includes('*') || ENV.CORS_ORIGIN.includes(origin)) {
      return callback(null, true);
    }
    // Allow localhost/127.0.0.1 on any port in development
    if (ENV.NODE_ENV !== 'production' && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      return callback(null, true);
    }
    callback(null, true); // Permissive for easy development
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static file serving: Receipts & Uploads
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

// Static file serving: Admin Dashboard Web UI
app.use('/admin', express.static(path.resolve(__dirname, 'views/admin')));

// Health check & API root
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'Future AI Core API',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Mount Public & Admin API Routes
app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);

// Centralized error handler
app.use(errorHandler);
