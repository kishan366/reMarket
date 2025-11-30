import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, requiredUserType }) => {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  const isAuthenticated = localStorage.getItem('isAuthenticated');

  // ✅ Parse user object from localStorage
  let user = null;
  try {
    user = JSON.parse(userStr || '{}');
  } catch (error) {
    console.error('❌ Failed to parse user data:', error);
    localStorage.clear();
    return <Navigate to='/auth' replace />;
  }

  // ✅ Extract userType from the user object
  const userType = user?.userType;

  console.log('==========================================');
  console.log('🔐 PROTECTED ROUTE CHECK');
  console.log('Token exists:', !!token);
  console.log('Is Authenticated:', isAuthenticated);
  console.log('User object:', user);
  console.log('UserType from user object:', userType);
  console.log('Required UserType:', requiredUserType);
  console.log('==========================================');

  // Check if user is authenticated
  if (!token || !isAuthenticated || !user || !user.id) {
    console.log('🚫 Access denied: User not authenticated');
    localStorage.clear();
    return <Navigate to='/auth' replace />;
  }

  // Check if specific user type is required
  if (requiredUserType) {
    // ✅ Normalize both strings for comparison
    const normalizedUserType = String(userType || '')
      .toLowerCase()
      .trim();
    const normalizedRequiredType = String(requiredUserType || '')
      .toLowerCase()
      .trim();

    console.log('Normalized UserType:', normalizedUserType);
    console.log('Normalized Required Type:', normalizedRequiredType);

    if (normalizedUserType !== normalizedRequiredType) {
      console.log(
        `🚫 Access denied: Required ${normalizedRequiredType}, but user is ${normalizedUserType}`
      );

      // Redirect to appropriate dashboard based on actual user type
      if (normalizedUserType === 'seller') {
        return <Navigate to='/seller-dashboard' replace />;
      } else if (normalizedUserType === 'buyer') {
        return <Navigate to='/buyer-dashboard' replace />;
      } else {
        // If userType is invalid, redirect to auth
        localStorage.clear();
        return <Navigate to='/auth' replace />;
      }
    }
  }

  console.log(`✅ Access granted: User authenticated as ${userType}`);
  return children;
};

export default ProtectedRoute;
