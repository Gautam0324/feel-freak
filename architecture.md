# FeelFreak — High-Conviction Debate & Identity Platform
## Complete Technical Architecture & Developer Guide (v2.2.0)

---

## 1. Purpose of the Project

### Core Mission & Vision
Modern social platforms reward mindless doomscrolling, echo chambers, rage-baiting, and low-effort discourse without stakes or consequences. **FeelFreak** was engineered to reinvent online discussions by transforming debates into a **gamified, high-conviction arena of ideas** where:

1. **Conviction Over Noise**: Opinions require skin in the game. Users stake Freak Points (FP), build mathematical Reputation (0–1000 score), and back up their arguments with steelmanned reasoning.
2. **Direct 1v1 Battle Arena**: Eliminates vague comment bickering by allowing users to directly **Challenge the Host** of any Hot Take or Debate to a live, timed, spectator-voted showdown with real-time Accept/Decline mechanics.
3. **Decentralized Tribe Governance**: Factions (Tribes) represent cultural and intellectual conviction circles, led by Captains and Monitors, competing on global tribe leaderboards.
4. **Anti-Sybil Digital Identity & Bot Isolation**: Real human users are strictly isolated from simulated creator personas. The platform maintains level progression formulas (`level = ⌊(Total FP / 100)^(1/1.25)⌋ + 1`), 90-day cooldown username policies, daily streak multipliers, and verifiable debate win-rates.
5. **OpenAI Debate Simulation Engine**: Integrates `gpt-4o-mini` to dynamically generate 100% unique, non-repeating debate and poll topics, multi-turn argument threads, and contextual rebuttals with realistic human perspectives.
6. **Brand Showdowns & High-Density Debates**: Features *"Which one is better?"* comparisons (e.g. Booking.com vs MakeMyTrip, iPhone vs Samsung, Zomato vs Swiggy) with **50 to 200+ deep arguments and replies** generated with stochastic timing (6–14 min intervals).
7. **Real-time Live Consensus & Telemetry**: Dynamic live charts, instant ringside chats, interactive poll argument drawers, and chronological "For You" HQ streams showcase the true pulse of community opinion.

### Technology Stack
- **Frontend Core**: Next.js 15 (App Router + Turbopack), React 19, TypeScript, Vanilla CSS + Tailwind, Three.js (3D Interactive Nexus), GSAP, Lucide Icons, Canvas Confetti.
- **Mobile Client**: React Native + Expo SDK 52 (`/mobile`), React Navigation, Lucide React Native, Expo Linear Gradient, Vivo Dynamic Island Capsule.
- **Backend Architecture**: REST API routed through Next.js Dynamic Catch-All Route (`app/api/[...slug]/route.ts`) executing controller/service domain layers.
- **AI Engine**: OpenAI SDK (`gpt-4o-mini`) via [`OpenAIService`](backend/services/openai.service.ts) for on-the-fly topic creation and batch multi-turn argument generation.
- **Automator Service**: Background simulated activity daemon (`backend/services/automater.service.ts`) operating strictly on 5,000 generated bot accounts (`u_gen_*`) with jittered intervals (6–14 minutes).
- **Database Persistence**: MySQL 8.x (`mysql2/promise` connection pool) with synchronized in-memory fallback stores for sub-millisecond response caching.
- **Analytics & SEO**: Google Search Console meta verification, Google Analytics 4 (`G-VTFFDF270R`), and Microsoft Clarity (`y7s87udo1h`).
- **Authentication**: JWT (JSON Web Tokens) with standard Bearer Authentication + bcrypt password hashing.
- **Media Engine**: Dynamic streaming file handler (`app/uploads/[...path]/route.ts`) + client-side data URL fallbacks.
- **Floating Island Telemetry**: Vivo OriginOS-style dynamic capsule notification system for real-time 1v1 challenge alerts.

---

## 2. System Architecture Diagram

