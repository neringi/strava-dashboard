import fetch from 'node-fetch';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function syncStravaData() {
  try {
    console.log('🔄 Starting Strava sync...');
    console.log('Environment check:', {
      hasClientId: !!process.env.STRAVA_CLIENT_ID,
      hasSecret: !!process.env.STRAVA_CLIENT_SECRET,
      hasRefresh: !!process.env.STRAVA_REFRESH_TOKEN
    });

    // Refresh access token
    console.log('📡 Requesting new access token...');
    const tokenResponse = await fetch('https://www.strava.com/oauth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: process.env.STRAVA_CLIENT_ID,
        client_secret: process.env.STRAVA_CLIENT_SECRET,
        refresh_token: process.env.STRAVA_REFRESH_TOKEN,
        grant_type: 'refresh_token'
      })
    });

    console.log('Token response status:', tokenResponse.status);
    const tokenData = await tokenResponse.json() as any;
    console.log('Token response:', tokenData);
    
    if (!tokenData.access_token) {
      throw new Error('Failed to refresh token: ' + JSON.stringify(tokenData));
    }

    console.log('✅ Got access token, fetching activities...');

    // Fetch running activities
    const activitiesResponse = await fetch(
        'https://www.strava.com/api/v3/athlete/activities?sport_type=Run&per_page=200',
        {
          headers: { 'Authorization': `Bearer ${tokenData.access_token}` }
        }
      );
      
      console.log('Activities response status:', activitiesResponse.status);
      const activitiesData = await activitiesResponse.json() as any;
      console.log('Activities response body:', activitiesData);
      
      if (!activitiesResponse.ok) {
        throw new Error(`Activities API failed: ${activitiesResponse.status} - ${JSON.stringify(activitiesData)}`);
      }
      
      const activities = activitiesData;
    // Save to database
    let syncCount = 0;
    for (const activity of activities) {
        await prisma.activity.upsert({
            where: { stravaId: activity.id },
            update: {
              name: activity.name,
              distance: activity.distance,
              movingTime: activity.moving_time,
              startDate: new Date(activity.start_date),
              averageSpeed: activity.average_speed,
              elevationGain: activity.total_elevation_gain || 0,
              summaryPolyline: activity.map?.summary_polyline || null, // Add this
            },
            create: {
              stravaId: activity.id,
              name: activity.name,
              distance: activity.distance,
              movingTime: activity.moving_time,
              startDate: new Date(activity.start_date),
              averageSpeed: activity.average_speed,
              elevationGain: activity.total_elevation_gain || 0,
              summaryPolyline: activity.map?.summary_polyline || null, // Add this
            }
          });
      syncCount++;
    }

    console.log('✅ Sync completed:', syncCount, 'activities');
    return { synced: syncCount, total: activities.length };
  } catch (error) {
    console.error('❌ Strava sync error:', error);
    throw error;
  }
}