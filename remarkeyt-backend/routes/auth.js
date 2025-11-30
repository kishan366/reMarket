const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// Test endpoint
router.get('/test', (req, res) => {
  res.json({ 
    message: '✅ ReMarket Auth API is working!',
    timestamp: new Date().toISOString()
  });
});

// Registration endpoint
router.post('/register', async (req, res) => {
  console.log('📝 Registration request received:', req.body);
  
  try {
    const { name, email, password, userType, campus } = req.body;

    if (!name || !email || !password || !userType) {
      console.log('❌ Missing required fields');
      return res.status(400).json({ 
        message: 'Please provide all required fields: name, email, password, and userType' 
      });
    }

    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(email)) {
      console.log('❌ Invalid email format');
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }

    if (password.length < 6) {
      console.log('❌ Password too short');
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    console.log('🔍 Checking if user exists...');
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      console.log('❌ User already exists');
      return res.status(409).json({ message: 'User with this email already exists' });
    }

    console.log('🔐 Hashing password...');
    const hashedPassword = await bcrypt.hash(password, 12);

    console.log('💾 Creating new user...');
    const newUser = new User({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      userType,
      campus: campus || 'Default Campus',
      isVerified: true,
      createdAt: new Date()
    });

    const savedUser = await newUser.save();
    console.log('✅ User created successfully:', savedUser._id);

    // Generate token
    const token = jwt.sign(
      { 
        userId: savedUser._id, 
        userType: savedUser.userType,
        email: savedUser.email 
      },
      'your-secret-key-change-in-production',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'Registration successful!',
      user: {
        id: savedUser._id,
        name: savedUser.name,
        email: savedUser.email,
        userType: savedUser.userType
      },
      token
    });

  } catch (error) {
    console.error('💥 Registration error:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: Object.values(error.errors).map(e => e.message)
      });
    }
    
    if (error.code === 11000) {
      return res.status(409).json({ 
        message: 'User with this email already exists' 
      });
    }
    
    res.status(500).json({ 
      message: 'Registration failed due to server error',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// ✅ UPDATED: Login endpoint with userType validation
router.post('/login', async (req, res) => {
  console.log('🔐 Login request received:', {
    email: req.body.email,
    userType: req.body.userType
  });

  try {
    const { email, password, userType } = req.body;

    if (!email || !password || !userType) {
      console.log('❌ Missing login fields');
      return res.status(400).json({
        message: 'Please provide email, password, and user type'
      });
    }

    console.log('🔍 Looking for user:', { email: email.toLowerCase(), userType });

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      console.log('❌ User not found');
      return res.status(404).json({
        message: 'Account not found. Please check your email or register first.'
      });
    }

    // ✅ UserType validation
    if (user.userType !== userType) {
      console.log('❌ Wrong userType:', `Tried as ${userType}, but actual is ${user.userType}`);
      return res.status(403).json({
        message: `Wrong login type. This account is registered as '${user.userType.toUpperCase()}'. Please select the correct option.`
      });
    }

    console.log('✅ User found, checking password...');

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log('❌ Invalid password');
      return res.status(401).json({
        message: 'Invalid password. Please try again.'
      });
    }

    console.log('🎉 Login successful for user:', user.name);

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user._id,
        userType: user.userType,
        email: user.email
      },
      'your-secret-key-change-in-production',
      { expiresIn: '7d' }
    );

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    res.json({
      success: true,
      message: 'Login successful!',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        userType: user.userType,
        campus: user.campus
      },
      token
    });

  } catch (error) {
    console.error('💥 Login error:', error);

    if (error.name === 'MongooseServerSelectionError') {
      return res.status(503).json({
        message: 'Database connection failed. Please try again later.'
      });
    }

    res.status(500).json({
      message: 'Login failed due to server error',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get user profile
router.get('/profile/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ success: true, user });
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Logout endpoint
router.post('/logout', async (req, res) => {
  console.log('👋 Logout request received:', req.body);
  
  try {
    const { userId } = req.body;
    
    if (userId) {
      const user = await User.findByIdAndUpdate(userId, {
        lastLogout: new Date()
      }, { new: true });
      
      if (user) {
        console.log('✅ Logout tracked for user:', user.name);
      }
    }
    
    res.json({
      success: true,
      message: 'Logged out successfully'
    });
    
  } catch (error) {
    console.error('💥 Logout error:', error);
    res.status(500).json({ 
      message: 'Server error during logout',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Update user profile
router.put('/profile/:userId', async (req, res) => {
  console.log('📝 Profile update request received:', req.body);
  
  try {
    const { userId } = req.params;
    const { name, phone, campus, bio, location } = req.body;
    
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        name: name?.trim(),
        phone: phone?.trim(),
        campus: campus?.trim(),
        bio: bio?.trim(),
        location: location?.trim(),
        updatedAt: new Date()
      },
      { new: true, runValidators: true }
    ).select('-password');
    
    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    console.log('✅ Profile updated successfully for user:', updatedUser.name);
    
    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser
    });
    
  } catch (error) {
    console.error('💥 Profile update error:', error);
    res.status(500).json({ 
      message: 'Failed to update profile',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;
