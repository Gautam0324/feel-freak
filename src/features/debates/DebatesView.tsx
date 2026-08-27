import React, { useState } from 'react';
import { Debate, User, Community } from '../../types';
import { api } from '../../lib/api';
import { ReactionBar } from '../../components/common/ReactionBar';
import { Scale, MessageSquare, Share2 } from 'lucide-react';

interface DebatesViewProps {
  debates: Debate[];
  communities?: Community[];
  currentUser?: User;
  onSelectDebate: (id: string) => void;
  onVoteDebate: (id: string, side: 'A' | 'B') => void;
  onReactDebate?: (id: string, reaction: any) => void;
  onOpenCreate: (initialTab?: 'QUESTION' | 'POLL' | 'DEBATE' | 'DISCUSSION' | 'HOT_TAKE') => void;
  onOpenShare: (title: string, subtitle: string, type: 'DEBATE' | 'VERDICT', data: any) => void;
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
}) => {
  const [selectedTribeId, setSelectedTribeId] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'RESOLVED'>('ALL');

  const filtered = debates.filter((d) => {
    if (!d) return false;
    const matchTribe =
      selectedTribeId === 'ALL' ||
      d.communityId === selectedTribeId ||
      d.communityName?.toLowerCase() === selectedTribeId.toLowerCase() ||
      d.category?.toLowerCase() === selectedTribeId.toLowerCase();
    const matchStatus = statusFilter === 'ALL' || d.status === statusFilter;
    return matchTribe && matchStatus;
  });

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Hero Header */}
      <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] uppercase tracking-[0.2em] text-amber-500 font-bold font-sans">
              Debate Arena
            </span>
          </div>
          <h1 className="text-3xl font-black  uppercase tracking-tighter text-white">
            Explore Debates
          </h1>
          <p className="text-xs text-neutral-400 mt-1 max-w-xl">
            Vote your position, submit steelmanned arguments, and sway the community toward a Freak Verdict.
          </p>
        </div>

        <button
          onClick={() => onOpenCreate('DEBATE')}
          className="bg-[#f97316] hover:bg-[#ea580c] text-white px-5 py-2.5 rounded-xl font-black uppercase text-xs transition-all shadow-sm cursor-pointer"
        >
          + Host Debate (+40 FP)
        </button>
      </div>

      {/* Tribe Pills & Status Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-neutral-800 pb-3">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1">
          <button
            onClick={() => setSelectedTribeId('ALL')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              selectedTribeId === 'ALL'
                ? 'bg-[#f97316] text-white font-bold shadow-sm'
                : 'text-neutral-400 hover:text-white bg-neutral-900 border border-neutral-800'
            }`}
          >
            All Tribes
          </button>
          {communities.map((comm) => (
            <button
              key={comm.id}
              onClick={() => setSelectedTribeId(comm.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 border ${
                selectedTribeId === comm.id
                  ? 'bg-[#f97316] text-white border-[#f97316] font-bold shadow-sm'
                  : 'text-neutral-300 hover:text-white bg-neutral-900/80 border-neutral-800 hover:border-neutral-700'
              }`}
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
        {filtered.map((deb) => {
          const total = deb.votesA + deb.votesB || 1;
          const pctA = Math.round((deb.votesA / total) * 100);
          const pctB = Math.round((deb.votesB / total) * 100);
          const isAuthor = deb.authorId === currentUser?.id || deb.authorUsername === currentUser?.username;

          return (
            <div
              key={deb.id}
              className="p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800 hover:border-neutral-700 transition-all space-y-4 shadow-sm"
            >
              {/* Header */}
              <div className="flex items-center justify-between gap-2 text-xs pb-0.5">
                <div className="flex items-center gap-2 font-mono min-w-0 flex-1 flex-wrap">
                  <span className="text-[10px] text-[#f97316] font-bold uppercase truncate max-w-[120px]">
                    {deb.communityName}
                  </span>
                  <span className="text-neutral-600 shrink-0">•</span>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <div className="w-5 h-5 rounded-full bg-[#f97316]/20 border border-[#f97316]/40 text-[#f97316] font-bold text-[10px] flex items-center justify-center font-mono shrink-0">
                      {((deb.authorUsername || 'F')[0]).toUpperCase()}
                    </div>
                    <span className="text-neutral-400 font-medium truncate max-w-[140px]">@{deb.authorUsername}</span>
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
                <h3 className="text-lg font-bold text-neutral-100 group-hover:text-amber-400 transition-colors">
                  {deb.title}
                </h3>
                {deb.imageUrl && (
                  <div className="mt-3 rounded-xl overflow-hidden border border-neutral-800 max-h-80 bg-neutral-950/80 flex items-center justify-center">
                    <img src={deb.imageUrl} alt={deb.title} className="w-full max-h-80 object-contain" />
                  </div>
                )}
                <p className="text-xs text-neutral-400 mt-2 leading-relaxed">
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
                      !isAuthor ? 'cursor-pointer hover:border-amber-500/80 hover:shadow-md' : 'cursor-default'
                    }`}
                    style={{
                      backgroundColor: deb.userVote === 'A' ? 'rgba(245, 158, 11, 0.08)' : 'var(--color-surface-secondary)',
                      borderColor: deb.userVote === 'A' ? '#f59e0b' : 'var(--color-border)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs font-mono border ${
                          deb.userVote === 'A'
                            ? 'bg-amber-500 text-black border-amber-500'
                            : 'border-amber-500/30 text-amber-500 bg-amber-500/10'
                        }`}>
                          A
                        </span>
                        <span className="text-[11px] font-bold uppercase tracking-wider font-mono text-amber-500">
                          Option A
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold text-amber-500 bg-amber-500/10 border border-amber-500/20">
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
                            ? 'bg-[#f97316] text-white shadow-sm font-black'
                            : 'border text-neutral-300 hover:border-[#f97316] hover:text-[#f97316]'
                        }`}
                        style={deb.userVote !== 'A' ? {
                          backgroundColor: 'var(--color-surface)',
                          borderColor: 'var(--color-border)',
                          color: 'var(--color-text-primary)',
                        } : {}}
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
                      !isAuthor ? 'cursor-pointer hover:border-[#f97316]/80 hover:shadow-md' : 'cursor-default'
                    }`}
                    style={{
                      backgroundColor: deb.userVote === 'B' ? 'rgba(249, 115, 22, 0.08)' : 'var(--color-surface-secondary)',
                      borderColor: deb.userVote === 'B' ? '#f97316' : 'var(--color-border)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs font-mono border ${
                          deb.userVote === 'B'
                            ? 'bg-[#f97316] text-white border-[#f97316]'
                            : 'border-neutral-500/30 text-neutral-400 bg-neutral-500/10'
                        }`}>
                          B
                        </span>
                        <span className="text-[11px] font-bold uppercase tracking-wider font-mono" style={{ color: 'var(--color-text-secondary)' }}>
                          Option B
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold" style={{
                          backgroundColor: 'var(--color-surface)',
                          borderColor: 'var(--color-border)',
                          color: 'var(--color-text-muted)',
                        }}>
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
                            ? 'bg-[#f97316] text-white shadow-sm font-black'
                            : 'border text-neutral-300 hover:border-[#f97316] hover:text-[#f97316]'
                        }`}
                        style={deb.userVote !== 'B' ? {
                          backgroundColor: 'var(--color-surface)',
                          borderColor: 'var(--color-border)',
                          color: 'var(--color-text-primary)',
                        } : {}}
                      >
                        {deb.userVote === 'B' ? '✓ Voted Option B' : 'Vote Option B (+15 FP)'}
                      </button>
                    )}
                  </div>
                </div>

                {/* Live Consensus Duel Bar */}
                <div className="space-y-1 pt-1">
                  <div className="h-2 w-full rounded-full flex overflow-hidden border" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}>
                    <div className="h-full bg-amber-500 transition-all duration-500" style={{ width: `${pctA}%` }} />
                    <div className="h-full bg-neutral-600 transition-all duration-500" style={{ width: `${pctB}%` }} />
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
          );
        })}
      </div>
    </div>
  );
};
