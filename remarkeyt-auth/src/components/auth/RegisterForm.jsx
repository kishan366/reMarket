import React, { useState } from 'react';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{6,}$/;

const RegisterForm = ({ switchToLogin }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    userType: 'buyer',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [registrationSuccess, setRegistrationSuccess] = useState(false);

  const handleChange = e => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
    if (apiError) setApiError('');
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (!passwordRegex.test(formData.password)) {
      newErrors.password = 'Password must have 1 capital, 1 number, 6+ chars';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setApiError('');

    if (!validateForm()) return;

    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.toLowerCase().trim(),
          password: formData.password,
          userType: formData.userType,
          campus: 'Default Campus',
        }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        console.log('✅ Registration successful:', result);
        setRegistrationSuccess(true);

        setFormData({
          name: '',
          email: '',
          password: '',
          confirmPassword: '',
          userType: 'buyer',
        });

        setTimeout(() => {
          setRegistrationSuccess(false);
          if (switchToLogin) switchToLogin();
        }, 3000);
      } else {
        if (response.status === 409) {
          setErrors({ email: 'An account with this email already exists' });
        } else {
          setApiError(
            result.message || 'Registration failed. Please try again.'
          );
        }
      }
    } catch (error) {
      console.error('Registration error:', error);
      setApiError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (registrationSuccess) {
    return (
      <div className='w-full text-center'>
        <div className='mb-8'>
          <div className='text-6xl mb-4'>🎉</div>
          <h2 className='text-3xl font-bold text-green-600 mb-2'>
            Registration Successful!
          </h2>
          <p className='text-gray-600 mb-4'>Welcome to Re-Market!</p>
          <div className='bg-green-50 border border-green-200 rounded-lg p-4 mb-4'>
            <p className='text-green-700 text-sm'>
              ✅ Your {formData.userType} account has been created
            </p>
            <p className='text-green-600 text-sm mt-2'>
              🔄 Redirecting to login page...
            </p>
          </div>
          <button
            onClick={switchToLogin}
            className='bg-teal-500 text-white px-6 py-2 rounded-lg hover:bg-teal-600 transition'
          >
            Continue to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className='w-full'>
      <div className='text-center mb-6'>
        <h2 className='text-2xl font-bold text-teal-500 mb-2'>
          Create Account
        </h2>
        <p className='text-gray-500 text-sm'>
          Join Re-Market Campus Marketplace
        </p>
      </div>

      {apiError && (
        <div className='mb-4 p-3 bg-red-50 border border-red-200 rounded'>
          <p className='text-red-600 text-sm'>{apiError}</p>
        </div>
      )}

      {/* ✅ REMOVED: Social login buttons (Facebook, Google, LinkedIn) */}

      <form onSubmit={handleSubmit} className='space-y-4'>
        {/* User Type Selection */}
        <div className='flex justify-center gap-6 mb-6'>
          <label
            className={`flex items-center cursor-pointer px-6 py-3 rounded-full border-2 transition-all ${
              formData.userType === 'buyer'
                ? 'bg-teal-100 border-teal-400 shadow-sm'
                : 'border-gray-300 hover:border-teal-300'
            }`}
          >
            <input
              type='radio'
              name='userType'
              value='buyer'
              checked={formData.userType === 'buyer'}
              onChange={handleChange}
              className='sr-only'
            />
            <span
              className={`font-medium ${
                formData.userType === 'buyer'
                  ? 'text-teal-600'
                  : 'text-gray-400'
              }`}
            >
              🛒 Buyer
            </span>
          </label>
          <label
            className={`flex items-center cursor-pointer px-6 py-3 rounded-full border-2 transition-all ${
              formData.userType === 'seller'
                ? 'bg-teal-100 border-teal-400 shadow-sm'
                : 'border-gray-300 hover:border-teal-300'
            }`}
          >
            <input
              type='radio'
              name='userType'
              value='seller'
              checked={formData.userType === 'seller'}
              onChange={handleChange}
              className='sr-only'
            />
            <span
              className={`font-medium ${
                formData.userType === 'seller'
                  ? 'text-teal-600'
                  : 'text-gray-400'
              }`}
            >
              🛍️ Seller
            </span>
          </label>
        </div>

        {/* Name Input */}
        <div>
          <input
            type='text'
            name='name'
            placeholder='Full Name'
            value={formData.name}
            onChange={handleChange}
            disabled={loading}
            className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-black bg-gray-100 transition-all ${
              errors.name ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.name && (
            <p className='text-red-500 text-sm mt-1 flex items-center'>
              <span className='mr-1'>⚠️</span>
              {errors.name}
            </p>
          )}
        </div>

        {/* Email Input */}
        <div>
          <input
            type='email'
            name='email'
            placeholder='Email Address'
            value={formData.email}
            onChange={handleChange}
            disabled={loading}
            className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-black bg-gray-100 transition-all ${
              errors.email ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.email && (
            <p className='text-red-500 text-sm mt-1 flex items-center'>
              <span className='mr-1'>⚠️</span>
              {errors.email}
            </p>
          )}
        </div>

        {/* Password Input */}
        <div>
          <input
            type='password'
            name='password'
            placeholder='Password'
            value={formData.password}
            onChange={handleChange}
            disabled={loading}
            className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-black bg-gray-100 transition-all ${
              errors.password ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.password && (
            <p className='text-red-500 text-sm mt-1 flex items-center'>
              <span className='mr-1'>⚠️</span>
              {errors.password}
            </p>
          )}
        </div>

        {/* Confirm Password Input */}
        <div>
          <input
            type='password'
            name='confirmPassword'
            placeholder='Confirm Password'
            value={formData.confirmPassword}
            onChange={handleChange}
            disabled={loading}
            className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-black bg-gray-100 transition-all ${
              errors.confirmPassword ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.confirmPassword && (
            <p className='text-red-500 text-sm mt-1 flex items-center'>
              <span className='mr-1'>⚠️</span>
              {errors.confirmPassword}
            </p>
          )}
        </div>

        <div className='text-gray-400 text-xs py-2'>
          💡 Password must contain at least 1 capital letter and 1 number.
        </div>

        {/* Submit Button */}
        <button
          type='submit'
          disabled={loading}
          className='w-full bg-teal-500 text-white py-3 rounded-full font-semibold shadow-lg hover:bg-teal-600 transition-all transform hover:scale-105 disabled:opacity-50 disabled:scale-100'
        >
          {loading ? (
            <span className='flex items-center justify-center'>
              <span className='mr-2'>⏳</span>
              Creating Account...
            </span>
          ) : (
            `CREATE ${formData.userType.toUpperCase()} ACCOUNT`
          )}
        </button>

        {/* Login Link */}
        <div className='text-center mt-6'>
          <p className='text-sm text-gray-600'>
            Already have an account?{' '}
            <button
              type='button'
              onClick={switchToLogin}
              className='text-teal-600 hover:text-teal-700 font-bold transition-colors'
            >
              Sign In
            </button>
          </p>
        </div>
      </form>
    </div>
  );
};

export default RegisterForm;