```mermaid
graph TD
    Client["Client App (Next.js 15 / React 19 / Three.js / GSAP)"]
    
    subgraph Frontend Layer
        Views["Feature Views (Debates, HQ, 1v1 Battles, Tribes, Questions, Profile)"]
        Components["UI Components (ReactionBar, CreateModal, AuthModal, 3D Nexus)"]
        APIClient["API Client (src/lib/api.ts)"]
    end
    
    subgraph Next.js API Layer
        CatchAll["app/api/[...slug]/route.ts"]
        UploadRoute["app/api/upload/route.ts"]
        DynamicUploads["app/uploads/[...path]/route.ts"]
    end
    
    subgraph Backend Layer
        Controller["AppController (backend/controllers/app.controller.ts)"]
        Services["Domain Services (Auth, Debate, Battle, Question, User, HotTake)"]
        AIService["OpenAIService (backend/services/openai.service.ts)"]
        Automater["AutomaterService (backend/services/automater.service.ts)"]
        Engines["Gamification Engines (XpEngine, AchievementEngine, ReputationEngine)"]
    end
    
    subgraph Persistence Layer
        MySQL[("MySQL Database (users, debates, comments, questions, etc.)")]
        MemStore[("In-Memory Store (backend/db/store.ts)")]
        DiskStorage[("File System (public/uploads/*)")]
    end

    Client --> Views
    Views --> Components
    Components --> APIClient
    APIClient -->|HTTP / JSON| CatchAll
    APIClient -->|Multipart Upload| UploadRoute
    Views -->|Fetch Media| DynamicUploads

    CatchAll --> Controller
    Controller --> Services
    Automater -->|Simulate Bot Cycles| Services
    Automater -->|Generate Topics & Arguments| AIService
    Services --> Engines
    Services --> MySQL
    Services --> MemStore
    UploadRoute --> DiskStorage
    DynamicUploads --> DiskStorage
```

---

## 3. Directory & Folder Structure

```
feelfreak/
├── app/                                 # Next.js 15 App Router Entrypoints
│   ├── api/
│   │   ├── [...slug]/
│   │   │   └── route.ts                 # Central Dynamic API Dispatcher (Maps HTTP to AppController)
│   │   └── upload/
│   │       └── route.ts                 # Multipart File Upload Route (Avatars, Debate Banners, Media)
│   ├── uploads/
│   │   └── [...path]/
│   │       └── route.ts                 # Real-time Dynamic Image Streaming Handler
│   ├── favicon.ico
│   ├── globals.css                      # Global design tokens and root theme variables
│   ├── layout.tsx                       # Root HTML/Body Shell & Fonts
│   └── page.tsx                         # Client Hydration Bootstrap
│
├── backend/                             # Core Backend Logic & Database Services
│   ├── config/
│   │   └── constants.ts                 # XP Rules, Gamification Formulae, Role Permissions
│   ├── controllers/
│   │   └── app.controller.ts            # REST Controller exposing endpoints & parsing auth tokens
│   ├── db/
│   │   ├── migrate.mjs                  # Automated MySQL Schema Migration Script
│   │   ├── mysql.ts                     # MySQL2 Connection Pool Setup & Configuration
│   │   ├── seed.ts                      # Initial Mock / Demo Data Seed
│   │   ├── seed_real.mjs                # Production Seeder Script
│   │   └── store.ts                     # In-memory fast cache & in-process data store
│   ├── services/
│   │   ├── auth.service.ts              # Registration, Login, Token Generation & Verification
│   │   ├── battle.service.ts            # 1v1 Battle Arena Matching & Live Voting
│   │   ├── chat.service.ts              # Tribe Lounge Chat & Ringside Battle Chat
│   │   ├── community.service.ts         # Tribe Creation, Membership, and Alliances
│   │   ├── debate.service.ts            # Debates, Arguments, Upvotes, and Verdicts
│   │   ├── hotTake.service.ts           # Short-form Takes and Social Reactions
│   │   ├── leaderboard.service.ts       # Global, Weekly, Rising, and Debate Leaderboards
│   │   ├── moderation.service.ts        # Content Flagging, Auto-Moderation, and Reports
│   │   ├── prediction.service.ts        # Prediction Markets & Conviction Staking
│   │   ├── question.service.ts          # Daily Global Polls & Questions
│   │   ├── user.service.ts              # User Profile, Streak Check-In, Missions & Badges
│   │   └── game/
│   │       ├── achievement.engine.ts    # Badge Triggers & Achievement Rules
│   │       ├── reputation.engine.ts     # User Trust & Reputation Multipliers
│   │       └── xp.engine.ts             # FP (Freak Points), Level Scaling & MySQL Persistence
│   └── types/
│       └── index.ts                     # Shared TypeScript Interfaces (Backend)
│
├── public/                              # Static Assets & Upload Directory
│   └── uploads/                         # Statically saved images by category (avatar, post, general)
│       ├── avatar/
│       └── post/
│
├── src/                                 # Frontend Application Source Code
│   ├── components/
│   │   ├── common/
│   │   │   ├── AuthModal.tsx            # Dual-Pane Futuristic Three.js + GSAP Auth Modal
│   │   │   ├── BottomNav.tsx            # Mobile Responsive Bottom Navigation
│   │   │   ├── CreateModal.tsx          # Multi-content publisher (Debate, Poll, Take, Tribe)
│   │   │   ├── Navbar.tsx               # Top Header (Global Rank, XP, Streak, Notifications)
│   │   │   ├── Preloader.tsx            # Cybernetic Startup Animation
│   │   │   ├── ReactionBar.tsx          # Rich Reactions (Like, Love, Fire, Mind-Blown, Laugh)
│   │   │   ├── ShareModal.tsx           # Social Sharing Card Generator
│   │   │   ├── SidebarLeft.tsx          # Main Navigation Drawer
│   │   │   └── SidebarRight.tsx         # Live Rank, Daily Challenge & Rising Freaks
│   │   └── three/
│   │       └── FreakNexus.tsx           # Interactive 3D WebGL Particle Network & Wireframe Core
│   ├── features/
│   │   ├── admin/
│   │   │   └── AdminView.tsx            # Role Governance & Moderation Queue View
│   │   ├── battles/
│   │   │   └── FreakBattlesView.tsx     # 1v1 Arena, Challenge Modal & Spectator Feed
│   │   ├── communities/
│   │   │   ├── CommunitiesView.tsx      # Tribe Directory & Discovery
│   │   │   └── CommunityDetailView.tsx  # Tribe Hub, Lounge Chat & Tribe Debates
│   │   ├── debates/
│   │   │   ├── DebateDetailView.tsx     # Deep-dive 2-Column Split Debate Arena & Arguments
│   │   │   └── DebatesView.tsx          # Filterable Debates Stream
│   │   ├── hottakes/
│   │   │   └── HotTakesView.tsx         # Fast-scrolling Hot Takes & Reactions
│   │   ├── hq/
│   │   │   └── FreakHQView.tsx          # Personalized Main Dashboard & Feed
│   │   ├── leaderboards/
│   │   │   └── LeaderboardsView.tsx     # Hall of Reputation & Rankings
│   │   ├── profile/
│   │   │   └── ProfileView.tsx          # Character Sheet, Level Meter, Avatar Upload & Badges
│   │   └── questions/
│   │       └── QuestionsView.tsx        # Daily Global Polls & Community Questions
│   ├── lib/
│   │   ├── api.ts                       # Typed Fetch Client for all REST Endpoints
│   │   └── confetti.ts                  # Canvas Confetti Particle Effects
│   ├── App.tsx                          # Root Frontend Orchestrator & View Switcher
│   └── types.ts                         # Frontend TypeScript Data Models
│
├── .env                                 # Database Credentials & JWT Secrets
├── package.json                         # Scripts & Dependencies
├── tsconfig.json                        # TypeScript Configuration
└── next.config.ts                       # Next.js Build Configuration
```

