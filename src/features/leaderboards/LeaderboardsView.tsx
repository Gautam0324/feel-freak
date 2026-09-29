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
  Globe,
  MapPin,
  Flame,
} from 'lucide-react';

interface LeaderboardsViewProps {
  currentUser: User | null;
  onSelectUser?: (username: string) => void;
}

const REGIONS_LIST = [
  { code: 'ALL', name: 'Global (All Regions)', flag: '🌐' },
  { code: 'United States', name: 'United States', flag: '🇺🇸' },
  { code: 'India', name: 'India', flag: '🇮🇳' },
  { code: 'United Kingdom', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'United Arab Emirates', name: 'United Arab Emirates', flag: '🇦🇪' },
  { code: 'South Africa', name: 'South Africa', flag: '🇿🇦' },
  { code: 'Canada', name: 'Canada', flag: '🇨🇦' },
  { code: 'Germany', name: 'Germany', flag: '🇩🇪' },
  { code: 'Japan', name: 'Japan', flag: '🇯🇵' },
  { code: 'Australia', name: 'Australia', flag: '🇦🇺' },
  { code: 'Singapore', name: 'Singapore', flag: '🇸🇬' },
  { code: 'France', name: 'France', flag: '🇫🇷' },
  { code: 'Brazil', name: 'Brazil', flag: '🇧🇷' },
];

