import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';
import Footer from '../components/Footer';

const AllProducts = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [selectedCondition, setSelectedCondition] = useState('all');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showProductDetails, setShowProductDetails] = useState(false);
  const [error, setError] = useState(null);

  const categories = [
    { id: 'all', name: 'All Items', icon: '🛍️' },
    { id: 'books', name: 'Books & Notes', icon: '📚' },
    { id: 'electronics', name: 'Electronics', icon: '📱' },
    { id: 'furniture', name: 'Furniture', icon: '🪑' },
    { id: 'sports', name: 'Sports', icon: '⚽' },
    { id: 'other', name: 'Other', icon: '🔧' }
  ];

  const conditions = [
    { id: 'all', name: 'Any Condition' },
    { id: 'new', name: 'New', color: 'green' },
    { id: 'like-new', name: 'Like New', color: 'blue' },
    { id: 'good', name: 'Good', color: 'yellow' },
    { id: 'fair', name: 'Fair', color: 'orange' }
  ];

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const params = new URLSearchParams();
      if (selectedCategory !== 'all') params.append('category', selectedCategory);
      if (selectedCondition !== 'all') params.append('condition', selectedCondition);
      if (searchTerm) params.append('search', searchTerm);
      if (priceRange.min) params.append('minPrice', priceRange.min);
      if (priceRange.max) params.append('maxPrice', priceRange.max);

      console.log('🔍 Fetching products with filters:', Object.fromEntries(params));
      
      const response = await fetch(`http://localhost:5000/api/products?${params}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        setProducts(result.products || []);
        console.log(`✅ Loaded ${result.products?.length || 0} products`);
      } else {
        console.error('❌ Failed to fetch products:', result.message);
        setProducts([]);
        setError(result.message || 'Failed to fetch products');
      }
    } catch (error) {
      console.error('🚨 Fetch products error:', error);
      setProducts([]);
      setError(error.message || 'Network error occurred');
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, selectedCondition, searchTerm, priceRange]);

  // Fetch products when filters change
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Debounced search
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchTerm !== '') {
        fetchProducts();
      }
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [searchTerm, fetchProducts]);

  const handleContactSeller = (product) => {
    const message = `Hi ${product.sellerName}! 

I'm interested in your product "${product.title}" listed for ₹${product.price} on ReMarket Campus Marketplace.

Product Details:
- Category: ${product.category}
- Condition: ${product.condition}
- Listed: ${new Date(product.createdAt).toLocaleDateString()}

Is it still available? When can I see it?

Thanks!`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleProductClick = async (product) => {
    try {
      // Try to increment view count, but don't block on failure
      const response = await fetch(`http://localhost:5000/api/products/${product._id}`);
      if (response.ok) {
        const result = await response.json();
        if (result.success && result.product) {
          setSelectedProduct(result.product);
        } else {
          setSelectedProduct(product);
        }
      } else {
        setSelectedProduct(product);
      }
    } catch (error) {
      console.error('Error fetching product details:', error);
      setSelectedProduct(product);
    }
    setShowProductDetails(true);
  };

  const clearAllFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setSelectedCondition('all');
    setPriceRange({ min: '', max: '' });
  };

  const getConditionStyle = (condition) => {
    const styles = {
      'new': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      'like-new': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      'good': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
      'fair': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300'
    };
    return styles[condition] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  // Handle keyboard events for modal
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && showProductDetails) {
        setShowProductDetails(false);
      }
    };

    if (showProductDetails) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [showProductDetails]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <button 
                onClick={() => navigate('/')}
                className="text-2xl font-bold text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 transition-colors"
              >
                🏪 ReMarket
              </button>
              <span className="text-sm text-gray-500 dark:text-gray-400 hidden sm:inline">Explore Products</span>
            </div>
            
            <div className="flex items-center space-x-4">
              <ThemeToggle className="mr-2" />
              <button 
                onClick={() => navigate('/')}
                className="text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                Home
              </button>
              <button 
                onClick={() => navigate('/auth')}
                className="bg-teal-500 dark:bg-teal-600 text-white px-6 py-2 rounded-lg hover:bg-teal-600 dark:hover:bg-teal-700 transition-colors font-medium"
              >
                Join ReMarket
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Search & Filter Bar */}
      <div className="bg-white dark:bg-gray-800 shadow-sm py-4 sm:py-6 border-b border-gray-200 dark:border-gray-700 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Search Bar */}
          <div className="mb-4">
            <div className="relative max-w-2xl mx-auto">
              <input
                type="text"
                placeholder="Search products on campus (books, electronics, furniture...)"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm sm:text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors duration-200"
              />
              <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 text-lg">🔍</span>
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-2 mb-4">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all ${
                  selectedCategory === category.id
                    ? 'bg-teal-500 text-white shadow-md transform scale-105'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 hover:scale-105'
                }`}
              >
                <span>{category.icon}</span>
                <span className="hidden sm:inline">{category.name}</span>
              </button>
            ))}
          </div>

          {/* Advanced Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
            {/* Condition Filter */}
            <div className="flex flex-wrap gap-2">
              {conditions.map((condition) => (
                <button
                  key={condition.id}
                  onClick={() => setSelectedCondition(condition.id)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                    selectedCondition === condition.id
                      ? 'bg-blue-500 text-white transform scale-105'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {condition.name}
                </button>
              ))}
            </div>

            {/* Price Range */}
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">Price:</span>
              <input
                type="number"
                placeholder="Min ₹"
                value={priceRange.min}
                onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
                className="w-20 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm focus:ring-1 focus:ring-teal-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
              <span className="text-gray-400 dark:text-gray-500">-</span>
              <input
                type="number"
                placeholder="Max ₹"
                value={priceRange.max}
                onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
                className="w-20 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm focus:ring-1 focus:ring-teal-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>

            <button
              onClick={clearAllFilters}
              className="text-xs text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 underline hover:scale-105 transition-transform"
            >
              Clear All
            </button>
          </div>
        </div>
      </div>

      {/* Join CTA Banner */}
      <div className="bg-gradient-to-r from-teal-500 to-blue-600 dark:from-teal-600 dark:to-blue-700 text-white py-4 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm sm:text-base">
            💡 Want to save favorites and contact sellers? 
            <button 
              onClick={() => navigate('/auth')}
              className="ml-2 bg-white text-teal-600 px-4 py-1 rounded-full text-sm font-medium hover:bg-gray-100 transition-colors transform hover:scale-105"
            >
              Join Free →
            </button>
          </p>
        </div>
      </div>

      {/* Products Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white transition-colors duration-200">
            {searchTerm || selectedCategory !== 'all' ? 'Search Results' : 'All Products'}
            {products.length > 0 && (
              <span className="text-base sm:text-lg font-normal text-gray-600 dark:text-gray-400 ml-2 transition-colors duration-200">
                ({products.length} {products.length === 1 ? 'item' : 'items'})
              </span>
            )}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1 transition-colors duration-200">Discover great deals from students across campus</p>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 rounded-lg p-4 mb-6">
            <div className="flex">
              <div className="text-red-400 text-xl mr-3">⚠️</div>
              <div>
                <h3 className="text-red-800 dark:text-red-300 font-medium">Error loading products</h3>
                <p className="text-red-600 dark:text-red-400 text-sm mt-1">{error}</p>
                <button 
                  onClick={() => {
                    setError(null);
                    fetchProducts();
                  }}
                  className="mt-2 bg-red-600 text-white px-4 py-2 rounded text-sm hover:bg-red-700 transition-colors"
                >
                  Try Again
                </button>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500"></div>
            <p className="text-gray-600 dark:text-gray-400 mt-4">Loading products...</p>
          </div>
        ) : products.length === 0 && !error ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">
              {searchTerm || selectedCategory !== 'all' ? '🔍' : '📦'}
            </div>
            <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">
              {searchTerm || selectedCategory !== 'all' ? 'No products found' : 'No products available yet'}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {searchTerm || selectedCategory !== 'all' 
                ? 'Try adjusting your search criteria or check back later for new listings!'
                : 'Be the first to discover new items when they\'re listed!'
              }
            </p>
            {(searchTerm || selectedCategory !== 'all') ? (
              <button
                onClick={clearAllFilters}
                className="bg-teal-500 text-white px-6 py-3 rounded-lg hover:bg-teal-600 transition-colors transform hover:scale-105"
              >
                Clear Filters
              </button>
            ) : (
              <button
                onClick={() => navigate('/auth')}
                className="bg-teal-500 text-white px-6 py-3 rounded-lg hover:bg-teal-600 transition-colors transform hover:scale-105"
              >
                Join ReMarket
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {products.map((product) => (
              <div 
                key={product._id} 
                className="bg-white dark:bg-gray-800 rounded-lg sm:rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 group cursor-pointer transform hover:scale-105"
                onClick={() => handleProductClick(product)}
              >
                {/* Product Image */}
                <div className="h-48 sm:h-52 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 flex items-center justify-center relative overflow-hidden">
                  {product.images && product.images.length > 0 ? (
                    <>
                      <img
                        src={`http://localhost:5000${product.images[0]}`}
                        alt={product.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          console.error('Image load error:', e.target.src);
                          e.target.style.display = 'none';
                          e.target.nextElementSibling.style.display = 'flex';
                        }}
                        loading="lazy"
                      />
                      {product.images.length > 1 && (
                        <div className="absolute top-2 left-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded-full">
                          📸 {product.images.length}
                        </div>
                      )}
                    </>
                  ) : null}
                  
                  <div 
                    className={`absolute inset-0 flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${
                      product.images && product.images.length > 0 ? 'hidden' : 'flex'
                    }`}
                  >
                    <span className="text-4xl sm:text-5xl">
                      {categories.find(c => c.id === product.category)?.icon || '🛍️'}
                    </span>
                  </div>

                  {/* Join to Save overlay */}
                  <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white bg-opacity-90 dark:bg-gray-800 dark:bg-opacity-90 flex items-center justify-center group-hover:bg-teal-50 dark:group-hover:bg-teal-900 transition-colors">
                    <span className="text-sm">❤️</span>
                  </div>

                  {/* New Badge */}
                  {new Date() - new Date(product.createdAt) < 24 * 60 * 60 * 1000 && (
                    <div className="absolute bottom-2 left-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                      ✨ New
                    </div>
                  )}
                </div>
                
                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2 flex-1 text-sm sm:text-base">
                      {product.title}
                    </h3>
                    <span className={`ml-2 px-2 py-1 text-xs rounded-full flex-shrink-0 ${getConditionStyle(product.condition)}`}>
                      {product.condition}
                    </span>
                  </div>
                  
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                    {product.description}
                  </p>
                  
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-lg sm:text-xl font-bold text-teal-600 dark:text-teal-400">
                      {formatPrice(product.price)}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400 capitalize bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                      {product.category}
                    </span>
                  </div>
                  
                  <div className="text-xs text-gray-500 dark:text-gray-400 mb-3 border-t border-gray-200 dark:border-gray-700 pt-2">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center">
                        <span className="mr-1">👤</span>
                        {product.sellerName}
                      </span>
                      <span className="flex items-center">
                        <span className="mr-1">👁️</span>
                        {product.viewCount || 0} views
                      </span>
                    </div>
                    <div className="text-gray-400 dark:text-gray-500 mt-1">
                      Listed {new Date(product.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleContactSeller(product);
                    }}
                    className="w-full bg-teal-500 text-white py-2 rounded-lg hover:bg-teal-600 transition-colors font-medium text-sm transform hover:scale-105"
                  >
                    💬 Contact Seller
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Product Details Modal */}
      {showProductDetails && selectedProduct && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowProductDetails(false);
            }
          }}
        >
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-4xl w-full max-h-screen overflow-y-auto transition-colors duration-200">
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between z-10">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Product Details</h2>
              <button
                onClick={() => setShowProductDetails(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
                aria-label="Close modal"
              >
                <span className="text-xl text-gray-500 dark:text-gray-400">✕</span>
              </button>
            </div>

            <div className="p-6">
              {/* Product Images Gallery */}
              {selectedProduct.images && selectedProduct.images.length > 0 && (
                <div className="mb-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {selectedProduct.images.map((image, index) => (
                      <img
                        key={index}
                        src={`http://localhost:5000${image}`}
                        alt={`${selectedProduct.title} ${index + 1}`}
                        className="w-full h-48 object-cover rounded-lg border border-gray-200 dark:border-gray-700 hover:scale-105 transition-transform cursor-pointer"
                        loading="lazy"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{selectedProduct.title}</h3>
                  <p className="text-3xl font-bold text-teal-600 dark:text-teal-400 mb-4">{formatPrice(selectedProduct.price)}</p>
                  
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center space-x-2">
                      <span className="text-gray-600 dark:text-gray-400">Category:</span>
                      <span className="capitalize font-medium text-gray-900 dark:text-white">{selectedProduct.category}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-gray-600 dark:text-gray-400">Condition:</span>
                      <span className={`px-2 py-1 text-xs rounded-full ${getConditionStyle(selectedProduct.condition)}`}>
                        {selectedProduct.condition}
                      </span>
                    </div>
                    {selectedProduct.campus && (
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-600 dark:text-gray-400">Campus:</span>
                        <span className="font-medium text-gray-900 dark:text-white">{selectedProduct.campus}</span>
                      </div>
                    )}
                  </div>

                  <div className="mb-6">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Description</h4>
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{selectedProduct.description}</p>
                  </div>
                </div>

                <div>
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-6">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Seller Information</h4>
                    <div className="space-y-2">
                      <p><span className="text-gray-600 dark:text-gray-400">Name:</span> <span className="text-gray-900 dark:text-white">{selectedProduct.sellerName}</span></p>
                      {selectedProduct.campus && (
                        <p><span className="text-gray-600 dark:text-gray-400">Campus:</span> <span className="text-gray-900 dark:text-white">{selectedProduct.campus}</span></p>
                      )}
                      <p><span className="text-gray-600 dark:text-gray-400">Listed:</span> <span className="text-gray-900 dark:text-white">{new Date(selectedProduct.createdAt).toLocaleDateString()}</span></p>
                      <p><span className="text-gray-600 dark:text-gray-400">Views:</span> <span className="text-gray-900 dark:text-white">{selectedProduct.viewCount || 0}</span></p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <button
                      onClick={() => handleContactSeller(selectedProduct)}
                      className="w-full bg-teal-500 text-white py-3 rounded-lg hover:bg-teal-600 transition-colors font-medium transform hover:scale-105"
                    >
                      💬 Contact Seller
                    </button>
                    <button
                      onClick={() => navigate('/auth')}
                      className="w-full border border-teal-500 text-teal-600 dark:text-teal-400 py-3 rounded-lg hover:bg-teal-50 dark:hover:bg-teal-900 transition-colors font-medium transform hover:scale-105"
                    >
                      ❤️ Join to Save & More
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default AllProducts;
