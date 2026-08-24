import React, { useState } from 'react';
import { Debate, User } from '../../types';
import { api } from '../../lib/api';
import { ReactionBar } from '../../components/common/ReactionBar';
import { Scale, MessageSquare, Share2 } from 'lucide-react';

interface DebatesViewProps {
  debates: Debate[];
  currentUser?: User;
  onSelectDebate: (id: string) => void;
  onVoteDebate: (id: string, side: 'A' | 'B') => void;
  onOpenCreate: () => void;
  onOpenShare: (title: string, subtitle: string, type: 'DEBATE' | 'VERDICT', data: any) => void;
}

export const DebatesView: React.FC<DebatesViewProps> = ({
  debates,
  currentUser,
  onSelectDebate,
  onVoteDebate,
  onOpenCreate,
  onOpenShare,
}) => {
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'RESOLVED'>('ALL');

  // Dynamically aggregate unique categories present across debates
  const dynamicCategories = Array.from(
    new Set([
      'All',
      'Technology',
      'Artificial Intelligence',
      'Culture',
      'Workplace',
      'Philosophy',
      'Finance',
      ...debates.map((d) => d.category).filter(Boolean),
    ])
  );

  const filtered = debates.filter((d) => {
    if (!d) return false;
    const cat = d.category || '';
    const matchCat =
      categoryFilter === 'All' ||
      cat.toLowerCase().includes(categoryFilter.toLowerCase()) ||
      categoryFilter.toLowerCase().includes(cat.toLowerCase());
    const matchStatus = statusFilter === 'ALL' || d.status === statusFilter;
    return matchCat && matchStatus;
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
          onClick={onOpenCreate}
          className="bg-white text-black hover:bg-amber-500 px-6 py-2 rounded-full font-black uppercase text-xs transition-colors cursor-pointer"
        >
          + Host Debate (+40 FP)
        </button>
      </div>

      {/* Category Pills & Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-neutral-800 pb-3">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {dynamicCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-neutral-900 text-white border border-neutral-700'
                  : 'text-neutral-500 hover:text-white'
              }`}
            >
              {cat}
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

          return (
            <div
              key={deb.id}
              className="p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800 hover:border-neutral-700 transition-all space-y-4 shadow-sm"
            >
              {/* Header */}
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-[10px] text-amber-400 font-bold uppercase">
                    {deb.communityName}
                  </span>
                  <span className="text-neutral-600">•</span>
                  <span className="text-neutral-400">@{deb.authorUsername}</span>
                </div>

                <div className="flex items-center gap-2">
                  {deb.status === 'RESOLVED' && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                      VERDICT REACHED
                    </span>
                  )}
                  <span className="text-[10px] font-mono text-neutral-400">
                    +{deb.fpReward} FP
                  </span>
                </div>
              </div>

              {/* Title & Description */}
              <div
                onClick={() => onSelectDebate(deb.id)}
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

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-mono font-bold text-neutral-300">
                  <span>{deb.sideA}: {pctA}%</span>
                  <span>{deb.sideB}: {pctB}%</span>
                </div>
                <div className="h-2 w-full bg-neutral-950 rounded-full flex overflow-hidden border border-neutral-800">
                  <div className="h-full bg-amber-500 transition-all duration-500" style={{ width: `${pctA}%` }} />
                  <div className="h-full bg-neutral-700 transition-all duration-500" style={{ width: `${pctB}%` }} />
                </div>
              </div>

              {/* Vote Actions */}
              {deb.authorId === currentUser?.id || deb.authorUsername === currentUser?.username ? (
                <div className="py-2.5 px-4 rounded-xl text-center text-xs font-mono text-neutral-500 bg-neutral-950 border border-neutral-800">
                  ✍️ You authored this debate ({deb.votesA.toLocaleString()} {deb.sideA} vs {deb.votesB.toLocaleString()} {deb.sideB})
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    onClick={() => onVoteDebate(deb.id, 'A')}
                    className={`py-2 px-3 rounded-lg text-xs font-mono font-bold uppercase transition-colors cursor-pointer ${
                      deb.userVote === 'A'
                        ? 'bg-amber-500 text-black'
                        : 'bg-neutral-950 border border-neutral-800 text-neutral-300 hover:border-amber-500'
                    }`}
                  >
                    Vote {deb.sideA} ({deb.votesA.toLocaleString()})
                  </button>
                  <button
                    onClick={() => onVoteDebate(deb.id, 'B')}
                    className={`py-2 px-3 rounded-lg text-xs font-mono font-bold uppercase transition-colors cursor-pointer ${
                      deb.userVote === 'B'
                        ? 'bg-amber-500 text-black'
                        : 'bg-neutral-950 border border-neutral-800 text-neutral-300 hover:border-amber-500'
                    }`}
                  >
                    Vote {deb.sideB} ({deb.votesB.toLocaleString()})
                  </button>
                </div>
              )}

              {/* Social Reactions & Footer */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 border-t border-neutral-800/80">
                <ReactionBar
                  reactions={deb.reactions}
                  userReaction={deb.userReaction}
                  onReact={(r) => {
                    deb.userReaction = r;
                    if (!deb.reactions) deb.reactions = {};
                    deb.reactions[r] = (deb.reactions[r] || 0) + 1;
                    api.reactDebate(deb.id, r).catch(console.error);
                  }}
                />

                <div className="flex items-center gap-4 text-xs text-neutral-500 font-mono">
                  <button
                    onClick={() => onSelectDebate(deb.id)}
                    className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{deb.commentsCount} Arguments</span>
                  </button>

                  <button
                    onClick={() => onOpenShare(deb.title, deb.description, 'DEBATE', { votesA: deb.votesA, votesB: deb.votesB, sideA: deb.sideA, sideB: deb.sideB })}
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
