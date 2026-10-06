import React, { useState, useEffect, useRef } from 'react';
import { Debate, User, Community } from '../../types';
import { api } from '../../lib/api';
import { ReactionBar } from '../../components/common/ReactionBar';
import { VideoPlayer } from '../../components/common/VideoPlayer';
import { InFeedSponsorCard } from '../../components/common/InFeedSponsorCard';
import { Scale, MessageSquare, Share2, Loader2 } from 'lucide-react';

interface DebatesViewProps {
  debates: Debate[];
  communities?: Community[];
  currentUser?: User;
  onSelectDebate: (id: string) => void;
  onVoteDebate: (id: string, side: 'A' | 'B') => void;
  onReactDebate?: (id: string, reaction: any) => void;
  onOpenCreate: (initialTab?: 'QUESTION' | 'POLL' | 'DEBATE' | 'DISCUSSION' | 'HOT_TAKE') => void;
  onOpenShare: (title: string, subtitle: string, type: 'DEBATE' | 'VERDICT', data: any) => void;
  onSelectUser?: (username: string) => void;
}

export const DebatesView: React.FC<DebatesViewProps> = ({
  debates,
  communities = [],
  currentUser,
  onSelectDebate,
  onVoteDebate,
  onReactDebate,
  onOpenCreate,
  onOpenShare,
  onSelectUser,
}) => {
  const [selectedTribeId, setSelectedTribeId] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'RESOLVED'>('ALL');
  const [visibleCount, setVisibleCount] = useState(10);
  const observerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setVisibleCount(10);
  }, [selectedTribeId, statusFilter]);

  const calculateAffinity = React.useCallback((d: Debate): { score: number; isMatch: boolean } => {
    if (!currentUser) return { score: 0, isMatch: false };
    const followed = new Set(currentUser.followingCommunityIds || []);
    if (currentUser.favoriteCommunityId) followed.add(currentUser.favoriteCommunityId);
    if (d.communityId && followed.has(d.communityId)) return { score: 100, isMatch: true };
    const dCat = (d.category || '').toLowerCase();
    const userInterests = Object.keys(currentUser.interests || {}).map(k => k.toLowerCase());
    for (const fId of followed) {
      const c = communities.find(comm => comm.id === fId);
      if (c && (c.name.toLowerCase() === d.communityName?.toLowerCase() || c.category.toLowerCase() === dCat)) {
        return { score: 80, isMatch: true };
      }
    }
    if (dCat && userInterests.some(k => dCat.includes(k) || k.includes(dCat))) return { score: 50, isMatch: true };
    return { score: 0, isMatch: false };
  }, [currentUser, communities]);

  const filtered = debates
    .filter((d) => {
      if (!d) return false;
      const matchTribe =
        selectedTribeId === 'ALL' ||
        d.communityId === selectedTribeId ||
        d.communityName?.toLowerCase() === selectedTribeId.toLowerCase() ||
        d.category?.toLowerCase() === selectedTribeId.toLowerCase();
      const matchStatus = statusFilter === 'ALL' || d.status === statusFilter;
      return matchTribe && matchStatus;
    })
    .sort((a, b) => {
      const parseDate = (d: any): number => {
        if (!d) return 0;
        if (typeof d === 'number') return d;
        if (typeof d === 'string' && /^\d+$/.test(d)) return parseInt(d, 10);
        const normalized = typeof d === 'string' && d.includes(' ') ? d.replace(' ', 'T') + 'Z' : String(d);
        const time = new Date(normalized).getTime();
        return isNaN(time) ? new Date(d).getTime() || 0 : time;
      };
      return parseDate(b.createdAt) - parseDate(a.createdAt);
    });

  // Infinite scroll observer: load next batch of 10 debates
  useEffect(() => {
    if (!observerRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && visibleCount < filtered.length) {
          setTimeout(() => {
            setVisibleCount((prev) => Math.min(prev + 10, filtered.length));
          }, 250);
        }
      },
      { threshold: 0.1, rootMargin: '250px' }
    );

    observer.observe(observerRef.current);
    return () => observer.disconnect();
  }, [visibleCount, filtered.length]);

  const visibleDebates = filtered.slice(0, visibleCount);

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Hero Header */}
      <div
        className="p-6 sm:p-8 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#00ADA5] font-bold font-sans">
              Debate Arena
            </span>
          </div>
          <h1 className="text-3xl font-black uppercase tracking-tighter" style={{ color: 'var(--color-text-primary)' }}>
            Explore Debates
          </h1>
          <p className="text-xs mt-1 max-w-xl" style={{ color: 'var(--color-text-secondary)' }}>
            Vote your position, submit steelmanned arguments, and sway the community toward a Freak Verdict.
          </p>
        </div>

        <button
          onClick={() => onOpenCreate('DEBATE')}
          className="text-white px-5 py-2.5 rounded-xl font-black uppercase text-xs transition-all shadow-sm cursor-pointer hover:opacity-95"
          style={{
            background: 'linear-gradient(135deg, #00ADA5, #028AC4)',
          }}
        >
          + Host Debate (+40 FP)
        </button>
      </div>

      {/* Tribe Pills & Status Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b pb-3" style={{ borderColor: 'var(--color-border)' }}>
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 no-scrollbar">
          <button
            onClick={() => setSelectedTribeId('ALL')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              selectedTribeId === 'ALL'
                ? 'text-white font-bold shadow-sm'
                : 'border hover:bg-[var(--color-surface-hover)]'
            }`}
            style={selectedTribeId === 'ALL' ? {
              background: 'linear-gradient(135deg, #03BDB8, #078BD7)',
            } : {
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
          >
            All Tribes
          </button>
          {communities.map((comm) => (
            <button
              key={comm.id}
              onClick={() => setSelectedTribeId(comm.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 border ${
                selectedTribeId === comm.id
                  ? 'text-white font-bold shadow-sm'
                  : 'hover:bg-[var(--color-surface-hover)]'
              }`}
              style={selectedTribeId === comm.id ? {
                background: 'linear-gradient(135deg, #03BDB8, #078BD7)',
                borderColor: 'transparent',
              } : {
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-secondary)',
              }}
            >
              <span>{comm.icon}</span>
              <span>{comm.name}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 self-end">
          {(['ALL', 'ACTIVE', 'RESOLVED'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold uppercase transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-amber-500 text-black'
                  : 'text-neutral-500 hover:text-neutral-300'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Debates Cards */}
      <div className="flex flex-col gap-4">
        {visibleDebates.map((deb, idx) => {
          const total = deb.votesA + deb.votesB || 1;
          const pctA = Math.round((deb.votesA / total) * 100);
          const pctB = Math.round((deb.votesB / total) * 100);
          const isAuthor = deb.authorId === currentUser?.id || deb.authorUsername === currentUser?.username;

          return (
            <React.Fragment key={deb.id}>
              <div
                className="p-6 rounded-2xl border transition-all space-y-4 shadow-sm"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              {/* Header */}
              <div className="flex items-center justify-between gap-2 text-xs pb-0.5">
                <div className="flex items-center gap-2 font-mono min-w-0 flex-1 flex-wrap">
                  <span className="text-[10px] text-[#00ADA5] dark:text-teal-400 font-bold uppercase truncate max-w-[120px]">
                    {deb.communityName}
                  </span>
                  {calculateAffinity(deb).isMatch && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 uppercase flex items-center gap-1 shrink-0 font-mono">
                      ✨ For You
                    </span>
                  )}
                  <span className="text-neutral-400 shrink-0">•</span>
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onSelectUser) onSelectUser(deb.authorUsername);
                    }}
                    className="flex items-center gap-1.5 min-w-0 cursor-pointer group/user"
                  >
                    <div className="w-5 h-5 rounded-full bg-[#00ADA5]/10 border border-[#00ADA5]/30 text-[#00ADA5] dark:text-teal-400 font-bold text-[10px] flex items-center justify-center font-mono shrink-0">
                      {((deb.authorUsername || 'F')[0]).toUpperCase()}
                    </div>
                    <span className="font-medium truncate max-w-[140px] group-hover/user:text-[#00ADA5] transition-colors" style={{ color: 'var(--color-text-secondary)' }}>@{deb.authorUsername}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 ml-auto font-mono">
                  {deb.status === 'RESOLVED' && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                      VERDICT REACHED
                    </span>
                  )}
                  <span className="text-[10px] text-neutral-400 whitespace-nowrap">
                    +{deb.fpReward} FP
                  </span>
                </div>
              </div>

              {/* Title & Description */}
              <div
                onClick={() => onSelectDebate(deb.slug || deb.id)}
                className="cursor-pointer group"
              >
                <h3 className="text-lg font-bold group-hover:text-[#00ADA5] dark:group-hover:text-teal-400 transition-colors" style={{ color: 'var(--color-text-primary)' }}>
                  {deb.title}
                </h3>
                {deb.imageUrl && (() => {
                  const isVideo = /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(deb.imageUrl) || deb.imageUrl.includes('/uploads/video/');
                  if (isVideo) {
                    return (
                      <div className="mt-3">
                        <VideoPlayer src={deb.imageUrl} />
                      </div>
                    );
                  }
                  return (
                    <div className="mt-3 rounded-xl overflow-hidden border max-h-80 flex items-center justify-center" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}>
                      <img src={deb.imageUrl} alt={deb.title} className="w-full max-h-80 object-contain" />
                    </div>
                  );
                })()}
                <p className="text-xs mt-2 leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                  {deb.description}
                </p>
              </div>

              {/* MCQ Style Stance Options & Voting Arena */}
              <div className="space-y-3 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* OPTION A CARD */}
                  <div
                    onClick={() => {
                      if (!isAuthor) onVoteDebate(deb.id, 'A');
                    }}
                    className={`p-4 rounded-2xl border transition-all flex flex-col justify-between relative group ${
                      !isAuthor ? 'cursor-pointer hover:border-[#00ADA5]/80 hover:shadow-md' : 'cursor-default'
                    }`}
                    style={{
                      backgroundColor: deb.userVote === 'A' ? 'rgba(0, 173, 165, 0.08)' : 'var(--color-surface-secondary)',
                      borderColor: deb.userVote === 'A' ? '#00ADA5' : 'var(--color-border)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs font-mono border ${
                          deb.userVote === 'A'
                            ? 'bg-gradient-to-r from-[#00ADA5] to-[#028AC4] text-white border-transparent'
                            : 'border-[#00ADA5]/30 text-[#00ADA5] dark:text-teal-400 bg-[#00ADA5]/10'
                        }`}>
                          A
                        </span>
                        <span className="text-[11px] font-bold uppercase tracking-wider font-mono text-[#00ADA5] dark:text-teal-400">
                          Option A
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold text-[#00ADA5] dark:text-teal-400 bg-[#00ADA5]/10 border border-[#00ADA5]/20">
                          {deb.votesA.toLocaleString()} votes ({pctA}%)
                        </span>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm font-semibold leading-relaxed mb-3" style={{ color: 'var(--color-text-primary)' }}>
                      {deb.sideA}
                    </p>

                    {!isAuthor && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onVoteDebate(deb.id, 'A');
                        }}
                        className={`w-full py-2 px-3 rounded-xl text-xs font-mono font-bold uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm ${
                          deb.userVote === 'A'
                            ? 'text-white shadow-sm font-black'
                            : 'border text-neutral-300 hover:border-[#00ADA5] hover:text-[#00ADA5]'
                        }`}
                        style={deb.userVote === 'A' ? {
                          background: 'linear-gradient(135deg, #00ADA5, #028AC4)',
                        } : {
                          backgroundColor: 'var(--color-surface)',
                          borderColor: 'var(--color-border)',
                          color: 'var(--color-text-primary)',
                        }}
                      >
                        {deb.userVote === 'A' ? '✓ Voted Option A' : 'Vote Option A (+15 FP)'}
                      </button>
                    )}
                  </div>

                  {/* OPTION B CARD */}
                  <div
                    onClick={() => {
                      if (!isAuthor) onVoteDebate(deb.id, 'B');
                    }}
                    className={`p-4 rounded-2xl border transition-all flex flex-col justify-between relative group ${
                      !isAuthor ? 'cursor-pointer hover:border-[#00ADA5]/80 hover:shadow-md' : 'cursor-default'
                    }`}
                    style={{
                      backgroundColor: deb.userVote === 'B' ? 'rgba(0, 173, 165, 0.08)' : 'var(--color-surface-secondary)',
                      borderColor: deb.userVote === 'B' ? '#00ADA5' : 'var(--color-border)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs font-mono border ${
                          deb.userVote === 'B'
                            ? 'bg-gradient-to-r from-[#00ADA5] to-[#028AC4] text-white border-transparent'
                            : 'border-[#00ADA5]/30 text-[#00ADA5] dark:text-teal-400 bg-[#00ADA5]/10'
                        }`}>
                          B
                        </span>
                        <span className="text-[11px] font-bold uppercase tracking-wider font-mono text-[#00ADA5] dark:text-teal-400">
                          Option B
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold text-[#00ADA5] dark:text-teal-400 bg-[#00ADA5]/10 border border-[#00ADA5]/20">
                          {deb.votesB.toLocaleString()} votes ({pctB}%)
                        </span>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm font-semibold leading-relaxed mb-3" style={{ color: 'var(--color-text-primary)' }}>
                      {deb.sideB}
                    </p>

                    {!isAuthor && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onVoteDebate(deb.id, 'B');
                        }}
                        className={`w-full py-2 px-3 rounded-xl text-xs font-mono font-bold uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm ${
                          deb.userVote === 'B'
                            ? 'text-white shadow-sm font-black'
                            : 'border text-neutral-300 hover:border-[#00ADA5] hover:text-[#00ADA5]'
                        }`}
                        style={deb.userVote === 'B' ? {
                          background: 'linear-gradient(135deg, #00ADA5, #028AC4)',
                        } : {
                          backgroundColor: 'var(--color-surface)',
                          borderColor: 'var(--color-border)',
                          color: 'var(--color-text-primary)',
                        }}
                      >
                        {deb.userVote === 'B' ? '✓ Voted Option B' : 'Vote Option B (+15 FP)'}
                      </button>
                    )}
                  </div>
                </div>

                {/* Live Consensus Duel Bar */}
                <div className="space-y-1.5 pt-1">
                  <div className="h-2 w-full rounded-full flex overflow-hidden border" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}>
                    <div className="h-full bg-gradient-to-r from-[#00ADA5] to-[#028AC4] transition-all duration-500" style={{ width: `${pctA}%` }} />
                    <div className="h-full bg-neutral-400 dark:bg-neutral-600 transition-all duration-500" style={{ width: `${pctB}%` }} />
                  </div>
                </div>

                {isAuthor && (
                  <div className="py-2 px-4 rounded-xl text-center text-xs font-mono" style={{ backgroundColor: 'var(--color-surface-secondary)', color: 'var(--color-text-muted)' }}>
                    ✍️ You authored this debate • Community voting live
                  </div>
                )}
              </div>

              {/* Social Reactions & Footer */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 border-t border-neutral-800/80">
                <ReactionBar
                  reactions={deb.reactions}
                  userReaction={deb.userReaction}
                  onReact={(r) => {
                    if (onReactDebate) {
                      onReactDebate(deb.id, r);
                    } else {
                      api.reactDebate(deb.id, r).catch(console.error);
                    }
                  }}
                />

                <div className="flex items-center gap-4 text-xs text-neutral-500 font-mono">
                  <button
                    onClick={() => onSelectDebate(deb.slug || deb.id)}
                    className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{deb.commentsCount} Arguments</span>
                  </button>

                  <button
                    onClick={() => onOpenShare(deb.title, deb.description, 'DEBATE', { id: deb.id, slug: deb.slug, debateId: deb.id, votesA: deb.votesA, votesB: deb.votesB, sideA: deb.sideA, sideB: deb.sideB })}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* In-Feed Rotating Sponsored Partner Creative (Every 4 to 5 debates) */}
            {(idx + 1) % 5 === 0 && (
              <InFeedSponsorCard 
                index={idx} 
                seed={deb.id} 
                category={deb.category}
                isTravel={
                  (deb.category && (deb.category.toLowerCase().includes('travel') || deb.category.toLowerCase().includes('hotel') || deb.category.toLowerCase().includes('trip') || deb.category.toLowerCase().includes('tourism'))) ||
                  (deb.communityName && deb.communityName.toLowerCase().includes('travel')) ||
                  (deb.title && (deb.title.toLowerCase().includes('travel') || deb.title.toLowerCase().includes('hotel') || deb.title.toLowerCase().includes('flight') || deb.title.toLowerCase().includes('vacation') || deb.title.toLowerCase().includes('destination')))
                }
                isEduTech={
                  (deb.category && (deb.category.toLowerCase().includes('tech') || deb.category.toLowerCase().includes('edu') || deb.category.toLowerCase().includes('code') || deb.category.toLowerCase().includes('ai') || deb.category.toLowerCase().includes('career'))) ||
                  (deb.communityName && (deb.communityName.toLowerCase().includes('tech') || deb.communityName.toLowerCase().includes('code') || deb.communityName.toLowerCase().includes('learn') || deb.communityName.toLowerCase().includes('ai'))) ||
                  (deb.title && (deb.title.toLowerCase().includes('tech') || deb.title.toLowerCase().includes('coding') || deb.title.toLowerCase().includes('course') || deb.title.toLowerCase().includes('ai') || deb.title.toLowerCase().includes('software') || deb.title.toLowerCase().includes('developer')))
                }
              />
            )}
          </React.Fragment>
        );
      })}

        {/* Infinite Scroll Bottom Trigger & Loader */}
        {visibleCount < filtered.length && (
          <div ref={observerRef} className="py-8 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-5 h-5 text-[#00ADA5] animate-spin" />
            <span className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>
              Loading more debates ({visibleCount} of {filtered.length})...
            </span>
          </div>
        )}

        {filtered.length > 0 && visibleCount >= filtered.length && (
          <div
            className="py-8 text-center text-xs font-mono border-t"
            style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}
          >
            ✓ You have explored all {filtered.length} active debates
          </div>
        )}

        {filtered.length === 0 && (
          <div className="py-16 text-center text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>
            No debates found for this tribe yet.
          </div>
        )}
      </div>
    </div>
  );
};
