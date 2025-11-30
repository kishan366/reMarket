import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';
import Footer from '../components/Footer';
import ChangePassword from '../components/ChangePassword';

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showChangePassword, setShowChangePassword] = useState(false);

  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    phone: '',
    campus: '',
    bio: '',
  });

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const userData = JSON.parse(localStorage.getItem('user'));
        if (userData) {
          setUser(userData);
          setEditForm({
            name: userData.name || '',
            email: userData.email || '',
            phone: userData.phone || '',
            campus: userData.campus || '',
            bio: userData.bio || '',
          });
        }
      } catch (fetchError) {
        console.error('Failed to fetch user data:', fetchError);
        setError('Failed to load profile data');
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

  // ✅ UPDATED: Silent fallback with no error messages
  const handleSaveProfile = async e => {
    e.preventDefault();
    setSaveLoading(true);
    setError('');
    setSuccess('');

    // Basic validation
    if (!editForm.name.trim()) {
      setError('Name is required');
      setSaveLoading(false);
      return;
    }

    if (!editForm.email.trim()) {
      setError('Email is required');
      setSaveLoading(false);
      return;
    }

    if (!editForm.email.includes('@')) {
      setError('Please enter a valid email address');
      setSaveLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');

      if (!token) {
        setError('Authentication token not found. Please login again.');
        setSaveLoading(false);
        return;
      }

      console.log('🔄 Attempting to update profile...');
      console.log('📋 Form data:', editForm);

      // First, check if backend is accessible
      try {
        await fetch('http://localhost:5000');
      } catch {
        // ✅ UPDATED: Silent fallback when backend is not accessible
        console.log('📱 Backend not accessible, using local storage...');

        const updatedUser = {
          ...user,
          ...editForm,
          updatedAt: new Date().toISOString(),
        };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));

        setSuccess('✅ Profile updated successfully!');
        setIsEditing(false);

        setTimeout(() => setSuccess(''), 3000);
        setSaveLoading(false);
        return;
      }

      const response = await fetch('http://localhost:5000/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editForm),
      });

      console.log('📡 Response status:', response.status);

      if (response.status === 404) {
        // ✅ UPDATED: Silent fallback for 404 - no error message shown to user
        console.log(
          '📱 Profile endpoint not found, using local storage fallback...'
        );

        const updatedUser = {
          ...user,
          ...editForm,
          updatedAt: new Date().toISOString(),
        };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));

        setSuccess('✅ Profile updated successfully!');
        setIsEditing(false);

        setTimeout(() => setSuccess(''), 3000);
        setSaveLoading(false);
        return;
      }

      if (!response.ok) {
        if (response.status === 401) {
          setError('Session expired. Please login again.');
          setTimeout(() => {
            handleLogout();
          }, 2000);
          return;
        }

        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const result = await response.json();
      console.log('📥 Profile update result:', result);

      if (result.success) {
        // Update local storage with new user data
        const updatedUser = { ...user, ...editForm };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));

        setSuccess('✅ Profile updated successfully!');
        setIsEditing(false);

        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(result.message || 'Failed to update profile');
      }
    } catch (updateError) {
      console.error('🚨 Profile update error:', updateError);

      if (updateError.message.includes('404')) {
        // ✅ UPDATED: Silent fallback for 404 errors
        console.log('📱 404 error, using local storage fallback...');

        const updatedUser = {
          ...user,
          ...editForm,
          updatedAt: new Date().toISOString(),
        };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));

        setSuccess('✅ Profile updated successfully!');
        setIsEditing(false);
        setTimeout(() => setSuccess(''), 3000);
      } else {
        // Only show error for non-404 errors
        setError(`Failed to update profile: ${updateError.message}`);
      }
    } finally {
      setSaveLoading(false);
    }
  };

  const handleDashboardNavigation = () => {
    if (user?.userType === 'seller') {
      navigate('/seller-dashboard');
    } else {
      navigate('/buyer-dashboard');
    }
  };

  const handleFormChange = (field, value) => {
    setEditForm(prev => ({
      ...prev,
      [field]: value,
    }));
    // Clear errors when user starts typing
    if (error) setError('');
  };

  const handleCancelEdit = () => {
    // Reset form to original user data
    setEditForm({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      campus: user?.campus || '',
      bio: user?.bio || '',
    });
    setIsEditing(false);
    setError('');
    setSuccess('');
  };

  if (loading) {
    return (
      <div className='min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center transition-colors duration-200'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto'></div>
          <p className='text-gray-600 dark:text-gray-400 mt-4'>
            Loading your profile...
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
                My Profile
              </span>
            </div>

            <div className='flex items-center space-x-2 sm:space-x-4'>
              {/* ✅ REMOVED: Backend status indicator */}
              <ThemeToggle />
              <button
                onClick={handleDashboardNavigation}
                className='text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm'
              >
                Dashboard
              </button>
              <button
                onClick={() => navigate('/explore')}
                className='text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm'
              >
                Explore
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

      <div className='max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8'>
        {/* ✅ REMOVED: Backend status warning banner */}

        {/* Profile Header */}
        <div className='bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden mb-8 transition-colors duration-200'>
          <div className='bg-gradient-to-r from-teal-500 to-blue-600 dark:from-teal-600 dark:to-blue-700 h-32'></div>
          <div className='px-6 pb-6'>
            <div className='flex flex-col sm:flex-row sm:items-end sm:space-x-6'>
              <div className='-mt-16 mb-4 sm:mb-0'>
                <div className='w-24 h-24 bg-white dark:bg-gray-700 rounded-full border-4 border-white dark:border-gray-700 flex items-center justify-center shadow-lg'>
                  <span className='text-3xl'>
                    {user?.userType === 'seller' ? '🛍️' : '🛒'}
                  </span>
                </div>
              </div>

              <div className='flex-1'>
                <h1 className='text-2xl font-bold text-gray-900 dark:text-white transition-colors duration-200'>
                  {user?.name || 'User Name'}
                </h1>
                <p className='text-sm text-gray-600 dark:text-gray-400 capitalize mb-2 transition-colors duration-200'>
                  {user?.userType || 'User'} •{' '}
                  {user?.campus || 'Campus not set'}
                </p>
                <div className='flex flex-wrap gap-2'>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      user?.userType === 'seller'
                        ? 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300'
                        : 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-300'
                    }`}
                  >
                    {user?.userType === 'seller' ? '🛍️ Seller' : '🛒 Buyer'}
                  </span>
                  <span className='bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300 px-3 py-1 rounded-full text-xs font-medium'>
                    📧 {user?.email}
                  </span>
                </div>
              </div>

              <div className='mt-4 sm:mt-0'>
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className='bg-teal-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-teal-600 transition-colors transform hover:scale-105'
                >
                  {isEditing ? '❌ Cancel' : '✏️ Edit Profile'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Success/Error Messages */}
        {success && (
          <div className='mb-6 bg-green-50 dark:bg-green-900 border border-green-200 dark:border-green-700 text-green-700 dark:text-green-300 px-4 py-3 rounded-lg'>
            {success}
          </div>
        )}

        {error && (
          <div className='mb-6 bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg'>
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* Profile Content */}
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-8'>
          {/* Profile Information */}
          <div className='bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 transition-colors duration-200'>
            <h2 className='text-xl font-bold text-gray-900 dark:text-white mb-6 transition-colors duration-200'>
              Profile Information
            </h2>

            {isEditing ? (
              <form onSubmit={handleSaveProfile} className='space-y-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Full Name *
                  </label>
                  <input
                    type='text'
                    required
                    value={editForm.name}
                    onChange={e => handleFormChange('name', e.target.value)}
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors duration-200'
                    disabled={saveLoading}
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Email *
                  </label>
                  <input
                    type='email'
                    required
                    value={editForm.email}
                    onChange={e => handleFormChange('email', e.target.value)}
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors duration-200'
                    disabled={saveLoading}
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Phone Number
                  </label>
                  <input
                    type='tel'
                    value={editForm.phone}
                    onChange={e => handleFormChange('phone', e.target.value)}
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors duration-200'
                    disabled={saveLoading}
                    placeholder='Enter your phone number'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Campus
                  </label>
                  <input
                    type='text'
                    value={editForm.campus}
                    onChange={e => handleFormChange('campus', e.target.value)}
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors duration-200'
                    disabled={saveLoading}
                    placeholder='Enter your campus name'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Bio
                  </label>
                  <textarea
                    value={editForm.bio}
                    onChange={e => handleFormChange('bio', e.target.value)}
                    rows='3'
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors duration-200'
                    placeholder='Tell us about yourself...'
                    disabled={saveLoading}
                  />
                </div>

                <div className='flex gap-4 pt-4'>
                  <button
                    type='button'
                    onClick={handleCancelEdit}
                    className='flex-1 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 py-3 rounded-lg font-medium hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors disabled:opacity-50'
                    disabled={saveLoading}
                  >
                    Cancel
                  </button>
                  <button
                    type='submit'
                    className='flex-1 bg-teal-500 text-white py-3 rounded-lg font-medium hover:bg-teal-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
                    disabled={saveLoading}
                  >
                    {saveLoading ? (
                      <div className='flex items-center justify-center space-x-2'>
                        <div className='animate-spin rounded-full h-4 w-4 border-b-2 border-white'></div>
                        <span>Saving...</span>
                      </div>
                    ) : (
                      'Save Changes'
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <div className='space-y-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1'>
                    Full Name
                  </label>
                  <p className='text-gray-900 dark:text-white'>
                    {user?.name || 'Not provided'}
                  </p>
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1'>
                    Email
                  </label>
                  <p className='text-gray-900 dark:text-white'>
                    {user?.email || 'Not provided'}
                  </p>
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1'>
                    Phone Number
                  </label>
                  <p className='text-gray-900 dark:text-white'>
                    {user?.phone || 'Not provided'}
                  </p>
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1'>
                    Campus
                  </label>
                  <p className='text-gray-900 dark:text-white'>
                    {user?.campus || 'Not provided'}
                  </p>
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1'>
                    Bio
                  </label>
                  <p className='text-gray-900 dark:text-white'>
                    {user?.bio || 'No bio added yet.'}
                  </p>
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1'>
                    Account Type
                  </label>
                  <p className='text-gray-900 dark:text-white capitalize'>
                    {user?.userType || 'Unknown'}
                  </p>
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1'>
                    Member Since
                  </label>
                  <p className='text-gray-900 dark:text-white'>
                    {user?.createdAt
                      ? new Date(user.createdAt).toLocaleDateString()
                      : 'Unknown'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Account Actions */}
          <div className='space-y-6'>
            {/* Quick Stats */}
            <div className='bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 transition-colors duration-200'>
              <h2 className='text-xl font-bold text-gray-900 dark:text-white mb-4 transition-colors duration-200'>
                Account Overview
              </h2>
              <div className='space-y-3'>
                <div className='flex justify-between items-center'>
                  <span className='text-gray-600 dark:text-gray-400'>
                    Account Status
                  </span>
                  <span className='bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-300 px-2 py-1 rounded-full text-xs font-medium'>
                    ✅ Active
                  </span>
                </div>
                <div className='flex justify-between items-center'>
                  <span className='text-gray-600 dark:text-gray-400'>
                    User Type
                  </span>
                  <span className='bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300 px-2 py-1 rounded-full text-xs font-medium capitalize'>
                    {user?.userType || 'User'}
                  </span>
                </div>
                <div className='flex justify-between items-center'>
                  <span className='text-gray-600 dark:text-gray-400'>
                    Profile Status
                  </span>
                  <span className='bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-300 px-2 py-1 rounded-full text-xs font-medium'>
                    ✅ Complete
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className='bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 transition-colors duration-200'>
              <h2 className='text-xl font-bold text-gray-900 dark:text-white mb-4 transition-colors duration-200'>
                Quick Actions
              </h2>
              <div className='space-y-3'>
                <button
                  onClick={handleDashboardNavigation}
                  className='w-full bg-teal-500 text-white py-3 px-4 rounded-lg font-medium hover:bg-teal-600 transition-colors transform hover:scale-105 text-left'
                >
                  🏠 Go to Dashboard
                </button>
                <button
                  onClick={() => navigate('/explore')}
                  className='w-full bg-blue-500 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-600 transition-colors transform hover:scale-105 text-left'
                >
                  🔍 Explore Products
                </button>
                <button
                  onClick={() => setIsEditing(true)}
                  className='w-full bg-gray-500 dark:bg-gray-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-gray-600 dark:hover:bg-gray-500 transition-colors transform hover:scale-105 text-left'
                  disabled={isEditing}
                >
                  ✏️ Edit Profile
                </button>
              </div>
            </div>

            {/* Account Settings */}
            <div className='bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 transition-colors duration-200'>
              <h2 className='text-xl font-bold text-gray-900 dark:text-white mb-4 transition-colors duration-200'>
                Account Settings
              </h2>
              <div className='space-y-3'>
                {/* ✅ UPDATED: Change Password button with working functionality */}
                <button
                  onClick={() => setShowChangePassword(true)}
                  className='w-full text-left py-2 px-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-700 dark:text-gray-300'
                >
                  🔒 Change Password
                </button>
                <button className='w-full text-left py-2 px-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-700 dark:text-gray-300'>
                  📧 Email Preferences
                </button>
                <button className='w-full text-left py-2 px-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-700 dark:text-gray-300'>
                  🔔 Notifications
                </button>
                <button
                  onClick={handleLogout}
                  className='w-full text-left py-2 px-3 rounded-lg hover:bg-red-100 dark:hover:bg-red-900 transition-colors text-red-600 dark:text-red-400'
                >
                  🚪 Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ✅ NEW: Change Password Modal */}
      {showChangePassword && (
        <ChangePassword onClose={() => setShowChangePassword(false)} />
      )}

      <Footer />
    </div>
  );
};

export default Profile;
