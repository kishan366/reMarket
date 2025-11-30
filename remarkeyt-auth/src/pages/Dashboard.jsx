import React from 'react';

const Dashboard = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">ReMarket Dashboard</h1>
        <div className="bg-white rounded-lg shadow-lg p-6">
          <p className="text-gray-600">
            🎉 Authentication successful! This is where your marketplace dashboard will go.
          </p>
          <p className="text-sm text-gray-500 mt-4">
            Next steps: MongoDB integration, product listings, user profiles...
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
