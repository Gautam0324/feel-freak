'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Search,
  Copy,
  Check,
  Shield,
  ArrowRight,
  Sparkles,
  ExternalLink,
  Code2,
  Terminal,
  Zap
} from 'lucide-react';

interface Endpoint {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string;
  summary: string;
  auth: boolean;
  tag: string;
  description: string;
  params?: string[];
  body?: string;
  response: string;
}

const ENDPOINTS: Endpoint[] = [
  // Auth & Identity
  {
    method: 'POST',
    path: '/api/auth/register',
    summary: 'Register new Freak identity',
    auth: false,
    tag: 'Auth & Users',
    description: 'Registers a new user account with initial +100 Freak Points bonus.',
    body: JSON.stringify({ username: 'neo_freak', email: 'neo@example.com', password: 'secure_password' }, null, 2),
    response: JSON.stringify({ success: true, data: { token: 'jwt_token_here', user: { id: 'u_123', username: 'neo_freak', fp: 100 } } }, null, 2)
  },
  {
    method: 'POST',
    path: '/api/auth/login',
    summary: 'Authenticate existing user',
    auth: false,
    tag: 'Auth & Users',
    description: 'Returns JWT bearer token and user profile state upon matching credentials.',
    body: JSON.stringify({ usernameOrEmail: 'neo_freak', password: 'secure_password' }, null, 2),
    response: JSON.stringify({ success: true, data: { token: 'jwt_token_here', user: { id: 'u_123', username: 'neo_freak' } } }, null, 2)
  },
  {
    method: 'GET',
    path: '/api/auth/me',
    summary: 'Get active session profile',
    auth: true,
    tag: 'Auth & Users',
    description: 'Returns logged-in user profile, level, streak stats, follower counts, and active daily missions.',
    response: JSON.stringify({ success: true, data: { user: { id: 'u_123', username: 'neo_freak', level: 3, fp: 340, followersCount: 42, followingCount: 18 } } }, null, 2)
  },
  {
    method: 'PATCH',
    path: '/api/users/me',
    summary: 'Update profile and @username',
    auth: true,
    tag: 'Auth & Users',
    description: 'Updates bio, avatar, or @username (subject to 90-day cooldown constraint).',
    body: JSON.stringify({ bio: 'High-conviction debater and AI enthusiast.', displayName: 'Neo Freak' }, null, 2),
    response: JSON.stringify({ success: true, data: { message: 'Profile updated successfully!' } }, null, 2)
  },
  {
    method: 'POST',
    path: '/api/users/:targetUserId/follow',
    summary: '1-Click Follow / Unfollow user',
    auth: true,
    tag: 'Social Graph',
    description: 'Toggles following state and awards +15 FP reward for active social engagement.',
    params: ['targetUserId (string)'],
    response: JSON.stringify({ success: true, data: { isFollowing: true, followersCount: 43, fpEarned: 15 } }, null, 2)
  },
  {
    method: 'POST',
    path: '/api/streaks/checkin',
    summary: '24-hour daily streak check-in',
    auth: true,
    tag: 'Gamification',
    description: 'Validates 20h–48h streak window and awards +25 FP with multiplier.',
    response: JSON.stringify({ success: true, data: { streakDays: 5, fpReward: 25 } }, null, 2)
  },

  // Debates
  {
    method: 'GET',
    path: '/api/debates',
    summary: 'List active and resolved debates',
    auth: false,
    tag: 'Debates Arena',
    description: 'Retrieves all debates with vote tallies, arguments counts, and categorized filters.',
    response: JSON.stringify({ success: true, data: { debates: [{ id: 'deb_1', title: 'Booking.com vs MakeMyTrip: Which one is better?', votesA: 142, votesB: 98 }] } }, null, 2)
  },
  {
    method: 'POST',
    path: '/api/debates/:id/vote',
    summary: 'Vote on Side A or Side B',
    auth: true,
    tag: 'Debates Arena',
    description: 'Cast stance vote on debate and calculate real-time percentage split (+15 FP).',
    params: ['id (string)'],
    body: JSON.stringify({ side: 'A' }, null, 2),
    response: JSON.stringify({ success: true, data: { votesA: 143, votesB: 98, totalVotes: 241, userVoted: 'A' } }, null, 2)
  },
  {
    method: 'POST',
    path: '/api/debates/:id/arguments',
    summary: 'Submit steelmanned debate argument',
    auth: true,
    tag: 'Debates Arena',
    description: 'Post structured PRO or CON reasoning (+25 FP).',
    params: ['id (string)'],
    body: JSON.stringify({ side: 'PRO', content: 'Empirical pricing transparency completely favors Booking.com with zero hidden fees.' }, null, 2),
    response: JSON.stringify({ success: true, data: { argumentId: 'arg_99', fpEarned: 25 } }, null, 2)
  },

  // Questions & Polls
  {
    method: 'GET',
    path: '/api/questions',
    summary: 'List quick polls and daily question',
    auth: false,
    tag: 'Polls & Questions',
    description: 'Fetches active sentiment polls, option vote percentages, and total comments count.',
    response: JSON.stringify({ success: true, data: { questions: [{ id: 'q_1', title: 'Zomato vs Swiggy: Which one is better in 2026?', commentsCount: 78 }] } }, null, 2)
  },
  {
    method: 'GET',
    path: '/api/questions/:id/comments',
    summary: 'Get poll argument drawer comments',
    auth: false,
    tag: 'Polls & Questions',
    description: 'Retrieves all perspective arguments and nested replies for a specific poll.',
    params: ['id (string)'],
    response: JSON.stringify({ success: true, data: { comments: [{ id: 'comm_1', authorUsername: 'alex_trader', content: 'Swiggy Instamart is unbeatable for fast delivery.', replies: [] }] } }, null, 2)
  },
  {
    method: 'POST',
    path: '/api/questions/:id/comments',
    summary: 'Post argument comment on poll',
    auth: true,
    tag: 'Polls & Questions',
    description: 'Adds an argument perspective on the poll card (+10 FP).',
    params: ['id (string)'],
    body: JSON.stringify({ content: 'Zomato Gold dining out discounts save significantly more on weekends.' }, null, 2),
    response: JSON.stringify({ success: true, data: { commentId: 'comm_102', fpEarned: 10 } }, null, 2)
  },
  {
    method: 'POST',
    path: '/api/questions/:id/comments/:commentId/reply',
    summary: 'Reply / Counter a poll argument',
    auth: true,
    tag: 'Polls & Questions',
    description: 'Submits a nested counter-rebuttal to a specific poll argument.',
    params: ['id (string)', 'commentId (string)'],
    body: JSON.stringify({ content: 'That depends on the city tier; tier 2 cities have far better Swiggy coverage.' }, null, 2),
    response: JSON.stringify({ success: true, data: { replyId: 'rep_501' } }, null, 2)
  },

  // 1v1 Battle Arena
  {
    method: 'GET',
    path: '/api/battles',
    summary: 'Fetch live 1v1 arena battles',
    auth: false,
    tag: '1v1 Battle Arena',
    description: 'Lists all active 1v1 duels with combatant cards, round steppers, and spectator voting counts.',
    response: JSON.stringify({ success: true, data: { battles: [{ id: 'bat_1', hostUsername: 'sarah_ai', challengerUsername: 'marcus_dev', status: 'ACTIVE', votesA: 55, votesB: 42 }] } }, null, 2)
  },
  {
    method: 'POST',
    path: '/api/battles',
    summary: 'Issue direct 1v1 challenge to host',
    auth: true,
    tag: '1v1 Battle Arena',
    description: 'Challenges any post author to a direct 5-round battle (+50 FP & Host Floating Island Notification).',
    body: JSON.stringify({ targetUserId: 'u_882', topic: 'Is AI-generated code creating technical debt faster than solutions?' }, null, 2),
    response: JSON.stringify({ success: true, data: { battleId: 'bat_999', status: 'PENDING' } }, null, 2)
  },

  // Automater & Admin
  {
    method: 'POST',
    path: '/api/admin/automater/trigger',
    summary: 'Trigger simulated bot activity cycle',
    auth: true,
    tag: 'Automater & AI',
    description: 'Generates on-the-fly OpenAI topics, bot votes, and 50-200 arguments without touching real users.',
    response: JSON.stringify({ success: true, data: { message: 'Automated post & interaction cycle executed successfully!' } }, null, 2)
  }
];

