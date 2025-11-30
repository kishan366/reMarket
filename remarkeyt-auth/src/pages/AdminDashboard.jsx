import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [feedbacks, setFeedbacks] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalBuyers: 0,
    totalSellers: 0,
    totalFeedbacks: 0,
    pendingFeedbacks: 0,
    avgRating: 0,
  });
  const [loading, setLoading] = useState(false);

  // Fetch data based on active tab
  useEffect(() => {
    if (activeTab === 'feedbacks') {
      fetchFeedbacks();
    } else if (activeTab === 'users') {
      fetchUsers();
    } else if (activeTab === 'overview') {
      fetchStats();
    }
  }, [activeTab]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/admin/stats', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFeedbacks = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/feedback/all', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        setFeedbacks(data.feedbacks);
      }
    } catch (error) {
      console.error('Failed to fetch feedbacks:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/admin/users', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        setUsers(data.users);
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateFeedbackStatus = async (id, status) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/feedback/${id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      if (response.ok) {
        fetchFeedbacks();
        alert(`Feedback marked as ${status}`);
      }
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/auth');
  };

  return (
    <div className='min-h-screen bg-gray-100'>
      {/* Header */}
      <div className='bg-teal-600 text-white shadow-lg'>
        <div className='max-w-7xl mx-auto px-4 py-4'>
          <div className='flex justify-between items-center'>
            <div>
              <h1 className='text-2xl font-bold'>Re-Market Admin Panel</h1>
              <p className='text-teal-100 text-sm'>Manage your marketplace</p>
            </div>
            <button
              onClick={handleLogout}
              className='bg-teal-700 hover:bg-teal-800 px-4 py-2 rounded-lg transition'
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className='bg-white shadow'>
        <div className='max-w-7xl mx-auto px-4'>
          <div className='flex space-x-8'>
            {[
              { id: 'overview', name: 'Overview', icon: '📊' },
              { id: 'feedbacks', name: 'Feedbacks', icon: '💬' },
              { id: 'users', name: 'Users', icon: '👥' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-2 border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-teal-500 text-teal-600 font-semibold'
                    : 'border-transparent text-gray-600 hover:text-teal-600'
                }`}
              >
                <span className='mr-2'>{tab.icon}</span>
                {tab.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className='max-w-7xl mx-auto px-4 py-8'>
        {loading ? (
          <div className='text-center py-12'>
            <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto'></div>
            <p className='text-gray-600 mt-4'>Loading...</p>
          </div>
        ) : (
          <>
            {activeTab === 'overview' && <OverviewTab stats={stats} />}
            {activeTab === 'feedbacks' && (
              <FeedbacksTab
                feedbacks={feedbacks}
                onStatusUpdate={updateFeedbackStatus}
              />
            )}
            {activeTab === 'users' && <UsersTab users={users} />}
          </>
        )}
      </div>
    </div>
  );
};

// Overview Tab Component
const OverviewTab = ({ stats }) => {
  const statCards = [
    {
      label: 'Total Users',
      value: stats.totalUsers,
      icon: '👥',
      color: 'blue',
    },
    {
      label: 'Total Buyers',
      value: stats.totalBuyers,
      icon: '🛒',
      color: 'green',
    },
    {
      label: 'Total Sellers',
      value: stats.totalSellers,
      icon: '🛍️',
      color: 'purple',
    },
    {
      label: 'Total Feedbacks',
      value: stats.totalFeedbacks,
      icon: '💬',
      color: 'yellow',
    },
    {
      label: 'Pending Feedbacks',
      value: stats.pendingFeedbacks,
      icon: '⏳',
      color: 'red',
    },
    {
      label: 'Average Rating',
      value: stats.avgRating.toFixed(1),
      icon: '⭐',
      color: 'orange',
    },
  ];

  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    green: 'bg-green-50 text-green-600 border-green-200',
    purple: 'bg-purple-50 text-purple-600 border-purple-200',
    yellow: 'bg-yellow-50 text-yellow-600 border-yellow-200',
    red: 'bg-red-50 text-red-600 border-red-200',
    orange: 'bg-orange-50 text-orange-600 border-orange-200',
  };

  return (
    <div>
      <h2 className='text-2xl font-bold text-gray-800 mb-6'>
        Dashboard Overview
      </h2>
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
        {statCards.map((stat, index) => (
          <div
            key={index}
            className={`p-6 rounded-lg border-2 ${colorClasses[stat.color]}`}
          >
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-sm font-medium opacity-75'>{stat.label}</p>
                <p className='text-3xl font-bold mt-2'>{stat.value}</p>
              </div>
              <div className='text-4xl'>{stat.icon}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Feedbacks Tab Component
const FeedbacksTab = ({ feedbacks, onStatusUpdate }) => {
  const [filter, setFilter] = useState('all');

  const filteredFeedbacks = feedbacks.filter(
    f => filter === 'all' || f.status === filter
  );

  const getCategoryBadge = category => {
    const badges = {
      general: { bg: 'bg-gray-100', text: 'text-gray-700', icon: '💬' },
      bug: { bg: 'bg-red-100', text: 'text-red-700', icon: '🐛' },
      feature: { bg: 'bg-blue-100', text: 'text-blue-700', icon: '✨' },
      improvement: { bg: 'bg-green-100', text: 'text-green-700', icon: '📈' },
      compliment: { bg: 'bg-yellow-100', text: 'text-yellow-700', icon: '🎉' },
      complaint: { bg: 'bg-red-100', text: 'text-red-700', icon: '😞' },
    };
    const badge = badges[category] || badges.general;
    return (
      <span
        className={`px-2 py-1 rounded-full text-xs font-medium ${badge.bg} ${badge.text}`}
      >
        {badge.icon} {category}
      </span>
    );
  };

  return (
    <div>
      <div className='flex justify-between items-center mb-6'>
        <h2 className='text-2xl font-bold text-gray-800'>User Feedbacks</h2>
        <div className='flex gap-2'>
          {['all', 'pending', 'reviewed', 'resolved'].map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                filter === status
                  ? 'bg-teal-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className='space-y-4'>
        {filteredFeedbacks.length === 0 ? (
          <div className='text-center py-12 bg-white rounded-lg'>
            <p className='text-gray-500'>No feedbacks found</p>
          </div>
        ) : (
          filteredFeedbacks.map(feedback => (
            <div key={feedback.id} className='bg-white rounded-lg shadow p-6'>
              <div className='flex justify-between items-start mb-4'>
                <div>
                  <h3 className='font-semibold text-lg'>{feedback.name}</h3>
                  <p className='text-sm text-gray-600'>{feedback.email}</p>
                </div>
                <div className='flex flex-col items-end gap-2'>
                  {getCategoryBadge(feedback.category)}
                  <div className='flex'>
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className='text-yellow-400'>
                        {i < feedback.rating ? '⭐' : '☆'}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <p className='text-gray-700 mb-4'>{feedback.message}</p>

              <div className='flex justify-between items-center pt-4 border-t'>
                <p className='text-sm text-gray-500'>
                  {new Date(feedback.createdAt).toLocaleDateString()} • Status:{' '}
                  <span className='font-semibold'>{feedback.status}</span>
                </p>
                <div className='flex gap-2'>
                  {feedback.status !== 'reviewed' && (
                    <button
                      onClick={() => onStatusUpdate(feedback.id, 'reviewed')}
                      className='px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600'
                    >
                      Mark Reviewed
                    </button>
                  )}
                  {feedback.status !== 'resolved' && (
                    <button
                      onClick={() => onStatusUpdate(feedback.id, 'resolved')}
                      className='px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600'
                    >
                      Mark Resolved
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// Users Tab Component
const UsersTab = ({ users }) => {
  return (
    <div>
      <h2 className='text-2xl font-bold text-gray-800 mb-6'>
        Registered Users
      </h2>
      <div className='bg-white rounded-lg shadow overflow-hidden'>
        <table className='min-w-full divide-y divide-gray-200'>
          <thead className='bg-gray-50'>
            <tr>
              <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                Name
              </th>
              <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                Email
              </th>
              <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                Type
              </th>
              <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                Campus
              </th>
              <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                Joined
              </th>
            </tr>
          </thead>
          <tbody className='bg-white divide-y divide-gray-200'>
            {users.map(user => (
              <tr key={user.id}>
                <td className='px-6 py-4 whitespace-nowrap'>{user.name}</td>
                <td className='px-6 py-4 whitespace-nowrap text-sm text-gray-600'>
                  {user.email}
                </td>
                <td className='px-6 py-4 whitespace-nowrap'>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      user.userType === 'seller'
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {user.userType}
                  </span>
                </td>
                <td className='px-6 py-4 whitespace-nowrap text-sm'>
                  {user.campus || 'N/A'}
                </td>
                <td className='px-6 py-4 whitespace-nowrap text-sm text-gray-600'>
                  {new Date(user.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;
