import React from 'react';
import type { DashboardStats } from '../types/strava';

interface Props {
  stats: DashboardStats;
}

const StatsGrid: React.FC<Props> = ({ stats }) => {
  const statCards = [
    { 
      title: 'Total Runs', 
      value: stats.totalRuns.toString(),
      color: 'bg-blue-500',
      icon: '🏃'
    },
    { 
      title: 'Total Distance', 
      value: `${(stats.totalDistance / 1000).toFixed(1)} km`,
      color: 'bg-green-500',
      icon: '⭐'
    },
    { 
      title: 'This Month', 
      value: `${(stats.thisMonthDistance / 1000).toFixed(1)} km`,
      color: 'bg-purple-500',
      icon: '📅'
    },
    { 
      title: 'Best Pace', 
      value: stats.bestPace,
      color: 'bg-orange-500',
      icon: '🥇'
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {statCards.map((stat) => (
        <div key={stat.title} className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
          <div className={`${stat.color} p-4 text-white`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">{stat.title}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
              </div>
              <div className="text-2xl">{stat.icon}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsGrid;