import React, { useState, useEffect, useRef } from 'react';
import {
  Flame,
  Search,
  Plus,
  Bell,
  Sparkles,
  Shield,
  Zap,
  TrendingUp,
  LogOut,
  User as UserIcon,
  Swords,
  Users,
  ChevronRight,
  Loader2,
  X
} from 'lucide-react';
import { User, Notification, Debate, Community } from '../../types';
import { NotificationDropdown } from './NotificationDropdown';
import { api } from '../../lib/api';

interface NavbarProps {
  user: User | null;
  notifications: Notification[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenCreate: (initialTab?: 'QUESTION' | 'POLL' | 'DEBATE' | 'DISCUSSION' | 'HOT_TAKE') => void;
  onStreakCheckIn: () => void;
  onSelectDebate?: (id: string) => void;
  onSelectUser?: (username: string) => void;
  onSelectCommunity?: (slug: string) => void;
  onLogout?: () => void;
  onOpenAuth?: () => void;
  onRespondChallenge?: (battleId: string, action: 'ACCEPT' | 'REJECT') => Promise<void>;
  allDebates?: Debate[];
  allCommunities?: Community[];
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  notifications,
  activeTab,
  setActiveTab,
  onOpenCreate,
  onStreakCheckIn,
  onSelectDebate,
  onSelectUser,
  onSelectCommunity,
  onLogout,
  onOpenAuth,
  onRespondChallenge,
  allDebates = [],
  allCommunities = [],
}) => {
  const [showNotifs, setShowNotifs] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [streakChecked, setStreakChecked] = useState(false);
  const [userResults, setUserResults] = useState<User[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleStreakClick = () => {
    if (!streakChecked) {
      setStreakChecked(true);
      onStreakCheckIn();
    }
  };

  // Debounced search for Freaks
  useEffect(() => {
    if (!searchQuery.trim()) {
      setUserResults([]);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setIsSearching(true);
        const users = await api.searchUsers(searchQuery);
        setUserResults(users);
      } catch (err) {
        console.error('Error searching freaks:', err);
      } finally {
        setIsSearching(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Close search dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const matchingDebates = searchQuery.trim()
    ? allDebates.filter(d => d.title.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 3)
    : [];

  const matchingCommunities = searchQuery.trim()
    ? allCommunities.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 3)
    : [];

  const hasAnyResults = userResults.length > 0 || matchingDebates.length > 0 || matchingCommunities.length > 0;

  return (
    <header
      className="sticky top-0 z-40 w-full backdrop-blur-md px-3 sm:px-4 lg:px-6 py-2.5 border-b transition-all"
      style={{
        backgroundColor: 'var(--nav-bg)',
        borderColor: 'var(--nav-border)',
      }}
    >
      <div className="w-full max-w-full 2xl:max-w-[94%] mx-auto flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <button
            id="nav-logo-btn"
            onClick={() => setActiveTab('hq')}
            className="flex items-center gap-2 group text-left cursor-pointer focus:outline-none"
          >
            {/* Bespoke Duel-Flames + Clash Spark Logo */}
            <div className="relative w-9 h-9 shrink-0 group">
              <div className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 opacity-60 blur-md group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
              <div className="relative w-full h-full rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 p-[1.5px] shadow-lg shadow-purple-950/40">
                <div className="w-full h-full rounded-[10px] bg-[#090b14] flex items-center justify-center overflow-hidden relative">
                  <div className="absolute inset-0 bg-[radial-gradient(#f59e0b_0.5px,transparent_0.5px)] opacity-20 [background-size:6px_6px]" />
                  <svg
                    viewBox="0 0 48 48"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-full h-full p-1.5 transform group-hover:scale-110 transition-transform duration-300 drop-shadow-[0_0_8px_rgba(245,158,11,0.7)]"
                  >
                    <defs>
                      <linearGradient id="nav-flame-left" x1="8" y1="40" x2="24" y2="4" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#F59E0B" />
                        <stop offset="0.5" stopColor="#EF4444" />
                        <stop offset="1" stopColor="#EC4899" />
                      </linearGradient>
                      <linearGradient id="nav-flame-right" x1="40" y1="40" x2="24" y2="4" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#8B5CF6" />
                        <stop offset="0.5" stopColor="#6366F1" />
                        <stop offset="1" stopColor="#3B82F6" />
                      </linearGradient>
                      <linearGradient id="nav-core-spark" x1="24" y1="12" x2="24" y2="38" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#FFFFFF" />
                        <stop offset="0.4" stopColor="#FDE047" />
                        <stop offset="1" stopColor="#F97316" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M14 38C10 32 10 24 16 16C17 21 20 23 21 21C22 18 20 12 24 6C27 12 30 16 26 23C30 21 32 17 34 22C37 28 35 34 32 38C28 42 18 42 14 38Z"
                      fill="url(#nav-flame-left)"
                      opacity="0.9"
                    />
                    <path
                      d="M34 38C38 32 38 24 32 16C31 21 28 23 27 21C26 18 28 12 24 6C21 12 18 16 22 23C18 21 16 17 14 22C11 28 13 34 16 38C20 42 30 42 34 38Z"
                      fill="url(#nav-flame-right)"
                      opacity="0.75"
                      style={{ mixBlendMode: 'screen' }}
                    />
                    <path
                      d="M25 10L18 26H25L23 38L32 22H25L27 10Z"
                      fill="url(#nav-core-spark)"
                    />
                  </svg>
                </div>
              </div>
            </div>
            <div>
              <span
                className="text-xl font-black tracking-tight italic font-mono flex items-center"
                style={{ color: 'var(--color-text-primary)' }}
              >
                FEEL<span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-rose-500 to-purple-500 ml-0.5">FREAK</span>
              </span>
            </div>
          </button>
        </div>

        {/* Global Live Search */}
        <div ref={searchRef} className="hidden md:flex flex-1 max-w-md mx-4 relative">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="global-search-input"
              type="text"
              placeholder="Search debates, tribes, hot takes & freaks..."
              value={searchQuery}
              onFocus={() => setIsSearchOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchOpen(true);
              }}
              className="w-full bg-zinc-900/90 border border-zinc-800 text-sm text-zinc-100 placeholder-zinc-500 rounded-xl pl-9 pr-8 py-2 focus:outline-none focus:border-amber-500/80 focus:ring-1 focus:ring-amber-500 transition-all font-medium"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-md hover:bg-neutral-800 text-neutral-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Live Search Results Popup */}
          {isSearchOpen && searchQuery.trim().length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl shadow-black/80 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150 max-h-[420px] overflow-y-auto custom-scrollbar">
              {/* FREAKS / USERS SECTION */}
              <div className="p-2 border-b border-neutral-800/80">
                <div className="px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <UserIcon className="w-3 h-3" />
                    Freaks ({userResults.length})
                  </span>
                  {isSearching && <Loader2 className="w-3 h-3 animate-spin text-amber-400" />}
                </div>

                {userResults.length > 0 ? (
                  <div className="space-y-1 mt-1">
                    {userResults.map((u) => (
                      <div
                        key={u.id}
                        onClick={() => {
                          setIsSearchOpen(false);
                          setSearchQuery('');
                          if (onSelectUser) onSelectUser(u.username);
                        }}
                        className="p-2 rounded-xl hover:bg-neutral-800/80 transition-colors flex items-center justify-between cursor-pointer group"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={u.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${u.username}`}
                            alt={u.username}
                            className="w-8 h-8 rounded-full border border-neutral-700 object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-white group-hover:text-amber-400 transition-colors truncate">
                                @{u.username}
                              </span>
                              <span className="px-1.5 py-0.2 rounded text-[8px] font-mono bg-neutral-950 text-neutral-400 border border-neutral-800">
                                LVL {u.level || 1}
                              </span>
                            </div>
                            <p className="text-[10px] text-neutral-400 font-mono">
                              {(u.fp || 0).toLocaleString()} FP • {(u as any).debatesWon || 0} Wins
                            </p>
                          </div>
                        </div>

                        <span className="text-[10px] font-mono text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity flex items-center">
                          View Profile <ChevronRight className="w-3 h-3" />
                        </span>
                      </div>
                    ))}
                  </div>
                ) : !isSearching ? (
                  <p className="px-2.5 py-1.5 text-xs text-neutral-500 font-mono">No Freaks found for "{searchQuery}"</p>
                ) : null}
              </div>

              {/* TRIBES SECTION */}
              {matchingCommunities.length > 0 && (
                <div className="p-2 border-b border-neutral-800/80">
                  <div className="px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                    <Users className="w-3 h-3" />
                    Tribes ({matchingCommunities.length})
                  </div>
                  <div className="space-y-1 mt-1">
                    {matchingCommunities.map((c) => (
                      <div
                        key={c.id}
                        onClick={() => {
                          setIsSearchOpen(false);
                          setSearchQuery('');
                          if (onSelectCommunity) {
                            onSelectCommunity(c.slug);
                          } else {
                            setActiveTab('communities');
                          }
                        }}
                        className="p-2 rounded-xl hover:bg-neutral-800/80 transition-colors flex items-center justify-between cursor-pointer group"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-lg">{c.icon || '⚔️'}</span>
                          <div className="min-w-0">
                            <span className="text-xs font-bold text-white group-hover:text-cyan-400 transition-colors truncate block">
                              {c.name}
                            </span>
                            <span className="text-[10px] text-neutral-400 font-mono">
                              {(c.memberCount || 1).toLocaleString()} Citizens
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-neutral-600 group-hover:text-cyan-400" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* DEBATES SECTION */}
              {matchingDebates.length > 0 && (
                <div className="p-2">
                  <div className="px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                    <Swords className="w-3 h-3" />
                    Arena Debates ({matchingDebates.length})
                  </div>
                  <div className="space-y-1 mt-1">
                    {matchingDebates.map((d) => (
                      <div
                        key={d.id}
                        onClick={() => {
                          setIsSearchOpen(false);
                          setSearchQuery('');
                          if (onSelectDebate) {
                            onSelectDebate(d.id);
                          } else {
                            setActiveTab('debates');
                          }
                        }}
                        className="p-2 rounded-xl hover:bg-neutral-800/80 transition-colors flex items-center justify-between cursor-pointer group"
                      >
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-white group-hover:text-purple-400 transition-colors line-clamp-1">
                            {d.title}
                          </span>
                          <span className="text-[10px] text-neutral-400 font-mono">
                            {(d.totalVotes || 0).toLocaleString()} Votes • by @{d.authorUsername}
                          </span>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-neutral-600 group-hover:text-purple-400" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Action Controls & Gamification Badges */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {user ? (
            <>
              {/* Active Daily Streak Indicator Badge (compact on phone) */}
              <div
                id="streak-status-badge"
                title={`Active Daily Streak: ${user.streakDays || 1} Day${(user.streakDays || 1) > 1 ? 's' : ''}`}
                className="flex items-center gap-1 px-2 sm:px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold cursor-default"
              >
                <Zap className="w-3.5 h-3.5 fill-amber-400 text-amber-400 animate-pulse shrink-0" />
                <span className="font-mono">{user.streakDays || 1}d <span className="hidden sm:inline">Streak 🔥</span></span>
              </div>

              {/* Level & FP Indicator (compact on phone) */}
              <div
                id="user-fp-badge"
                onClick={() => setActiveTab('profile')}
                className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 cursor-pointer hover:border-zinc-700 transition-colors"
              >
                <div className="flex items-center gap-1 text-xs font-bold text-indigo-400 font-mono">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span>L{user.level || 1}</span>
                </div>
                <div className="h-3 w-px bg-zinc-800" />
                <div className="text-xs font-semibold text-zinc-300 font-mono">
                  {(user.fp || 0).toLocaleString()} <span className="text-zinc-500 text-[10px] hidden sm:inline">FP</span>
                </div>
              </div>

              {/* Global Rank Pill */}
              <div
                onClick={() => setActiveTab('leaderboards')}
                className="hidden xl:flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 text-xs font-medium text-zinc-400 hover:text-white cursor-pointer transition-colors"
              >
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                <span>Rank #{user.globalRank || 1}</span>
              </div>

              {/* Quick Create Action */}
              <button
                id="nav-create-btn"
                onClick={() => onOpenCreate()}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/20 transition-all hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Create</span>
              </button>

              {/* Notifications Dropdown */}
              <div className="relative">
                <button
                  id="notifications-toggle-btn"
                  aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications'}
                  onClick={() => setShowNotifs(!showNotifs)}
                  className="relative p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors cursor-pointer"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-pink-500 text-white text-[10px] font-bold flex items-center justify-center animate-bounce" aria-hidden="true">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotifs && (
                  <NotificationDropdown
                    notifications={notifications}
                    onClose={() => setShowNotifs(false)}
                    onRespondChallenge={onRespondChallenge}
                    onSelectNotification={(link) => {
                      setShowNotifs(false);
                      if (link?.includes('debates')) setActiveTab('debates');
                      else if (link?.includes('battles')) setActiveTab('battles');
                    }}
                  />
                )}
              </div>

              {/* User Profile Pill */}
              <button
                id="nav-profile-pill"
                onClick={() => setActiveTab('profile')}
                className="flex items-center gap-2 p-1 pl-1.5 pr-2.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-colors cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg overflow-hidden shrink-0 border border-amber-500/40 bg-neutral-800 flex items-center justify-center">
                  <img
                    src={user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.username}`}
                    alt={user.username}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="%23f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-xs font-semibold text-zinc-200 hidden sm:inline truncate max-w-[90px]">
                  @{user.username}
                </span>
              </button>

              {/* Logout button */}
              {onLogout && (
                <button
                  id="nav-logout-btn"
                  onClick={onLogout}
                  title="Sign Out"
                  aria-label="Sign out"
                  className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-red-400 hover:border-red-900/50 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              )}
            </>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold transition-all cursor-pointer"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
