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
              Hall of Reputation
            </span>
          </div>
          <h1 className="text-3xl font-black italic uppercase tracking-tighter text-white">
            Global Rankings
          </h1>
          <p className="text-xs text-neutral-400 mt-1 max-w-xl">
            Climb the leaderboard by winning debates, staking prediction markets, and maintaining daily streaks.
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
      <div className="p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-3">
        {loading ? (
          <div className="text-center py-20 text-neutral-500 font-mono text-xs animate-pulse">
            Calculating rankings from database...
          </div>
        ) : entries.length === 0 ? (
          <div className="text-center py-16 text-neutral-500 font-mono text-xs">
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
                className={`p-4 rounded-xl border transition-all flex items-center justify-between gap-4 cursor-pointer group ${
                  isCurrentUser
                    ? 'bg-neutral-950 border-amber-500 shadow-lg shadow-amber-950/20 hover:border-amber-400'
                    : isTop3
                    ? 'bg-neutral-950/90 border-neutral-800 hover:border-amber-500/50'
                    : 'bg-neutral-950/40 border-neutral-800/80 hover:border-neutral-700 hover:bg-neutral-900/40'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-8 flex items-center justify-center font-mono font-black text-sm shrink-0">
                    {index === 0 ? (
                      <Crown className="w-5 h-5 text-amber-400" />
                    ) : index === 1 ? (
                      <Medal className="w-5 h-5 text-neutral-300" />
                    ) : index === 2 ? (
                      <Medal className="w-5 h-5 text-amber-700" />
                    ) : (
                      <span className="text-neutral-500">#{entry.rank || index + 1}</span>
                    )}
                  </div>

                  <img
                    src={user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.username}`}
                    alt={user.username}
                    className={`w-10 h-10 rounded-full object-cover shrink-0 group-hover:scale-105 transition-transform ${
                      isTop3 ? 'border-2 border-amber-500' : 'border border-neutral-700'
                    }`}
                  />

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-white group-hover:text-amber-400 transition-colors truncate">
                        {user.displayName || user.username}
                      </span>
                      <span className="text-xs text-neutral-400 font-mono">
                        @{user.username}
                      </span>
                      {isCurrentUser && (
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500 text-black font-black">
                          YOU
                        </span>
                      )}
                      {entry.highlightTag && (
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-purple-900/60 border border-purple-500/40 text-purple-300 font-bold">
                          {entry.highlightTag}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-neutral-400 font-mono mt-0.5">
                      <span className="text-amber-400 font-semibold">{user.title || 'Rookie Freak'}</span>
                      <span>•</span>
                      <span>LVL {user.level || 1}</span>
                      <span>•</span>
                      <span>{user.streakDays || 1}d Streak</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6 shrink-0">
                  <div className="text-right font-mono">
                    <span className="text-sm font-bold text-white block">
                      {(entry.score ?? user.fp ?? 0).toLocaleString()} {activeBoard === 'DEBATE' ? 'Debates Won' : activeBoard === 'PREDICTION' ? 'Predictions Won' : activeBoard === 'CAPTAINS' ? 'Reputation' : 'FP'}
                    </span>
                    <span className="text-[10px] text-neutral-500">
                      {user.stats?.debatesWon || 0} Debates Won
                    </span>
                  </div>

                  <div className="w-12 text-right hidden sm:block">
                    {(entry.rankDelta || 0) > 0 ? (
                      <span className="text-xs font-mono font-bold text-emerald-400 flex items-center justify-end gap-0.5">
                        <TrendingUp className="w-3 h-3" />+{entry.rankDelta}
                      </span>
                    ) : (
                      <span className="text-xs font-mono text-neutral-500">-</span>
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
