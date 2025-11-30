import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';
import Footer from '../components/Footer';
import AddProduct from '../components/products/AddProduct';
import EditProduct from '../components/products/EditProduct';

const SellerDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalViews: 0,
    activeListings: 0,
  });
  const [loading, setLoading] = useState(true);

  // Modal states
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showEditProduct, setShowEditProduct] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // ✅ Use useCallback to memoize fetchProducts function
  const fetchProducts = useCallback(async () => {
    try {
      const userData = JSON.parse(localStorage.getItem('user'));
      const token = localStorage.getItem('token');

      if (!userData || !token) {
        navigate('/auth');
        return;
      }

      const response = await fetch(
        `http://localhost:5000/api/products/seller/${userData.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setProducts(result.products || []);
          setStats({
            totalProducts: result.products?.length || 0,
            totalViews:
              result.products?.reduce(
                (sum, p) => sum + (p.viewCount || 0),
                0
              ) || 0,
            activeListings:
              result.products?.filter(p => p.status === 'available').length ||
              0,
          });
        }
      } else if (response.status === 401) {
        localStorage.clear();
        navigate('/auth');
      }
    } catch (error) {
      console.error('Failed to fetch products:', error);
    }
  }, [navigate]); // ✅ Only depends on navigate

  useEffect(() => {
    const fetchSellerData = async () => {
      try {
        const userData = JSON.parse(localStorage.getItem('user'));
        if (userData) {
          setUser(userData);
          await fetchProducts();
        } else {
          navigate('/auth');
        }
      } catch (error) {
        console.error('Failed to fetch seller data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSellerData();
  }, [navigate, fetchProducts]); // ✅ Added fetchProducts to dependency array

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('userType');
    localStorage.removeItem('isAuthenticated');
    navigate('/auth');
  };

  const handleProductAdded = newProduct => {
    console.log('✅ Product added:', newProduct);
    fetchProducts(); // Refresh products list
  };

  const handleProductUpdated = updatedProduct => {
    console.log('✅ Product updated:', updatedProduct);
    fetchProducts(); // Refresh products list
  };

  const handleEditClick = product => {
    setSelectedProduct(product);
    setShowEditProduct(true);
  };

  const handleDeleteProduct = async product => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.title}"?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `http://localhost:5000/api/products/${product._id || product.id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        alert(`✅ "${product.title}" has been deleted successfully!`);
        fetchProducts(); // Refresh products list
      } else {
        const result = await response.json();
        alert(
          `❌ Failed to delete product: ${result.message || 'Unknown error'}`
        );
      }
    } catch (error) {
      console.error('💥 Failed to delete product:', error);
      alert('❌ Network error. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className='min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center transition-colors duration-200'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto'></div>
          <p className='text-gray-600 dark:text-gray-400 mt-4'>
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200'>
      {/* Header */}
      <header className='bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 transition-colors duration-200'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='flex items-center justify-between h-16'>
            <div className='flex items-center space-x-3'>
              <button
                onClick={() => navigate('/')}
                className='text-2xl font-bold text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 transition-colors'
              >
                🏪 ReMarket
              </button>
              <span className='text-sm text-gray-500 dark:text-gray-400 hidden sm:inline'>
                Seller Dashboard
              </span>
            </div>

            <div className='flex items-center space-x-2 sm:space-x-4'>
              <ThemeToggle />
              <button
                onClick={() => navigate('/explore')}
                className='text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm'
              >
                Explore
              </button>
              <button
                onClick={() => navigate('/profile')}
                className='text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm'
              >
                Profile
              </button>
              <button
                onClick={handleLogout}
                className='bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors font-medium text-sm'
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8'>
        {/* Welcome Section */}
        <div className='mb-8'>
          <h1 className='text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2 transition-colors duration-200'>
            Welcome back{user?.name ? `, ${user.name}` : ''}! 🎯
          </h1>
          <p className='text-gray-600 dark:text-gray-400 transition-colors duration-200'>
            Manage your products and grow your business on campus.
          </p>
        </div>

        {/* Stats Cards */}
        <div className='grid grid-cols-1 md:grid-cols-3 gap-6 mb-8'>
          <div className='bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200'>
            <div className='flex items-center'>
              <div className='p-3 bg-blue-100 dark:bg-blue-900 rounded-full'>
                <span className='text-2xl'>📦</span>
              </div>
              <div className='ml-4'>
                <p className='text-sm font-medium text-gray-600 dark:text-gray-400'>
                  Total Products
                </p>
                <p className='text-2xl font-bold text-gray-900 dark:text-white'>
                  {stats.totalProducts}
                </p>
              </div>
            </div>
          </div>

          <div className='bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200'>
            <div className='flex items-center'>
              <div className='p-3 bg-green-100 dark:bg-green-900 rounded-full'>
                <span className='text-2xl'>👁️</span>
              </div>
              <div className='ml-4'>
                <p className='text-sm font-medium text-gray-600 dark:text-gray-400'>
                  Total Views
                </p>
                <p className='text-2xl font-bold text-gray-900 dark:text-white'>
                  {stats.totalViews}
                </p>
              </div>
            </div>
          </div>

          <div className='bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200'>
            <div className='flex items-center'>
              <div className='p-3 bg-teal-100 dark:bg-teal-900 rounded-full'>
                <span className='text-2xl'>✅</span>
              </div>
              <div className='ml-4'>
                <p className='text-sm font-medium text-gray-600 dark:text-gray-400'>
                  Active Listings
                </p>
                <p className='text-2xl font-bold text-gray-900 dark:text-white'>
                  {stats.activeListings}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className='flex flex-col sm:flex-row gap-4 mb-8'>
          <button
            onClick={() => setShowAddProduct(true)}
            className='bg-teal-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-teal-600 transition-colors transform hover:scale-105 shadow-lg'
          >
            ➕ Add New Product
          </button>
          <button
            onClick={() => navigate('/explore')}
            className='bg-white dark:bg-gray-800 border-2 border-teal-500 text-teal-600 dark:text-teal-400 px-6 py-3 rounded-lg font-semibold hover:bg-teal-50 dark:hover:bg-teal-900 transition-colors transform hover:scale-105'
          >
            🔍 Browse Marketplace
          </button>
        </div>

        {/* Products Section */}
        <div>
          <div className='flex justify-between items-center mb-6'>
            <h2 className='text-xl font-bold text-gray-900 dark:text-white transition-colors duration-200'>
              Your Products
            </h2>
            {products.length > 0 && (
              <button
                onClick={fetchProducts}
                className='text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 text-sm font-medium'
              >
                🔄 Refresh
              </button>
            )}
          </div>

          {products.length === 0 ? (
            <div className='text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-md'>
              <div className='text-6xl mb-4'>📦</div>
              <h3 className='text-xl font-medium text-gray-900 dark:text-white mb-2'>
                No products yet
              </h3>
              <p className='text-gray-600 dark:text-gray-400 mb-6'>
                Start selling by adding your first product!
              </p>
              <button
                onClick={() => setShowAddProduct(true)}
                className='bg-teal-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-teal-600 transition-colors'
              >
                Add Your First Product
              </button>
            </div>
          ) : (
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
              {products.map(product => (
                <div
                  key={product._id || product.id}
                  className='bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 group'
                >
                  <div className='h-40 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 flex items-center justify-center relative'>
                    {product.images && product.images.length > 0 ? (
                      <img
                        src={`http://localhost:5000${product.images[0]}`}
                        alt={product.title}
                        className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-300'
                        onError={e => {
                          e.target.style.display = 'none';
                          e.target.nextElementSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div
                      className={`absolute inset-0 flex items-center justify-center ${
                        product.images && product.images.length > 0
                          ? 'hidden'
                          : 'flex'
                      }`}
                    >
                      <span className='text-4xl'>📦</span>
                    </div>

                    <div className='absolute top-2 right-2 bg-teal-500 text-white text-xs px-2 py-1 rounded-full'>
                      {product.viewCount || 0} views
                    </div>

                    {product.status && (
                      <div
                        className={`absolute top-2 left-2 text-white text-xs px-2 py-1 rounded-full ${
                          product.status === 'available'
                            ? 'bg-green-500'
                            : product.status === 'sold'
                            ? 'bg-red-500'
                            : 'bg-yellow-500'
                        }`}
                      >
                        {product.status === 'available'
                          ? 'Available'
                          : product.status === 'sold'
                          ? 'Sold'
                          : 'Reserved'}
                      </div>
                    )}
                  </div>

                  <div className='p-4'>
                    <h3 className='font-semibold text-gray-900 dark:text-white mb-1 line-clamp-1'>
                      {product.title}
                    </h3>
                    <p className='text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-2'>
                      {product.description}
                    </p>
                    <div className='flex justify-between items-center mb-2'>
                      <span className='text-lg font-bold text-teal-600 dark:text-teal-400'>
                        ₹{product.price}
                      </span>
                      <span className='text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-1 rounded capitalize'>
                        {product.condition}
                      </span>
                    </div>
                    <p className='text-xs text-gray-500 dark:text-gray-400 capitalize mb-3'>
                      {product.category} • Listed{' '}
                      {new Date(product.createdAt).toLocaleDateString()}
                    </p>
                    <div className='flex gap-2'>
                      <button
                        onClick={() => handleEditClick(product)}
                        className='flex-1 bg-blue-500 text-white py-2 px-3 rounded text-sm hover:bg-blue-600 transition-colors'
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(product)}
                        className='flex-1 bg-red-500 text-white py-2 px-3 rounded text-sm hover:bg-red-600 transition-colors'
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Product Modal */}
      <AddProduct
        isOpen={showAddProduct}
        onClose={() => setShowAddProduct(false)}
        onProductAdded={handleProductAdded}
        sellerId={user?.id}
      />

      {/* Edit Product Modal */}
      <EditProduct
        isOpen={showEditProduct}
        product={selectedProduct}
        onClose={() => {
          setShowEditProduct(false);
          setSelectedProduct(null);
        }}
        onProductUpdated={handleProductUpdated}
      />

      <Footer />
    </div>
  );
};

export default SellerDashboard;
