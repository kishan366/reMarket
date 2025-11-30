const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const User = require('../models/User');
const { uploadProductImages, handleUploadError } = require('../middleware/upload');
const path = require('path');
const fs = require('fs');

// Test route to verify products API is working
router.get('/test', (req, res) => {
  res.json({ 
    message: '✅ Products API is working!',
    timestamp: new Date().toISOString(),
    version: '2.0.0',
    features: ['image_upload', 'crud_operations', 'search_filter', 'analytics']
  });
});

// Add new product with images
router.post('/add', uploadProductImages, handleUploadError, async (req, res) => {
  console.log('📦 Add product request received');
  console.log('📝 Form data:', req.body);
  console.log('📸 Files received:', req.files ? req.files.length : 0);
  
  try {
    const { title, description, price, category, condition, sellerId, campus } = req.body;

    // Validate required fields
    if (!title || !description || !price || !category || !condition || !sellerId) {
      console.log('❌ Missing required fields');
      
      // Clean up uploaded files if validation fails
      if (req.files && req.files.length > 0) {
        req.files.forEach(file => {
          fs.unlink(file.path, (err) => {
            if (err) console.error('Error deleting file:', err);
          });
        });
      }
      
      return res.status(400).json({ 
        success: false,
        message: 'Please provide all required fields: title, description, price, category, condition',
        missingFields: {
          title: !title,
          description: !description,
          price: !price,
          category: !category,
          condition: !condition,
          sellerId: !sellerId
        }
      });
    }

    // Validate seller exists
    console.log('🔍 Looking for seller:', sellerId);
    const seller = await User.findById(sellerId);
    if (!seller) {
      console.log('❌ Seller not found');
      
      // Clean up uploaded files
      if (req.files && req.files.length > 0) {
        req.files.forEach(file => {
          fs.unlink(file.path, (err) => {
            if (err) console.error('Error deleting file:', err);
          });
        });
      }
      
      return res.status(404).json({ 
        success: false,
        message: 'Seller not found. Please login again.' 
      });
    }

    if (seller.userType !== 'seller') {
      console.log('❌ User is not a seller');
      return res.status(403).json({ 
        success: false,
        message: 'Only sellers can add products. Please register as a seller.' 
      });
    }

    console.log('✅ Seller verified:', seller.name);

    // Validate price
    const numPrice = Number(price);
    if (isNaN(numPrice) || numPrice <= 0) {
      return res.status(400).json({ 
        success: false,
        message: 'Price must be a valid positive number' 
      });
    }

    // Process uploaded images
    let imageUrls = [];
    if (req.files && req.files.length > 0) {
      imageUrls = req.files.map(file => `/uploads/products/${file.filename}`);
      console.log('📸 Images processed:', imageUrls);
    }

    // Create new product
    const product = new Product({
      title: title.trim(),
      description: description.trim(),
      price: numPrice,
      category,
      condition,
      seller: sellerId,
      sellerName: seller.name,
      sellerEmail: seller.email,
      campus: campus?.trim() || seller.campus || 'Default Campus',
      images: imageUrls, // Add image URLs
      isAvailable: true,
      viewCount: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    console.log('💾 Saving product to database...');
    const savedProduct = await product.save();
    console.log('✅ Product created successfully:', savedProduct.title, 'ID:', savedProduct._id);

    res.status(201).json({
      success: true,
      message: 'Product added successfully!',
      product: {
        id: savedProduct._id,
        title: savedProduct.title,
        price: savedProduct.price,
        category: savedProduct.category,
        condition: savedProduct.condition,
        seller: savedProduct.sellerName,
        images: savedProduct.images,
        imageCount: savedProduct.images.length,
        createdAt: savedProduct.createdAt
      }
    });

  } catch (error) {
    console.error('💥 Add product error:', error);
    
    // Clean up uploaded files on error
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        fs.unlink(file.path, (err) => {
          if (err) console.error('Error deleting file:', err);
        });
      });
    }
    
    if (error.name === 'ValidationError') {
      console.log('❌ Validation error:', error.errors);
      return res.status(400).json({ 
        success: false,
        message: 'Validation failed',
        errors: Object.values(error.errors).map(e => e.message)
      });
    }
    
    if (error.name === 'CastError') {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid data format provided'
      });
    }
    
    res.status(500).json({ 
      success: false,
      message: 'Failed to add product due to server error. Please try again.',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get seller's products
router.get('/my-products/:sellerId', async (req, res) => {
  console.log('📦 Fetching products for seller:', req.params.sellerId);
  
  try {
    const { sellerId } = req.params;
    
    const products = await Product.find({ seller: sellerId })
      .sort({ createdAt: -1 });

    console.log(`✅ Found ${products.length} products for seller`);

    res.json({
      success: true,
      count: products.length,
      products
    });
  } catch (error) {
    console.error('💥 Get seller products error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch products',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get all available products (for buyers)
router.get('/', async (req, res) => {
  console.log('🛒 Fetching products for buyers with filters:', req.query);
  
  try {
    const { category, search, minPrice, maxPrice, condition, campus, limit = 100, sort = 'newest' } = req.query;
    let query = { isAvailable: true };

    // Apply filters
    if (category && category !== 'all') {
      query.category = category;
    }
    
    if (condition && condition !== 'all') {
      query.condition = condition;
    }
    
    if (campus) {
      query.campus = { $regex: campus, $options: 'i' };
    }
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Determine sort order
    let sortQuery = { createdAt: -1 }; // newest first (default)
    if (sort === 'oldest') sortQuery = { createdAt: 1 };
    if (sort === 'price-low') sortQuery = { price: 1 };
    if (sort === 'price-high') sortQuery = { price: -1 };
    if (sort === 'popular') sortQuery = { viewCount: -1, createdAt: -1 };

    const products = await Product.find(query)
      .populate('seller', 'name email campus')
      .sort(sortQuery)
      .limit(Number(limit));

    console.log(`✅ Found ${products.length} products matching filters`);

    res.json({
      success: true,
      count: products.length,
      filters: { category, search, minPrice, maxPrice, condition, campus },
      products
    });
  } catch (error) {
    console.error('💥 Get products error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch products',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get single product details
router.get('/:id', async (req, res) => {
  console.log('👁️ Fetching product details:', req.params.id);
  
  try {
    const product = await Product.findById(req.params.id)
      .populate('seller', 'name email campus createdAt');
    
    if (!product) {
      return res.status(404).json({ 
        success: false,
        message: 'Product not found' 
      });
    }

    // Increment view count
    product.viewCount += 1;
    await product.save();

    console.log('✅ Product details fetched, view count updated to:', product.viewCount);

    res.json({ 
      success: true, 
      product 
    });
  } catch (error) {
    console.error('💥 Get product details error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch product details',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Toggle product availability
router.patch('/:id/toggle-availability', async (req, res) => {
  console.log('🔄 Toggling availability for product:', req.params.id);
  
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ 
        success: false,
        message: 'Product not found' 
      });
    }

    product.isAvailable = !product.isAvailable;
    product.updatedAt = new Date();
    await product.save();

    console.log(`✅ Product availability toggled: ${product.isAvailable ? 'Available' : 'Unavailable'}`);

    res.json({
      success: true,
      message: `Product ${product.isAvailable ? 'listed' : 'unlisted'} successfully`,
      product: {
        id: product._id,
        title: product.title,
        isAvailable: product.isAvailable
      }
    });
  } catch (error) {
    console.error('💥 Toggle availability error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to update product status',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Update product
router.put('/:id', uploadProductImages, handleUploadError, async (req, res) => {
  console.log('✏️ Updating product:', req.params.id);
  console.log('📝 Update data:', req.body);
  console.log('📸 New files received:', req.files ? req.files.length : 0);
  
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      // Clean up uploaded files
      if (req.files && req.files.length > 0) {
        req.files.forEach(file => {
          fs.unlink(file.path, (err) => {
            if (err) console.error('Error deleting file:', err);
          });
        });
      }
      
      return res.status(404).json({ 
        success: false,
        message: 'Product not found' 
      });
    }

    const { title, description, price, category, condition, campus, removeImages } = req.body;

    // Update fields if provided
    if (title) product.title = title.trim();
    if (description) product.description = description.trim();
    if (price) {
      const numPrice = Number(price);
      if (!isNaN(numPrice) && numPrice > 0) {
        product.price = numPrice;
      }
    }
    if (category) product.category = category;
    if (condition) product.condition = condition;
    if (campus) product.campus = campus.trim();

    // Handle image removal
    if (removeImages) {
      const imagesToRemove = Array.isArray(removeImages) ? removeImages : [removeImages];
      imagesToRemove.forEach(imageUrl => {
        const imagePath = path.join(__dirname, '..', imageUrl.replace('/uploads', 'uploads'));
        fs.unlink(imagePath, (err) => {
          if (err) console.error('Error deleting old image:', err);
          else console.log('🗑️ Old image deleted:', imagePath);
        });
      });
      product.images = product.images.filter(img => !imagesToRemove.includes(img));
    }

    // Add new images
    if (req.files && req.files.length > 0) {
      const newImageUrls = req.files.map(file => `/uploads/products/${file.filename}`);
      product.images = [...product.images, ...newImageUrls];
      console.log('📸 New images added:', newImageUrls);
    }

    product.updatedAt = new Date();
    const updatedProduct = await product.save();

    console.log('✅ Product updated successfully');

    res.json({
      success: true,
      message: 'Product updated successfully',
      product: {
        id: updatedProduct._id,
        title: updatedProduct.title,
        price: updatedProduct.price,
        images: updatedProduct.images,
        updatedAt: updatedProduct.updatedAt
      }
    });

  } catch (error) {
    console.error('💥 Update product error:', error);
    
    // Clean up uploaded files on error
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        fs.unlink(file.path, (err) => {
          if (err) console.error('Error deleting file:', err);
        });
      });
    }
    
    res.status(500).json({ 
      success: false,
      message: 'Failed to update product',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Delete product
router.delete('/:id', async (req, res) => {
  console.log('🗑️ Deleting product:', req.params.id);
  
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ 
        success: false,
        message: 'Product not found' 
      });
    }

    // Delete associated images from filesystem
    if (product.images && product.images.length > 0) {
      product.images.forEach(imageUrl => {
        const imagePath = path.join(__dirname, '..', imageUrl.replace('/uploads', 'uploads'));
        fs.unlink(imagePath, (err) => {
          if (err) console.error('Error deleting image:', err);
          else console.log('🗑️ Image deleted:', imagePath);
        });
      });
    }

    await Product.findByIdAndDelete(req.params.id);
    console.log('✅ Product deleted successfully:', product.title);

    res.json({
      success: true,
      message: 'Product deleted successfully',
      deletedProduct: {
        id: product._id,
        title: product.title,
        imagesDeleted: product.images.length
      }
    });
  } catch (error) {
    console.error('💥 Delete product error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to delete product',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get products by category
router.get('/category/:category', async (req, res) => {
  console.log('🏷️ Fetching products by category:', req.params.category);
  
  try {
    const { category } = req.params;
    const { limit = 20, sort = 'newest' } = req.query;
    
    let sortQuery = { createdAt: -1 }; // newest first
    if (sort === 'price-low') sortQuery = { price: 1 };
    if (sort === 'price-high') sortQuery = { price: -1 };
    if (sort === 'popular') sortQuery = { viewCount: -1 };
    
    const products = await Product.find({ 
      category, 
      isAvailable: true 
    })
    .populate('seller', 'name email campus')
    .sort(sortQuery)
    .limit(Number(limit));

    console.log(`✅ Found ${products.length} products in category: ${category}`);

    res.json({
      success: true,
      category,
      count: products.length,
      products
    });
  } catch (error) {
    console.error('💥 Get products by category error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch products by category',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Search products
router.get('/search/:query', async (req, res) => {
  console.log('🔍 Searching products for:', req.params.query);
  
  try {
    const { query } = req.params;
    const { limit = 50, category, minPrice, maxPrice, condition } = req.query;
    
    let searchQuery = {
      isAvailable: true,
      $or: [
        { title: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } }
      ]
    };
    
    // Apply additional filters
    if (category) searchQuery.category = category;
    if (condition) searchQuery.condition = condition;
    if (minPrice || maxPrice) {
      searchQuery.price = {};
      if (minPrice) searchQuery.price.$gte = Number(minPrice);
      if (maxPrice) searchQuery.price.$lte = Number(maxPrice);
    }
    
    const products = await Product.find(searchQuery)
      .populate('seller', 'name email campus')
      .sort({ createdAt: -1 })
      .limit(Number(limit));

    console.log(`✅ Found ${products.length} products matching: ${query}`);

    res.json({
      success: true,
      query,
      count: products.length,
      products
    });
  } catch (error) {
    console.error('💥 Search products error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to search products',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get featured/popular products
router.get('/featured/popular', async (req, res) => {
  console.log('⭐ Fetching featured/popular products');
  
  try {
    const { limit = 12 } = req.query;
    
    const products = await Product.find({ 
      isAvailable: true,
      viewCount: { $gte: 1 } // Products with at least 1 view
    })
    .populate('seller', 'name email campus')
    .sort({ 
      viewCount: -1, // Most viewed first
      createdAt: -1   // Then by newest
    })
    .limit(Number(limit));

    console.log(`✅ Found ${products.length} featured products`);

    res.json({
      success: true,
      count: products.length,
      products
    });
  } catch (error) {
    console.error('💥 Get featured products error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch featured products',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get statistics
router.get('/stats/overview', async (req, res) => {
  console.log('📊 Fetching product statistics');
  
  try {
    const totalProducts = await Product.countDocuments();
    const availableProducts = await Product.countDocuments({ isAvailable: true });
    const totalViews = await Product.aggregate([
      { $group: { _id: null, totalViews: { $sum: '$viewCount' } } }
    ]);
    
    const categoryStats = await Product.aggregate([
      { $match: { isAvailable: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    const conditionStats = await Product.aggregate([
      { $match: { isAvailable: true } },
      { $group: { _id: '$condition', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const recentProducts = await Product.find({ isAvailable: true })
      .populate('seller', 'name')
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title price category createdAt');

    console.log('✅ Statistics compiled successfully');

    res.json({
      success: true,
      stats: {
        totalProducts,
        availableProducts,
        unavailableProducts: totalProducts - availableProducts,
        totalViews: totalViews[0]?.totalViews || 0,
        categories: categoryStats,
        conditions: conditionStats,
        recentProducts
      }
    });
  } catch (error) {
    console.error('💥 Get statistics error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;
