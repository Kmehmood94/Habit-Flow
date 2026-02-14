# Habit Flow

## Overview
Habit Flow is a daily habit tracking application that helps users stay aligned with their goals by tracking daily tasks/habits, sleep patterns, and daily summaries with mood/energy levels.

## Recent Changes
- 2026-02-13: Initial project setup - Node.js/Express backend, PostgreSQL database, vanilla HTML/CSS/JS frontend

## Project Architecture
- **Backend**: Node.js with Express (server/index.js)
- **Database**: Replit PostgreSQL (via `pg` library)
- **Frontend**: Vanilla HTML/CSS/JS served as static files from `public/`
- **Port**: 5000 (frontend and API on same server)

### File Structure
```
server/
  index.js    - Express server entry point
  db.js       - Database connection and initialization
  routes.js   - API routes for habits, sleep, summaries, stats
public/
  index.html  - Main HTML page
  styles.css  - Styling
  app.js      - Frontend JavaScript
```

### Database Tables
- **habits** - Habit definitions (name, description)
- **habit_logs** - Daily habit completion tracking
- **sleep_logs** - Sleep tracking (bed time, wake time, hours, quality)
- **daily_summaries** - Daily summary with mood and energy ratings

### API Endpoints
- GET/POST /api/habits - List/create habits
- DELETE /api/habits/:id - Delete a habit
- GET /api/habits/logs/:date - Get habit completion for a date
- POST /api/habits/logs - Toggle habit completion
- GET/POST /api/sleep/:date - Get/save sleep log
- GET/POST /api/summary/:date - Get/save daily summary
- GET /api/stats/weekly - Weekly statistics

## User Preferences
- None recorded yet
