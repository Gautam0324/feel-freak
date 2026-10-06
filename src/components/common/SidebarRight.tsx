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
                <span className="text-[#00ADA5] font-bold">{m.progress}/{m.target}</span>
                {m.claimed ? (
                  <span className="text-neutral-500">CLAIMED</span>
                ) : m.isCompleted ? (
                  <button
                    onClick={() => onClaimMission(m.id)}
                    className="px-2.5 py-0.5 rounded-xl bg-gradient-to-r from-[#00ADA5] to-[#028AC4] text-white font-black uppercase text-[9px] hover:opacity-90 cursor-pointer transition-all shadow-sm"
                  >
                    CLAIM +{m.rewardFp} FP
                  </button>
                ) : (
                  <span className="text-[#00ADA5]">+{m.rewardFp} FP</span>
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
            className="text-[10px] font-mono font-bold text-[#00ADA5] hover:text-[#028AC4] cursor-pointer transition-colors"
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
                    ? 'border-[#00ADA5]/60 shadow-sm'
                    : 'hover:border-[#00ADA5]/30'
                }`}
                style={{
                  backgroundColor:
                    user && entry.user.username === user.username
                      ? 'rgba(0, 173, 165, 0.08)'
                      : 'var(--color-bg-primary)',
                  borderColor:
                    user && entry.user.username === user.username
                      ? '#00ADA5'
                      : 'var(--color-border)',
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
                      className="w-8 h-8 rounded-full border border-[#00ADA5]/50 object-cover"
                    />
                  ) : null}
                  <div
                    className={`w-8 h-8 rounded-full bg-gradient-to-tr from-[#00ADA5]/20 to-[#028AC4]/20 border border-[#00ADA5]/40 text-[#00ADA5] font-bold text-xs items-center justify-center font-mono ${
                      entry.user.avatar ? 'hidden' : 'flex'
                    }`}
                  >
                    {((entry.user.username || 'F')[0]).toUpperCase()}
                  </div>
                  <span className="absolute -bottom-1 -right-1 text-[8px] font-mono font-black px-1 rounded bg-gradient-to-r from-[#00ADA5] to-[#028AC4] text-white border border-white/20 shadow-xs">
                    #{entry.rank}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div
                    className="text-xs font-bold truncate flex items-center gap-1.5"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    <span className="truncate">@{entry.user.username}</span>
                    {user && entry.user.username === user.username && (
                      <span className="text-[9px] font-mono bg-gradient-to-r from-[#00ADA5] to-[#028AC4] text-white px-1.5 py-0.2 rounded font-black shrink-0">
                        YOU
                      </span>
                    )}
                  </div>
                  <div
                    className="text-[10px] font-mono truncate"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    +{entry.user.fp || 0} FP • {entry.user.streakDays || 1}d streak
                  </div>
                </div>
                <div className="text-[10px] font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#00ADA5] to-[#028AC4] font-mono shrink-0 pl-1">
                  Lvl {entry.user.level || 1}
                </div>
              </div>
            ))
          ) : user ? (
            <div
              onClick={() => setActiveTab('profile')}
              className="flex items-center gap-3 p-2 rounded-xl border cursor-pointer transition-colors hover:border-[#00ADA5]/30"
              style={{
                backgroundColor: 'var(--color-bg-primary)',
                borderColor: 'var(--color-border)',
              }}
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#00ADA5]/20 to-[#028AC4]/20 border border-[#00ADA5]/40 text-[#00ADA5] font-bold text-xs flex items-center justify-center font-mono">
                {((user.username || 'F')[0]).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div
                  className="text-xs font-bold truncate"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  @{user.username}
                </div>
                <div
                  className="text-[10px] font-mono"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  +{user.fp || 0} FP • {user.streakDays || 1}d streak
                </div>
              </div>
              <div className="text-[10px] font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#00ADA5] to-[#028AC4] font-mono">
                Lvl {user.level || 1}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Sponsored Partner Banner */}
      <div className="pt-2">
        <div className="text-[9px] uppercase font-bold tracking-[0.15em] text-neutral-400 font-mono mb-1.5 flex items-center justify-between">
          <span>Sponsored</span>
        </div>
        <div 
          className="rounded-2xl overflow-hidden border transition-all hover:opacity-95 flex items-center justify-center p-1 bg-neutral-900/5 dark:bg-white/5 shadow-sm"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <a
            href="https://prf.hn/click/camref:1011lqIoc/creativeref:1100l41111"
            rel="sponsored noopener noreferrer"
            target="_blank"
            className="block w-full text-center group overflow-hidden rounded-xl"
          >
            <img
              src="https://creative.prf.hn/source/camref:1011lqIoc/creativeref:1100l41111"
              width={300}
              height={250}
              alt="Sponsored Partner"
              className="w-full h-auto max-w-full rounded-xl object-contain block mx-auto transition-transform duration-300 group-hover:scale-[1.02]"
              loading="lazy"
            />
          </a>
        </div>
      </div>
    </aside>
  );
};
