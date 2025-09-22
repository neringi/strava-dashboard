import React from 'react';
import { useStravaData, useSyncStrava } from '../hooks/useStrava';
import StatsGrid from './StatsGrid';
import RecentActivities from './RecentActivities';

const Dashboard: React.FC = () => {
  const { data, isLoading, error } = useStravaData();
  const syncMutation = useSyncStrava();

  const handleSync = () => {
    syncMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
        <div className="bg-gray-800 rounded-xl shadow-lg p-8 text-center border border-gray-700">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <div className="text-lg text-gray-100">Loading your running data...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
        <div className="bg-gray-800 rounded-xl shadow-lg p-8 max-w-md text-center border border-gray-700">
          <div className="text-red-400">
            <div className="text-4xl mb-4">⚠️</div>
            <div className="font-semibold mb-2">Error loading dashboard</div>
            <div className="text-sm text-gray-400">{error.message}</div>
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
        <div className="bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-700">
          <div className="text-gray-400">No data available</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="container mx-auto px-4 py-4 max-w-4xl">
        <div className="bg-gray-800 shadow-2xl border border-gray-700 rounded-xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-white">
                  My Running Dashboard
                </h1>
                <p className="text-blue-100 mt-1">Tracking my running progress one kilometer at a time.</p>
              </div>
              <button
                onClick={handleSync}
                disabled={syncMutation.isPending}
                className="bg-white text-blue-600 px-6 py-3 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed font-semibold shadow-md transition-colors"
              >
                {syncMutation.isPending ? (
                  <span className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                    Syncing...
                  </span>
                ) : (
                  'Sync with Strava'
                )}
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="px-4 sm:px-6 lg:px-8 py-8 bg-gray-800">
            <StatsGrid stats={data.stats} />
            <RecentActivities activities={data.recentActivities} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;