import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Feedback = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    category: 'general',
    rating: 0,
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const categories = [
    { value: 'general', label: 'General Feedback', icon: '💬' },
    { value: 'bug', label: 'Report a Bug', icon: '🐛' },
    { value: 'feature', label: 'Feature Request', icon: '✨' },
    { value: 'improvement', label: 'Improvement Suggestion', icon: '📈' },
    { value: 'compliment', label: 'Compliment', icon: '🎉' },
    { value: 'complaint', label: 'Complaint', icon: '😞' },
  ];

  const handleChange = e => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const handleRatingClick = rating => {
    setFormData({ ...formData, rating });
    if (errors.rating) {
      setErrors({ ...errors, rating: '' });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (formData.rating === 0) {
      newErrors.rating = 'Please select a rating';
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Feedback message is required';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Please provide at least 10 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async e => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');

      const response = await fetch(
        'http://localhost:5000/api/feedback/submit',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify({
            ...formData,
            userId: user.id || null,
            userType: user.userType || 'guest',
          }),
        }
      );

      const result = await response.json();

      if (response.ok) {
        console.log('✅ Feedback submitted successfully:', result);
        setSubmitSuccess(true);
        setFormData({
          name: '',
          email: '',
          category: 'general',
          rating: 0,
          message: '',
        });

        setTimeout(() => {
          navigate('/help-center');
        }, 3000);
      } else {
        setErrors({ submit: result.message || 'Failed to submit feedback' });
      }
    } catch (error) {
      console.error('❌ Feedback submission error:', error);
      setErrors({ submit: 'Network error. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  if (submitSuccess) {
    return (
      <div className='min-h-screen bg-gray-50 flex items-center justify-center'>
        <div className='bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center'>
          <div className='text-6xl mb-4'>🎉</div>
          <h2 className='text-3xl font-bold text-green-600 mb-4'>Thank You!</h2>
          <p className='text-gray-600 mb-6'>
            Your feedback has been submitted successfully. We appreciate your
            input!
          </p>
          <button
            onClick={() => navigate('/help-center')}
            className='bg-teal-500 text-white px-6 py-3 rounded-lg hover:bg-teal-600 transition'
          >
            Back to Help Center
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gray-50 py-12'>
      <div className='max-w-3xl mx-auto px-4'>
        {/* Header */}
        <div className='mb-8'>
          <button
            onClick={() => navigate(-1)}
            className='text-teal-600 hover:text-teal-700 mb-4 flex items-center'
          >
            ← Back
          </button>
          <h1 className='text-4xl font-bold text-gray-800 mb-2'>
            Share Your Feedback
          </h1>
          <p className='text-gray-600'>
            Help us improve Re-Market! Your feedback matters to us.
          </p>
        </div>

        {/* Feedback Form */}
        <div className='bg-white rounded-lg shadow-md p-8'>
          <form onSubmit={handleSubmit} className='space-y-6'>
            {/* Name */}
            <div>
              <label className='block text-sm font-semibold text-gray-700 mb-2'>
                Your Name *
              </label>
              <input
                type='text'
                name='name'
                value={formData.name}
                onChange={handleChange}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                  errors.name ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder='Enter your name'
              />
              {errors.name && (
                <p className='text-red-500 text-sm mt-1'>{errors.name}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className='block text-sm font-semibold text-gray-700 mb-2'>
                Your Email *
              </label>
              <input
                type='email'
                name='email'
                value={formData.email}
                onChange={handleChange}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                  errors.email ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder='your.email@example.com'
              />
              {errors.email && (
                <p className='text-red-500 text-sm mt-1'>{errors.email}</p>
              )}
            </div>

            {/* Category */}
            <div>
              <label className='block text-sm font-semibold text-gray-700 mb-2'>
                Feedback Category *
              </label>
              <div className='grid grid-cols-2 md:grid-cols-3 gap-3'>
                {categories.map(cat => (
                  <button
                    key={cat.value}
                    type='button'
                    onClick={() =>
                      setFormData({ ...formData, category: cat.value })
                    }
                    className={`p-3 rounded-lg border-2 transition-all ${
                      formData.category === cat.value
                        ? 'border-teal-500 bg-teal-50 text-teal-700'
                        : 'border-gray-200 hover:border-teal-300'
                    }`}
                  >
                    <span className='text-2xl block mb-1'>{cat.icon}</span>
                    <span className='text-xs font-medium'>{cat.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Rating */}
            <div>
              <label className='block text-sm font-semibold text-gray-700 mb-2'>
                Rate Your Experience *
              </label>
              <div className='flex gap-2'>
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type='button'
                    onClick={() => handleRatingClick(star)}
                    className='text-4xl transition-all transform hover:scale-110'
                  >
                    {star <= formData.rating ? '⭐' : '☆'}
                  </button>
                ))}
              </div>
              {errors.rating && (
                <p className='text-red-500 text-sm mt-1'>{errors.rating}</p>
              )}
            </div>

            {/* Message */}
            <div>
              <label className='block text-sm font-semibold text-gray-700 mb-2'>
                Your Feedback *
              </label>
              <textarea
                name='message'
                value={formData.message}
                onChange={handleChange}
                rows='6'
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                  errors.message ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder='Tell us what you think...'
              />
              <p className='text-gray-500 text-sm mt-1'>
                {formData.message.length} characters
              </p>
              {errors.message && (
                <p className='text-red-500 text-sm mt-1'>{errors.message}</p>
              )}
            </div>

            {/* Submit Error */}
            {errors.submit && (
              <div className='bg-red-50 border border-red-200 rounded-lg p-3'>
                <p className='text-red-600 text-sm'>{errors.submit}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type='submit'
              disabled={loading}
              className='w-full bg-teal-500 text-white py-3 rounded-lg font-semibold hover:bg-teal-600 transition disabled:opacity-50'
            >
              {loading ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Feedback;
