require('dotenv').config();
const fetch = require('node-fetch');

async function checkScopes() {
  try {
    const response = await fetch('https://www.strava.com/oauth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: process.env.STRAVA_CLIENT_ID,
        client_secret: process.env.STRAVA_CLIENT_SECRET,
        refresh_token: process.env.STRAVA_REFRESH_TOKEN,
        grant_type: 'refresh_token'
      })
    });

    const data = await response.json();
    console.log('Scope field:', data.scope);
    console.log('Has activity scope?', data.scope && data.scope.includes('activity:read'));
    
    // Let's also try to directly call the activities API
    if (data.access_token) {
      console.log('\nTesting activities API...');
      const activitiesResponse = await fetch(
        'https://www.strava.com/api/v3/athlete/activities?per_page=1',
        { headers: { 'Authorization': `Bearer ${data.access_token}` } }
      );
      console.log('Activities API status:', activitiesResponse.status);
      
      if (activitiesResponse.status === 401) {
        console.log('❌ Still getting 401 - need to re-authorize with correct scopes');
      } else {
        console.log('✅ Activities API working!');
      }
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

checkScopes();
