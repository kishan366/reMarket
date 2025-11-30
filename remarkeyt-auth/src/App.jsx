import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ThemeProvider from './contexts/ThemeContext';
import HomePage from './pages/HomePage';
import AuthPage from './components/auth/AuthPage';
import AllProducts from './pages/AllProducts';
import BuyerDashboard from './pages/BuyerDashboard';
import SellerDashboard from './pages/SellerDashboard';
import Profile from './pages/Profile';
import ProtectedRoute from './components/ProtectedRoute';
import HelpCenter from './pages/HelpCenter';
import Feedback from './pages/Feedback';
import AdminDashboard from './pages/AdminDashboard';

import './index.css';

function App() {
  return (
    <ThemeProvider>
      <Router>
        <div className='App min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-colors duration-200'>
          <Routes>
            <Route path='/help-center' element={<HelpCenter />} />
            <Route path='/feedback' element={<Feedback />} />
            {/* Public Routes */}
            <Route path='/' element={<HomePage />} />
            <Route path='/auth' element={<AuthPage />} />
            <Route path='/explore' element={<AllProducts />} />

            {/* Protected Routes for Buyers */}
            <Route
              path='/buyer-dashboard'
              element={
                <ProtectedRoute requiredUserType='buyer'>
                  <BuyerDashboard />
                </ProtectedRoute>
              }
            />

            {/* Protected Routes for Sellers */}
            <Route
              path='/seller-dashboard'
              element={
                <ProtectedRoute requiredUserType='seller'>
                  <SellerDashboard />
                </ProtectedRoute>
              }
            />

            {/* Protected Profile Route (Both Users) */}
            <Route
              path='/profile'
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />

            <Route
              path='/admin'
              element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            {/* Fallback Route - Redirect to Home */}
            <Route path='*' element={<HomePage />} />
          </Routes>
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;
