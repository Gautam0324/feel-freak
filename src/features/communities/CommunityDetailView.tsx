import React, { useState, useEffect } from 'react';
import { Community, Debate, User } from '../../types';
import { api } from '../../lib/api';
import { 
  ArrowLeft, 
  Users, 
  Crown, 
  Swords, 
  Check, 
  Plus,
  Flame,
  Trophy,
  Medal,
  Sparkles,
  ShieldCheck,
  TrendingUp
} from 'lucide-react';

interface CommunityDetailViewProps {
  slug: string;
  currentUser: User;
  onBack: () => void;
  onSelectDebate?: (id: string) => void;
  onToggleJoin: (communityId: string) => void;
}

export const CommunityDetailView: React.FC<CommunityDetailViewProps> = ({
  slug,
  currentUser,
  onBack,
  onToggleJoin,
}) => {
  const [data, setData] = useState<{ 
    community: Community; 
    debates: Debate[]; 
    topUsers?: User[]; 
    captain?: User 
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTribe = async () => {
      try {
        setLoading(true);
        const res = await api.getCommunityBySlug(slug);
        setData(res);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchTribe();
  }, [slug]);

  if (loading || !data) {
    return (
      <div className="text-center py-24 text-neutral-500 font-mono text-xs animate-pulse space-y-2">
        <div className="w-8 h-8 rounded-full border-2 border-amber-500 border-t-transparent animate-spin mx-auto" />
        <p>Calibrating Tribe Citadel & Leaderboard Telemetry...</p>
      </div>
    );
  }

  const community: any = data.community;
  const topUsers: User[] = data.topUsers && data.topUsers.length > 0 ? data.topUsers : [];
  const isJoined = Boolean(
    currentUser?.followingCommunityIds?.includes(community.id) || community.isJoined
  );

  return (
    <div className="flex flex-col gap-6 pb-20 max-w-7xl mx-auto w-full">
      {/* Back Navigation Button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-xs font-mono font-bold transition-all cursor-pointer w-fit px-3.5 py-2 rounded-xl border shadow-sm hover:border-amber-500/50"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          color: 'var(--color-text-primary)',
        }}
      >
        <ArrowLeft className="w-4 h-4 text-amber-500" />
        <span>Return to All Guilds</span>
      </button>

      {/* TRIBE CITADEL HERO BANNER */}
      <div 
        className="relative rounded-3xl border p-6 sm:p-8 space-y-5 shadow-xl overflow-hidden"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        {/* Ambient Corner Glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-5 min-w-0">
            <div 
              className="w-18 h-18 sm:w-20 sm:h-20 rounded-3xl border-2 border-amber-500/40 flex items-center justify-center text-4xl sm:text-5xl shadow-md shrink-0"
              style={{
                backgroundColor: 'var(--color-surface-secondary)',
                borderColor: 'rgba(245, 158, 11, 0.4)',
              }}
            >
              {community.icon || '⚔️'}
            </div>
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span 
                  className="text-[10px] uppercase tracking-widest font-mono font-bold px-2.5 py-0.5 rounded-full border"
                  style={{
                    backgroundColor: 'rgba(249, 115, 22, 0.1)',
                    borderColor: 'rgba(249, 115, 22, 0.25)',
                    color: '#f97316',
                  }}
                >
                  {community.category || 'Opinion Collective'}
                </span>
                <span style={{ color: 'var(--color-text-muted)' }} className="text-xs font-mono">•</span>
                <div 
                  className="flex items-center gap-1 text-xs font-mono font-medium"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  <Crown className="w-3.5 h-3.5 text-purple-500" />
                  <span>Captain: @{community.captainUsername || 'sovereign'}</span>
                </div>
              </div>
              <h1 
                className="text-2xl sm:text-3xl lg:text-4xl font-black uppercase tracking-tight truncate"
                style={{ color: 'var(--color-text-primary)' }}
              >
                {community.name}
              </h1>
            </div>
          </div>

          <button
            onClick={() => onToggleJoin(community.id)}
            className={`px-5 py-2.5 rounded-xl text-xs font-mono font-bold uppercase transition-all duration-200 cursor-pointer flex items-center gap-2 shadow-sm shrink-0 ${
              isJoined
                ? 'hover:bg-rose-500/10 hover:text-rose-500 hover:border-rose-500/30'
                : 'bg-[#f97316] hover:bg-[#ea580c] text-white'
            }`}
            style={isJoined ? {
              backgroundColor: 'var(--color-surface-secondary)',
              color: 'var(--color-text-secondary)',
              borderColor: 'var(--color-border)',
              borderWidth: '1px',
            } : {}}
          >
            {isJoined ? (
              <>
                <Check className="w-4 h-4 text-emerald-500" />
                <span>Joined Collective</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>Join Tribe (+15 FP)</span>
              </>
            )}
          </button>
        </div>

        <p 
          className="text-xs sm:text-sm leading-relaxed max-w-3xl font-medium"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          {community.description}
        </p>

        {/* Telemetry Metrics Bar */}
        <div 
          className="flex flex-wrap items-center gap-4 sm:gap-8 pt-3 border-t text-xs font-mono"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-cyan-500" />
            <span className="font-bold" style={{ color: 'var(--color-text-primary)' }}>{(community.memberCount || 1).toLocaleString()}</span>
            <span style={{ color: 'var(--color-text-muted)' }}>Citizens</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-amber-500" />
            <span className="font-bold text-amber-500">Top 10 Leaders</span>
            <span style={{ color: 'var(--color-text-muted)' }}>Leaderboard Active</span>
          </div>
        </div>
      </div>

      {/* TOP 10 USERS OF THIS TRIBE SECTION */}
      <div className="space-y-5 w-full">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="space-y-0.5">
            <h3 
              className="text-sm sm:text-base uppercase font-black tracking-wider font-mono flex items-center gap-2"
              style={{ color: 'var(--color-text-primary)' }}
            >
              <Trophy className="w-4 h-4 text-amber-500" />
              <span>Top 10 Citizens of this Tribe</span>
            </h3>
            <p className="text-xs font-sans" style={{ color: 'var(--color-text-muted)' }}>
              Ranked by total FP earned, ideological conviction, and community contribution.
            </p>
          </div>
          <span 
            className="text-[10px] font-mono uppercase px-2.5 py-1 rounded-full border"
            style={{
              backgroundColor: 'var(--color-surface-secondary)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
          >
            Live Rankings
          </span>
        </div>

        {topUsers.length === 0 ? (
          <div 
            className="py-16 rounded-3xl border text-center space-y-2"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <Users className="w-8 h-8 text-amber-500/60 mx-auto" />
            <p className="text-xs font-mono font-bold" style={{ color: 'var(--color-text-secondary)' }}>
              No citizens found in this tribe yet.
            </p>
            <p className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              Join now to become the #1 founding citizen!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Top 3 Podium Highlights (if 3 or more users) */}
            {topUsers.length >= 3 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {/* Rank 2 (Silver) */}
                {topUsers[1] && (
                  <div 
                    className="p-4 rounded-2xl border transition-all hover:border-neutral-400/60 flex flex-col items-center text-center relative overflow-hidden order-2 sm:order-1"
                    style={{
                      backgroundColor: 'var(--color-surface)',
                      borderColor: 'var(--color-border)',
                      boxShadow: 'var(--shadow-card)',
                    }}
                  >
                    <div className="absolute top-3 left-3 text-[10px] font-mono font-black px-2 py-0.5 rounded-full bg-slate-300/20 text-slate-400 border border-slate-300/30">
                      🥈 #2
                    </div>
                    <div className="relative mt-2 mb-2.5">
                      <img 
                        src={topUsers[1].avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${topUsers[1].username}`} 
                        alt={topUsers[1].username}
                        className="w-14 h-14 rounded-full border-2 border-slate-300/60 object-cover shadow-sm"
                      />
                      <span className="absolute -bottom-1.5 -right-1.5 text-[9px] font-mono font-black px-1.5 py-0.2 rounded bg-neutral-900 text-slate-300 border border-slate-400/40">
                        Lvl {topUsers[1].level || 1}
                      </span>
                    </div>
                    <div className="font-bold text-xs truncate max-w-full flex items-center gap-1" style={{ color: 'var(--color-text-primary)' }}>
                      <span>@{topUsers[1].username}</span>
                      {currentUser?.username === topUsers[1].username && (
                        <span className="text-[8px] font-mono bg-amber-500 text-black px-1 rounded font-black">YOU</span>
                      )}
                    </div>
                    <div className="text-[10px] font-mono font-bold text-amber-500 mt-1">
                      +{(topUsers[1].totalFpEarned || topUsers[1].fp || 0).toLocaleString()} FP
                    </div>
                    <div className="text-[10px] font-mono mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                      🔥 {topUsers[1].streakDays || 1}d streak
                    </div>
                  </div>
                )}

                {/* Rank 1 (Gold / Champion) */}
                {topUsers[0] && (
                  <div 
                    className="p-5 rounded-2xl border-2 border-amber-500/60 shadow-lg flex flex-col items-center text-center relative overflow-hidden order-1 sm:order-2"
                    style={{
                      backgroundColor: 'var(--color-surface)',
                      boxShadow: '0 8px 24px rgba(245, 158, 11, 0.12)',
                    }}
                  >
                    <div className="absolute top-3 left-3 text-[10px] font-mono font-black px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-500 border border-amber-500/40">
                      👑 #1
                    </div>
                    <div className="relative mt-1 mb-2.5">
                      <img 
                        src={topUsers[0].avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${topUsers[0].username}`} 
                        alt={topUsers[0].username}
                        className="w-16 h-16 rounded-full border-2 border-amber-500 object-cover shadow-md"
                      />
                      <span className="absolute -bottom-1.5 -right-1.5 text-[9px] font-mono font-black px-1.5 py-0.2 rounded bg-amber-500 text-black border border-amber-600 font-bold">
                        Lvl {topUsers[0].level || 1}
                      </span>
                    </div>
                    <div className="font-black text-sm truncate max-w-full flex items-center gap-1" style={{ color: 'var(--color-text-primary)' }}>
                      <span>@{topUsers[0].username}</span>
                      {currentUser?.username === topUsers[0].username && (
                        <span className="text-[8px] font-mono bg-amber-500 text-black px-1 rounded font-black">YOU</span>
                      )}
                    </div>
                    <div className="text-xs font-mono font-black text-amber-500 mt-1">
                      +{(topUsers[0].totalFpEarned || topUsers[0].fp || 0).toLocaleString()} FP
                    </div>
                    <div className="text-[10px] font-mono mt-0.5 flex items-center gap-1 font-bold text-emerald-500">
                      <span>🔥 {topUsers[0].streakDays || 1}d streak</span>
                      <span>•</span>
                      <span>Tribe Vanguard</span>
                    </div>
                  </div>
                )}

                {/* Rank 3 (Bronze) */}
                {topUsers[2] && (
                  <div 
                    className="p-4 rounded-2xl border transition-all hover:border-amber-700/60 flex flex-col items-center text-center relative overflow-hidden order-3"
                    style={{
                      backgroundColor: 'var(--color-surface)',
                      borderColor: 'var(--color-border)',
                      boxShadow: 'var(--shadow-card)',
                    }}
                  >
                    <div className="absolute top-3 left-3 text-[10px] font-mono font-black px-2 py-0.5 rounded-full bg-amber-800/20 text-amber-600 border border-amber-700/30">
                      🥉 #3
                    </div>
                    <div className="relative mt-2 mb-2.5">
                      <img 
                        src={topUsers[2].avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${topUsers[2].username}`} 
                        alt={topUsers[2].username}
                        className="w-14 h-14 rounded-full border-2 border-amber-700/50 object-cover shadow-sm"
                      />
                      <span className="absolute -bottom-1.5 -right-1.5 text-[9px] font-mono font-black px-1.5 py-0.2 rounded bg-neutral-900 text-amber-600 border border-amber-700/40">
                        Lvl {topUsers[2].level || 1}
                      </span>
                    </div>
                    <div className="font-bold text-xs truncate max-w-full flex items-center gap-1" style={{ color: 'var(--color-text-primary)' }}>
                      <span>@{topUsers[2].username}</span>
                      {currentUser?.username === topUsers[2].username && (
                        <span className="text-[8px] font-mono bg-amber-500 text-black px-1 rounded font-black">YOU</span>
                      )}
                    </div>
                    <div className="text-[10px] font-mono font-bold text-amber-500 mt-1">
                      +{(topUsers[2].totalFpEarned || topUsers[2].fp || 0).toLocaleString()} FP
                    </div>
                    <div className="text-[10px] font-mono mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                      🔥 {topUsers[2].streakDays || 1}d streak
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Detailed Top 10 Citizen Rows List */}
            <div 
              className="rounded-2xl border divide-y overflow-hidden shadow-sm"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
              }}
            >
              {topUsers.map((member, index) => {
                const rank = index + 1;
                const isMe = currentUser?.username === member.username;

                return (
                  <div
                    key={member.id}
                    className={`flex items-center justify-between p-3.5 sm:p-4 transition-colors ${
                      isMe ? 'bg-amber-500/[0.06]' : 'hover:bg-[var(--color-surface-hover)]'
                    }`}
                  >
                    {/* Rank & User Info */}
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                      <div className="w-7 text-center font-mono font-black text-xs shrink-0">
                        {rank === 1 ? (
                          <span className="text-amber-500 text-sm">🥇</span>
                        ) : rank === 2 ? (
                          <span className="text-slate-400 text-sm">🥈</span>
                        ) : rank === 3 ? (
                          <span className="text-amber-700 text-sm">🥉</span>
                        ) : (
                          <span style={{ color: 'var(--color-text-muted)' }}>#{rank}</span>
                        )}
                      </div>

                      <div className="relative shrink-0">
                        <img
                          src={member.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${member.username}`}
                          alt={member.username}
                          className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border object-cover shadow-sm"
                          style={{
                            borderColor: rank === 1 ? '#f59e0b' : 'var(--color-border)',
                          }}
                        />
                        {member.role === 'CAPTAIN' && (
                          <Crown className="w-3.5 h-3.5 text-purple-500 absolute -top-1.5 -right-1.5 bg-neutral-950 rounded-full p-0.5 border border-purple-500" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span 
                            className="font-bold text-xs sm:text-sm truncate"
                            style={{ color: 'var(--color-text-primary)' }}
                          >
                            @{member.username}
                          </span>
                          {isMe && (
                            <span className="text-[9px] font-mono bg-amber-500 text-black px-1.5 py-0.2 rounded font-black">
                              YOU
                            </span>
                          )}
                          {member.role === 'CAPTAIN' && (
                            <span className="text-[8px] font-mono uppercase px-1.5 py-0.2 rounded bg-purple-500/10 text-purple-500 border border-purple-500/20 font-bold">
                              Captain
                            </span>
                          )}
                        </div>
                        <div 
                          className="text-[11px] font-mono flex items-center gap-2 truncate"
                          style={{ color: 'var(--color-text-muted)' }}
                        >
                          <span>{member.title || 'Tribe Citizen'}</span>
                          <span>•</span>
                          <span className="text-amber-500 font-semibold">Lvl {member.level || 1}</span>
                          <span>•</span>
                          <span>🔥 {member.streakDays || 1}d</span>
                        </div>
                      </div>
                    </div>

                    {/* FP Score & Reputation */}
                    <div className="text-right shrink-0 pl-2">
                      <div className="font-mono font-black text-xs sm:text-sm text-amber-500">
                        +{(member.totalFpEarned || member.fp || 0).toLocaleString()} FP
                      </div>
                      <div className="text-[10px] font-mono font-medium" style={{ color: 'var(--color-text-muted)' }}>
                        {member.reputation || 100}% Rep
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
