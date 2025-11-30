import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const LoginForm = ({ switchToRegister }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loginType, setLoginType] = useState('buyer');

  const [loginForm, setLoginForm] = useState({
    email: '',
    password: '',
  });

  const handleChange = e => {
    setLoginForm({
      ...loginForm,
      [e.target.name]: e.target.value,
    });
    if (error) setError('');
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginForm.email,
          password: loginForm.password,
          userType: loginType,
        }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        // ✅ Save all auth data to localStorage
        localStorage.setItem('token', result.token);
        localStorage.setItem('user', JSON.stringify(result.user));
        localStorage.setItem('userType', result.user.userType);
        localStorage.setItem('isAuthenticated', 'true');

        // ✅ Debug logs
        console.log('==========================================');
        console.log('✅ LOGIN SUCCESSFUL');
        console.log('Full API Response:', result);
        console.log('User Object:', result.user);
        console.log('UserType from API:', result.user.userType);
        console.log('==========================================');

        // ✅ Robust redirect logic
        const userType = result.user?.userType;

        if (!userType) {
          console.error('❌ ERROR: userType is missing from response!');
          setError('Login failed: User type not found');
          setLoading(false);
          return;
        }

        const normalizedUserType = String(userType).toLowerCase().trim();

        console.log('Normalized userType:', normalizedUserType);

        if (normalizedUserType === 'seller') {
          console.log('🛍️ Redirecting to SELLER dashboard');
          navigate('/seller-dashboard', { replace: true });
        } else if (normalizedUserType === 'buyer') {
          console.log('🛒 Redirecting to BUYER dashboard');
          navigate('/buyer-dashboard', { replace: true });
        } else {
          console.error('❌ Unknown userType:', normalizedUserType);
          setError('Invalid user type');
        }
      } else {
        setError(result.message || 'Invalid credentials');
      }
    } catch (err) {
      console.error('❌ Login error:', err);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='w-full'>
      <div className='text-center mb-6'>
        <h2 className='text-2xl font-bold text-teal-500 mb-2'>Sign In</h2>
      </div>

      {/* User Type Selection */}
      <div className='flex items-center gap-6 justify-center mb-6'>
        <label
          className={`flex items-center cursor-pointer px-4 py-2 rounded-full border ${
            loginType === 'buyer'
              ? 'bg-teal-100 border-teal-400'
              : 'border-gray-300'
          }`}
        >
          <input
            type='radio'
            className='sr-only'
            checked={loginType === 'buyer'}
            onChange={() => setLoginType('buyer')}
          />
          <span
            className={`ml-2 font-medium ${
              loginType === 'buyer' ? 'text-teal-600' : 'text-gray-400'
            }`}
          >
            Buyer
          </span>
        </label>
        <label
          className={`flex items-center cursor-pointer px-4 py-2 rounded-full border ${
            loginType === 'seller'
              ? 'bg-teal-100 border-teal-400'
              : 'border-gray-300'
          }`}
        >
          <input
            type='radio'
            className='sr-only'
            checked={loginType === 'seller'}
            onChange={() => setLoginType('seller')}
          />
          <span
            className={`ml-2 font-medium ${
              loginType === 'seller' ? 'text-teal-600' : 'text-gray-400'
            }`}
          >
            Seller
          </span>
        </label>
      </div>

      {/* Error Display */}
      {error && (
        <div className='mb-4 p-2 text-red-600 bg-red-100 rounded text-sm'>
          {error}
        </div>
      )}

      <form className='space-y-4' onSubmit={handleSubmit}>
        <input
          type='email'
          name='email'
          className='w-full bg-gray-100 rounded px-4 py-3 focus:outline-none text-black'
          placeholder='Email'
          required
          value={loginForm.email}
          onChange={handleChange}
          disabled={loading}
        />

        <input
          type='password'
          name='password'
          className='w-full bg-gray-100 rounded px-4 py-3 focus:outline-none text-black'
          placeholder='Password'
          required
          value={loginForm.password}
          onChange={handleChange}
          disabled={loading}
        />

        <button
          type='submit'
          className='w-full bg-teal-500 text-white rounded-full py-3 font-semibold shadow-lg hover:bg-teal-600 transition disabled:opacity-50'
          disabled={loading}
        >
          {loading ? 'Signing in...' : 'SIGN IN'}
        </button>
      </form>

      <div className='pt-6 text-sm text-center text-gray-500'>
        Don't have an account?{' '}
        <button
          className='text-teal-500 font-bold'
          onClick={switchToRegister}
          type='button'
        >
          Sign Up
        </button>
      </div>
    </div>
  );
};

export default LoginForm;
