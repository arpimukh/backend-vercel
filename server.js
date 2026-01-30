import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import corsOptions from './config/cors.js';
import authRoutes from './routes/auth.js';
import apiRoutes from './routes/api.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ===========================================
// MIDDLEWARE
// ===========================================

// Enable CORS with options - This is crucial for cross-origin requests
app.use(cors(corsOptions));

// Handle preflight requests for all routes
app.options('*', cors(corsOptions));

// Parse JSON bodies
app.use(express.json());

// Parse URL-encoded bodies
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// ===========================================
// ROUTES
// ===========================================

// Base route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Express Backend API',
    version: '1.0.0',
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        me: 'GET /api/auth/me (protected)'
      },
      items: {
        list: 'GET /api/items',
        get: 'GET /api/items/:id',
        create: 'POST /api/items (protected)',
        update: 'PUT /api/items/:id (protected)',
        delete: 'DELETE /api/items/:id (protected)'
      },
      health: 'GET /api/health'
    }
  });
});

// Auth routes
app.use('/api/auth', authRoutes);

// API routes
app.use('/api', apiRoutes);

// ===========================================
// ERROR HANDLING
// ===========================================

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  
  // Handle CORS errors
  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({
      success: false,
      message: 'CORS: Origin not allowed'
    });
  }

  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// ===========================================
// START SERVER
// ===========================================

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║   Express Backend API Server                          ║
║                                                       ║
║   Server running on: http://localhost:${PORT}            ║
║                                                       ║
║   Endpoints:                                          ║
║   • GET  /                  - API Info                ║
║   • POST /api/auth/register - Register User           ║
║   • POST /api/auth/login    - Login User              ║
║   • GET  /api/auth/me       - Get Current User        ║
║   • GET  /api/items         - List Items              ║
║   • POST /api/items         - Create Item (auth)      ║
║   • PUT  /api/items/:id     - Update Item (auth)      ║
║   • DELETE /api/items/:id   - Delete Item (auth)      ║
║   • GET  /api/health        - Health Check            ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
  `);
});

export default app;
