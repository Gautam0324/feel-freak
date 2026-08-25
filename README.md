# FeelFreak — High-Conviction Debate & Identity Platform (v2.2.0)

Welcome to **FeelFreak**! A high-conviction, gamified social debate platform designed around digital identity, real-time live consensus, 1v1 arena clashes, and faction-based tribe governance.

---

## 🎯 Purpose of the Project

The core purpose of **FeelFreak** is to fix online communication by replacing low-effort comment threads and toxic echo chambers with a **structured, gamified arena of ideas**:

1. **High-Conviction Debates**: Arguments are steelmanned and backed by staked **Freak Points (FP)** and transparent **Reputation Scores (0–1000)**.
2. **Direct 1v1 Arena Battles**: Users can directly **⚔️ Challenge the Host** of any hot take or debate with real-time **Accept / Decline** controls, live spectator rounds, and community ringside voting.
3. **OpenAI Multi-Turn Debate Simulation Engine**: Connects to `gpt-4o-mini` to dynamically generate 100% unique, non-repeating debate and poll topics, multi-turn argument threads, and contextual rebuttals with realistic human perspectives.
4. **Brand Showdowns & High-Density Debates**: Features *"Which one is better?"* comparisons (e.g. Booking.com vs MakeMyTrip, Apple vs Samsung, Zomato vs Swiggy) with **50 to 200+ deep arguments and replies** generated with stochastic timing (6–14 min intervals).
5. **Interactive Poll Argument Drawers**: Instant sentiment polls now feature dedicated argument sections where users can debate options, argue stances, and reply to specific perspectives.
6. **Faction & Tribe Culture**: Users join or found distinct debate tribes (Technology, Philosophy, Politics, Crypto, Culture) with dedicated Captains, Monitors, and leaderboards.
7. **Authentic Digital Identity & Social Graph**: Features an Instagram-style profile feed, exact real-time follower/following counters, 1-click follow rewards (+15 FP), and a 90-day cooldown on @username changes.
8. **Bot Isolation & Anti-Astroturfing**: Strictly isolates real human accounts from 5,000 generated bot accounts (`u_gen_*`) for organic background activity simulation.
9. **SEO & Analytics Tags**: Built-in Google Search Console, Google Analytics 4 (`G-VTFFDF270R`), and Microsoft Clarity (`y7s87udo1h`) tracking.
10. **Vivo OriginOS Dynamic Island Notifications**: Real-time floating capsule badge alerts users instantly when challenged to a 1v1 clash.

---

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
│   ├── services/         # Business logic and external service integrations (OpenAI, Automater)
├── mobile/               # React Native Expo Mobile App
│   ├── src/screens/      # Mobile screens (HQ, Battles, Profile, Tribes, Debates)
│   ├── src/components/   # Mobile components (FloatingIslandBadge, etc.)
│   ├── src/api/          # Mobile typed API client (connected to MySQL backend)
│   └── App.tsx           # Mobile navigation root and dynamic island poller
├── src/                  # React Web Frontend (Components, Features, Lib)
│   ├── components/       # Reusable React components (Navbar, Modals, ReactionBar)
│   ├── features/         # Feature-specific components and views (Battles, Debates, Questions)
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

The backend exposes **38+ RESTful API endpoints** covering authentication, social graph, debates, questions, poll arguments, hot takes, predictions, 1v1 arena battles, communities, and moderation.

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
- `POST /debates/:id/arguments/:argId/reply` — Nested counter-rebuttal to an argument

**Questions & Polls**
- `GET /questions` — List quick polls & active global daily poll
- `POST /questions` — Post quick YES/NO poll or multi-choice consensus poll (+20 FP)
- `POST /questions/:id/vote` — Vote YES, NO, or specific poll option (+5 FP)
- `GET /questions/:id/comments` — Retrieve all arguments and rebuttals for a poll
- `POST /questions/:id/comments` — Post a perspective argument on a poll (+10 FP)
- `POST /questions/:id/comments/:commentId/reply` — Reply / Rebut a specific poll argument

**Hot Takes**
- `GET /hot-takes` — Chronological stream of hot takes
- `POST /hot-takes` — Drop a 280-character hot take (+15 FP)
- `POST /hot-takes/:id/react` — React Agree, Maybe, or Disagree
- `POST /hot-takes/:id/social-react` — Rich social reactions

**1v1 Freak Battle Arena**
- `GET /battles` — Active 1v1 live battles
- `POST /battles` — Issue direct 1v1 challenge to any host (+50 FP & Host Notification)
- `POST /battles/:id/vote` — Vote for Side A or Side B (+10 FP)
- `POST /battles/:id/respond` — Host Accept / Decline 1v1 challenge

**Communities (Tribes)**
- `GET /communities` — List all debate tribes/factions
- `GET /communities/:slug` — Tribe detail and members
- `POST /communities` — Found a new tribe (+100 FP)
- `POST /communities/:id/join` — 1-click Join / Leave tribe

**Leaderboards & Chat**
- `GET /leaderboards` — Global, weekly, monthly and tribe leaderboards
- `GET /chat/:roomType/:roomId` — Spectator ringside chat feed
- `POST /chat/:roomType/:roomId` — Send chat message

**Automater & Moderation**
- `POST /admin/automater/trigger` — Trigger on-demand simulated interaction cycle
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

### 📱 Running the Mobile App (Expo):

```bash
# Navigate to mobile directory
cd mobile

# Install dependencies (if needed)
npm install

# Start Expo dev server (iOS, Android, Web)
npm start
# or npx expo run:ios / npx expo run:android
```
