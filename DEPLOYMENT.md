# Score - Music Streaming App

A Spotify-like music streaming web application built with Next.js and Firebase.

## ⚠️ Important: Firebase Hosting Limitation

**Note:** This app uses server-side API routes (`/api/search` and `/api/stream`) that execute `yt-dlp` commands. Firebase Hosting only supports static files and cannot run these Node.js server routes.

### Deployment Options:

#### Option 1: Vercel (Recommended)
Vercel supports Next.js API routes natively:

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

#### Option 2: Firebase Functions + Hosting
Convert API routes to Firebase Cloud Functions:

1. Move API logic to Firebase Functions
2. Update endpoints in the app
3. Deploy both hosting and functions

#### Option 3: Static Export (Limited)
For static-only Firebase hosting, you'll need to:
- Remove API routes
- Use client-side direct calls to YouTube (CORS limitations apply)
- Or use a separate backend server

## Firebase Configuration

Firebase is configured in `/lib/firebase.ts` with your project credentials:
- Project ID: `score-a13af`
- Auth Domain: `score-a13af.firebaseapp.com`

## Local Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Visit `http://localhost:3000`

## Features

✅ YouTube music search and streaming
✅ Custom playlists with emojis
✅ Liked songs collection
✅ Recently played tracks
✅ Shuffle & repeat modes
✅ Volume control
✅ Per-user data (localStorage)
✅ Client-side caching

## Tech Stack

- **Framework:** Next.js 14
- **Styling:** Tailwind CSS
- **State Management:** Zustand
- **Icons:** React Icons
- **Audio Streaming:** yt-dlp
- **Analytics:** Firebase Analytics

## Requirements

- Node.js 18+
- yt-dlp installed globally (`winget install yt-dlp`)

## API Routes

- `POST /api/search?q={query}` - Search for music
- `GET /api/stream?id={videoId}` - Get stream URL

These routes require a Node.js server environment.
