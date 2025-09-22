export interface StravaActivity {
    id: number;
    stravaId: number;
    name: string;
    distance: number;
    movingTime: number;
    startDate: string;
    averageSpeed: number;
    elevationGain: number;
    summaryPolyline?: string;
  }
  
  export interface DashboardStats {
    totalRuns: number;
    totalDistance: number;
    avgWeeklyDistance: number;
    bestPace: string;
    thisMonthDistance: number;
  }
  
  export interface DashboardData {
    stats: DashboardStats;
    recentActivities: StravaActivity[];
    monthlyTotals: Array<{ month: string; distance: number; runs: number }>;
  }