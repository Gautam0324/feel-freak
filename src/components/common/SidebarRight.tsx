import React, { useState, useEffect } from 'react';
import {
  User,
  DailyMission,
  FreakBattle,
  LeaderboardEntry,
} from '../../types';
import { api } from '../../lib/api';

interface SidebarRightProps {
  user: User | null;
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
  const [risingFreaks, setRisingFreaks] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    let isMounted = true;
    api.getLeaderboards('GLOBAL')
      .then((data) => {
        if (isMounted && data && Array.isArray(data)) {
          setRisingFreaks(data.slice(0, 5));
        }
      })
      .catch((err) => console.warn('Sidebar leaderboards fetch:', err));
    return () => {
      isMounted = false;
    };
  }, [user?.id]);

  return (
    <aside
      className="w-72 shrink-0 hidden xl:flex flex-col h-full overflow-y-auto p-6 border-l gap-8 transition-all custom-scrollbar select-none"
      style={{
        backgroundColor: 'var(--sidebar-bg)',
        borderColor: 'var(--color-border)',
      }}
    >
      {/* Global Rank */}
      <div>
        <h3 className="text-[10px] uppercase font-bold tracking-[0.2em] mb-4 font-sans" style={{ color: 'var(--color-text-muted)' }}>
          Global Rank
        </h3>
        <div className="flex items-baseline gap-3 mb-2">
          <div className="text-4xl font-black " style={{ color: 'var(--color-text-primary)' }}>
            #{user?.globalRank?.toLocaleString() || '1'}
          </div>
          <div className="text-emerald-500 text-sm font-bold">
            ↑ {user?.rankDelta || 0}
          </div>
        </div>
        <div className="text-[10px] uppercase font-bold tracking-wider" style={{ color: 'var(--color-text-muted)' }}>
          Weekly Movement
        </div>
      </div>

      {/* Daily Challenge / Missions */}
      <div>
        <h3 className="text-[10px] uppercase font-bold tracking-[0.2em] text-neutral-500 mb-4 font-sans">
          Daily Challenge
        </h3>
        <div className="flex flex-col gap-3">
          {missions.slice(0, 2).map((m) => (
            <div
              key={m.id}
              className="p-3 rounded-xl bg-neutral-900 border border-neutral-800 flex flex-col gap-2"
            >
              <div className="text-xs font-bold text-neutral-200">{m.title}</div>
              <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400">
                <span className="text-amber-500">{m.progress}/{m.target}</span>
                {m.claimed ? (
                  <span className="text-neutral-500">CLAIMED</span>
                ) : m.isCompleted ? (
                  <button
                    onClick={() => onClaimMission(m.id)}
                    className="px-2.5 py-0.5 rounded-xl bg-[#f97316] text-white font-black uppercase text-[9px] hover:bg-[#ea580c] cursor-pointer transition-all shadow-sm"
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
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[10px] uppercase font-bold tracking-[0.2em] text-neutral-500 font-sans">
            Rising Freaks ({risingFreaks.length || 1})
          </h3>
          <button
            onClick={() => setActiveTab('leaderboards')}
            className="text-[10px] font-mono font-bold text-amber-500 hover:text-amber-400 cursor-pointer"
          >
            All Rankings →
          </button>
        </div>

        <div className="flex flex-col gap-2.5">
          {risingFreaks.length > 0 ? (
            risingFreaks.map((entry) => (
              <div
                key={entry.user.id}
                onClick={() => setActiveTab('leaderboards')}
                className={`flex items-center gap-3 p-2 rounded-xl border transition-all cursor-pointer ${
                  user && entry.user.username === user.username
                    ? 'border-amber-500/60 shadow-sm'
                    : 'hover:border-amber-500/30'
                }`}
                style={{
                  backgroundColor: user && entry.user.username === user.username ? 'rgba(245, 158, 11, 0.08)' : 'var(--color-bg-primary)',
                  borderColor: user && entry.user.username === user.username ? '#f59e0b' : 'var(--color-border)',
                }}
              >
                <div className="relative">
                  {entry.user.avatar ? (
                    <img
                      src={entry.user.avatar}
                      alt={entry.user.username}
                      onError={(e) => {
                        (e.currentTarget as HTMLElement).style.display = 'none';
                        const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                        if (fallback) fallback.style.display = 'flex';
                      }}
                      className="w-8 h-8 rounded-full border border-amber-500/50 object-cover"
                    />
                  ) : null}
                  <div 
                    className={`w-8 h-8 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-500 font-bold text-xs items-center justify-center font-mono ${
                      entry.user.avatar ? 'hidden' : 'flex'
                    }`}
                  >
                    {((entry.user.username || 'F')[0]).toUpperCase()}
                  </div>
                  <span className="absolute -bottom-1 -right-1 text-[8px] font-mono font-black px-1 rounded bg-neutral-900 text-amber-400 border border-amber-500/40">
                    #{entry.rank}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold truncate flex items-center gap-1.5" style={{ color: 'var(--color-text-primary)' }}>
                    <span className="truncate">@{entry.user.username}</span>
                    {user && entry.user.username === user.username && (
                      <span className="text-[9px] font-mono bg-amber-500 text-black px-1 rounded font-black shrink-0">YOU</span>
                    )}
                  </div>
                  <div className="text-[10px] font-mono truncate" style={{ color: 'var(--color-text-secondary)' }}>
                    +{entry.user.fp || 0} FP • {entry.user.streakDays || 1}d streak
                  </div>
                </div>
                <div className="text-[10px] font-bold text-amber-500 font-mono shrink-0 pl-1">
                  Lvl {entry.user.level || 1}
                </div>
              </div>
            ))
          ) : user ? (
            <div
              onClick={() => setActiveTab('profile')}
              className="flex items-center gap-3 p-2 rounded-xl border cursor-pointer transition-colors"
              style={{
                backgroundColor: 'var(--color-bg-primary)',
                borderColor: 'var(--color-border)',
              }}
            >
              <div className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-500 font-bold text-xs flex items-center justify-center font-mono">
                {((user.username || 'F')[0]).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold truncate" style={{ color: 'var(--color-text-primary)' }}>@{user.username}</div>
                <div className="text-[10px] font-mono" style={{ color: 'var(--color-text-secondary)' }}>+{user.fp || 0} FP • {user.streakDays || 1}d streak</div>
              </div>
              <div className="text-[10px] font-bold text-amber-500 font-mono">Lvl {user.level || 1}</div>
            </div>
          ) : null}
        </div>
      </div>
    </aside>
  );
};
