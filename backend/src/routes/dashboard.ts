import { Router } from 'express';
import { getDashboardData } from '../services/dashboard';
import { syncStravaData } from '../services/strava';

export const dashboardRouter = Router();

dashboardRouter.get('/dashboard', async (req, res) => {
  try {
    const data = await getDashboardData();
    res.json(data);
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to load dashboard data' });
  }
});

dashboardRouter.post('/sync', async (req, res) => {
  try {
    const result = await syncStravaData();
    res.json(result);
  } catch (error) {
    console.error('Sync error:', error);
    res.status(500).json({ error: 'Sync failed' });
  }
});