import React, { useState, useEffect } from 'react';
// import { useTheme } from '../hooks/useTheme';

const ChangePassword = ({ onClose }) => {
//   const { isDarkMode } = useTheme();
  const [step, setStep] = useState(1); // 1: Choose method, 2: Send OTP, 3: Verify OTP, 4: Change Password
  const [method, setMethod] = useState(''); // 'email' or 'sms'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [countdown, setCountdown] = useState(0);
  
  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    otp: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Get user data
  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user'));
    if (userData) {
      setFormData(prev => ({
        ...prev,
        email: userData.email || '',
        phone: userData.phone || ''
      }));
    }
  }, []);

  // OTP countdown timer
  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleSendOTP = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const endpoint = method === 'email' ? 'send-email-otp' : 'send-sms-otp';
      const payload = method === 'email' 
        ? { email: formData.email }
        : { phone: formData.phone };

      const response = await fetch(`http://localhost:5000/api/auth/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setSuccess(`✅ OTP sent to your ${method === 'email' ? 'email' : 'phone'}!`);
        setStep(3);
        setCountdown(300); // 5 minutes
      } else {
        setError(result.message || `Failed to send OTP to ${method}`);
      }
    } catch (err) {
      console.error('Send OTP error:', err);
      setError('Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    setLoading(true);
    setError('');

    if (!formData.otp || formData.otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/auth/verify-password-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          otp: formData.otp,
          method: method
        })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setSuccess('✅ OTP verified successfully!');
        setStep(4);
      } else {
        setError(result.message || 'Invalid or expired OTP');
      }
    } catch (err) {
      console.error('Verify OTP error:', err);
      setError('Failed to verify OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    setLoading(true);
    setError('');

    // Validation
    if (!formData.currentPassword) {
      setError('Please enter your current password');
      setLoading(false);
      return;
    }

    if (!formData.newPassword || formData.newPassword.length < 6) {
      setError('New password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError('New passwords do not match');
      setLoading(false);
      return;
    }

    if (formData.currentPassword === formData.newPassword) {
      setError('New password must be different from current password');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
          otpToken: formData.otp // OTP verification token
        })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setSuccess('🎉 Password changed successfully!');
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        setError(result.message || 'Failed to change password');
      }
    } catch (err) {
      console.error('Change password error:', err);
      setError('Failed to change password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    if (error) setError('');
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getPasswordStrength = (password) => {
    if (password.length < 6) return { strength: 'weak', color: 'red', text: 'Too short' };
    if (password.length < 8) return { strength: 'fair', color: 'orange', text: 'Fair' };
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) return { strength: 'good', color: 'yellow', text: 'Good' };
    return { strength: 'strong', color: 'green', text: 'Strong' };
  };

  const passwordStrength = getPasswordStrength(formData.newPassword);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full max-h-screen overflow-y-auto transition-colors duration-200">
        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">🔒 Change Password</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
          >
            <span className="text-xl text-gray-500 dark:text-gray-400">✕</span>
          </button>
        </div>

        <div className="p-6">
          {/* Success/Error Messages */}
          {success && (
            <div className="mb-4 bg-green-50 dark:bg-green-900 border border-green-200 dark:border-green-700 text-green-700 dark:text-green-300 px-4 py-3 rounded-lg text-sm">
              {success}
            </div>
          )}

          {error && (
            <div className="mb-4 bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Step 1: Choose Verification Method */}
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                Choose verification method:
              </h3>
              
              <div className="space-y-3">
                <button
                  onClick={() => {
                    setMethod('email');
                    setStep(2);
                  }}
                  className="w-full p-4 border border-gray-300 dark:border-gray-600 rounded-lg hover:border-teal-500 hover:bg-teal-50 dark:hover:bg-teal-900 transition-colors text-left"
                  disabled={!formData.email}
                >
                  <div className="flex items-center">
                    <span className="text-2xl mr-3">📧</span>
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">Email Verification</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {formData.email || 'No email available'}
                      </div>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setMethod('sms');
                    setStep(2);
                  }}
                  className="w-full p-4 border border-gray-300 dark:border-gray-600 rounded-lg hover:border-teal-500 hover:bg-teal-50 dark:hover:bg-teal-900 transition-colors text-left"
                  disabled={!formData.phone}
                >
                  <div className="flex items-center">
                    <span className="text-2xl mr-3">📱</span>
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">SMS Verification</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {formData.phone || 'No phone number available'}
                      </div>
                    </div>
                  </div>
                </button>
              </div>

              {(!formData.email && !formData.phone) && (
                <div className="text-center text-gray-500 dark:text-gray-400 text-sm mt-4">
                  Please update your email or phone number in profile settings first.
                </div>
              )}
            </div>
          )}

          {/* Step 2: Confirm and Send OTP */}
          {step === 2 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                Send OTP via {method === 'email' ? 'Email' : 'SMS'}
              </h3>
              
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                <div className="flex items-center">
                  <span className="text-2xl mr-3">
                    {method === 'email' ? '📧' : '📱'}
                  </span>
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">
                      {method === 'email' ? 'Email Address' : 'Phone Number'}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {method === 'email' ? formData.email : formData.phone}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 py-3 rounded-lg font-medium hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors"
                  disabled={loading}
                >
                  Back
                </button>
                <button
                  onClick={handleSendOTP}
                  className="flex-1 bg-teal-500 text-white py-3 rounded-lg font-medium hover:bg-teal-600 transition-colors disabled:opacity-50"
                  disabled={loading}
                >
                  {loading ? 'Sending...' : 'Send OTP'}
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Verify OTP */}
          {step === 3 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                Enter OTP
              </h3>
              
              <div className="text-center mb-4">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  OTP sent to {method === 'email' ? formData.email : formData.phone}
                </div>
                {countdown > 0 && (
                  <div className="text-sm text-teal-600 dark:text-teal-400">
                    Time remaining: {formatTime(countdown)}
                  </div>
                )}
              </div>

              <div>
                <input
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={formData.otp}
                  onChange={(e) => handleInputChange('otp', e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-center text-lg font-mono bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors duration-200"
                  maxLength="6"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleSendOTP}
                  className="flex-1 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 py-3 rounded-lg font-medium hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors disabled:opacity-50"
                  disabled={loading || countdown > 240} // Allow resend in last minute
                >
                  {countdown > 240 ? `Resend in ${formatTime(countdown - 240)}` : 'Resend OTP'}
                </button>
                <button
                  onClick={handleVerifyOTP}
                  className="flex-1 bg-teal-500 text-white py-3 rounded-lg font-medium hover:bg-teal-600 transition-colors disabled:opacity-50"
                  disabled={loading || formData.otp.length !== 6}
                >
                  {loading ? 'Verifying...' : 'Verify OTP'}
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Change Password */}
          {step === 4 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                Set New Password
              </h3>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  value={formData.currentPassword}
                  onChange={(e) => handleInputChange('currentPassword', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors duration-200"
                  placeholder="Enter current password"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  value={formData.newPassword}
                  onChange={(e) => handleInputChange('newPassword', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors duration-200"
                  placeholder="Enter new password"
                />
                {formData.newPassword && (
                  <div className="mt-1 text-xs">
                    Password strength: 
                    <span className={`ml-1 font-medium text-${passwordStrength.color}-600`}>
                      {passwordStrength.text}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors duration-200"
                  placeholder="Confirm new password"
                />
                {formData.confirmPassword && formData.newPassword !== formData.confirmPassword && (
                  <div className="mt-1 text-xs text-red-600 dark:text-red-400">
                    Passwords do not match
                  </div>
                )}
              </div>

              <button
                onClick={handleChangePassword}
                className="w-full bg-teal-500 text-white py-3 rounded-lg font-medium hover:bg-teal-600 transition-colors disabled:opacity-50"
                disabled={loading || !formData.currentPassword || !formData.newPassword || formData.newPassword !== formData.confirmPassword}
              >
                {loading ? 'Changing Password...' : 'Change Password'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;