---

## 4. REST API Reference

All backend requests are routed through `/api/...` and authenticated via standard `Authorization: Bearer <JWT_TOKEN>` headers.

### Authentication & Users
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Create a new freak identity + assign +100 FP starter bonus | No |
| `POST` | `/api/auth/login` | Authenticate with username/email + password | No |
| `GET` | `/api/auth/me` | Fetch authenticated user, daily missions & notifications | Yes |
| `PATCH` | `/api/users/me` | Update bio, display name, avatar, or preferences | Yes |
| `POST` | `/api/streaks/checkin` | 24-hour daily streak check-in (enforces 20h–48h window) | Yes |
| `POST` | `/api/missions/:missionId/claim` | Claim FP reward for completed daily challenge | Yes |
| `GET` | `/api/users/:username` | Fetch public user profile and reputation stats | No |

### Debates & Arguments
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/debates` | List all debates (filterable by community or category) | Optional |
| `POST` | `/api/debates` | Create new high-stakes debate topic (+40 FP) | Yes |
| `GET` | `/api/debates/:id` | Fetch full debate details, vote tally & split arguments | Optional |
| `POST` | `/api/debates/:id/vote` | Cast or change vote on PRO/CON (FP awarded once per debate) | Yes |
| `POST` | `/api/debates/:id/react` | Add emoji reaction to debate card | Yes |
| `POST` | `/api/debates/:id/arguments` | Submit structured PRO or CON reasoning (+25 FP) | Yes |
| `POST` | `/api/debates/:id/arguments/:argId/upvote` | Upvote argument (enforces 1-like-per-user rule) | Yes |

### 1v1 Battle Arena
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/battles` | Fetch active live 1v1 battles | Optional |
| `POST` | `/api/battles` | Challenge any registered user by `@username` (+50 FP) | Yes |
| `POST` | `/api/battles/:id/vote` | Cast spectator vote for side A or side B (+10 FP) | Yes |

### Users & Social Graph
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/auth/me` | Fetch active user state, dynamic global rank, and follower counts | Yes |
| `PATCH` | `/api/users/me` | Update bio, avatar, display name, and @username (90-day cooldown) | Yes |
| `POST` | `/api/users/:targetUserId/follow` | 1-click Follow / Unfollow user (+15 FP & Instant Notification) | Yes |
| `GET` | `/api/users/:username` | Inspect user profile with exact follower/following metrics | Optional |
| `POST` | `/api/streaks/checkin` | Daily check-in (+25 FP) | Yes |
| `POST` | `/api/missions/:id/claim` | Claim daily mission reward (+75 FP) | Yes |

### 1v1 Arena Battles & Challenges
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/battles` | Fetch live 1v1 arena battles and active combatants | Optional |
| `POST` | `/api/battles` | Issue a direct 1v1 challenge against any post host (+50 FP & Host Notification) | Yes |
| `POST` | `/api/battles/:id/vote` | Cast ringside spectator vote for Side A or Side B (+10 FP) | Yes |

