import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';
import Footer from '../components/Footer';

const HomePage = () => {
  const navigate = useNavigate();
  // ✅ FIXED: Removed unused isDarkMode variable
  const [stats, setStats] = useState({
    totalProducts: 50, // Default fallback values
    totalUsers: 100,
    categories: 5
  });

  useEffect(() => {
    // Fetch stats with proper error handling
    const fetchStats = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/products/stats/overview');
        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            setStats({
              totalProducts: result.stats.totalProducts || 50,
              totalUsers: 100, // Mock data
              categories: result.stats.categories?.length || 5
            });
          }
        }
      } catch (error) {
        console.error('Failed to fetch stats:', error);
        // Keep default values if fetch fails
      }
    };

    fetchStats();
  }, []);

  const categories = [
    { id: 'books', name: 'Books & Study Material', icon: '📚', color: 'from-blue-400 to-blue-600' },
    { id: 'electronics', name: 'Electronics & Gadgets', icon: '📱', color: 'from-purple-400 to-purple-600' },
    { id: 'furniture', name: 'Furniture & Home', icon: '🪑', color: 'from-green-400 to-green-600' },
    { id: 'sports', name: 'Sports & Fitness', icon: '⚽', color: 'from-red-400 to-red-600' },
    { id: 'other', name: 'Other Items', icon: '🔧', color: 'from-gray-400 to-gray-600' }
  ];

  const howItWorks = [
    {
      step: '1',
      title: 'Sign Up & Choose Your Role',
      description: 'Register as a Buyer to browse and purchase items, or as a Seller to list and sell your products.',
      icon: '👤',
      details: [
        'Quick registration with email verification',
        'Choose between Buyer or Seller account',
        'Complete your profile with campus details',
        'Start exploring immediately after signup'
      ]
    },
    {
      step: '2',
      title: 'Browse or List Products',
      description: 'Buyers can search and filter products. Sellers can easily list items with photos and descriptions.',
      icon: '🛍️',
      details: [
        'Browse products by category and filters',
        'Upload multiple photos for your listings',
        'Set competitive prices for quick sales',
        'Add detailed descriptions and condition info'
      ]
    },
    {
      step: '3',
      title: 'Connect & Trade',
      description: 'Contact sellers directly through WhatsApp to negotiate and arrange safe campus meetups.',
      icon: '🤝',
      details: [
        'Direct contact with sellers via WhatsApp',
        'Negotiate prices and arrange meetups',
        'Safe campus-based transactions',
        'Build trust within your college community'
      ]
    }
  ];

  const features = [
    {
      icon: '🎓',
      title: 'Campus-Focused',
      description: 'Designed specifically for college students to buy and sell within their campus community.'
    },
    {
      icon: '📱',
      title: 'Mobile-Friendly',
      description: 'Fully responsive design that works perfectly on phones, tablets, and desktops.'
    },
    {
      icon: '💰',
      title: 'No Hidden Fees',
      description: 'Completely free to use. No listing fees, no commission charges, no surprises.'
    },
    {
      icon: '🔒',
      title: 'Safe & Secure',
      description: 'Campus-based transactions with verified student accounts for added security.'
    },
    {
      icon: '⚡',
      title: 'Quick & Easy',
      description: 'List items in minutes with our simple interface. Find what you need instantly.'
    },
    {
      icon: '🌱',
      title: 'Eco-Friendly',
      description: 'Promote sustainability by giving second life to items instead of throwing them away.'
    }
  ];

  const handleGetStarted = () => {
    navigate('/auth');
  };

  const handleExploreProducts = () => {
    navigate('/explore');
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors duration-200">
      {/* Header/Navigation */}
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
              <span className="text-sm text-gray-500 dark:text-gray-400 hidden sm:inline">Campus Marketplace</span>
            </div>
            
            <div className="flex items-center space-x-4">
              <ThemeToggle className="mr-2" />
              <button 
                onClick={handleExploreProducts}
                className="text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                Explore
              </button>
              <button 
                onClick={handleGetStarted}
                className="bg-teal-500 dark:bg-teal-600 text-white px-6 py-2 rounded-lg hover:bg-teal-600 dark:hover:bg-teal-700 transition-colors font-medium"
              >
                Get Started
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-teal-50 via-blue-50 to-purple-50 dark:from-gray-800 dark:via-gray-900 dark:to-black py-12 sm:py-16 lg:py-24 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6 transition-colors duration-200">
              Your Campus
              <span className="text-teal-600 dark:text-teal-400 block transition-colors duration-200">Marketplace</span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto mb-8 transition-colors duration-200">
              Buy and sell everything you need within your college community. 
              From textbooks to electronics, furniture to sports gear - 
              find great deals from fellow students!
            </p>
            
            {/* Stats */}
            <div className="flex flex-wrap justify-center gap-8 mb-10">
              <div className="text-center">
                <div className="text-3xl sm:text-4xl font-bold text-teal-600 dark:text-teal-400 transition-colors duration-200">{stats.totalProducts}+</div>
                <div className="text-sm sm:text-base text-gray-600 dark:text-gray-400 transition-colors duration-200">Products Listed</div>
              </div>
              <div className="text-center">
                <div className="text-3xl sm:text-4xl font-bold text-blue-600 dark:text-blue-400 transition-colors duration-200">{stats.totalUsers}+</div>
                <div className="text-sm sm:text-base text-gray-600 dark:text-gray-400 transition-colors duration-200">Active Users</div>
              </div>
              <div className="text-center">
                <div className="text-3xl sm:text-4xl font-bold text-purple-600 dark:text-purple-400 transition-colors duration-200">{stats.categories}</div>
                <div className="text-sm sm:text-base text-gray-600 dark:text-gray-400 transition-colors duration-200">Categories</div>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                onClick={handleGetStarted}
                className="bg-teal-600 dark:bg-teal-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-teal-700 dark:hover:bg-teal-700 transition-all transform hover:scale-105 shadow-lg"
              >
                🚀 Start Selling Today
              </button>
              <button 
                onClick={handleExploreProducts}
                className="bg-white dark:bg-gray-800 text-teal-600 dark:text-teal-400 border-2 border-teal-600 dark:border-teal-400 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-teal-50 dark:hover:bg-gray-700 transition-all transform hover:scale-105 shadow-lg"
              >
                🔍 Explore Products
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 sm:py-24 bg-gray-50 dark:bg-gray-800 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4 transition-colors duration-200">
              How ReMarket Works
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto transition-colors duration-200">
              Getting started is simple! Follow these three easy steps to begin buying or selling on your campus.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
            {howItWorks.map((step, index) => (
              <div key={index} className="relative">
                {/* Connector Line (Desktop) */}
                {index < howItWorks.length - 1 && (
                  <div className="hidden lg:block absolute top-16 left-full w-full h-0.5 bg-gray-300 dark:bg-gray-600 transform -translate-y-1/2 z-0 transition-colors duration-200"></div>
                )}
                
                <div className="bg-white dark:bg-gray-700 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-200 relative z-10">
                  {/* Step Number */}
                  <div className="w-12 h-12 bg-teal-600 dark:bg-teal-500 text-white rounded-full flex items-center justify-center text-xl font-bold mb-4 mx-auto">
                    {step.step}
                  </div>
                  
                  {/* Icon */}
                  <div className="text-4xl text-center mb-4">{step.icon}</div>
                  
                  {/* Content */}
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3 text-center transition-colors duration-200">{step.title}</h3>
                  <p className="text-gray-600 dark:text-gray-300 text-center mb-6 transition-colors duration-200">{step.description}</p>
                  
                  {/* Details */}
                  <ul className="space-y-2">
                    {step.details.map((detail, detailIndex) => (
                      <li key={detailIndex} className="flex items-start text-sm text-gray-600 dark:text-gray-300 transition-colors duration-200">
                        <span className="text-teal-500 dark:text-teal-400 mr-2">•</span>
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center">
            <button 
              onClick={handleGetStarted}
              className="bg-teal-600 dark:bg-teal-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-teal-700 dark:hover:bg-teal-700 transition-colors duration-200"
            >
              Ready to Start? Join Now!
            </button>
          </div>
        </div>
      </section>

      {/* Categories Preview */}
      <section className="py-16 sm:py-24 bg-white dark:bg-gray-900 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4 transition-colors duration-200">
              Shop by Category
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 transition-colors duration-200">
              Find exactly what you're looking for in our organized categories
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {categories.map((category) => (
              <div 
                key={category.id}
                className="group cursor-pointer"
                onClick={handleExploreProducts}
              >
                <div className={`bg-gradient-to-br ${category.color} dark:opacity-90 rounded-2xl p-8 text-center hover:scale-105 transition-transform duration-300 shadow-lg hover:shadow-xl`}>
                  <div className="text-4xl mb-4">{category.icon}</div>
                  <h3 className="text-white font-semibold text-lg">{category.name}</h3>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <button 
              onClick={handleExploreProducts}
              className="bg-gray-900 dark:bg-gray-700 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-gray-800 dark:hover:bg-gray-600 transition-colors duration-200"
            >
              View All Products →
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 sm:py-24 bg-gray-50 dark:bg-gray-800 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4 transition-colors duration-200">
              Why Choose ReMarket?
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto transition-colors duration-200">
              We've built the perfect platform for student-to-student trading with features that matter most.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-white dark:bg-gray-700 rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105">
                <div className="text-3xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3 transition-colors duration-200">{feature.title}</h3>
                <p className="text-gray-600 dark:text-gray-300 transition-colors duration-200">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 sm:py-24 bg-gradient-to-br from-teal-600 to-blue-600 dark:from-teal-700 dark:to-blue-800 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to Start Trading?
          </h2>
          <p className="text-xl text-teal-100 dark:text-teal-200 mb-8 max-w-2xl mx-auto transition-colors duration-200">
            Join thousands of students who are already buying and selling on ReMarket. 
            Your next great deal is just a click away!
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={handleGetStarted}
              className="bg-white text-teal-600 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-gray-100 transition-all transform hover:scale-105 shadow-lg"
            >
              🎓 Join as Student
            </button>
            <button 
              onClick={handleExploreProducts}
              className="bg-teal-700 dark:bg-teal-800 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-teal-800 dark:hover:bg-teal-900 transition-all transform hover:scale-105 shadow-lg"
            >
              👀 Browse Products
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default HomePage;
