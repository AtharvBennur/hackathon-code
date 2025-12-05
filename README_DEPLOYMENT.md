# Deployment Guide for Render

This project is configured to deploy as a **single web service** on Render.

## Render Configuration

### Build Command
```
cd backend && node build.js
```

### Start Command
```
cd backend && node server.js
```

Note: `NODE_ENV=production` is set via environment variables in Render, so you don't need to include it in the command.

**OR** if using render.yaml (recommended), the configuration is already set up.

### Environment Variables

Set these in your Render dashboard:

- `NODE_ENV` = `production`
- `PORT` = `10000` (or let Render assign automatically)
- `MONGODB_URI` = Your MongoDB connection string
- `FRONTEND_URL` = Your Render app URL (optional, defaults to same origin)
- Add any other environment variables your app needs (Firebase, Cloudinary, Groq API keys, etc.)

## How It Works

1. **Build Phase**: 
   - Installs all dependencies (root, backend, frontend)
   - Builds the frontend React app for production
   - Creates optimized static files in `frontend/dist`

2. **Start Phase**:
   - Starts the Express backend server
   - Backend serves the frontend build files as static assets
   - All API routes are available at `/api/*`
   - Frontend routes are handled by React Router

## Single Server Architecture

- **Backend**: Express server on port 5000 (or PORT env var)
- **Frontend**: Served as static files from `frontend/dist`
- **API**: All API endpoints at `/api/*`
- **SPA Routing**: All non-API routes serve `index.html` for React Router

## Local Development

For local development, run:
```bash
cd backend
node server.js
```

This will:
- Install dependencies if needed
- Start backend on port 5000
- Start frontend dev server on port 5173
- Automatically open browser

## Production Mode

Set `NODE_ENV=production` to:
- Build frontend before starting
- Serve frontend from backend server
- Single server deployment

