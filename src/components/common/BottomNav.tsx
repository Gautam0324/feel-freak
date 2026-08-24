import React from 'react';
import { Home, Scale, Flame, Swords, Target, Users } from 'lucide-react';

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  setActiveTab,
}) => {
  const tabs = [
    { id: 'hq', label: 'HQ', icon: Home },
    { id: 'debates', label: 'Debates', icon: Scale },
    { id: 'hot-takes', label: 'Takes', icon: Flame },
    { id: 'battles', label: 'Battles', icon: Swords },
    { id: 'predictions', label: 'Predict', icon: Target },
    { id: 'communities', label: 'Tribes', icon: Users },
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 lg:hidden px-2 py-1.5 flex items-center justify-around border-t backdrop-blur-md transition-all"
      style={{
        backgroundColor: 'var(--nav-bg)',
        borderColor: 'var(--color-border)',
      }}
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            id={`bottom-nav-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-lg transition-colors cursor-pointer ${
              isActive
                ? 'text-amber-500 font-bold'
                : 'hover:opacity-80'
            }`}
            style={{
              color: isActive ? '#f59e0b' : 'var(--color-text-muted)',
            }}
          >
            <Icon className="w-4 h-4" />
            <span className="text-[10px] font-mono tracking-tight">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
