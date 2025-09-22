import React, { useState } from 'react';
import type { StravaActivity } from '../types/strava';
import { format } from 'date-fns';

interface Props {
  activities: StravaActivity[];
}

// Add this polyline decoder function
const decodePolyline = (encoded: string): Array<[number, number]> => {
  const points: Array<[number, number]> = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  while (index < encoded.length) {
    let shift = 0;
    let result = 0;
    let byte: number;

    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);

    const deltaLat = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
    lat += deltaLat;

    shift = 0;
    result = 0;

    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);

    const deltaLng = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
    lng += deltaLng;

    points.push([lat / 1e5, lng / 1e5]);
  }

  return points;
};

const RecentActivities: React.FC<Props> = ({ activities }) => {
  const [expandedActivity, setExpandedActivity] = useState<number | null>(null);

  const formatPace = (movingTime: number, distance: number): string => {
    const distanceKm = distance / 1000;
    const paceSecondsPerKm = movingTime / distanceKm;
    const minutes = Math.floor(paceSecondsPerKm / 60);
    const seconds = Math.floor(paceSecondsPerKm % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  };

  const toggleExpanded = (activityId: number) => {
    setExpandedActivity(expandedActivity === activityId ? null : activityId);
  };

  return (
    <div className="bg-gray-700 rounded-xl shadow-lg border border-gray-600 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-600">
        <h2 className="text-2xl font-bold text-gray-100">Recent Activities</h2>
      </div>
      
      <div className="p-6 bg-gray-700">
        <div className="grid gap-4">
          {activities.map((activity) => (
            <div key={activity.id} className="bg-gray-600 rounded-lg border border-gray-500 overflow-hidden">
              <div 
                className="p-6 hover:bg-gray-500 transition-colors cursor-pointer"
                onClick={() => toggleExpanded(activity.id)}
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                      <h3 className="font-semibold text-gray-100 text-lg">{activity.name}</h3>
                      <span className="text-sm text-gray-400 ml-auto sm:ml-0">
                        {format(new Date(activity.startDate), 'MMM d, yyyy')}
                      </span>
                      <div className="text-gray-400">
                        {expandedActivity === activity.id ? '▼' : '▶'}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-400">
                          {(activity.distance / 1000).toFixed(2)}
                        </div>
                        <div className="text-sm text-gray-400 font-medium">KM</div>
                      </div>
                      
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-400">
                          {formatDuration(activity.movingTime)}
                        </div>
                        <div className="text-sm text-gray-400 font-medium">TIME</div>
                      </div>
                      
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-400">
                          {formatPace(activity.movingTime, activity.distance)}
                        </div>
                        <div className="text-sm text-gray-400 font-medium">/KM</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Expanded Map Section */}
              {expandedActivity === activity.id && (
                <div className="border-t border-gray-500 bg-gray-650 p-6">
                  <div className="bg-gray-800 rounded-lg p-4">
                    <h4 className="text-lg font-semibold text-gray-100 mb-3">Route Map</h4>
                    <div className="bg-gray-900 rounded-lg h-64 overflow-hidden">
                      <PolylineMap 
                        polyline={activity.summaryPolyline || ''} 
                        activityName={activity.name}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Refined polyline map component
const PolylineMap: React.FC<{ polyline: string; activityName: string }> = ({ polyline, activityName }) => {
  if (!polyline) {
    return (
      <div className="text-gray-400 text-center flex flex-col items-center justify-center h-full">
        <div className="text-4xl mb-2">🗺️</div>
        <div>No map data available</div>
      </div>
    );
  }

  try {
    const points = decodePolyline(polyline);
    
    if (points.length === 0) {
      return (
        <div className="text-gray-400 text-center flex flex-col items-center justify-center h-full">
          <div className="text-4xl mb-2">🛤️</div>
          <div>Unable to decode route</div>
        </div>
      );
    }

    // Calculate bounds
    const lats = points.map(p => p[0]);
    const lngs = points.map(p => p[1]);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    
    // Add padding
    const latRange = maxLat - minLat;
    const lngRange = maxLng - minLng;
    const padding = 0.05; // Reduced padding
    
    const viewBoxMinLat = minLat - latRange * padding;
    const viewBoxMaxLat = maxLat + latRange * padding;
    const viewBoxMinLng = minLng - lngRange * padding;
    const viewBoxMaxLng = maxLng + lngRange * padding;
    
    const viewBoxWidth = viewBoxMaxLng - viewBoxMinLng;
    const viewBoxHeight = viewBoxMaxLat - viewBoxMinLat;
    
    // Convert to SVG coordinates (flip latitude for SVG)
    const svgPoints = points.map(([lat, lng]) => [
      lng - viewBoxMinLng,
      viewBoxMaxLat - lat
    ]);
    
    const pathData = svgPoints
      .map(([x, y], index) => `${index === 0 ? 'M' : 'L'} ${x.toFixed(6)} ${y.toFixed(6)}`)
      .join(' ');

    // Calculate appropriate stroke width (much thinner)
    const strokeWidth = Math.max(viewBoxWidth, viewBoxHeight) / 1000; // Much thinner line

    return (
      <div className="w-full h-full bg-gray-900 rounded relative overflow-hidden">
        <svg 
          className="w-full h-full"
          viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Simple background */}
          <rect width="100%" height="100%" fill="#111827" />
          
          {/* Subtle grid lines */}
          <defs>
            <pattern id="smallGrid" width={viewBoxWidth/20} height={viewBoxHeight/20} patternUnits="userSpaceOnUse">
              <path d={`M ${viewBoxWidth/20} 0 L 0 0 0 ${viewBoxHeight/20}`} fill="none" stroke="#374151" strokeWidth={strokeWidth/2} opacity="0.3"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#smallGrid)" />
          
          {/* Route path - much thinner */}
          <path
            d={pathData}
            fill="none"
            stroke="#3b82f6"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.8"
          />
          
          {/* Start point - smaller */}
          <circle
            cx={svgPoints[0][0]}
            cy={svgPoints[0][1]}
            r={strokeWidth * 3}
            fill="#10b981"
          />
          
          {/* End point - smaller */}
          <circle
            cx={svgPoints[svgPoints.length - 1][0]}
            cy={svgPoints[svgPoints.length - 1][1]}
            r={strokeWidth * 3}
            fill="#ef4444"
          />
        </svg>
        
        {/* Cleaner legend */}
        <div className="absolute bottom-2 left-2 text-xs text-gray-400 bg-gray-800 bg-opacity-75 rounded px-2 py-1">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Start</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              <span>End</span>
            </div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    return (
      <div className="text-gray-400 text-center flex flex-col items-center justify-center h-full">
        <div className="text-4xl mb-2">⚠️</div>
        <div>Error rendering map</div>
      </div>
    );
  }
};

export default RecentActivities;