import React, { useState } from 'react';
import { Question, User, Community } from '../../types';
import { api } from '../../lib/api';
import { ReactionBar } from '../../components/common/ReactionBar';
import { HelpCircle, Plus, Share2 } from 'lucide-react';

interface QuestionsViewProps {
  questions: Question[];
  communities?: Community[];
  dailyQuestion?: Question;
  currentUser: User;
  onVoteQuestion: (questionId: string, vote: 'YES' | 'NO' | string) => void;
  onOpenCreate: () => void;
  onOpenShare: (title: string, subtitle: string, type: 'DEBATE' | 'VERDICT', data: any) => void;
}

export const QuestionsView: React.FC<QuestionsViewProps> = ({
  questions,
  communities = [],
  dailyQuestion,
  currentUser,
  onVoteQuestion,
  onOpenCreate,
  onOpenShare,
}) => {
  const [selectedTribeId, setSelectedTribeId] = useState('ALL');

  const filtered = questions.filter((q) => {
    if (!q) return false;
    return (
      selectedTribeId === 'ALL' ||
      q.communityId === selectedTribeId ||
      q.communityName?.toLowerCase() === selectedTribeId.toLowerCase() ||
      q.category?.toLowerCase() === selectedTribeId.toLowerCase()
    );
  });

  return (
    <div className="flex flex-col gap-6 pb-16">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] uppercase tracking-[0.2em] text-amber-500 font-bold font-sans">
              Daily Questions & Quick Polls
            </span>
          </div>
          <h1 className="text-3xl font-black  uppercase tracking-tighter text-white">
            Instant Sentiment Polls
          </h1>
          <p className="text-xs text-neutral-400 mt-1 max-w-xl">
            Multi-option consensus polls. Vote instantly to see how the global tribe consensus tilts.
          </p>
        </div>

        <button
          onClick={onOpenCreate}
          className="bg-white text-black hover:bg-amber-500 px-6 py-2 rounded-full font-black uppercase text-xs transition-colors cursor-pointer"
        >
          + Ask Question (+20 FP)
        </button>
      </div>

      {/* Tribe Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-neutral-800">
        <button
          onClick={() => setSelectedTribeId('ALL')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
            selectedTribeId === 'ALL'
              ? 'bg-amber-500 text-black font-bold shadow-sm'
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
                ? 'bg-amber-500 text-black border-amber-500 font-bold shadow-sm'
                : 'text-neutral-300 hover:text-white bg-neutral-900/80 border-neutral-800 hover:border-neutral-700'
            }`}
          >
            <span>{comm.icon}</span>
            <span>{comm.name}</span>
          </button>
        ))}
      </div>

      {/* Questions Grid */}
      <div className="flex flex-col gap-4">
        {filtered.map((q: any) => {
          const total = q.votesYes + q.votesNo || 1;
          const pctYes = Math.round((q.votesYes / total) * 100);
          const pctNo = Math.round((q.votesNo / total) * 100);

          return (
            <div
              key={q.id}
              className="p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800 hover:border-neutral-700 transition-all space-y-4 shadow-sm"
            >
              <div className="flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-2">
                  <span className="text-base">{q.communityIcon}</span>
                  <span className="font-bold text-white uppercase">{q.communityName}</span>
                  <span className="text-neutral-600">•</span>
                  <span className="text-neutral-400">@{q.authorUsername}</span>
                </div>

                <div className="flex items-center gap-2">
                  {q.isDaily && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      DAILY FREAK
                    </span>
                  )}
                  <button
                    onClick={() => onOpenShare(q.title, 'FeelFreak Quick Poll', 'DEBATE', { votesA: q.votesYes, votesB: q.votesNo, sideA: 'YES', sideB: 'NO' })}
                    className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <h3 className="text-base sm:text-lg font-bold text-neutral-100 leading-snug">
                {q.title}
              </h3>

              {q.imageUrl && (
                <div className="rounded-xl overflow-hidden border border-neutral-800 max-h-80 bg-neutral-950/80 flex items-center justify-center">
                  <img src={q.imageUrl} alt={q.title} className="w-full max-h-80 object-contain" />
                </div>
              )}

              {/* Multi-Option Poll or Binary YES/NO Meter */}
              {q.options && q.options.length > 0 ? (
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between text-xs font-mono text-neutral-400 pb-1">
                    <span>{q.totalVotes.toLocaleString()} Total Votes</span>
                    <span>{q.options.length} Choices</span>
                  </div>

                  <div className="space-y-2">
                    {q.options.map((opt: any, idx: number) => {
                      const totalOpts = q.options.reduce((sum: number, o: any) => sum + (o.votes || 0), 0) || q.totalVotes || 1;
                      const optPct = Math.round(((opt.votes || 0) / totalOpts) * 100);
                      const isSelected = q.userOptionId === opt.id || q.userVote === opt.id || q.userVote === opt.text;
                      const isAuthor = q.authorId === currentUser?.id || q.authorUsername === currentUser?.username;

                      return (
                        <button
                          key={opt.id || idx}
                          disabled={isAuthor}
                          onClick={() => onVoteQuestion(q.id, opt.id)}
                          className={`w-full p-3 rounded-xl border text-left transition-all relative overflow-hidden group ${
                            isSelected
                              ? 'border-amber-500 bg-amber-500/15 shadow-sm'
                              : isAuthor
                              ? 'border-neutral-800 bg-neutral-950/60 cursor-default'
                              : 'border-neutral-800 bg-neutral-950 hover:border-amber-500/60 hover:bg-neutral-900 cursor-pointer'
                          }`}
                        >
                          {/* Progress fill layer */}
                          <div
                            className={`absolute inset-0 opacity-20 transition-all duration-500 ${
                              isSelected ? 'bg-amber-500' : 'bg-neutral-600'
                            }`}
                            style={{ width: `${optPct}%` }}
                          />

                          <div className="relative z-10 flex items-center justify-between gap-3 text-xs">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`w-5 h-5 rounded-md flex items-center justify-center font-mono font-bold text-[10px] shrink-0 border ${
                                  isSelected
                                    ? 'bg-amber-500 text-black border-amber-400'
                                    : 'bg-neutral-900 text-neutral-400 border-neutral-700'
                                }`}
                              >
                                {String.fromCharCode(65 + idx)}
                              </span>
                              <span className={`font-semibold truncate ${isSelected ? 'text-amber-300 font-bold' : 'text-neutral-200'}`}>
                                {opt.text}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 font-mono">
                              <span className="text-[11px] text-neutral-400">
                                {opt.votes || 0} votes
                              </span>
                              <span className={`font-bold text-xs ${isSelected ? 'text-amber-400' : 'text-neutral-300'}`}>
                                {optPct}%
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Binary YES/NO Progress Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-mono font-bold">
                      <span className="text-amber-400">YES: {pctYes}% ({q.votesYes.toLocaleString()} votes)</span>
                      <span className="text-neutral-400">NO: {pctNo}% ({q.votesNo.toLocaleString()} votes)</span>
                    </div>
                    <div className="h-2 rounded-full bg-neutral-950 flex overflow-hidden border border-neutral-800">
                      <div
                        className="h-full bg-amber-500 transition-all duration-500"
                        style={{ width: `${pctYes}%` }}
                      />
                      <div
                        className="h-full bg-neutral-700 transition-all duration-500"
                        style={{ width: `${pctNo}%` }}
                      />
                    </div>
                  </div>

                  {/* Voting buttons */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <button
                      onClick={() => onVoteQuestion(q.id, 'YES')}
                      className={`py-2.5 px-4 rounded-xl text-xs font-bold font-mono uppercase transition-colors cursor-pointer ${
                        q.userVote === 'YES'
                          ? 'bg-amber-500 text-black'
                          : 'bg-neutral-950 hover:bg-neutral-900 text-neutral-300 border border-neutral-800 hover:border-amber-500'
                      }`}
                    >
                      YES ({q.votesYes})
                    </button>
                    <button
                      onClick={() => onVoteQuestion(q.id, 'NO')}
                      className={`py-2.5 px-4 rounded-xl text-xs font-bold font-mono uppercase transition-colors cursor-pointer ${
                        q.userVote === 'NO'
                          ? 'bg-amber-500 text-black'
                          : 'bg-neutral-950 hover:bg-neutral-900 text-neutral-300 border border-neutral-800 hover:border-amber-500'
                      }`}
                    >
                      NO ({q.votesNo})
                    </button>
                  </div>
                </div>
              )}

              {/* Social Reactions */}
              <div className="pt-2 border-t border-neutral-800/80">
                <ReactionBar
                  reactions={q.reactions}
                  userReaction={q.userReaction}
                  onReact={(r) => {
                    q.userReaction = r;
                    if (!q.reactions) q.reactions = {};
                    q.reactions[r] = (q.reactions[r] || 0) + 1;
                    api.reactQuestion(q.id, r).catch(console.error);
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
