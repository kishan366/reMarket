import React, { useState } from 'react';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div className='min-h-screen flex items-center justify-center bg-gray-100'>
      <div className='bg-white rounded-2xl shadow-lg overflow-hidden flex w-full max-w-3xl'>
        {/* LEFT PANEL */}
        <div className='hidden md:flex flex-col justify-center bg-teal-500 w-1/2 p-10 relative'>
          <div className='absolute top-4 left-4 flex items-center'>
            <span className='bg-white rounded-full p-2 mr-2 text-teal-600'>
              <svg width='26' height='26' fill='none' viewBox='0 0 22 22'>
                <rect width='100%' height='100%' rx='6' fill='#14b8a6' />
              </svg>
            </span>
            <span className='font-bold text-white text-lg'>Re-Market</span>
          </div>
          <div className='flex flex-col items-center justify-center h-full'>
            {!isLogin ? (
              <>
                <h2 className='text-2xl font-bold text-white mb-2'>
                  Welcome Back!
                </h2>
                <p className='text-white mb-8 text-center max-w-xs'>
                  To keep connected with us please login with your personal info
                </p>
                <button
                  className='border border-white text-white px-8 py-2 rounded-full font-medium hover:bg-teal-600 transition'
                  onClick={() => setIsLogin(true)}
                >
                  SIGN IN
                </button>
              </>
            ) : (
              <>
                <h2 className='text-2xl font-bold text-white mb-2'>
                  Hello, Friend!
                </h2>
                <p className='text-white mb-8 text-center max-w-xs'>
                  Enter your personal details and start your journey with us
                </p>
                <button
                  className='border border-white text-white px-8 py-2 rounded-full font-medium hover:bg-teal-600 transition'
                  onClick={() => setIsLogin(false)}
                >
                  SIGN UP
                </button>
              </>
            )}
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className='flex-1 flex flex-col justify-center p-8 md:p-14 bg-white'>
          {isLogin ? (
            <LoginForm switchToRegister={() => setIsLogin(false)} />
          ) : (
            <RegisterForm switchToLogin={() => setIsLogin(true)} />
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
