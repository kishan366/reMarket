import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';
import Footer from '../components/Footer';

const BuyerDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    totalProducts: 0,
    categories: 0,
    newListings: 0
  });
  const [recentProducts, setRecentProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const userData = JSON.parse(localStorage.getItem('user'));
        if (userData) {
          setUser(userData);
        }
        
        // Fetch dashboard stats
        const response = await fetch('http://localhost:5000/api/products/stats/overview');
        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            setStats(result.stats);
          }
        }

        // Fetch recent products
        const productsResponse = await fetch('http://localhost:5000/api/products?limit=6');
        if (productsResponse.ok) {
          const productsResult = await productsResponse.json();
          if (productsResult.success) {
            setRecentProducts(productsResult.products || []);
          }
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  const categories = [
    { id: 'books', name: 'Books & Notes', icon: '📚', color: 'from-blue-400 to-blue-600' },
    { id: 'electronics', name: 'Electronics', icon: '📱', color: 'from-purple-400 to-purple-600' },
    { id: 'furniture', name: 'Furniture', icon: '🪑', color: 'from-green-400 to-green-600' },
    { id: 'sports', name: 'Sports', icon: '⚽', color: 'from-red-400 to-red-600' },
    { id: 'other', name: 'Other', icon: '🔧', color: 'from-gray-400 to-gray-600' }
  ];

  const quickActions = [
    { title: 'Browse All Products', icon: '🔍', action: () => navigate('/explore') },
    { title: 'Search by Category', icon: '📂', action: () => navigate('/explore') },
    { title: 'View Recent Listings', icon: '🆕', action: () => navigate('/explore') },
    { title: 'My Profile', icon: '👤', action: () => navigate('/profile') }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center transition-colors duration-200">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto"></div>
          <p className="text-gray-600 dark:text-gray-400 mt-4">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <button 
                onClick={() => navigate('/')}
                className="text-2xl font-bold text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 transition-colors"
              >
                🏪 ReMarket
              </button>
              <span className="text-sm text-gray-500 dark:text-gray-400 hidden sm:inline">Buyer Dashboard</span>
            </div>
            
            <div className="flex items-center space-x-2 sm:space-x-4">
              <ThemeToggle />
              <button 
                onClick={() => navigate('/explore')}
                className="text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm"
              >
                Explore
              </button>
              <button 
                onClick={() => navigate('/profile')}
                className="text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm"
              >
                Profile
              </button>
              <button 
                onClick={handleLogout}
                className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors font-medium text-sm"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2 transition-colors duration-200">
            Welcome back{user?.name ? `, ${user.name}` : ''}! 👋
          </h1>
          <p className="text-gray-600 dark:text-gray-400 transition-colors duration-200">
            Ready to discover great deals on campus? Let's find what you're looking for.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200">
            <div className="flex items-center">
              <div className="p-3 bg-teal-100 dark:bg-teal-900 rounded-full">
                <span className="text-2xl">🛍️</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Products</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalProducts || 50}+</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-full">
                <span className="text-2xl">📂</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Categories</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{categories.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 dark:bg-green-900 rounded-full">
                <span className="text-2xl">✨</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">New Today</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{recentProducts.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 transition-colors duration-200">Quick Actions</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <button
                key={index}
                onClick={action.action}
                className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 text-center group hover:scale-105"
              >
                <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">
                  {action.icon}
                </div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{action.title}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Browse Categories */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 transition-colors duration-200">Browse by Category</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => navigate(`/explore?category=${category.id}`)}
                className="group"
              >
                <div className={`bg-gradient-to-br ${category.color} dark:opacity-90 rounded-2xl p-6 text-center hover:scale-105 transition-transform duration-300 shadow-lg hover:shadow-xl`}>
                  <div className="text-4xl mb-3">{category.icon}</div>
                  <h3 className="text-white font-semibold text-sm">{category.name}</h3>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Recent Products */}
        {recentProducts.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white transition-colors duration-200">Recent Listings</h2>
              <button 
                onClick={() => navigate('/explore')}
                className="text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 font-medium text-sm"
              >
                View All →
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentProducts.slice(0, 6).map((product) => (
                <div 
                  key={product._id}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 group cursor-pointer hover:scale-105"
                  onClick={() => navigate('/explore')}
                >
                  <div className="h-40 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 flex items-center justify-center">
                    {product.images && product.images.length > 0 ? (
                      <img
                        src={`http://localhost:5000${product.images[0]}`}
                        alt={product.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextElementSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div className={`absolute inset-0 flex items-center justify-center ${product.images && product.images.length > 0 ? 'hidden' : 'flex'}`}>
                      <span className="text-4xl">
                        {categories.find(c => c.id === product.category)?.icon || '🛍️'}
                      </span>
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-1 line-clamp-1">{product.title}</h3>
                    <p className="text-lg font-bold text-teal-600 dark:text-teal-400 mb-2">
                      ₹{product.price}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                      {product.category} • {product.condition}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CTA Section */}
        <div className="bg-gradient-to-r from-teal-500 to-blue-600 dark:from-teal-600 dark:to-blue-700 rounded-2xl p-8 text-white text-center transition-colors duration-200">
          <h2 className="text-2xl font-bold mb-4">Ready to Find Great Deals?</h2>
          <p className="text-lg opacity-90 mb-6">
            Explore thousands of products from students across your campus
          </p>
          <button 
            onClick={() => navigate('/explore')}
            className="bg-white text-teal-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors transform hover:scale-105 shadow-lg"
          >
            🔍 Start Shopping
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default BuyerDashboard;
