import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const HelpCenter = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  // FAQ Data
  const faqData = [
    // Getting Started
    {
      category: 'getting-started',
      question: 'How do I create an account on Re-Market?',
      answer:
        'Click on "Sign Up" button, choose whether you want to be a Buyer or Seller, fill in your details (name, email, password), and confirm your password. You\'ll be redirected to login after successful registration.',
    },
    {
      category: 'getting-started',
      question: 'What is the difference between Buyer and Seller accounts?',
      answer:
        'Buyer accounts can browse and purchase products from other students. Seller accounts can list products for sale, manage inventory, and track orders. You must register as a seller to post products.',
    },
    {
      category: 'getting-started',
      question: 'Is Re-Market only for students?',
      answer:
        'Yes, Re-Market is a campus-exclusive marketplace designed for students to buy and sell products within their college community.',
    },
    // Buying
    {
      category: 'buying',
      question: 'How do I search for products?',
      answer:
        'Use the search bar on the homepage or browse by categories like Books & Study Material, Electronics & Gadgets, Furniture & Home, and Sports & Fitness.',
    },
    {
      category: 'buying',
      question: 'How do I contact a seller?',
      answer:
        'Click on a product to view details, then use the "Contact Seller" button to send a message directly through the platform.',
    },
    {
      category: 'buying',
      question: 'Is there a buyer protection policy?',
      answer:
        'We recommend meeting sellers in safe, public campus locations. Always inspect items before payment. Re-Market facilitates connections but transactions occur directly between students.',
    },
    {
      category: 'buying',
      question: 'Can I negotiate prices with sellers?',
      answer:
        'Yes! Contact the seller through our messaging system to discuss pricing and arrange meetups.',
    },
    // Selling
    {
      category: 'selling',
      question: 'How do I list a product for sale?',
      answer:
        'Log in to your Seller account, go to your dashboard, click "Add Product", fill in product details (title, description, price, category, condition), upload photos, and submit.',
    },
    {
      category: 'selling',
      question: 'How many photos can I upload per product?',
      answer:
        'You can upload up to 5 high-quality photos per product listing to showcase your item from different angles.',
    },
    {
      category: 'selling',
      question: 'Can I edit my product listings?',
      answer:
        'Yes, go to your Seller Dashboard, find the product you want to edit, and click "Edit Product" to update details, price, or photos.',
    },
    {
      category: 'selling',
      question: 'What items are prohibited from selling?',
      answer:
        'Prohibited items include illegal substances, weapons, stolen goods, counterfeit items, and anything that violates campus or local regulations.',
    },
    {
      category: 'selling',
      question: 'Do I have to pay any fees to list products?',
      answer:
        'No, Re-Market is completely free for students to list and sell products. There are no listing fees or commissions.',
    },
    // Account & Security
    {
      category: 'account',
      question: 'How do I reset my password?',
      answer:
        'Click "Forgot Password" on the login page, enter your registered email, and follow the OTP verification process to reset your password.',
    },
    {
      category: 'account',
      question: 'Can I change my account type from Buyer to Seller?',
      answer:
        "Currently, you need to register a new account with the desired type. We're working on account type switching in future updates.",
    },
    {
      category: 'account',
      question: 'How do I delete my account?',
      answer:
        'Go to Profile → Settings → Delete Account. Please note this action is permanent and cannot be undone.',
    },
    {
      category: 'account',
      question: 'Is my personal information safe?',
      answer:
        'Yes, we use industry-standard encryption and security measures. We never share your email or personal details without your consent.',
    },
    // Technical Support
    {
      category: 'technical',
      question: 'The website is not loading properly. What should I do?',
      answer:
        'Try clearing your browser cache, using a different browser, or checking your internet connection. If the issue persists, contact support at support@remarketapp.com.',
    },
    {
      category: 'technical',
      question: "I'm not receiving verification emails.",
      answer:
        'Check your spam/junk folder. If still not received, ensure your email is correct and try requesting a new verification email.',
    },
    {
      category: 'technical',
      question: 'Can I use Re-Market on mobile devices?',
      answer:
        'Yes! Re-Market is fully responsive and works on smartphones, tablets, and desktop computers.',
    },
  ];

  const categories = [
    { id: 'all', name: 'All Topics', icon: '📚' },
    { id: 'getting-started', name: 'Getting Started', icon: '🚀' },
    { id: 'buying', name: 'Buying', icon: '🛒' },
    { id: 'selling', name: 'Selling', icon: '🛍️' },
    { id: 'account', name: 'Account & Security', icon: '🔐' },
    { id: 'technical', name: 'Technical Support', icon: '⚙️' },
  ];

  // Filter FAQs
  const filteredFAQs = faqData.filter(faq => {
    const matchesCategory =
      activeCategory === 'all' || faq.category === activeCategory;
    const matchesSearch =
      searchQuery === '' ||
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className='min-h-screen bg-gray-50'>
      {/* Header */}
      <div className='bg-teal-600 text-white py-16'>
        <div className='max-w-6xl mx-auto px-4'>
          <button
            onClick={() => navigate(-1)}
            className='mb-4 text-white hover:text-teal-200 transition flex items-center'
          >
            ← Back
          </button>
          <h1 className='text-4xl font-bold mb-4'>Help Center</h1>
          <p className='text-teal-100 text-lg mb-8'>
            Find answers to common questions and get the support you need
          </p>

          {/* Search Bar */}
          <div className='max-w-2xl'>
            <div className='relative'>
              <input
                type='text'
                placeholder='Search for help...'
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className='w-full px-6 py-4 pr-12 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-teal-300'
              />
              <span className='absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl'>
                🔍
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className='max-w-6xl mx-auto px-4 py-12'>
        {/* ✅ UPDATED: Quick Contact Section - Only 2 Options */}
        <div className='bg-white rounded-lg shadow-md p-6 mb-8'>
          <h2 className='text-2xl font-bold text-gray-800 mb-4'>
            Need Quick Help?
          </h2>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            {/* Email Support - Opens Gmail */}
            <a
              href='https://mail.google.com/mail/?view=cm&fs=1&to=support@remarketapp.com&su=Re-Market Support Request&body=Hello Re-Market Support Team,%0D%0A%0D%0AI need help with:%0D%0A%0D%0A'
              target='_blank'
              rel='noopener noreferrer'
              className='flex items-center p-4 bg-teal-50 rounded-lg hover:bg-teal-100 transition transform hover:scale-105'
            >
              <span className='text-3xl mr-4'>📧</span>
              <div>
                <h3 className='font-semibold text-teal-600'>Email Support</h3>
                <p className='text-sm text-gray-600'>support@remarketapp.com</p>
              </div>
            </a>

            {/* Feedback - Navigate to Feedback form */}
            <button
              onClick={() => navigate('/feedback')}
              className='flex items-center p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition transform hover:scale-105'
            >
              <span className='text-3xl mr-4'>📝</span>
              <div className='text-left'>
                <h3 className='font-semibold text-purple-600'>Feedback</h3>
                <p className='text-sm text-gray-600'>Share your thoughts</p>
              </div>
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className='mb-8'>
          <div className='flex flex-wrap gap-3'>
            {categories.map(category => (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`px-5 py-3 rounded-lg font-medium transition-all ${
                  activeCategory === category.id
                    ? 'bg-teal-500 text-white shadow-md'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span className='mr-2'>{category.icon}</span>
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {/* FAQ Section */}
        <div className='bg-white rounded-lg shadow-md p-8'>
          <h2 className='text-2xl font-bold text-gray-800 mb-6'>
            {activeCategory === 'all'
              ? 'All Questions'
              : categories.find(c => c.id === activeCategory)?.name}
          </h2>

          {filteredFAQs.length === 0 ? (
            <div className='text-center py-12'>
              <p className='text-gray-500 text-lg mb-4'>
                No results found for "{searchQuery}"
              </p>
              <p className='text-gray-400'>
                Try different keywords or browse by category
              </p>
            </div>
          ) : (
            <div className='space-y-4'>
              {filteredFAQs.map((faq, index) => (
                <FAQItem
                  key={index}
                  question={faq.question}
                  answer={faq.answer}
                />
              ))}
            </div>
          )}
        </div>

        {/* Still Need Help Section */}
        <div className='mt-12 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-lg p-8 text-center'>
          <h2 className='text-3xl font-bold mb-4'>Still Need Help?</h2>
          <p className='text-teal-100 mb-6 text-lg'>
            Can't find what you're looking for? Our support team is here to
            help!
          </p>
          <div className='flex flex-wrap justify-center gap-4'>
            <a
              href='mailto:support@remarketapp.com'
              className='bg-white text-teal-600 px-8 py-3 rounded-lg font-semibold hover:bg-teal-50 transition'
            >
              Contact Support
            </a>
            <button
              onClick={() => navigate('/')}
              className='bg-teal-700 text-white px-8 py-3 rounded-lg font-semibold hover:bg-teal-800 transition'
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// FAQ Item Component
const FAQItem = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className='border border-gray-200 rounded-lg overflow-hidden'>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className='w-full px-6 py-4 text-left bg-gray-50 hover:bg-gray-100 transition flex justify-between items-center'
      >
        <span className='font-semibold text-gray-800'>{question}</span>
        <span
          className={`text-teal-500 text-xl transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        >
          ▼
        </span>
      </button>
      {isOpen && (
        <div className='px-6 py-4 bg-white'>
          <p className='text-gray-600 leading-relaxed'>{answer}</p>
        </div>
      )}
    </div>
  );
};

export default HelpCenter;
