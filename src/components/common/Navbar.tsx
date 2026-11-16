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
  X,
  Smartphone,
  Download
} from 'lucide-react';
import { User, Notification, Debate, Community } from '../../types';
import { NotificationDropdown } from './NotificationDropdown';
import { BrandLogo } from './BrandLogo';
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
      className="sticky top-0 z-40 w-full backdrop-blur-md px-2 sm:px-4 lg:px-6 py-2 sm:py-2.5 border-b transition-all"
      style={{
        backgroundColor: 'var(--nav-bg)',
        borderColor: 'var(--nav-border)',
      }}
    >
      <div className="w-full max-w-full 2xl:max-w-7xl mx-auto flex items-center justify-between gap-1 sm:gap-4 min-w-0">
        {/* Brand */}
        <div className="flex items-center shrink-0">
          <button
            id="nav-logo-btn"
            onClick={() => setActiveTab('hq')}
            className="flex items-center group text-left cursor-pointer focus:outline-none p-0.5 sm:p-1 rounded-xl hover:opacity-90 transition-opacity"
            title="FeelFreak HQ"
          >
            <div className="sm:hidden">
              <BrandLogo size="xs" color="var(--color-primary)" />
            </div>
            <div className="hidden sm:block">
              <BrandLogo size="md" color="var(--color-primary)" />
            </div>
          </button>
        </div>

        {/* Global Live Search */}
        <div ref={searchRef} className="hidden md:flex flex-1 max-w-md mx-4 relative">
          <div className="relative w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--color-text-muted)' }} />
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
              className="w-full text-sm rounded-xl pl-9 pr-8 py-2 focus:outline-none focus:ring-2 focus:ring-[#00ADA5]/50 transition-all font-medium border"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                style={{ color: 'var(--color-text-muted)' }}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Live Search Results Popup */}
          {isSearchOpen && searchQuery.trim().length > 0 && (
            <div
              className="absolute top-full left-0 right-0 mt-2 border rounded-2xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150 max-h-[420px] overflow-y-auto custom-scrollbar"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                boxShadow: 'var(--shadow-modal)',
              }}
            >
              {/* FREAKS / USERS SECTION */}
              <div className="p-2 border-b" style={{ borderColor: 'var(--color-border)' }}>
                <div className="px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-amber-500 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <UserIcon className="w-3 h-3" />
                    Freaks ({userResults.length})
                  </span>
                  {isSearching && <Loader2 className="w-3 h-3 animate-spin text-amber-500" />}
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
                        className="p-2 rounded-xl transition-all flex items-center justify-between cursor-pointer group hover:bg-[#00ADA5]/10"
                        style={{ color: 'var(--color-text-primary)' }}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={u.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${u.username}`}
                            alt={u.username}
                            className="w-8 h-8 rounded-full border object-cover shrink-0"
                            style={{ borderColor: 'var(--color-border)' }}
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold truncate group-hover:text-[#00ADA5] transition-colors" style={{ color: 'var(--color-text-primary)' }}>
                                @{u.username}
                              </span>
                              <span className="px-1.5 py-0.5 rounded text-[8px] font-mono font-bold border" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)' }}>
                                LVL {u.level || 1}
                              </span>
                            </div>
                            <p className="text-[10px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
                              {(u.fp || 0).toLocaleString()} FP • {(u as any).debatesWon || 0} Wins
                            </p>
                          </div>
                        </div>

                        <span className="text-[10px] font-mono font-bold text-[#00ADA5] opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5">
                          View Profile <ChevronRight className="w-3 h-3" />
                        </span>
                      </div>
                    ))}
                  </div>
                ) : !isSearching ? (
                  <p className="px-2.5 py-1.5 text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>No Freaks found for "{searchQuery}"</p>
                ) : null}
              </div>

              {/* TRIBES SECTION */}
              {matchingCommunities.length > 0 && (
                <div className="p-2 border-b" style={{ borderColor: 'var(--color-border)' }}>
                  <div className="px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-500 flex items-center gap-1.5">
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
                        className="p-2 rounded-xl transition-all flex items-center justify-between cursor-pointer group hover:bg-[#00ADA5]/10"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-lg">{c.icon || '⚔️'}</span>
                          <div className="min-w-0">
                            <span className="text-xs font-bold truncate block group-hover:text-[#00ADA5] transition-colors" style={{ color: 'var(--color-text-primary)' }}>
                              {c.name}
                            </span>
                            <span className="text-[10px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
                              {(c.memberCount || 1).toLocaleString()} Citizens
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 group-hover:text-[#00ADA5] transition-colors" style={{ color: 'var(--color-text-muted)' }} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* DEBATES SECTION */}
              {matchingDebates.length > 0 && (
                <div className="p-2">
                  <div className="px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-purple-500 flex items-center gap-1.5">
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
                        className="p-2 rounded-xl transition-all flex items-center justify-between cursor-pointer group hover:bg-purple-500/10"
                      >
                        <div className="min-w-0 pr-2">
                          <span className="text-xs font-bold group-hover:text-purple-500 transition-colors line-clamp-1 block" style={{ color: 'var(--color-text-primary)' }}>
                            {d.title}
                          </span>
                          <span className="text-[10px] font-mono block mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                            {(d.totalVotes || 0).toLocaleString()} Votes • by @{d.authorUsername}
                          </span>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 group-hover:text-purple-500 shrink-0 transition-colors" style={{ color: 'var(--color-text-muted)' }} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Action Controls & Gamification Badges */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Download Mobile App Button */}
          <a
            href="https://expo.dev/accounts/gautam-0314/projects/feelfreak/builds/6b02324f-271e-4cfc-b225-77b4115263dd"
            target="_blank"
            rel="noopener noreferrer"
            title="Download Android APK"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition-all border border-[#00ADA5]/40 hover:border-[#00ADA5] text-[#00ADA5] hover:bg-[#00ADA5]/10 shrink-0 cursor-pointer"
          >
            <Smartphone className="w-3.5 h-3.5 text-[#00ADA5]" />
            <span className="hidden sm:inline">Get App</span>
            <span className="sm:hidden">App</span>
          </a>
          {user ? (
            <>
              {/* Active Daily Streak Indicator Badge */}
              <button
                id="streak-status-badge"
                type="button"
                onClick={handleStreakClick}
                title={`Active Daily Streak: ${user.streakDays || 1} Day${(user.streakDays || 1) > 1 ? 's' : ''} (Click to check in)`}
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-white text-[11px] sm:text-xs font-bold cursor-pointer transition-all shadow-sm shrink-0 hover:opacity-95"
                style={{
                  background: 'linear-gradient(135deg, #00ADA5, #028AC4)',
                }}
              >
                <Zap className="w-3.5 h-3.5 fill-white text-white shrink-0" />
                <span className="font-mono">{user.streakDays || 1}d Streak</span>
              </button>

              {/* Level & FP Indicator */}
              <div
                id="user-fp-badge"
                onClick={() => setActiveTab('profile')}
                className="flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-1 sm:py-1.5 rounded-xl border cursor-pointer hover:border-[#00ADA5]/40 transition-colors shadow-sm shrink-0"
                style={{
                  backgroundColor: 'var(--color-surface-secondary)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <div className="hidden sm:flex items-center gap-1 text-xs font-bold text-[#00ADA5] dark:text-teal-400 font-mono">
                  <Sparkles className="w-3.5 h-3.5 text-[#00ADA5] dark:text-teal-400 shrink-0" />
                  <span>L{user.level || 1}</span>
                </div>
                <div className="hidden sm:block h-3 w-px bg-[var(--color-border)]" />
                <div className="flex items-center gap-0.5 text-[11px] sm:text-xs font-semibold font-mono" style={{ color: 'var(--color-text-primary)' }}>
                  <Sparkles className="w-3 h-3 text-[#00ADA5] dark:text-teal-400 sm:hidden shrink-0" />
                  <span>{(user.fp || 0).toLocaleString()}</span>
                  <span className="text-[9px] sm:text-[10px] text-[#00ADA5] dark:text-teal-400 font-bold sm:text-[var(--color-text-muted)]">FP</span>
                </div>
              </div>

              {/* Global Rank Pill */}
              <div
                onClick={() => setActiveTab('leaderboards')}
                className="hidden xl:flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 text-xs font-medium text-zinc-400 hover:text-white cursor-pointer transition-colors shrink-0"
              >
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                <span>Rank #{user.globalRank || 1}</span>
              </div>

              {/* Notifications Dropdown */}
              <div className="relative shrink-0">
                <button
                  id="notifications-toggle-btn"
                  aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications'}
                  onClick={() => setShowNotifs(!showNotifs)}
                  className="relative p-1.5 sm:p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors cursor-pointer"
                >
                  <Bell className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-pink-500 text-white text-[9px] sm:text-[10px] font-bold flex items-center justify-center animate-bounce" aria-hidden="true">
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
                className="flex items-center gap-1.5 p-0.5 sm:p-1 sm:pl-1.5 sm:pr-2.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-colors cursor-pointer shrink-0"
              >
                <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg overflow-hidden shrink-0 border border-amber-500/40 bg-neutral-800 flex items-center justify-center">
                  <img
                    src={user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.username}`}
                    alt={user.username}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="%23f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-xs font-semibold text-zinc-200 hidden md:inline truncate max-w-[90px]">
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
                  className="hidden md:flex p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-red-400 hover:border-red-900/50 transition-colors cursor-pointer shrink-0"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              )}
            </>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-xs font-bold transition-all cursor-pointer hover:opacity-95 shadow-sm"
              style={{
                background: 'linear-gradient(135deg, #00ADA5, #028AC4)',
              }}
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
