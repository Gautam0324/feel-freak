'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Circle,
  Clock,
  Sparkles,
  Shield,
  Zap,
  ArrowRight,
  BookOpen,
  Trophy,
  Flame,
  Scale,
  Crown,
  Share2,
  HelpCircle,
  Target,
  Swords,
  Users
} from 'lucide-react';

interface TaskItem {
  id: string;
  title: string;
  desc: string;
  status: 'COMPLETED' | 'IN_PROGRESS' | 'PLANNED';
  tag: string;
  pillar: string;
}

interface PhaseSection {
  phaseNum: number;
  phaseTitle: string;
  summary: string;
  progressPercent: number;
  accentColor: string;
  accentBg: string;
  tasks: TaskItem[];
}

const MANIFESTO_PILLARS = [
  {
    title: '1. The Core Identity & Hierarchy',
    badge: 'Freak ID + 4 Tiers',
    desc: 'Freak → Freak Monitor → Freak Captain → Moderator. "Come with an opinion. Leave with a reputation."',
    color: '#d97706',
    bg: '#fef3c7'
  },
  {
    title: '2. The Question Engine',
    badge: 'Consensus & Debate',
    desc: 'Structured controversy: High-conviction questions, polls, PRO/CON arguments, and shareable Freak Verdicts.',
    color: '#dc2626',
    bg: '#fee2e2'
  },
  {
    title: '3. 14 Living Tribes',
    badge: 'Not Folders, Factions',
    desc: 'AI, Money, Startup, Relationship, Gaming, Travel, Technology, Business, Life, Movies/Music, Entertainment, Fashion, Food, Sports.',
    color: '#7c3aed',
    bg: '#ede9fe'
  },
  {
    title: '4. Reputation Economy',
    badge: '5 Layers of Gaming',
    desc: 'Freak Points (FP), Levels, Global/Rising Rank, Role Status, and verified debate win-rates.',
    color: '#059669',
    bg: '#d1fae5'
  }
];

