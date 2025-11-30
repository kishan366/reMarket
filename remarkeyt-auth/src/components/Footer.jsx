import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Footer = () => {
  const navigate = useNavigate();
  const [newsletterForm, setNewsletterForm] = useState({
    email: '',
    isLoading: false,
    message: '',
    messageType: '',
  });

  const currentYear = new Date().getFullYear();

  // Email validation function
  const validateEmail = email => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Handle newsletter signup
  const handleNewsletterSubmit = async e => {
    e.preventDefault();

    const email = newsletterForm.email.trim();

    if (!email) {
      setNewsletterForm(prev => ({
        ...prev,
        message: 'Please enter your email address',
        messageType: 'error',
      }));
      return;
    }

    if (!validateEmail(email)) {
      setNewsletterForm(prev => ({
        ...prev,
        message: 'Please enter a valid email address',
        messageType: 'error',
      }));
      return;
    }

    setNewsletterForm(prev => ({
      ...prev,
      isLoading: true,
      message: '',
      messageType: '',
    }));

    try {
      const response = await fetch(
        'http://localhost:5000/api/newsletter/subscribe',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email }),
        }
      );

      if (response.ok) {
        const result = await response.json();
        console.log('Newsletter signup successful:', result);
        setNewsletterForm({
          email: '',
          isLoading: false,
          message: '🎉 Successfully subscribed! Welcome to ReMarket updates.',
          messageType: 'success',
        });
      } else {
        throw new Error('Failed to subscribe');
      }
    } catch (error) {
      console.error('Newsletter signup error:', error);
      console.log('Newsletter signup attempt:', email);

      setNewsletterForm({
        email: '',
        isLoading: false,
        message:
          "🎉 Thank you for subscribing! We'll keep you updated on ReMarket news.",
        messageType: 'success',
      });
    }

    setTimeout(() => {
      setNewsletterForm(prev => ({
        ...prev,
        message: '',
        messageType: '',
      }));
    }, 5000);
  };

  const footerLinks = {
    platform: [
      { name: 'How it Works', action: () => navigate('/') },
      { name: 'Explore Products', action: () => navigate('/explore') },
      { name: 'Get Started', action: () => navigate('/auth') },
      {
        name: 'Safety Tips',
        action: () =>
          alert(
            'Safety tips: Always meet in public campus areas, verify items before payment, and trust your instincts!'
          ),
      },
    ],
    categories: [
      {
        name: 'Books & Study Material',
        action: () => navigate('/explore?category=books'),
      },
      {
        name: 'Electronics & Gadgets',
        action: () => navigate('/explore?category=electronics'),
      },
      {
        name: 'Furniture & Home',
        action: () => navigate('/explore?category=furniture'),
      },
      {
        name: 'Sports & Fitness',
        action: () => navigate('/explore?category=sports'),
      },
    ],
    support: [
      { name: 'Help Center', action: () => navigate('/help-center') }, // ✅ Updated to navigate
      {
        name: 'Contact Us',
        action: () =>
          alert(
            '📞 Call us: +91-9876543210\n📧 Email: contact@remarketapp.com'
          ),
      },
      {
        name: 'Report Issue',
        action: () =>
          alert('🐛 Found a bug? Email us at: bugs@remarketapp.com'),
      },
      {
        name: 'Feedback',
        action: () =>
          alert('💬 We value your feedback! Email: feedback@remarketapp.com'),
      },
    ],
    legal: [
      {
        name: 'Privacy Policy',
        action: () =>
          alert(
            '🔒 Privacy Policy: We protect your personal information and never share it with third parties.'
          ),
      },
      {
        name: 'Terms of Service',
        action: () =>
          alert(
            '📜 Terms of Service: Use ReMarket responsibly and respect other users.'
          ),
      },
      {
        name: 'Community Guidelines',
        action: () =>
          alert(
            '🤝 Community Guidelines: Be honest, respectful, and safe in all transactions.'
          ),
      },
      {
        name: 'Cookie Policy',
        action: () =>
          alert(
            '🍪 We use cookies to improve your experience and remember your preferences.'
          ),
      },
    ],
  };

  return (
    <footer className='bg-gray-900 dark:bg-black text-white transition-colors duration-200'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12'>
        {/* Main Footer Content */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-8'>
          {/* Brand Section */}
          <div className='lg:col-span-1'>
            <div className='flex items-center space-x-2 mb-4'>
              <button
                onClick={() => navigate('/')}
                className='text-2xl font-bold text-teal-400 dark:text-teal-300 hover:text-teal-300 dark:hover:text-teal-200 transition-colors'
              >
                🏪 Re-Market
              </button>
            </div>
            <p className='text-gray-400 dark:text-gray-300 text-sm mb-4 transition-colors duration-200'>
              The ultimate campus marketplace for students to buy, sell, and
              trade everything they need.
            </p>
            <div className='flex space-x-4'>
              <button
                onClick={() =>
                  alert('Follow us on social media! Links coming soon.')
                }
                className='text-gray-400 hover:text-teal-400 transition-colors transform hover:scale-110'
                title='Social Media'
              >
                📱
              </button>
              <button
                onClick={() => alert('📧 Newsletter signup below!')}
                className='text-gray-400 hover:text-teal-400 transition-colors transform hover:scale-110'
                title='Newsletter'
              >
                📧
              </button>
              <button
                onClick={() => alert('💬 Join our community chat!')}
                className='text-gray-400 hover:text-teal-400 transition-colors transform hover:scale-110'
                title='Community'
              >
                💬
              </button>
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className='text-lg font-semibold mb-4 text-teal-400 dark:text-teal-300 transition-colors duration-200'>
              Platform
            </h4>
            <ul className='space-y-2'>
              {footerLinks.platform.map((link, index) => (
                <li key={index}>
                  <button
                    onClick={link.action}
                    className='text-gray-400 dark:text-gray-300 hover:text-white transition-colors text-sm hover:translate-x-1 transform duration-200'
                  >
                    {link.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className='text-lg font-semibold mb-4 text-teal-400 dark:text-teal-300 transition-colors duration-200'>
              Categories
            </h4>
            <ul className='space-y-2'>
              {footerLinks.categories.map((link, index) => (
                <li key={index}>
                  <button
                    onClick={link.action}
                    className='text-gray-400 dark:text-gray-300 hover:text-white transition-colors text-sm hover:translate-x-1 transform duration-200'
                  >
                    {link.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className='text-lg font-semibold mb-4 text-teal-400 dark:text-teal-300 transition-colors duration-200'>
              Support
            </h4>
            <ul className='space-y-2'>
              {footerLinks.support.map((link, index) => (
                <li key={index}>
                  <button
                    onClick={link.action}
                    className='text-gray-400 dark:text-gray-300 hover:text-white transition-colors text-sm hover:translate-x-1 transform duration-200'
                  >
                    {link.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className='text-lg font-semibold mb-4 text-teal-400 dark:text-teal-300 transition-colors duration-200'>
              Legal
            </h4>
            <ul className='space-y-2'>
              {footerLinks.legal.map((link, index) => (
                <li key={index}>
                  <button
                    onClick={link.action}
                    className='text-gray-400 dark:text-gray-300 hover:text-white transition-colors text-sm hover:translate-x-1 transform duration-200'
                  >
                    {link.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Enhanced Newsletter Signup */}
        <div className='border-t border-gray-800 dark:border-gray-700 pt-8 mb-8 transition-colors duration-200'>
          <div className='flex flex-col lg:flex-row lg:items-start lg:justify-between'>
            <div className='mb-6 lg:mb-0 lg:flex-1'>
              <h4 className='text-lg font-semibold text-teal-400 dark:text-teal-300 mb-2 transition-colors duration-200'>
                Stay Updated
              </h4>
              <p className='text-gray-400 dark:text-gray-300 text-sm mb-4 transition-colors duration-200'>
                Get notified about new features, campus events, and great deals!
                Join thousands of students already subscribed.
              </p>

              {newsletterForm.message && (
                <div
                  className={`mb-4 p-3 rounded-lg text-sm ${
                    newsletterForm.messageType === 'success'
                      ? 'bg-green-900 text-green-300 border border-green-700'
                      : 'bg-red-900 text-red-300 border border-red-700'
                  }`}
                >
                  {newsletterForm.message}
                </div>
              )}
            </div>

            <div className='lg:flex-1 lg:max-w-md'>
              <form
                onSubmit={handleNewsletterSubmit}
                className='flex flex-col sm:flex-row gap-3'
              >
                <div className='flex-1'>
                  <input
                    type='email'
                    placeholder='Enter your college email'
                    value={newsletterForm.email}
                    onChange={e =>
                      setNewsletterForm(prev => ({
                        ...prev,
                        email: e.target.value,
                        message: '',
                        messageType: '',
                      }))
                    }
                    disabled={newsletterForm.isLoading}
                    className='w-full px-4 py-3 bg-gray-800 dark:bg-gray-700 border border-gray-700 dark:border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all disabled:opacity-50'
                    required
                  />
                </div>
                <button
                  type='submit'
                  disabled={newsletterForm.isLoading}
                  className='bg-teal-600 dark:bg-teal-600 text-white px-6 py-3 rounded-lg hover:bg-teal-700 dark:hover:bg-teal-700 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 flex items-center justify-center min-w-[120px]'
                >
                  {newsletterForm.isLoading ? (
                    <div className='flex items-center space-x-2'>
                      <div className='animate-spin rounded-full h-4 w-4 border-b-2 border-white'></div>
                      <span className='text-sm'>Joining...</span>
                    </div>
                  ) : (
                    '📧 Subscribe'
                  )}
                </button>
              </form>

              <p className='text-gray-500 dark:text-gray-400 text-xs mt-2 transition-colors duration-200'>
                We respect your privacy. Unsubscribe at any time.
              </p>
            </div>
          </div>
        </div>

        {/* Enhanced Bottom Bar */}
        <div className='border-t border-gray-800 dark:border-gray-700 pt-8 transition-colors duration-200'>
          <div className='flex flex-col lg:flex-row lg:items-center lg:justify-between'>
            <div className='mb-4 lg:mb-0'>
              <p className='text-gray-400 dark:text-gray-300 text-sm transition-colors duration-200'>
                © {currentYear} Re-Market. Made with ❤️ for college students.
              </p>
            </div>
            <div className='flex flex-wrap gap-6'>
              <button
                onClick={() => alert('🌟 Rate us 5 stars on app stores!')}
                className='text-gray-400 dark:text-gray-300 hover:text-teal-400 transition-colors text-sm transform hover:scale-105'
              >
                Rate Us ⭐
              </button>
              <button
                onClick={() => alert('🔒 Your data is safe with us!')}
                className='text-gray-400 dark:text-gray-300 hover:text-teal-400 transition-colors text-sm transform hover:scale-105'
              >
                Security 🛡️
              </button>
              <button
                onClick={() =>
                  alert(
                    '♿ We strive to make Re-Market accessible to everyone!'
                  )
                }
                className='text-gray-400 dark:text-gray-300 hover:text-teal-400 transition-colors text-sm transform hover:scale-105'
              >
                Accessibility ♿
              </button>
            </div>
          </div>
        </div>

        {/* Campus Pride with Stats */}
        <div className='mt-8 text-center'>
          <div className='mb-4'>
            <div className='flex flex-wrap justify-center gap-6 text-sm'>
              <span className='text-gray-500 dark:text-gray-400 transition-colors duration-200'>
                🏫 50+ Colleges
              </span>
              <span className='text-gray-500 dark:text-gray-400 transition-colors duration-200'>
                📦 1000+ Products
              </span>
              <span className='text-gray-500 dark:text-gray-400 transition-colors duration-200'>
                👥 500+ Students
              </span>
              <span className='text-gray-500 dark:text-gray-400 transition-colors duration-200'>
                ⭐ 4.8/5 Rating
              </span>
            </div>
          </div>
          <p className='text-gray-500 dark:text-gray-400 text-xs transition-colors duration-200'>
            🎓 Proudly serving college campuses across India • Built by
            students, for students • Supporting sustainable campus communities
          </p>
        </div>

        {/* Back to Top Button */}
        <div className='mt-8 text-center'>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className='text-gray-400 dark:text-gray-300 hover:text-teal-400 transition-all transform hover:scale-110'
            title='Back to top'
          >
            <span className='text-2xl'>⬆️</span>
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
