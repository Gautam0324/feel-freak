# Feel Freak

Welcome to **Feel Freak**! This repository contains the source code for the platform, built with Next.js, Express, and React.

## 📂 Project Structure

Here is a high-level overview of our project's directory structure:

```text
.
├── app/                  # Next.js App Router pages and layouts
│   └── api/              # Catch-all Next.js API routes (proxies to backend)
├── assets/               # Static assets
├── backend/              # Express backend application
│   ├── config/           # Backend configurations and constants
│   ├── controllers/      # Route controllers (logic for handling requests)
│   ├── db/               # Database connection and store
│   ├── routes/           # Express API route definitions
│   ├── services/         # Business logic and external service integrations
│   └── types/            # TypeScript type definitions for the backend
├── src/                  # React Frontend (Components, Features, Lib)
│   ├── components/       # Reusable React components (Navbar, Modals, etc.)
│   ├── features/         # Feature-specific components and views (Battles, Debates, etc.)
│   ├── lib/              # Utility functions and API client configurations
│   └── types.ts          # Shared TypeScript types for the frontend
├── .env.example          # Example environment variables
├── .gitignore            # Git ignore configuration
├── next.config.ts        # Next.js configuration
├── package.json          # NPM dependencies and scripts
├── postcss.config.mjs    # PostCSS configuration for styling
├── tsconfig.json         # TypeScript configuration
└── bun.lock              # Bun lockfile
```

## 🔌 API Endpoints

The backend exposes **36+ RESTful API endpoints** covering authentication, social graph, debates, questions, hot takes, predictions, 1v1 arena battles, communities, and moderation.

### Current API Overview

**Authentication & Users**
- `GET /auth/me` — Current user state, permissions, and dynamic global rank
- `PATCH /users/me` — Profile update & @username change (90-day cooldown)
- `POST /users/:targetUserId/follow` — 1-click Follow/Unfollow user (+15 FP)
- `POST /streaks/checkin` — Daily streak check-in (+25 FP)
- `POST /missions/:missionId/claim` — Daily mission reward (+75 FP)
- `GET /users/:username` — Inspect profile with exact follower/following metrics

**Debates**
- `GET /debates` — List active/resolved community debates
- `GET /debates/:id` — Debate detail, votes, arguments & verdict telemetry
- `POST /debates` — Create new debate (+150 FP)
- `POST /debates/:id/vote` — Vote on Side A or Side B (+15 FP)
- `POST /debates/:id/arguments` — Submit steelmanned argument (+25 FP)
- `POST /debates/:id/arguments/:argId/upvote` — Upvote argument (+2 FP to author)

**Questions & Polls**
- `GET /questions` — List quick polls & active global daily poll
- `POST /questions` — Post quick YES/NO poll (+20 FP)
- `POST /questions/:id/vote` — Vote YES or NO (+5 FP)

**Hot Takes**
- `GET /hot-takes` — Chronological stream of hot takes
- `POST /hot-takes` — Drop a 280-character hot take (+15 FP)
- `POST /hot-takes/:id/react` — React Agree, Maybe, or Disagree
- `POST /hot-takes/:id/social-react` — Rich social reactions

**1v1 Freak Battle Arena**
- `GET /battles` — Active 1v1 live battles
- `POST /battles` — Issue direct 1v1 challenge to any host (+50 FP & Host Notification)
- `POST /battles/:id/vote` — Vote for Side A or Side B (+10 FP)

**Communities (Tribes)**
- `GET /communities` — List all debate tribes/factions
- `GET /communities/:slug` — Tribe detail and members
- `POST /communities` — Found a new tribe (+100 FP)
- `POST /communities/:id/join` — 1-click Join / Leave tribe

**Leaderboards & Chat**
- `GET /leaderboards` — Global, weekly, monthly and tribe leaderboards
- `GET /chat/:roomType/:roomId` — Spectator ringside chat feed
- `POST /chat/:roomType/:roomId` — Send chat message

**Admin & Moderation**
- `GET /admin/dashboard` — Platform telemetry and analytics
- `POST /moderation/report` — Report inappropriate content
- `PATCH /moderation/reports/:id` — Resolve moderation reports
- `POST /admin/users/role` — Update user roles

## 🚀 Getting Started

To run the project locally, install dependencies and start the development server:

```bash
npm install
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000).

To build for production:

```bash
npm run build
```