const PHASES_DATA: PhaseSection[] = [
  {
    phaseNum: 1,
    phaseTitle: 'Digital Identity & Hierarchy Progression',
    summary: 'Freak ID identity asset, Freak → Monitor → Captain → Moderator promotion engine, and 5,000+ member social graph.',
    progressPercent: 100,
    accentColor: '#d97706',
    accentBg: '#fef3c7',
    tasks: [
      {
        id: 'p1-1',
        title: 'Permanent Freak ID System (#FFxxxxx)',
        desc: 'Every account gets an unhideable Freak ID badge rendered across feeds, debates, profile sheets, and shares.',
        status: 'COMPLETED',
        tag: 'Identity Asset',
        pillar: 'Core Identity'
      },
      {
        id: 'p1-2',
        title: 'Freak → Monitor → Captain → Moderator Hierarchy',
        desc: 'Role hierarchy with permission gates, Captain tribe leadership badges, and Moderator showrunner controls.',
        status: 'COMPLETED',
        tag: 'Hierarchy',
        pillar: 'Core Identity'
      },
      {
        id: 'p1-3',
        title: 'Instagram-Style Social Graph (5,016 Users)',
        desc: 'Real-time Followers and Following counters with 1-click follow rewards (+15 FP) across MySQL personas.',
        status: 'COMPLETED',
        tag: 'Social Engine',
        pillar: 'Social Graph'
      },
      {
        id: 'p1-4',
        title: 'Anti-Astroturfing 90-Day Cooldown',
        desc: 'Prevents burner identity churn by strictly enforcing a 90-day cooldown on @username changes.',
        status: 'COMPLETED',
        tag: 'Anti-Sybil',
        pillar: 'Reputation'
      },
      {
        id: 'p1-5',
        title: 'Game Character Profile Sheet',
        desc: 'Displays Level, Total FP, Global Rank %, Debate Win Rate, Prediction Accuracy, and Achievement Badges.',
        status: 'COMPLETED',
        tag: 'Character Sheet',
        pillar: 'Reputation'
      }
    ]
  },
  {
    phaseNum: 2,
    phaseTitle: 'The Question Engine, Polls & Arguments',
    summary: 'High-conviction controversy with structure: Daily Freak, community polls, arguments drawers, and brand showdowns.',
    progressPercent: 100,
    accentColor: '#dc2626',
    accentBg: '#fee2e2',
    tasks: [
      {
        id: 'p2-1',
        title: 'The Daily Freak & Question of the Day',
        desc: 'Global shared question for all users + dedicated daily questions for each individual tribe.',
        status: 'COMPLETED',
        tag: 'Question Engine',
        pillar: 'Question Engine'
      },
      {
        id: 'p2-2',
        title: 'Consensus Polls & Split Progress Bars',
        desc: 'Lettered (A, B, C, D) and binary YES/NO consensus polls with real-time percentage fill meters.',
        status: 'COMPLETED',
        tag: 'Consensus',
        pillar: 'Question Engine'
      },
      {
        id: 'p2-3',
        title: 'Interactive Poll Argument Drawer (HQ Feed & Questions)',
        desc: 'Collapsible "💬 X Arguments" drawer on all poll cards with form, arguments list, and nested rebuttals.',
        status: 'COMPLETED',
        tag: 'Discussion Engine',
        pillar: 'Question Engine'
      },
      {
        id: 'p2-4',
        title: 'Brand Showdowns ("Which one is better?")',
        desc: 'High-conviction brand comparisons (Booking.com vs MMT, Nike vs Adidas, Apple vs Samsung) with 50–200 args.',
        status: 'COMPLETED',
        tag: 'Brand Engine',
        pillar: 'Question Engine'
      },
      {
        id: 'p2-5',
        title: 'Hot Takes Format (Agree / Maybe / Disagree)',
        desc: '280-char bold opinions with 3-way conviction voting and rich emoji reactions (🔥, 💡, ❤️, 🤯).',
        status: 'COMPLETED',
        tag: 'Hot Takes',
        pillar: 'Question Engine'
      }
    ]
  },
  {
    phaseNum: 3,
    phaseTitle: '14 Living Tribes & Faction Culture',
    summary: 'Factions, not folders: AI, Money, Startup, Relationship, Gaming, Travel, Tech, Business, Life, Music, Media, Fashion, Food, Sports.',
    progressPercent: 100,
    accentColor: '#7c3aed',
    accentBg: '#ede9fe',
    tasks: [
      {
        id: 'p3-1',
        title: 'All 14 Living Tribes Synced in MySQL',
        desc: 'Active hubs with verified badges, custom rules, member counts (600–1,400+), and appointed Captains.',
        status: 'COMPLETED',
        tag: '14 Tribes',
        pillar: 'Tribes'
      },
      {
        id: 'p3-2',
        title: 'Tribe Governance & 1-Click Join/Leave',
        desc: 'Captain/Monitor oversight, member loyalty badges, and tribe creation mechanics (+100 FP).',
        status: 'COMPLETED',
        tag: 'Governance',
        pillar: 'Tribes'
      },
      {
        id: 'p3-3',
        title: 'AI Multi-Format Generation Across All 14 Tribes',
        desc: 'OpenAI gpt-4o-mini dynamically generates non-repeating debates, polls, and takes across all 14 tribes.',
        status: 'COMPLETED',
        tag: 'AI Content',
        pillar: 'Tribes'
      }
    ]
  },
  {
    phaseNum: 4,
    phaseTitle: 'Arena Battles, Freak Verdict & Growth Loops',
    summary: 'Direct 1v1 Host challenges, shareable social cards, and live ringside spectator entertainment.',
    progressPercent: 90,
    accentColor: '#0891b2',
    accentBg: '#cffafe',
    tasks: [
      {
        id: 'p4-1',
        title: '1v1 Freak Battles & "Challenge Host" Flow',
        desc: 'Directly challenge any debate/take creator into a 5-round live duel (+50 FP & Host Notification).',
        status: 'COMPLETED',
        tag: '1v1 Arena',
        pillar: 'Arena Battles'
      },
      {
        id: 'p4-2',
        title: 'Dynamic Island Notification Capsule (OriginOS)',
        desc: 'Floating capsule badge alerting combatants on challenge requests and round transitions.',
        status: 'COMPLETED',
        tag: 'UI/UX',
        pillar: 'Arena Battles'
      },
      {
        id: 'p4-3',
        title: 'Shareable Debate Social Cards & Links',
        desc: 'Exportable visual debate cards (Title, Vote %, Top Argument) turning debates into viral acquisition loops.',
        status: 'COMPLETED',
        tag: 'Acquisition Loop',
        pillar: 'Growth Loop'
      },
      {
        id: 'p4-4',
        title: '⚖️ Freak Verdict Automated Outcome Engine',
        desc: 'Automatic post-debate verdict summarizing outcome %, Top Pro Argument, Strongest Counter, and Opinion Split.',
        status: 'IN_PROGRESS',
        tag: 'Freak Verdict',
        pillar: 'Growth Loop'
      }
    ]
  },
  {
    phaseNum: 5,
    phaseTitle: 'Reputation Economy, Leaderboards & DevOps',
    summary: '5 layers of game mechanics, Rising Freaks leaderboard, auto-port resolution, and analytics tags.',
    progressPercent: 100,
    accentColor: '#059669',
    accentBg: '#d1fae5',
    tasks: [
      {
        id: 'p5-1',
        title: '5-Tier Game Mechanics Engine',
        desc: 'XP Points, Lifetime Levels, Global Rank, Hierarchy Status, and 12+ Special Achievements.',
        status: 'COMPLETED',
        tag: 'Game Mechanics',
        pillar: 'Reputation'
      },
      {
        id: 'p5-2',
        title: 'Multi-Tier Leaderboards & Rising Freaks',
        desc: 'Global, Weekly, Monthly, and Rising Freaks leaderboard giving new active contributors instant visibility.',
        status: 'COMPLETED',
        tag: 'Leaderboards',
        pillar: 'Reputation'
      },
      {
        id: 'p5-3',
        title: 'Collision-Free Auto-Port Detection (server.mjs)',
        desc: 'Automatically binds Next.js to the next available free port (3001, 3002) without EADDRINUSE crashes.',
        status: 'COMPLETED',
        tag: 'DevOps',
        pillar: 'Infrastructure'
      },
      {
        id: 'p5-4',
        title: 'SEO, GA4 & Microsoft Clarity Tracking',
        desc: 'GSC meta tag, GA4 (G-VTFFDF270R), and Clarity (y7s87udo1h) active in root layout.',
        status: 'COMPLETED',
        tag: 'Analytics',
        pillar: 'Infrastructure'
      }
    ]
  },
  {
    phaseNum: 6,
    phaseTitle: 'Upcoming Strategic Enhancements (Remaining Roadmap)',
    summary: 'Prediction market outcomes, WebSocket streaming, AI Referee fact-checking, and mobile push alerts.',
    progressPercent: 25,
    accentColor: '#db2777',
    accentBg: '#fce7f3',
    tasks: [
      {
        id: 'p6-1',
        title: '🔮 Freak Prediction Engine (Outcome Locks)',
        desc: 'Predict real-world event outcomes (Tech launches, matches, earnings). Correct predictors win +500 FP.',
        status: 'IN_PROGRESS',
        tag: 'Predictions',
        pillar: 'Gamification'
      },
      {
        id: 'p6-2',
        title: 'Instant WebSocket Streaming (Live Chat & Duels)',
        desc: 'Upgrade spectator chat & 1v1 battle stepper from 3s polling to sub-millisecond Socket.IO/SSE streaming.',
        status: 'IN_PROGRESS',
        tag: 'Realtime Infra',
        pillar: 'Infrastructure'
      },
      {
        id: 'p6-3',
        title: 'AI Debate Referee & Fallacy Detector',
        desc: 'Automated OpenAI evaluation analyzing steelmanned reasoning and highlighting logical fallacies.',
        status: 'PLANNED',
        tag: 'AI Intelligence',
        pillar: 'AI Services'
      },
      {
        id: 'p6-4',
        title: 'Native Mobile Push Notifications (FCM / APNs)',
        desc: 'Mobile lockscreen alerts when another Freak challenges your opinion or replies to your argument.',
        status: 'PLANNED',
        tag: 'Mobile Expo',
        pillar: 'Mobile App'
      },
      {
        id: 'p6-5',
        title: 'Personality Freak Map Discovery',
        desc: 'Generates personal breakdown: "You are 82% Tech Freak, 71% Business Freak, 64% Travel Freak".',
        status: 'PLANNED',
        tag: 'Personalization',
        pillar: 'Growth Loop'
      }
    ]
  }
];

