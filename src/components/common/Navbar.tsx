import React, { useState } from 'react';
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
} from 'lucide-react';
import { User, Notification } from '../../types';
import { NotificationDropdown } from './NotificationDropdown';

interface NavbarProps {
  user: User;
  notifications: Notification[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenCreate: () => void;
  onStreakCheckIn: () => void;
  onSelectDebate?: (id: string) => void;
  onLogout?: () => void;
  onOpenAuth?: () => void;
  onRespondChallenge?: (battleId: string, action: 'ACCEPT' | 'REJECT') => Promise<void>;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  notifications,
  activeTab,
  setActiveTab,
  onOpenCreate,
  onStreakCheckIn,
  onLogout,
  onOpenAuth,
  onRespondChallenge,
}) => {
  const [showNotifs, setShowNotifs] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [streakChecked, setStreakChecked] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleStreakClick = () => {
    if (!streakChecked) {
      setStreakChecked(true);
      onStreakCheckIn();
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800/80 px-4 lg:px-6 py-2.5">
      <div className="max-w-[90%] mx-auto flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <button
            id="nav-logo-btn"
            onClick={() => setActiveTab('hq')}
            className="flex items-center gap-2 group text-left cursor-pointer focus:outline-none"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
              <Flame className="w-5 h-5 text-white fill-white" />
            </div>
            <div>
              <span className="text-xl font-black tracking-tight text-white flex items-center gap-1.5 font-mono">
                FEEL<span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-indigo-400">FREAK</span>
              </span>
            </div>
          </button>
        </div>

        {/* Global Search */}
        <div className="hidden md:flex flex-1 max-w-md mx-4 relative">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="global-search-input"
              type="text"
              placeholder="Search debates, tribes, hot takes & freaks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-900/90 border border-zinc-800 text-sm text-zinc-100 placeholder-zinc-500 rounded-xl pl-9 pr-4 py-2 focus:outline-none focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500 transition-all"
            />
          </div>
        </div>

        {/* Action Controls & Gamification Badges */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Daily Streak Trigger */}
          <button
            id="streak-checkin-btn"
            onClick={handleStreakClick}
            title="Daily Streak Check-in"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/20 transition-colors text-xs font-semibold"
          >
            <Zap className="w-4 h-4 fill-amber-400 text-amber-400 animate-pulse" />
            <span>{user.streakDays}d Streak</span>
          </button>

          {/* Level & FP Indicator */}
          <div
            id="user-fp-badge"
            onClick={() => setActiveTab('profile')}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 cursor-pointer hover:border-zinc-700 transition-colors"
          >
            <div className="flex items-center gap-1 text-xs font-bold text-indigo-400 font-mono">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>LVL {user.level}</span>
            </div>
            <div className="h-3 w-px bg-zinc-800" />
            <div className="text-xs font-semibold text-zinc-300 font-mono">
              {user.fp.toLocaleString()} <span className="text-zinc-500 text-[10px]">FP</span>
            </div>
          </div>

          {/* Global Rank Pill */}
          <div
            onClick={() => setActiveTab('leaderboards')}
            className="hidden xl:flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 text-xs font-medium text-zinc-400 hover:text-white cursor-pointer transition-colors"
          >
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            <span>Rank #{user.globalRank}</span>
          </div>

          {/* Quick Create Action */}
          <button
            id="nav-create-btn"
            onClick={onOpenCreate}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/20 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Create</span>
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              id="notifications-toggle-btn"
              onClick={() => setShowNotifs(!showNotifs)}
              className="relative p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-pink-500 text-white text-[10px] font-bold flex items-center justify-center animate-bounce">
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
            <img
              src={user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.username}`}
              alt={user.username}
              onError={(e) => {
                // Fallback to inline SVG avatar if external image fails
                (e.currentTarget as HTMLImageElement).src = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><rect width="32" height="32" fill="%236366f1"/><text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" font-family="monospace" font-weight="bold" font-size="14" fill="%23ffffff">${(user.username[0] || 'F').toUpperCase()}</text></svg>`;
              }}
              className="w-7 h-7 rounded-lg object-cover ring-1 ring-indigo-500/50"
            />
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
              className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-red-400 hover:border-red-900/50 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
