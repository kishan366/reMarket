const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
const feedbackRoutes = require('./routes/feedback');
const adminRoutes = require('./routes/admin');

const app = express();

// Connect to MongoDB
connectDB();

// Enhanced CORS configuration
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  optionsSuccessStatus: 200
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ✅ CRITICAL: Static file serving for uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
console.log('📁 Static uploads folder configured:', path.join(__dirname, 'uploads'));

// Test static files endpoint
app.get('/uploads/test', (req, res) => {
  res.json({ 
    message: 'Static files server working',
    uploadsPath: path.join(__dirname, 'uploads'),
    timestamp: new Date().toISOString()
  });
});

// Request logging middleware
app.use((req, res, next) => {
  console.log(`📡 ${req.method} ${req.path} - ${new Date().toISOString()}`);
  next();
});

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/feedback', feedbackRoutes);
app.use('/api/admin', adminRoutes);


// Rest of your server configuration...
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 ReMarket Server running on http://localhost:${PORT}`);
  console.log(`📁 Static files served from: http://localhost:${PORT}/uploads/`);
  console.log(`🧪 Test static files: http://localhost:${PORT}/uploads/test`);
});
