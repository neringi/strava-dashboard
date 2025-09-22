# Personal Strava Running Dashboard

A personal dashboard to visualize your Strava running data with route maps and statistics.

## Features

- Dashboard with running statistics (total runs, distance, best pace)
- Recent activities list with expandable route maps
- Dark theme UI
- Real-time sync with Strava API
- SQLite database for local data storage

## Tech Stack

- **Frontend**: React + TypeScript + Vite + Tailwind CSS v4
- **Backend**: Node.js + Express + TypeScript + Prisma
- **Database**: SQLite
- **API**: Strava API v3

## Setup

### Prerequisites

- Node.js (v18+)
- Strava Developer Account

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/strava-dashboard.git
cd strava-dashboard
```

### 2. Set up Strava API

1. Create a Strava app at [developers.strava.com](https://developers.strava.com/)
2. Note your Client ID and Client Secret
3. Perform OAuth flow to get refresh token

### 3. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your Strava credentials
npx prisma db push
npx prisma generate
npm run dev
```

### 4. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 5. Access the Dashboard

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

## Usage

1. Click "Sync with Strava" to fetch your latest runs
2. Click on any activity to view the route map
3. View your running statistics in the dashboard cards

## Environment Variables

Copy `.env.example` to `.env` and fill in:

- `STRAVA_CLIENT_ID` - Your Strava app client ID
- `STRAVA_CLIENT_SECRET` - Your Strava app client secret  
- `STRAVA_REFRESH_TOKEN` - OAuth refresh token
- `DATABASE_URL` - SQLite database path

## Project Structure
```
strava-dashboard/
├── frontend/                 # React + Vite app
│   ├── src/
│   │   ├── components/       # Dashboard components
│   │   ├── hooks/           # React Query hooks
│   │   ├── types/           # TypeScript types
│   │   └── App.tsx
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
└── backend/                  # Express API
    ├── src/
    │   ├── routes/          # API routes
    │   ├── services/        # Business logic
    │   └── server.ts
    ├── prisma/
    │   └── schema.prisma    # Database schema
    ├── package.json
    └── .env.example
```

## API Endpoints

- `GET /api/dashboard` - Get dashboard data (stats + activities)
- `POST /api/sync` - Sync latest activities from Strava
- `GET /health` - Health check

## Features Detail

### Dashboard Statistics
- Total runs count
- Total distance covered
- This month's distance
- Best pace achieved

### Activity Maps
- Click any activity to expand route map
- SVG-based polyline rendering
- Start/end point markers
- No external mapping API required

### Data Sync
- Fetches up to 200 most recent running activities
- Stores polyline data for route visualization
- Handles token refresh automatically
- Upserts activities to avoid duplicates

## Development

### Running Both Services
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm run dev
```

### Database Operations
```bash
# Reset database
cd backend
rm prisma/dev.db
npx prisma db push

# View database
npx prisma studio
```

## Deployment

### Frontend (Vercel/Netlify)
- Build command: `npm run build`
- Publish directory: `dist`
- Environment variables: API base URL

### Backend (Railway/Render)
- Build command: `npm run build`  
- Start command: `npm start`
- Environment variables: Strava API credentials

## Contributing

This is my personal project, but feel free to fork and customize for your own use.

## License

MIT

## Privacy

This application only accesses your own Strava data. All data is stored locally in your SQLite database. No data is shared with third parties.