export const LeaderboardsView: React.FC<LeaderboardsViewProps> = ({ currentUser, onSelectUser }) => {
  const [activeBoard, setActiveBoard] = useState<'GLOBAL' | 'WEEKLY' | 'RISING' | 'DEBATE' | 'PREDICTION' | 'CAPTAINS'>('GLOBAL');
  const [selectedCountry, setSelectedCountry] = useState<string>('ALL');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBoard = async () => {
      try {
        setLoading(true);
        const data = await api.getLeaderboards(activeBoard, selectedCountry);
        setEntries(data || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchBoard();
  }, [activeBoard, selectedCountry]);

  return (
    <div className="flex flex-col gap-6 pb-16">
      {/* Header */}
      <div 
        className="p-6 rounded-2xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#00ADA5] font-bold font-mono">
              ⚡ REPUTATION ARENA
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tighter" style={{ color: 'var(--color-text-primary)' }}>
            Freak Leaderboard &amp; Regional Ranks
          </h1>
          <p className="text-xs mt-1 max-w-xl" style={{ color: 'var(--color-text-muted)' }}>
            Compete globally or filter by your country/region to climb the local rankings and earn Freak reputation.
          </p>
        </div>

        {/* Current User Standing */}
        {currentUser && (
          <div 
            className="p-3.5 rounded-xl border flex items-center gap-3 shrink-0"
            style={{
              backgroundColor: 'var(--color-surface-secondary)',
              borderColor: 'var(--color-border)',
            }}
          >
            <img
              src={currentUser.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${currentUser.username}`}
              alt={currentUser.username}
              className="w-10 h-10 rounded-full object-cover border-2 border-[#00ADA5]"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
                  Your Rank: #{currentUser.globalRank || 1}
                </span>
                <span className="text-[10px] font-mono font-bold text-[#00ADA5] dark:text-teal-400">
                  +{currentUser.rankDelta || 0} ↑
                </span>
              </div>
              <div className="text-[11px] font-mono flex items-center gap-1.5" style={{ color: 'var(--color-text-muted)' }}>
                <span className="font-bold text-[#00ADA5] dark:text-teal-400">{currentUser.fp.toLocaleString()} FP</span>
                <span>•</span>
                <span>LVL {currentUser.level}</span>
                {currentUser.country && (
                  <>
                    <span>•</span>
                    <span className="text-[#00ADA5] dark:text-teal-400 font-semibold">{currentUser.country}</span>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Board & Regional Country Selectors */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b pb-3" style={{ borderColor: 'var(--color-border)' }}>
        {/* Tier Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
          {[
            { id: 'GLOBAL', label: 'All-Time FP' },
            { id: 'RISING', label: '🚀 Rising Freaks' },
            { id: 'WEEKLY', label: 'Weekly Momentum' },
            { id: 'DEBATE', label: 'Debate Masters' },
            { id: 'PREDICTION', label: 'Predictions' },
            { id: 'CAPTAINS', label: 'Tribe Captains' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveBoard(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer border ${
                activeBoard === tab.id
                  ? 'text-white font-mono shadow-sm'
                  : 'hover:bg-[var(--color-surface-hover)]'
              }`}
              style={activeBoard === tab.id ? {
                background: 'linear-gradient(135deg, #03BDB8, #078BD7)',
                borderColor: 'transparent',
              } : {
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-secondary)',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Regional Country Dropdown Filter */}
        <div className="flex items-center gap-2 shrink-0">
          <Globe className="w-4 h-4 text-[#00ADA5] dark:text-teal-400 shrink-0" />
          <select
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
            className="px-3 py-1.5 rounded-xl text-xs font-mono font-bold border focus:outline-none focus:border-[#00ADA5] cursor-pointer"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-primary)',
            }}
          >
            {REGIONS_LIST.map((reg) => (
              <option key={reg.code} value={reg.code}>
                {reg.flag} {reg.name}
              </option>
            ))}
          </select>
        </div>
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
                className="p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 cursor-pointer group hover:border-[#00ADA5]/50 hover:shadow-sm"
                style={{
                  backgroundColor: isCurrentUser ? 'rgba(0, 173, 165, 0.06)' : 'var(--color-surface-secondary)',
                  borderColor: isCurrentUser ? '#00ADA5' : 'var(--color-border)',
                }}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-8 flex items-center justify-center font-mono font-black text-sm shrink-0">
                    {index === 0 ? (
                      <Crown className="w-5 h-5 text-[#00ADA5] dark:text-teal-400" />
                    ) : index === 1 ? (
                      <Medal className="w-5 h-5 text-[#00ADA5]/80 dark:text-teal-300" />
                    ) : index === 2 ? (
                      <Medal className="w-5 h-5 text-[#00ADA5]/60 dark:text-teal-200" />
                    ) : (
                      <span style={{ color: 'var(--color-text-muted)' }}>#{entry.rank || index + 1}</span>
                    )}
                  </div>

                  <div className="relative shrink-0">
                    <img
                      src={user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.username}`}
                      alt={user.username}
                      className="w-10 h-10 rounded-full object-cover shrink-0 group-hover:scale-105 transition-transform border-2 border-[#00ADA5]"
                    />
                    <span className="absolute -bottom-1 -right-1 px-1 py-0.2 rounded-full font-mono font-black text-[8px] leading-none shadow bg-[#00ADA5] text-white">
                      {user.level || 1}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold group-hover:text-[#00ADA5] dark:group-hover:text-teal-400 transition-colors truncate" style={{ color: 'var(--color-text-primary)' }}>
                        {user.displayName || user.username}
                      </span>
                      <span className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>
                        @{user.username}
                      </span>
                      {isCurrentUser && (
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-gradient-to-r from-[#00ADA5] to-[#028AC4] text-white font-black">
                          YOU
                        </span>
                      )}
                      {entry.highlightTag && (
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#00ADA5]/10 border border-[#00ADA5]/20 text-[#00ADA5] dark:text-teal-400 font-bold">
                          {entry.highlightTag}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-mono mt-0.5 flex-wrap" style={{ color: 'var(--color-text-muted)' }}>
                      <span className="text-[#00ADA5] dark:text-teal-400 font-semibold">{user.title || 'Rookie Freak'}</span>
                      <span>•</span>
                      <span>LVL {user.level || 1}</span>
                      {user.country && (
                        <>
                          <span>•</span>
                          <span className="flex items-center gap-1 font-semibold text-[#00ADA5] dark:text-teal-400">
                            <MapPin className="w-2.5 h-2.5" />
                            {user.country}
                          </span>
                        </>
                      )}
                      <span>•</span>
                      <span>{user.streakDays || 1}d Streak</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6 shrink-0">
                  <div className="text-right font-mono">
                    <span className="text-sm font-bold text-[#00ADA5] dark:text-teal-400 block">
                      {activeBoard === 'RISING' ? (
                        `+${(entry.score ?? entry.rankDelta ?? 0).toLocaleString()} Ranks`
                      ) : activeBoard === 'DEBATE' ? (
                        `${(entry.score ?? user.stats?.debatesWon ?? 0).toLocaleString()} Wins`
                      ) : activeBoard === 'PREDICTION' ? (
                        `${(entry.score ?? user.stats?.predictionsCorrect ?? 0).toLocaleString()} Correct`
                      ) : activeBoard === 'CAPTAINS' ? (
                        `${(entry.score ?? user.reputation ?? 100).toLocaleString()} Rep`
                      ) : activeBoard === 'WEEKLY' ? (
                        `${(entry.score ?? 0).toLocaleString()} Pts`
                      ) : (
                        `${(entry.score ?? user.totalFpEarned ?? user.fp ?? 0).toLocaleString()} FP`
                      )}
                    </span>
                    <span className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
                      {entry.secondaryLabel || (
                        activeBoard === 'DEBATE' ? (
                          `${user.stats?.debatesWon || 0} Victories`
                        ) : activeBoard === 'PREDICTION' ? (
                          `${user.stats?.predictionsCorrect || 0} Predictions`
                        ) : activeBoard === 'RISING' ? (
                          `Global Rank #${user.globalRank || entry.rank}`
                        ) : activeBoard === 'WEEKLY' ? (
                          `${user.streakDays || 1}d Streak`
                        ) : activeBoard === 'CAPTAINS' ? (
                          `${user.role || 'CAPTAIN'} • ${user.title || 'Leader'}`
                        ) : (
                          `${user.stats?.debatesWon || 0} Debates Won`
                        )
                      )}
                    </span>
                  </div>

                  <div className="w-12 text-right hidden sm:block">
                    {(entry.rankDelta || 0) > 0 ? (
                      <span className="text-xs font-mono font-bold text-[#00ADA5] dark:text-teal-400 flex items-center justify-end gap-0.5">
                        +{entry.rankDelta} ↑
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