export default function SwaggerPage() {
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState('ALL');
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const tags = ['ALL', ...Array.from(new Set(ENDPOINTS.map((e) => e.tag)))];

  const filteredEndpoints = ENDPOINTS.filter((ep) => {
    const matchesTag = selectedTag === 'ALL' || ep.tag === selectedTag;
    const matchesSearch =
      ep.path.toLowerCase().includes(search.toLowerCase()) ||
      ep.summary.toLowerCase().includes(search.toLowerCase()) ||
      ep.description.toLowerCase().includes(search.toLowerCase());
    return matchesTag && matchesSearch;
  });

  const handleCopy = (path: string) => {
    navigator.clipboard.writeText(path);
    setCopiedPath(path);
    setTimeout(() => setCopiedPath(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-blue-200 selection:text-blue-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5 text-slate-900 no-underline hover:opacity-90">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center font-black text-white text-sm shadow-xs">
              ⚡
            </div>
            <span className="font-extrabold text-base tracking-tight">
              FeelFreak <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-bold">API v2.2.0</span>
            </span>
          </Link>
          <span className="text-slate-300">|</span>
          <span className="text-xs font-semibold text-slate-500 hidden sm:inline">OpenAPI &amp; Swagger Spec</span>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/tasks"
            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition-all flex items-center gap-1.5"
          >
            Checklist Model
          </Link>
          <Link
            href="/admin"
            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition-all flex items-center gap-1.5"
          >
            Admin Panel
          </Link>
          <Link
            href="/"
            className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
          >
            Launch App <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Banner Header */}
        <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-white to-slate-50 border border-slate-200 shadow-xs mb-8">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wide mb-2.5">
                <BookOpen className="w-3.5 h-3.5" /> RESTful Architecture Reference
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-2">
                FeelFreak Interactive Swagger API
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
                Complete REST endpoint documentation for debates, polls, 1v1 battle arena, OpenAI topic generation, and gamification mechanics.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-100 border border-slate-200 text-xs font-mono text-slate-700 shrink-0">
              <div className="font-bold text-slate-900 mb-1">Base URL:</div>
              <div className="bg-white px-2.5 py-1 rounded border border-slate-200 select-all">
                https://feelfreak.com/api
              </div>
            </div>
          </div>
        </div>

        {/* Search & Tag Filter */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search endpoints (e.g. /debates, follow)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 shadow-xs"
            />
          </div>

          <div className="flex items-center gap-1.5 flex-wrap w-full sm:w-auto">
            {tags.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  selectedTag === tag
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Endpoints List */}
        <div className="space-y-4">
          {filteredEndpoints.map((ep, idx) => {
            const isGet = ep.method === 'GET';
            const isPost = ep.method === 'POST';
            const isPatch = ep.method === 'PATCH';
            const isDelete = ep.method === 'DELETE';

            const methodBg = isGet
              ? 'bg-blue-50 text-blue-700 border-blue-200'
              : isPost
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : isPatch
              ? 'bg-amber-50 text-amber-700 border-amber-200'
              : 'bg-red-50 text-red-700 border-red-200';

            return (
              <div
                key={idx}
                className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden transition-all hover:border-slate-300"
              >
                {/* Header */}
                <div className="p-4 sm:p-5 flex items-start justify-between flex-wrap gap-3 border-b border-slate-100">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className={`px-2.5 py-1 rounded-md text-xs font-black uppercase tracking-wider border ${methodBg}`}>
                      {ep.method}
                    </span>
                    <div className="font-mono text-sm font-bold text-slate-900 flex items-center gap-2">
                      <span>{ep.path}</span>
                      <button
                        onClick={() => handleCopy(ep.path)}
                        title="Copy endpoint path"
                        className="p-1 text-slate-400 hover:text-slate-700 transition-colors"
                      >
                        {copiedPath === ep.path ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                      {ep.tag}
                    </span>
                    {ep.auth && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
                        <Shield className="w-3 h-3" /> Auth Required
                      </span>
                    )}
                  </div>
                </div>

                {/* Body & Specs */}
                <div className="p-4 sm:p-5 bg-slate-50/50 space-y-4">
                  <div>
                    <div className="text-xs font-bold text-slate-700 mb-1">{ep.summary}</div>
                    <p className="text-xs text-slate-500">{ep.description}</p>
                  </div>

                  {ep.params && (
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Parameters:</div>
                      <div className="flex gap-2 flex-wrap">
                        {ep.params.map((p, pIdx) => (
                          <span key={pIdx} className="text-xs font-mono px-2 py-0.5 rounded bg-white text-slate-700 border border-slate-200">
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {ep.body && (
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1">
                          <Code2 className="w-3.5 h-3.5" /> Request Body (JSON):
                        </div>
                        <pre className="p-3 rounded-lg bg-slate-900 text-emerald-400 text-xs font-mono overflow-x-auto">
                          {ep.body}
                        </pre>
                      </div>
                    )}

                    <div className={ep.body ? '' : 'md:col-span-2'}>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1">
                        <Terminal className="w-3.5 h-3.5" /> Response (200 OK):
                      </div>
                      <pre className="p-3 rounded-lg bg-slate-900 text-blue-300 text-xs font-mono overflow-x-auto">
                        {ep.response}
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
