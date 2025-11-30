const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Get admin stats
router.get('/stats', async (req, res) => {
  try {
    // TODO: Add admin authentication middleware
    
    const totalUsers = await User.countDocuments();
    const totalBuyers = await User.countDocuments({ userType: 'buyer' });
    const totalSellers = await User.countDocuments({ userType: 'seller' });
    
    // Mock feedback stats (replace with actual Feedback model)
    const totalFeedbacks = 10; // Replace with actual count
    const pendingFeedbacks = 3; // Replace with actual count
    const avgRating = 4.5; // Replace with actual average

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalBuyers,
        totalSellers,
        totalFeedbacks,
        pendingFeedbacks,
        avgRating
      }
    });

  } catch (error) {
    console.error('Stats fetch error:', error);
    res.status(500).json({
      message: 'Failed to fetch stats',
      error: error.message
    });
  }
});

// Get all users
router.get('/users', async (req, res) => {
  try {
    // TODO: Add admin authentication middleware
    
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: users.length,
      users
    });

  } catch (error) {
    console.error('Users fetch error:', error);
    res.status(500).json({
      message: 'Failed to fetch users',
      error: error.message
    });
  }
});

module.exports = router;
