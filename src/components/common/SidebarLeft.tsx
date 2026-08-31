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
  Shield,
  Gift,
  Compass,
} from 'lucide-react';
import { Role, User as UserType } from '../../types';
import { useOnboarding } from '../onboarding/OnboardingContext';

interface SidebarLeftProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser?: UserType | null;
  userRole?: Role;
}

export const SidebarLeft: React.FC<SidebarLeftProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
}) => {
  const { restartTutorial } = useOnboarding();

  const navItems = [
    { id: 'hq', label: 'Freak HQ', icon: Flame, badge: 'LOBBY' },
    { id: 'debates', label: 'Debates', icon: Scale, badge: 'LIVE' },
    { id: 'hot-takes', label: 'Hot Takes', icon: Sparkles },
    { id: 'battles', label: '1v1 Battles', icon: Swords, badge: 'ARENA' },
    { id: 'communities', label: 'Tribes', icon: Users },
    { id: 'questions', label: 'Daily & Polls', icon: HelpCircle },
    { id: 'leaderboards', label: 'Leaderboards', icon: Trophy },
    { id: 'redeem', label: 'Rewards', icon: Gift, badge: 'HOT' },
    { id: 'profile', label: 'My Character', icon: User },
  ];

  return (
    <aside
      className="w-64 shrink-0 hidden lg:flex flex-col justify-between h-full overflow-y-auto p-4 border-r transition-all custom-scrollbar select-none"
      style={{
        backgroundColor: 'var(--sidebar-bg)',
        borderColor: 'var(--color-border)',
      }}
    >
      {/* Primary Navigation */}
      <div className="space-y-1">
        <p className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider font-mono" style={{ color: 'var(--color-text-muted)' }}>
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
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl font-medium text-sm transition-all cursor-pointer ${
                isActive
                  ? 'text-white font-bold shadow-sm'
                  : 'hover:bg-neutral-500/10 text-neutral-600'
              }`}
              style={
                isActive
                  ? { background: 'linear-gradient(135deg, #00ADA5, #028AC4)' }
                  : undefined
              }
            >
              <div className="flex items-center gap-3">
                <Icon
                  className="w-4 h-4"
                  style={{ color: isActive ? '#ffffff' : 'inherit' }}
                />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span
                  className={`text-[9px] font-bold px-1.5 py-0.2 rounded-md font-mono border ${
                    isActive
                      ? 'bg-white/20 text-white border-white/30'
                      : 'bg-neutral-100 text-neutral-500 border-neutral-200'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tour & Quick Help Strip at Bottom of Sidebar */}
      <div className="pt-4 mt-auto border-t border-[var(--color-border)]">
        <button
          id="sidebar-restart-tour-btn"
          onClick={restartTutorial}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-white text-xs font-mono font-bold transition-all cursor-pointer shadow-sm hover:opacity-95"
          style={{
            background: 'linear-gradient(135deg, #07D2B2, #0489E3)',
          }}
        >
          <Compass className="w-4 h-4 text-white" />
          <span>Interactive Tour</span>
        </button>
      </div>
    </aside>
  );
};
