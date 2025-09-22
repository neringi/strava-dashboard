import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function getDashboardData() {
  try {
    const thisYear = new Date().getFullYear();
    const startOfYear = new Date(`${thisYear}-01-01`);
    const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

    // Get recent activities
    const recentActivities = await prisma.activity.findMany({
      orderBy: { startDate: 'desc' },
      take: 20,
    });

    // Calculate stats
    const totalRuns = await prisma.activity.count({
      where: { startDate: { gte: startOfYear } }
    });

    const yearStats = await prisma.activity.aggregate({
      where: { startDate: { gte: startOfYear } },
      _sum: { distance: true },
      _avg: { averageSpeed: true },
    });

    const monthStats = await prisma.activity.aggregate({
      where: { startDate: { gte: startOfMonth } },
      _sum: { distance: true },
    });

    // Get monthly totals for chart
    const monthlyData = await prisma.$queryRaw`
      SELECT 
        strftime('%Y-%m', startDate) as month,
        COUNT(*) as runs,
        ROUND(SUM(distance) / 1000, 2) as distance
      FROM Activity 
      WHERE startDate >= date('now', '-12 months')
      GROUP BY strftime('%Y-%m', startDate)
      ORDER BY month ASC
    ` as Array<{ month: string; runs: bigint; distance: number }>;

    // Calculate best pace (fastest run this year)
    const fastestRun = await prisma.activity.findFirst({
      where: { 
        startDate: { gte: startOfYear },
        distance: { gt: 1000 } // At least 1km
      },
      orderBy: {
        averageSpeed: 'desc'
      }
    });

    const bestPace = fastestRun 
      ? formatPace(fastestRun.movingTime, fastestRun.distance)
      : 'N/A';

    return {
      stats: {
        totalRuns,
        totalDistance: yearStats._sum.distance || 0,
        avgWeeklyDistance: Math.round((yearStats._sum.distance || 0) / 1000 / 52 * 10) / 10,
        bestPace,
        thisMonthDistance: monthStats._sum.distance || 0,
      },
      recentActivities: recentActivities.map(activity => ({
        ...activity,
        stravaId: Number(activity.stravaId), // Convert BigInt to number for JSON
      })),
      monthlyTotals: monthlyData.map(item => ({
        month: item.month,
        runs: Number(item.runs),
        distance: item.distance,
      })),
    };
  } catch (error) {
    console.error('Dashboard data error:', error);
    throw error;
  }
}

function formatPace(movingTimeSeconds: number, distanceMeters: number): string {
  const distanceKm = distanceMeters / 1000;
  const paceSecondsPerKm = movingTimeSeconds / distanceKm;
  const minutes = Math.floor(paceSecondsPerKm / 60);
  const seconds = Math.floor(paceSecondsPerKm % 60);
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}