export default function TasksRoadmapPage() {
  const [filter, setFilter] = useState<'ALL' | 'COMPLETED' | 'REMAINING'>('ALL');

  const totalTasks = PHASES_DATA.reduce((acc, p) => acc + p.tasks.length, 0);
  const completedTasks = PHASES_DATA.reduce(
    (acc, p) => acc + p.tasks.filter(t => t.status === 'COMPLETED').length,
    0
  );
  const inProgressTasks = PHASES_DATA.reduce(
    (acc, p) => acc + p.tasks.filter(t => t.status === 'IN_PROGRESS').length,
    0
  );
  const plannedTasks = PHASES_DATA.reduce(
    (acc, p) => acc + p.tasks.filter(t => t.status === 'PLANNED').length,
    0
  );

  const overallPercent = Math.round((completedTasks / totalTasks) * 100);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-amber-400 selection:text-black">
      {/* Subtle Light Mode Gradient Glow */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[400px] bg-gradient-to-b from-amber-200/40 via-purple-100/30 to-transparent blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-blue-100/40 blur-3xl" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-10">
        {/* Navigation Bar */}
        <div className="flex items-center justify-between pb-6 mb-8 border-b border-slate-200">
          <Link
            href="/"
            className="flex items-center gap-3 group text-slate-900 no-underline hover:opacity-90 transition-opacity"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-red-500 flex items-center justify-center font-black text-white text-xl shadow-md shadow-amber-500/20">
              ⚡
            </div>
            <div>
              <div className="font-extrabold text-lg tracking-tight flex items-center gap-2">
                FeelFreak <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 font-semibold">v2.2.0</span>
              </div>
              <div className="text-xs text-slate-500 font-medium">Gamified Debate &amp; Opinion Network Manifesto</div>
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            <Link
              href="/swagger"
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 border border-slate-200 shadow-sm transition-all flex items-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5 text-blue-600" /> Swagger API
            </Link>
            <Link
              href="/admin"
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 border border-slate-200 shadow-sm transition-all flex items-center gap-1.5"
            >
              <Shield className="w-3.5 h-3.5 text-amber-600" /> Admin
            </Link>
            <Link
              href="/"
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-white text-xs font-bold transition-all shadow-md shadow-amber-500/25 flex items-center gap-1.5"
            >
              Launch App <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Hero Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold tracking-wide uppercase mb-3">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" /> &quot;Come with an opinion. Leave with a reputation.&quot;
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mb-3">
            FeelFreak Master <span className="bg-gradient-to-r from-amber-600 via-red-600 to-purple-600 bg-clip-text text-transparent">Execution Checklist</span>
          </h1>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            The complete engineering breakdown of what has been built versus upcoming strategic roadmap points according to the FeelFreak Product Vision.
          </p>
        </div>

        {/* 4 Pillars Card Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {MANIFESTO_PILLARS.map((p, pIdx) => (
            <div key={pIdx} className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span
                  className="text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider border"
                  style={{ backgroundColor: p.bg, color: p.color, borderColor: `${p.color}40` }}
                >
                  {p.badge}
                </span>
              </div>
              <div className="text-xs font-bold text-slate-900">{p.title}</div>
              <p className="text-[11px] text-slate-500 leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>

        {/* Metrics Overview Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm relative overflow-hidden">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Overall Progress</div>
            <div className="text-3xl font-black text-amber-600">{overallPercent}%</div>
            <div className="w-full h-2 bg-slate-100 rounded-full mt-3 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full" style={{ width: `${overallPercent}%` }} />
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Completed Tasks</div>
            <div className="text-3xl font-black text-emerald-600 flex items-center gap-1.5">
              {completedTasks} <span className="text-xs font-bold text-slate-400">/ {totalTasks}</span>
            </div>
            <div className="text-xs text-emerald-700 mt-2 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Production Verified
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">In Progress</div>
            <div className="text-3xl font-black text-purple-600">{inProgressTasks}</div>
            <div className="text-xs text-purple-700 mt-2 font-semibold flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-purple-600" /> Active Sprint
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Planned Roadmap</div>
            <div className="text-3xl font-black text-cyan-700">{plannedTasks}</div>
            <div className="text-xs text-cyan-800 mt-2 font-semibold flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-cyan-600" /> Next Phase
            </div>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-200/80 border border-slate-300">
            <button
              onClick={() => setFilter('ALL')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filter === 'ALL'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Items ({totalTasks})
            </button>
            <button
              onClick={() => setFilter('COMPLETED')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filter === 'COMPLETED'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Completed ({completedTasks})
            </button>
            <button
              onClick={() => setFilter('REMAINING')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filter === 'REMAINING'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Remaining ({inProgressTasks + plannedTasks})
            </button>
          </div>

          <div className="text-xs text-slate-500 font-mono font-medium">
            14 Tribes Active • OpenAI gpt-4o-mini • MySQL 8.x
          </div>
        </div>

        {/* Phase Sections */}
        <div className="space-y-6">
          {PHASES_DATA.map((phase) => {
            const filteredTasks = phase.tasks.filter((t) => {
              if (filter === 'ALL') return true;
              if (filter === 'COMPLETED') return t.status === 'COMPLETED';
              if (filter === 'REMAINING') return t.status !== 'COMPLETED';
              return true;
            });

            if (filteredTasks.length === 0) return null;

            return (
              <div
                key={phase.phaseNum}
                className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6 sm:p-7 transition-all hover:shadow-md"
              >
                {/* Phase Header */}
                <div className="flex items-start justify-between flex-wrap gap-4 mb-5 pb-5 border-b border-slate-100">
                  <div className="flex items-start gap-3.5">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center font-black text-base shadow-sm shrink-0"
                      style={{ backgroundColor: phase.accentBg, color: phase.accentColor }}
                    >
                      0{phase.phaseNum}
                    </div>
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider mb-0.5" style={{ color: phase.accentColor }}>
                        Phase {phase.phaseNum}
                      </div>
                      <h2 className="text-lg sm:text-xl font-bold text-slate-900">{phase.phaseTitle}</h2>
                      <p className="text-xs sm:text-sm text-slate-500 mt-0.5 max-w-2xl">{phase.summary}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-[11px] font-bold text-slate-400 uppercase">Completion</div>
                      <div className="text-sm font-black text-slate-900">{phase.progressPercent}%</div>
                    </div>
                    <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${phase.progressPercent}%`,
                          backgroundColor: phase.accentColor
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Task Items Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {filteredTasks.map((task) => {
                    const isDone = task.status === 'COMPLETED';
                    const isProg = task.status === 'IN_PROGRESS';

                    return (
                      <div
                        key={task.id}
                        className={`p-4 rounded-xl border transition-all flex items-start gap-3 ${
                          isDone
                            ? 'bg-emerald-50/50 border-emerald-200/80'
                            : isProg
                            ? 'bg-purple-50/60 border-purple-200'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="mt-0.5 shrink-0">
                          {isDone ? (
                            <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600" />
                          ) : isProg ? (
                            <div className="w-4 h-4 rounded-full border-2 border-purple-600 border-t-transparent animate-spin" />
                          ) : (
                            <Circle className="w-4.5 h-4.5 text-slate-400" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <h3 className="text-sm font-bold text-slate-900 truncate">
                              {task.title}
                            </h3>
                            <span
                              className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0 ${
                                isDone
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                  : isProg
                                  ? 'bg-purple-100 text-purple-800 border border-purple-300'
                                  : 'bg-slate-200 text-slate-700 border border-slate-300'
                              }`}
                            >
                              {task.status.replace('_', ' ')}
                            </span>
                          </div>

                          <p className="text-xs text-slate-600 leading-relaxed">{task.desc}</p>

                          <div className="mt-2 flex items-center gap-2">
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white text-slate-600 border border-slate-200 shadow-2xs">
                              {task.tag}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="mt-12 pt-6 border-t border-slate-200 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>FeelFreak Architecture &amp; Execution Roadmap · August 2026</div>
          <div className="flex items-center gap-3">
            <Link href="/swagger" className="text-blue-600 font-semibold hover:underline">
              Swagger API Spec
            </Link>
            <span>·</span>
            <Link href="/" className="text-amber-600 font-semibold hover:underline">
              Debate Arena
            </Link>
            <span>·</span>
            <Link href="/admin" className="text-slate-600 font-semibold hover:underline">
              Admin Telemetry
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
