import React from 'react';
import {
  User,
  DailyMission,
  FreakBattle,
} from '../../types';

interface SidebarRightProps {
  user: User;
  missions: DailyMission[];
  liveBattle?: FreakBattle;
  onClaimMission: (missionId: string) => void;
  setActiveTab: (tab: string) => void;
}

export const SidebarRight: React.FC<SidebarRightProps> = ({
  user,
  missions,
  liveBattle,
  onClaimMission,
  setActiveTab,
}) => {
  return (
    <aside className="w-72 shrink-0 hidden xl:flex flex-col sticky top-16 h-[calc(100vh-64px)] overflow-y-auto p-6 border-l border-neutral-800 bg-[#0A0A0A] gap-8">
      {/* Global Rank */}
      <div>
        <h3 className="text-[10px] uppercase font-bold tracking-[0.2em] text-neutral-500 mb-4 font-sans">
          Global Rank
        </h3>
        <div className="flex items-baseline gap-3 mb-2">
          <div className="text-4xl font-black italic text-white">
            #{user.globalRank.toLocaleString()}
          </div>
          <div className="text-green-500 text-sm font-bold">
            ↑ {user.rankDelta}
          </div>
        </div>
        <div className="text-[10px] text-neutral-600 uppercase font-bold tracking-wider">
          Weekly Movement
        </div>
      </div>

      {/* Daily Challenge / Missions */}
      <div>
        <h3 className="text-[10px] uppercase font-bold tracking-[0.2em] text-neutral-500 mb-4 font-sans">
          Daily Challenge
        </h3>
        <div className="space-y-3">
          {missions.map((m) => (
            <div
              key={m.id}
              className="p-4 border border-amber-900/30 bg-amber-900/10 rounded-xl space-y-2.5"
            >
              <p className="text-sm font-medium text-neutral-200 leading-snug">
                {m.title}
              </p>
              <div className="flex justify-between items-center text-[10px] font-bold text-amber-400 font-mono">
                <span>PROG: {m.progress}/{m.target}</span>
                {m.claimed ? (
                  <span className="text-neutral-500">CLAIMED</span>
                ) : m.isCompleted ? (
                  <button
                    onClick={() => onClaimMission(m.id)}
                    className="px-2.5 py-0.5 rounded-full bg-amber-500 text-black font-black uppercase text-[9px] hover:bg-amber-400 cursor-pointer"
                  >
                    CLAIM +{m.rewardFp} FP
                  </button>
                ) : (
                  <span>+{m.rewardFp} FP</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Rising Freaks */}
      <div>
        <h3 className="text-[10px] uppercase font-bold tracking-[0.2em] text-neutral-500 mb-4 font-sans">
          Rising Freaks
        </h3>
        <div className="flex flex-col gap-4">
          {user ? (
            <div
              onClick={() => setActiveTab('profile')}
              className="flex items-center gap-3 p-2 rounded-xl bg-neutral-900/60 border border-neutral-800 hover:border-neutral-700 cursor-pointer transition-colors"
            >
              <img
                src={user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.username}`}
                alt={user.username}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><rect width="32" height="32" fill="%236366f1"/><text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" font-family="monospace" font-weight="bold" font-size="14" fill="%23ffffff">${(user.username[0] || 'F').toUpperCase()}</text></svg>`;
                }}
                className="w-8 h-8 rounded-full border border-amber-500/50 object-cover"
              />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-white truncate">@{user.username}</div>
                <div className="text-[10px] text-neutral-400 font-mono">+{user.fp} FP • {user.streakDays}d streak</div>
              </div>
              <div className="text-[10px] font-bold text-amber-500 font-mono">Lvl {user.level}</div>
            </div>
          ) : (
            <p className="text-xs text-neutral-500 font-mono">Sign in to track ranking</p>
          )}
        </div>
      </div>
    </aside>
  );
};
