import React from 'react';
import { useTheme } from '../hooks/useTheme';

const ThemeToggle = ({ className = "" }) => {
  const { isDarkMode, toggleTheme, isLoading } = useTheme();

  if (isLoading) {
    return (
      <div className={`w-12 h-6 bg-gray-300 rounded-full animate-pulse ${className}`}></div>
    );
  }

  return (
    <button
      onClick={toggleTheme}
      className={`relative flex h-6 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
        isDarkMode ? 'bg-primary-600' : 'bg-gray-200'
      } ${className}`}
      role="switch"
      aria-checked={isDarkMode}
      aria-label={`Switch to ${isDarkMode ? 'light' : 'dark'} mode`}
    >
      <span
        className={`pointer-events-none flex h-5 w-5 rounded-full bg-white shadow-lg transform ring-0 transition duration-200 ease-in-out items-center justify-center ${
          isDarkMode ? 'translate-x-6' : 'translate-x-0'
        }`}
      >
        {isDarkMode ? (
          <span className="text-xs">🌙</span>
        ) : (
          <span className="text-xs">☀️</span>
        )}
      </span>
    </button>
  );
};

export default ThemeToggle;
