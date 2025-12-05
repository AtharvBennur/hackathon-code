import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import { existsSync } from 'fs';

// Import routes
import evaluateAssignment from './api/evaluateAssignment.js';
import quickFeedback from './api/quickFeedback.js';
import generateBlog from './api/generateBlog.js';
import getUserHistory from './api/getUserHistory.js';
import saveBlog from './api/saveBlog.js';
import commentsAPI from './api/commentsAPI.js';
import authAPI from './api/authAPI.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from root .env
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: { error: 'Too many requests, please try again later.' }
});
app.use('/api/', limiter);

// CORS configuration
const isProduction = process.env.NODE_ENV === 'production';
const frontendUrl = process.env.FRONTEND_URL || (isProduction ? undefined : 'http://localhost:5173');

app.use(cors({
  origin: frontendUrl || true, // Allow same origin in production
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// MongoDB Connection
const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URI || process.env.MONGODB_URI.includes('YOUR_PASSWORD')) {
      console.log('⚠️  MongoDB URI not configured. Running in demo mode.');
      console.log('   Please update MONGODB_URI in .env file with your MongoDB Atlas connection string.');
      return false;
    }
    
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected Successfully');
    return true;
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    console.log('   Running in demo mode without database persistence.');
    return false;
  }
};

// Root route - Welcome message (only in development, production serves frontend)
if (!isProduction) {
  app.get('/', (req, res) => {
    res.json({
      message: '🚀 AI Assignment Evaluator API',
      status: 'running',
      version: '1.0.0',
      endpoints: {
        health: '/api/health',
        evaluate: '/api/evaluate',
        feedback: '/api/feedback',
        blog: '/api/blog'
      }
    });
  });
}

// Health check route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// API Routes
app.use('/api/evaluate', evaluateAssignment);
app.use('/api/feedback', quickFeedback);
app.use('/api/blog', generateBlog);
app.use('/api/history', getUserHistory);
app.use('/api/blogs', saveBlog);
app.use('/api/comments', commentsAPI);
app.use('/api/auth', authAPI);

// Serve static files from frontend build in production
if (isProduction) {
  const frontendBuildPath = path.join(__dirname, '..', 'frontend', 'dist');
  
  if (existsSync(frontendBuildPath)) {
    // Serve static files
    app.use(express.static(frontendBuildPath));
    
    // Handle React Router - serve index.html for all non-API routes
    app.get('*', (req, res, next) => {
      // Don't serve index.html for API routes
      if (req.path.startsWith('/api')) {
        return next();
      }
      res.sendFile(path.join(frontendBuildPath, 'index.html'));
    });
    
    console.log('✅ Serving frontend build from:', frontendBuildPath);
  } else {
    console.log('⚠️  Frontend build not found. API-only mode.');
  }
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler for API routes only (frontend handles its own 404s)
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

// Start server
const startServer = async () => {
  await connectDB();
  
  app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════════╗
║     🚀 AI-ASSIGN-EVAL Backend Server                      ║
╠═══════════════════════════════════════════════════════════╣
║  Server running on: http://localhost:${PORT}                 ║
║  Environment: ${process.env.NODE_ENV || 'development'}                            ║
║  API Health: http://localhost:${PORT}/api/health             ║
╚═══════════════════════════════════════════════════════════╝
    `);
  });
};

startServer();

export default app;
