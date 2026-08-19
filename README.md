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

The backend currently exposes **34 API endpoints** covering various features like authentication, debates, questions, hot takes, predictions, communities, and moderation. 

### Current API Overview (Total: 34)

**Authentication & Users**
- `GET /auth/me`
- `PATCH /users/me`
- `POST /streaks/checkin`
- `POST /missions/:missionId/claim`
- `GET /users/:username`

**Debates**
- `GET /debates`
- `GET /debates/:id`
- `POST /debates`
- `POST /debates/:id/vote`
- `POST /debates/:id/arguments`
- `POST /debates/:id/arguments/:argId/upvote`

**Questions**
- `GET /questions`
- `POST /questions`
- `POST /questions/:id/vote`

**Hot Takes**
- `GET /hot-takes`
- `POST /hot-takes`
- `POST /hot-takes/:id/react`

**Predictions**
- `GET /predictions`
- `POST /predictions`
- `POST /predictions/:id/enter`

**Freak Battles**
- `GET /battles`
- `POST /battles`
- `POST /battles/:id/vote`

**Communities**
- `GET /communities`
- `GET /communities/:slug`
- `POST /communities`
- `POST /communities/:id/join`

**Leaderboards & Chat**
- `GET /leaderboards`
- `GET /chat/:roomType/:roomId`
- `POST /chat/:roomType/:roomId`

**Admin & Moderation**
- `GET /admin/dashboard`
- `POST /moderation/report`
- `PATCH /moderation/reports/:id`
- `POST /admin/users/role`

## 🚀 Getting Started

To run the project locally, install dependencies and start the development server:

```bash
npm install
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000).
