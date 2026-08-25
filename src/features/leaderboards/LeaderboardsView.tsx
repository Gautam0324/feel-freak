import React, { useState, useEffect } from 'react';
import { LeaderboardEntry, User } from '../../types';
import { api } from '../../lib/api';
import {
  Trophy,
  TrendingUp,
  Crown,
  Medal,
  Sparkles,
  Shield,
  Zap,
} from 'lucide-react';

interface LeaderboardsViewProps {
  currentUser: User | null;
  onSelectUser?: (username: string) => void;
}

export const LeaderboardsView: React.FC<LeaderboardsViewProps> = ({ currentUser, onSelectUser }) => {
  const [activeBoard, setActiveBoard] = useState<'GLOBAL' | 'WEEKLY' | 'MONTHLY' | 'DEBATE' | 'PREDICTION' | 'CAPTAINS'>('GLOBAL');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBoard = async () => {
      try {
        setLoading(true);
        const data = await api.getLeaderboards(activeBoard);
        setEntries(data || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchBoard();
  }, [activeBoard]);

  return (
    <div className="flex flex-col gap-6 pb-16">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] uppercase tracking-[0.2em] text-amber-500 font-bold font-sans">
              Top 10 Arenas
            </span>
          </div>
          <h1 className="text-3xl font-black uppercase tracking-tighter text-white">
            Top 10 Global Leaderboard
          </h1>
          <p className="text-xs text-neutral-400 mt-1 max-w-xl">
            Rankings of the top 10 freaks with the highest current Feel Points (FP) across the arena.
          </p>
        </div>

        {/* Current User Standing */}
        {currentUser && (
          <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 flex items-center gap-3">
            <img
              src={currentUser.avatar}
              alt={currentUser.username}
              className="w-10 h-10 rounded-full object-cover border-2 border-amber-500"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white">Your Rank: #{currentUser.globalRank || 1}</span>
                <span className="text-[10px] font-mono font-bold text-emerald-400">+{currentUser.rankDelta || 0} ↑</span>
              </div>
              <span className="text-[11px] font-mono text-neutral-400">
                {currentUser.fp.toLocaleString()} FP • LVL {currentUser.level}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Board Selector */}
      <div className="flex items-center gap-2 border-b border-neutral-800 pb-2 overflow-x-auto">
        {[
          { id: 'GLOBAL', label: 'All-Time FP' },
          { id: 'WEEKLY', label: 'Weekly Momentum' },
          { id: 'DEBATE', label: 'Debate Masters' },
          { id: 'PREDICTION', label: 'Prediction Oracles' },
          { id: 'CAPTAINS', label: 'Tribe Captains' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveBoard(tab.id as any)}
            className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
              activeBoard === tab.id
                ? 'bg-neutral-900 text-white border border-neutral-700 font-mono shadow-md'
                : 'text-neutral-500 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Entries List */}
      <div 
        className="p-6 rounded-2xl border space-y-3"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        {loading ? (
          <div className="text-center py-20 font-mono text-xs animate-pulse" style={{ color: 'var(--color-text-muted)' }}>
            Calculating rankings based on FP telemetry...
          </div>
        ) : entries.length === 0 ? (
          <div className="text-center py-16 font-mono text-xs" style={{ color: 'var(--color-text-muted)' }}>
            No registered rank entries found for this category yet.
          </div>
        ) : (
          entries.map((entry, index) => {
            const user = entry.user || (entry as any);
            const isTop3 = index < 3;
            const isCurrentUser = currentUser?.username === user.username;

            return (
              <div
                key={user.id || user.username || index}
                onClick={() => onSelectUser?.(user.username)}
                className="p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 cursor-pointer group hover:border-amber-500/50 hover:shadow-sm"
                style={{
                  backgroundColor: isCurrentUser ? 'rgba(245, 158, 11, 0.05)' : 'var(--color-surface-secondary)',
                  borderColor: isCurrentUser ? '#f59e0b' : 'var(--color-border)',
                }}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-8 flex items-center justify-center font-mono font-black text-sm shrink-0">
                    {index === 0 ? (
                      <Crown className="w-5 h-5 text-amber-400" />
                    ) : index === 1 ? (
                      <Medal className="w-5 h-5 text-neutral-400" />
                    ) : index === 2 ? (
                      <Medal className="w-5 h-5 text-amber-700" />
                    ) : (
                      <span style={{ color: 'var(--color-text-muted)' }}>#{entry.rank || index + 1}</span>
                    )}
                  </div>

                  <div className="relative shrink-0">
                    <img
                      src={user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.username}`}
                      alt={user.username}
                      className={`w-10 h-10 rounded-full object-cover shrink-0 group-hover:scale-105 transition-transform ${
                        (user.level ?? 1) >= 50
                          ? 'border-2 border-purple-500 shadow-md shadow-purple-500/50'
                          : (user.level ?? 1) >= 25
                          ? 'border-2 border-cyan-400 shadow-md shadow-cyan-400/40'
                          : (user.level ?? 1) >= 12
                          ? 'border-2 border-amber-400 shadow-sm shadow-amber-400/40'
                          : (user.level ?? 1) >= 5
                          ? 'border-2 border-slate-300'
                          : 'border border-amber-900/60'
                      }`}
                    />
                    <span className={`absolute -bottom-1 -right-1 px-1 py-0.2 rounded-full font-mono font-black text-[8px] leading-none shadow ${
                      (user.level ?? 1) >= 50
                        ? 'bg-purple-600 text-white'
                        : (user.level ?? 1) >= 25
                        ? 'bg-cyan-400 text-black font-black'
                        : (user.level ?? 1) >= 12
                        ? 'bg-amber-400 text-black font-black'
                        : (user.level ?? 1) >= 5
                        ? 'bg-slate-300 text-slate-900 font-bold'
                        : 'bg-stone-700 text-stone-300'
                    }`}>
                      {user.level || 1}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold group-hover:text-amber-500 transition-colors truncate" style={{ color: 'var(--color-text-primary)' }}>
                        {user.displayName || user.username}
                      </span>
                      <span className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>
                        @{user.username}
                      </span>
                      {isCurrentUser && (
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500 text-black font-black">
                          YOU
                        </span>
                      )}
                      {entry.highlightTag && (
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-500 font-bold">
                          {entry.highlightTag}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-mono mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                      <span className="text-amber-500 font-semibold">{user.title || 'Rookie Freak'}</span>
                      <span>•</span>
                      <span>LVL {user.level || 1}</span>
                      <span>•</span>
                      <span>{user.streakDays || 1}d Streak</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6 shrink-0">
                  <div className="text-right font-mono">
                    <span className="text-sm font-bold text-amber-500 block">
                      {(entry.score ?? user.fp ?? 0).toLocaleString()} FP
                    </span>
                    <span className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
                      {user.stats?.debatesWon || 0} Debates Won
                    </span>
                  </div>

                  <div className="w-12 text-right hidden sm:block">
                    {(entry.rankDelta || 0) > 0 ? (
                      <span className="text-xs font-mono font-bold text-emerald-500 flex items-center justify-end gap-0.5">
                        <TrendingUp className="w-3 h-3" />+{entry.rankDelta}
                      </span>
                    ) : (
                      <span className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>-</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
