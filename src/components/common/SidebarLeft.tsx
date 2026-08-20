import React from 'react';
import {
  Flame,
  Swords,
  Scale,
  Sparkles,
  Users,
  Trophy,
  User,
  HelpCircle,
  TrendingUp,
} from 'lucide-react';
import { Role } from '../../types';

interface SidebarLeftProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userRole?: Role;
}

export const SidebarLeft: React.FC<SidebarLeftProps> = ({
  activeTab,
  setActiveTab,
}) => {
  const navItems = [
    { id: 'hq', label: 'Freak HQ', icon: Flame, badge: 'LOBBY' },
    { id: 'debates', label: 'Debates', icon: Scale, badge: 'LIVE' },
    { id: 'hot-takes', label: 'Hot Takes', icon: Sparkles },
    { id: 'battles', label: '1v1 Battles', icon: Swords, badge: 'ARENA' },
    { id: 'predictions', label: 'Predictions', icon: TrendingUp },
    { id: 'communities', label: 'Tribes', icon: Users },
    { id: 'questions', label: 'Daily & Polls', icon: HelpCircle },
    { id: 'leaderboards', label: 'Leaderboards', icon: Trophy },
    { id: 'profile', label: 'My Character', icon: User },
  ];

  return (
    <aside className="w-64 shrink-0 hidden lg:block sticky top-[57px] h-[calc(100vh-57px)] overflow-y-auto p-4 border-r border-zinc-800/80 bg-zinc-950/60">
      {/* Primary Navigation */}
      <div className="space-y-1">
        <p className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500 font-mono">
          GAMEPLAY
        </p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-item-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-sm transition-all cursor-pointer ${
                isActive
                  ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/30 font-semibold shadow-inner'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? 'text-indigo-400 fill-indigo-400/20' : 'text-zinc-400'
                  }`}
                />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span
                  className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md font-mono ${
                    item.badge === 'ARENA'
                      ? 'bg-pink-500/20 text-pink-400 border border-pink-500/30 animate-pulse'
                      : item.badge === 'LIVE'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tribe Quick Banner */}
      <div className="mt-8 p-3.5 rounded-2xl bg-gradient-to-br from-indigo-950/40 via-zinc-900/60 to-purple-950/30 border border-indigo-500/20">
        <div className="flex items-center gap-2 mb-1.5">
          <Flame className="w-4 h-4 text-pink-400" />
          <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">Genesis Tribe</span>
        </div>
        <p className="text-[11px] text-zinc-400 leading-relaxed mb-3">
          Join high-stakes debates in AI Freaks & Startup Freaks to claim your Captain status.
        </p>
        <button
          onClick={() => setActiveTab('communities')}
          className="w-full py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          Explore Tribes →
        </button>
      </div>
    </aside>
  );
};
