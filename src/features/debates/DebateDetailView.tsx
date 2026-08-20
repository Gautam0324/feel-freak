import React, { useState, useEffect } from 'react';
import { Debate, DebateArgument, User } from '../../types';
import { api } from '../../lib/api';
import {
  ArrowLeft,
  ThumbsUp,
  Share2,
  Award,
  Send,
} from 'lucide-react';

interface DebateDetailViewProps {
  debateId: string;
  currentUser: User;
  onBack: () => void;
  onVoteDebate: (debateId: string, side: 'A' | 'B') => void;
  onOpenShare: (title: string, subtitle: string, type: 'DEBATE' | 'VERDICT', data: any) => void;
}

export const DebateDetailView: React.FC<DebateDetailViewProps> = ({
  debateId,
  currentUser,
  onBack,
  onVoteDebate,
  onOpenShare,
}) => {
  const [data, setData] = useState<{ debate: Debate; arguments: DebateArgument[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [argSide, setArgSide] = useState<'PRO' | 'CON'>('PRO');
  const [argContent, setArgContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadDetail = async () => {
    try {
      setLoading(true);
      const res = await api.getDebateById(debateId);
      setData(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [debateId]);

  const handleAddArgument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!argContent.trim()) return;
    setSubmitting(true);
    try {
      const res = await api.addArgument(debateId, argSide, argContent);
      setData(prev => {
        if (!prev) return prev;
        return {
          debate: res.debate,
          arguments: [res.argument, ...prev.arguments],
        };
      });
      setArgContent('');
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpvoteArg = async (argId: string) => {
    try {
      const res = await api.upvoteArgument(debateId, argId);
      setData(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          arguments: prev.arguments.map(a => (a.id === argId ? res.argument : a)),
        };
      });
    } catch (e) {
      console.error(e);
    }
  };

  if (loading || !data) {
    return (
      <div className="text-center py-20 text-neutral-500 font-mono text-xs animate-pulse">
        Loading debate arguments and consensus telemetry...
      </div>
    );
  }

  const { debate, arguments: args } = data;
  const total = debate.votesA + debate.votesB || 1;
  const pctA = Math.round((debate.votesA / total) * 100);
  const pctB = Math.round((debate.votesB / total) * 100);

  const proArgs = args.filter(a => a.side === 'PRO' || a.side === 'OPTION_A');
  const conArgs = args.filter(a => a.side === 'CON' || a.side === 'OPTION_B');

  return (
    <div className="flex flex-col gap-6 pb-16">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white transition-colors cursor-pointer w-fit"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Arena</span>
      </button>

      {/* Main Debate Header Card */}
      <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
        <div className="flex items-center justify-between text-xs font-mono">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-amber-400 font-bold uppercase">{debate.communityName}</span>
            <span className="text-neutral-600">•</span>
            <span className="text-neutral-400">@{debate.authorUsername}</span>
          </div>

          <button
            onClick={() => onOpenShare(debate.title, debate.description, 'DEBATE', { votesA: debate.votesA, votesB: debate.votesB, sideA: debate.sideA, sideB: debate.sideB })}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white text-xs transition-colors cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black italic uppercase tracking-tighter text-white">
          {debate.title}
        </h1>

        {debate.imageUrl && (
          <div className="rounded-2xl overflow-hidden border border-neutral-800 max-h-[28rem] bg-neutral-950/80 flex items-center justify-center">
            <img src={debate.imageUrl} alt={debate.title} className="w-full max-h-[28rem] object-contain" />
          </div>
        )}

        <p className="text-sm text-neutral-300 leading-relaxed">
          {debate.description}
        </p>

        {/* Live Vote Meter */}
        <div className="space-y-1 pt-2">
          <div className="flex justify-between text-xs font-mono font-bold">
            <span className="text-amber-400">{debate.sideA}: {pctA}% ({debate.votesA.toLocaleString()})</span>
            <span className="text-neutral-400">{debate.sideB}: {pctB}% ({debate.votesB.toLocaleString()})</span>
          </div>
          <div className="h-2.5 rounded-full bg-neutral-950 flex overflow-hidden border border-neutral-800">
            <div className="h-full bg-amber-500 transition-all duration-500" style={{ width: `${pctA}%` }} />
            <div className="h-full bg-neutral-700 transition-all duration-500" style={{ width: `${pctB}%` }} />
          </div>
        </div>

        {/* Voting Action Buttons */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            onClick={() => {
              onVoteDebate(debate.id, 'A');
              setData(prev => prev ? { ...prev, debate: { ...prev.debate, userVote: 'A', votesA: prev.debate.votesA + 1 } } : prev);
            }}
            className={`py-2.5 px-4 rounded-xl text-xs font-mono font-bold uppercase transition-colors cursor-pointer ${
              debate.userVote === 'A'
                ? 'bg-amber-500 text-black'
                : 'bg-neutral-950 border border-neutral-800 text-neutral-300 hover:border-amber-500'
            }`}
          >
            Vote {debate.sideA}
          </button>
          <button
            onClick={() => {
              onVoteDebate(debate.id, 'B');
              setData(prev => prev ? { ...prev, debate: { ...prev.debate, userVote: 'B', votesB: prev.debate.votesB + 1 } } : prev);
            }}
            className={`py-2.5 px-4 rounded-xl text-xs font-mono font-bold uppercase transition-colors cursor-pointer ${
              debate.userVote === 'B'
                ? 'bg-amber-500 text-black'
                : 'bg-neutral-950 border border-neutral-800 text-neutral-300 hover:border-amber-500'
            }`}
          >
            Vote {debate.sideB}
          </button>
        </div>
      </div>

      {/* Freak Verdict Card if resolved */}
      {debate.verdict && (
        <div className="p-6 rounded-2xl bg-neutral-900 border border-amber-500/40 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" />
              <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest">
                Freak Verdict
              </span>
            </div>
            <span className="text-xs font-mono text-neutral-400">
              MVP: @{debate.verdict.mvpFreakUsername}
            </span>
          </div>

          <p className="text-sm text-neutral-200 leading-relaxed">
            {debate.verdict.summary}
          </p>
        </div>
      )}

      {/* Submit Steelmanned Argument Form */}
      <div className="p-5 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-[10px] uppercase font-bold tracking-[0.2em] text-neutral-400 font-sans">
            Submit Argument (+25 FP)
          </h4>
          <div className="flex items-center gap-1 p-0.5 bg-neutral-950 rounded-lg border border-neutral-800">
            <button
              type="button"
              onClick={() => setArgSide('PRO')}
              className={`px-3 py-1 rounded-md text-xs font-mono font-bold transition-colors cursor-pointer ${
                argSide === 'PRO' ? 'bg-amber-500 text-black' : 'text-neutral-400 hover:text-white'
              }`}
            >
              PRO
            </button>
            <button
              type="button"
              onClick={() => setArgSide('CON')}
              className={`px-3 py-1 rounded-md text-xs font-mono font-bold transition-colors cursor-pointer ${
                argSide === 'CON' ? 'bg-amber-500 text-black' : 'text-neutral-400 hover:text-white'
              }`}
            >
              CON
            </button>
          </div>
        </div>

        <form onSubmit={handleAddArgument} className="space-y-3">
          <textarea
            rows={3}
            required
            placeholder={`Defend ${argSide === 'PRO' ? debate.sideA : debate.sideB} with empirical reasoning...`}
            value={argContent}
            onChange={(e) => setArgContent(e.target.value)}
            className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-full bg-white text-black hover:bg-amber-500 text-xs font-black uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Publishing...' : 'Post Argument'}
            </button>
          </div>
        </form>
      </div>

      {/* 2-Column Split Arguments */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* PRO */}
        <div className="space-y-3">
          <div className="pb-2 border-b border-neutral-800">
            <span className="text-[10px] font-bold font-mono text-amber-400 uppercase tracking-widest">
              {debate.sideA} ({proArgs.length})
            </span>
          </div>

          <div className="space-y-3">
            {proArgs.map((arg) => (
              <div
                key={arg.id}
                className="p-4 rounded-xl bg-neutral-900/40 border border-neutral-800 space-y-2"
              >
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-bold text-white">@{arg.authorUsername}</span>
                  <span className="text-[10px] text-neutral-500">
                    {new Date(arg.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  {arg.content}
                </p>
                <button
                  onClick={() => handleUpvoteArg(arg.id)}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-neutral-950 border border-neutral-800 text-xs font-mono text-neutral-300 hover:border-amber-500 cursor-pointer"
                >
                  <ThumbsUp className={`w-3 h-3 ${arg.upvotes > 0 ? 'text-amber-400 fill-amber-400' : 'text-neutral-400'}`} />
                  <span>{arg.upvotes}</span>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* CON */}
        <div className="space-y-3">
          <div className="pb-2 border-b border-neutral-800">
            <span className="text-[10px] font-bold font-mono text-neutral-400 uppercase tracking-widest">
              {debate.sideB} ({conArgs.length})
            </span>
          </div>

          <div className="space-y-3">
            {conArgs.map((arg) => (
              <div
                key={arg.id}
                className="p-4 rounded-xl bg-neutral-900/40 border border-neutral-800 space-y-2"
              >
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-bold text-white">@{arg.authorUsername}</span>
                  <span className="text-[10px] text-neutral-500">
                    {new Date(arg.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  {arg.content}
                </p>
                <button
                  onClick={() => handleUpvoteArg(arg.id)}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-neutral-950 border border-neutral-800 text-xs font-mono text-neutral-300 hover:border-amber-500 cursor-pointer"
                >
                  <ThumbsUp className={`w-3 h-3 ${arg.upvotes > 0 ? 'text-amber-400 fill-amber-400' : 'text-neutral-400'}`} />
                  <span>{arg.upvotes}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