### Questions & Polls
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/questions` | Fetch questions list + active Daily Global Poll | Optional |
| `POST` | `/api/questions` | Create a new community question (+20 FP) | Yes |
| `POST` | `/api/questions/:id/vote` | Vote YES or NO on poll (FP awarded once per poll) | Yes |
| `POST` | `/api/questions/:id/react` | Add reaction to poll | Yes |

### Hot Takes
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/hot-takes` | Fetch trending hot takes stream | Optional |
| `POST` | `/api/hot-takes` | Drop a 280-char hot take (+15 FP) | Yes |
| `POST` | `/api/hot-takes/:id/react` | React Agree, Maybe, or Disagree | Yes |
| `POST` | `/api/hot-takes/:id/social-react` | Cast rich reaction (Like, Love, Fire, Mind-Blown, Laugh) | Yes |

### Tribes (Communities)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/communities` | List all debate factions/tribes | Optional |
| `POST` | `/api/communities` | Found a new tribe (+100 FP) | Yes |
| `GET` | `/api/communities/:slug` | Get tribe details, member count & tribe debates | Optional |
| `POST` | `/api/communities/:id/join` | Join or leave a tribe | Yes |

### Media & Uploads
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/upload` | Multipart upload for avatars/banners (saved to `public/uploads/*`) | Yes |
| `GET` | `/uploads/:type/:filename` | Real-time dynamic file streaming without server restart | Public |

---

## 5. MySQL Database Schema Reference

All application data is persisted directly in MySQL 8.x (`dbfeelfreak`):

- **`users`**: User identity, `username`, `username_changed_at` (90-day cooldown), `following_user_ids`, `follower_ids`, `following_community_ids`, `fp`, `reputation`, `streak_days`.
- **`debates`**: Community debates, topic descriptions, media URLs, vote counts (`votes_a`, `votes_b`, `total_votes`), status.
- **`debate_arguments`**: Steelmanned argument submissions by community members and creators, upvotes, downvotes.
- **`hot_takes`**: 280-character hot takes, agree/maybe/disagree counters, topics, and attached media.
- **`questions`**: Quick YES/NO polls, global daily polls, real-time votes.
- **`freak_battles`**: Live 1v1 battle arena clashes, combatants (`user_a`, `user_b`), spectator votes, and topics.
- **`communities`**: Tribes, member counts, captain IDs, rules, and categories.
- **`notifications`**: Real-time challenge alerts (`CHALLENGE_RECEIVED`), new follower alerts (`XP_EARNED`), and level up broadcasts.
- **`user_interactions`**: Prevents duplicate voting and tracks unique user actions per debate, question, and hot take.

---

## 6. Gamification & Tokenomics Rules

| Action | FP (Freak Points) | Reputation Impact | Level Progression |
| :--- | :--- | :--- | :--- |
| **New Registration Bonus** | `+100 FP` | `100 Base` | Level 1 Starter |
| **Cast Debate Vote** | `+15 FP` (1st vote only) | `+5 Rep` | Level Scaling Formula: `100 * Level^1.25` |
| **Submit Steelmanned Argument** | `+25 FP` | `+15 Rep` | Contributes to Debate Master rank |
| **Receive Argument Upvote** | `+2 FP` (Author reward) | `+2 Rep` | Increases Rising Freak score |
| **Vote Daily Poll** | `+5 FP` (1st vote only) | `+2 Rep` | Advances Daily Challenge |
| **Follow Another User** | `+15 FP` | `+5 Rep` | Expands Social Graph |
| **Daily Streak Check-In** | `+25 FP` | `+10 Rep` | 24-hr window (Breaks if skipped >48h) |
| **7-Day Streak Milestone** | `+150 FP Bonus` | `+50 Rep` | Unlocks Streak Badges |
| **30-Day Streak Milestone** | `+500 FP Bonus` | `+150 Rep` | Unlocks Sovereign Badges |
| **Launch 1v1 Battle Challenge**| `+50 FP` | `+20 Rep` | Seeds Arena Spectator Pool |

---

## 7. How to Run & Deploy

### Local Development:
```bash
# Install dependencies
npm install

# Start Next.js with Turbopack on port 3000
npm run dev
```

### Production Build & Deployment:
```bash
# 1. Clean previous build cache
rm -rf .next

# 2. Build Next.js production bundle
npm run build

# 3. Start or reload with PM2
pm2 restart all
```
