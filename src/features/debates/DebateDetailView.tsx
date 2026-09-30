import React, { useState, useEffect, useRef } from 'react';
import { Debate, DebateArgument, User } from '../../types';
import { api } from '../../lib/api';
import { ReactionBar } from '../../components/common/ReactionBar';
import { VideoPlayer } from '../../components/common/VideoPlayer';
import {
  ArrowLeft,
  ThumbsUp,
  Share2,
  Award,
  Send,
  Image as ImageIcon,
  X,
  Loader2,
} from 'lucide-react';

interface DebateDetailViewProps {
  debateId: string;
  currentUser: User | null;
  onBack: () => void;
  onVoteDebate: (debateId: string, side: 'A' | 'B') => void;
  onOpenShare: (title: string, subtitle: string, type: 'DEBATE' | 'VERDICT', data: any) => void;
  onRequireAuth?: () => void;
}

export const DebateDetailView: React.FC<DebateDetailViewProps> = ({
  debateId,
  currentUser,
  onBack,
  onVoteDebate,
  onOpenShare,
  onRequireAuth,
}) => {
  const [data, setData] = useState<{ debate: Debate; arguments: DebateArgument[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [argSide, setArgSide] = useState<'PRO' | 'CON'>('PRO');
  const [argContent, setArgContent] = useState('');
  const [argImageUrl, setArgImageUrl] = useState('');
  const [uploadingArgImage, setUploadingArgImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [openReplyArgId, setOpenReplyArgId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [argReplies, setArgReplies] = useState<Record<string, Array<{ authorUsername: string; text: string; time: string }>>>({});
  const argFileRef = useRef<HTMLInputElement>(null);

  const loadDetail = async () => {
    try {
      setLoading(true);
      const res = await api.getDebateById(debateId);
      setData(res);
      if (res?.debate?.userVote) {
        setArgSide(res.debate.userVote === 'A' ? 'PRO' : 'CON');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [debateId]);

  // Keep argSide in sync whenever userVote updates
  useEffect(() => {
    if (data?.debate?.userVote) {
      setArgSide(data.debate.userVote === 'A' ? 'PRO' : 'CON');
    }
  }, [data?.debate?.userVote]);

  const handleArgImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingArgImage(true);
    try {
      const res = await api.uploadImage(file, 'post');
      if (res && res.url) setArgImageUrl(res.url);
    } catch (err) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') setArgImageUrl(reader.result);
      };
      reader.readAsDataURL(file);
    } finally {
      setUploadingArgImage(false);
    }
  };

  const handleAddArgument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireAuth?.();
      return;
    }
    const finalContent = argImageUrl 
      ? `${argContent.trim()}\n\n[img]${argImageUrl}[/img]`
      : argContent.trim();
    if (!finalContent) return;
    const isAuthor = data?.debate?.authorId === currentUser?.id || data?.debate?.authorUsername === currentUser?.username;
    if (!data?.debate?.userVote && !isAuthor) return;
    setSubmitting(true);
    try {
      const activeSide = isAuthor ? argSide : (data?.debate?.userVote === 'A' ? 'PRO' : 'CON');
      const res = await api.addArgument(debateId, activeSide, finalContent);
      setData(prev => {
        if (!prev) return prev;
        return {
          debate: res.debate,
          arguments: [res.argument, ...prev.arguments],
        };
      });
      setArgContent('');
      setArgImageUrl('');
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpvoteArg = async (argId: string) => {
    if (!currentUser) {
      onRequireAuth?.();
      return;
    }
    try {
      const res = await api.upvoteArgument(debateId, argId);
      if (res && res.argument) {
        setData(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            arguments: prev.arguments.map(a => a.id === argId ? res.argument : a),
          };
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSendReply = async (argId: string) => {
    if (!currentUser) {
      onRequireAuth?.();
      return;
    }
    if (!replyText.trim()) return;
    const textToSend = replyText.trim();
    setReplyText('');

    try {
      const res = await api.replyToArgument(debateId, argId, textToSend);
      if (res && res.argument) {
        setData(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            arguments: prev.arguments.map(a => a.id === argId ? res.argument : a),
          };
        });
      }
    } catch (e) {
      console.error('Failed to submit reply to argument:', e);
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
  const isAuthor = debate.authorId === currentUser?.id || debate.authorUsername === currentUser?.username;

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
      <div 
        className="p-6 sm:p-8 rounded-3xl border space-y-5 shadow-sm transition-all"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex items-center justify-between text-xs font-mono">
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-[#00ADA5] font-bold uppercase tracking-wider bg-[#00ADA5]/10 px-2.5 py-1 rounded-full border border-[#00ADA5]/20">
              {debate.communityName}
            </span>
            <span style={{ color: 'var(--color-text-muted)' }}>•</span>
            <span className="font-semibold" style={{ color: 'var(--color-text-secondary)' }}>@{debate.authorUsername}</span>
          </div>

          <button
            onClick={() => onOpenShare(debate.title, debate.description, 'DEBATE', { id: debate.id, slug: debate.slug, debateId: debate.id, votesA: debate.votesA, votesB: debate.votesB, sideA: debate.sideA, sideB: debate.sideB })}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-mono font-bold transition-all cursor-pointer hover:border-[#00ADA5] hover:text-[#00ADA5]"
            style={{
              backgroundColor: 'var(--color-surface-secondary)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>
        </div>

        <h1 
          className="text-2xl sm:text-3xl lg:text-4xl font-black uppercase tracking-tight leading-tight"
          style={{ color: 'var(--color-text-primary)' }}
        >
          {debate.title}
        </h1>

        {debate.imageUrl && (() => {
          const isVideo = /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(debate.imageUrl) || debate.imageUrl.includes('/uploads/video/');
          if (isVideo) {
            return (
              <div className="my-3">
                <VideoPlayer src={debate.imageUrl} />
              </div>
            );
          }
          return (
            <div 
              className="rounded-2xl overflow-hidden border max-h-[28rem] flex items-center justify-center p-1"
              style={{
                backgroundColor: 'var(--color-surface-secondary)',
                borderColor: 'var(--color-border)',
              }}
            >
              <img src={debate.imageUrl} alt={debate.title} className="w-full max-h-[28rem] object-contain rounded-xl" />
            </div>
          );
        })()}

        {debate.description && (
          <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
            {debate.description}
          </p>
        )}

        {/* MCQ Style Stance Options & Live Voting Arena */}
        <div className="space-y-4 pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* OPTION A */}
            <div
              onClick={async () => {
                if (!currentUser) {
                  onRequireAuth?.();
                  return;
                }
                if (isAuthor || debate.userVote === 'A') return;
                const prevVote = debate.userVote;
                setData(prev => {
                  if (!prev) return prev;
                  return {
                    ...prev,
                    debate: {
                      ...prev.debate,
                      userVote: 'A',
                      votesA: prev.debate.votesA + 1,
                      votesB: prevVote === 'B' ? Math.max(0, prev.debate.votesB - 1) : prev.debate.votesB,
                      totalVotes: prevVote ? prev.debate.totalVotes : prev.debate.totalVotes + 1,
                    },
                  };
                });
                try {
                  const res = await api.voteDebate(debate.id, 'A');
                  setData(prev => prev ? { ...prev, debate: res.debate } : prev);
                  onVoteDebate(debate.id, 'A');
                } catch (e) {
                  console.error(e);
                }
              }}
              className={`p-5 rounded-2xl border transition-all flex flex-col justify-between relative group shadow-sm ${
                !isAuthor ? 'cursor-pointer hover:border-[#00ADA5] hover:shadow-md' : 'cursor-default'
              } ${debate.userVote === 'A' ? 'ring-2 ring-[#00ADA5]/40' : ''}`}
              style={{
                backgroundColor: debate.userVote === 'A' ? 'rgba(0, 173, 165, 0.08)' : 'var(--color-surface-secondary)',
                borderColor: debate.userVote === 'A' ? '#00ADA5' : 'var(--color-border)',
              }}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs font-mono border ${
                      debate.userVote === 'A'
                        ? 'bg-gradient-to-r from-[#00ADA5] to-[#028AC4] text-white border-transparent shadow-sm'
                        : 'border-[#00ADA5]/30 text-[#00ADA5] bg-[#00ADA5]/10'
                    }`}>
                      A
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wider font-mono text-[#00ADA5]">
                      Option A
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold text-white bg-gradient-to-r from-[#00ADA5] to-[#028AC4] shadow-sm">
                    {debate.votesA.toLocaleString()} votes ({pctA}%)
                  </span>
                </div>

                <p className="text-sm sm:text-base font-bold leading-relaxed mb-5" style={{ color: 'var(--color-text-primary)' }}>
                  {debate.sideA}
                </p>
              </div>

              {!isAuthor && (
                <button
                  type="button"
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-mono font-bold uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm ${
                    debate.userVote === 'A'
                      ? 'text-white font-black'
                      : 'border hover:border-[#00ADA5] hover:text-[#00ADA5]'
                  }`}
                  style={debate.userVote === 'A' ? {
                    background: 'linear-gradient(135deg, #00ADA5, #028AC4)',
                  } : {
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  {debate.userVote === 'A' ? '✓ Voted Option A' : 'Vote Option A (+15 FP)'}
                </button>
              )}
            </div>

            {/* OPTION B */}
            <div
              onClick={async () => {
                if (!currentUser) {
                  onRequireAuth?.();
                  return;
                }
                if (isAuthor || debate.userVote === 'B') return;
                const prevVote = debate.userVote;
                setData(prev => {
                  if (!prev) return prev;
                  return {
                    ...prev,
                    debate: {
                      ...prev.debate,
                      userVote: 'B',
                      votesB: prev.debate.votesB + 1,
                      votesA: prevVote === 'A' ? Math.max(0, prev.debate.votesA - 1) : prev.debate.votesA,
                      totalVotes: prevVote ? prev.debate.totalVotes : prev.debate.totalVotes + 1,
                    },
                  };
                });
                try {
                  const res = await api.voteDebate(debate.id, 'B');
                  setData(prev => prev ? { ...prev, debate: res.debate } : prev);
                  onVoteDebate(debate.id, 'B');
                } catch (e) {
                  console.error(e);
                }
              }}
              className={`p-5 rounded-2xl border transition-all flex flex-col justify-between relative group shadow-sm ${
                !isAuthor ? 'cursor-pointer hover:border-[#00ADA5] hover:shadow-md' : 'cursor-default'
              } ${debate.userVote === 'B' ? 'ring-2 ring-[#00ADA5]/40' : ''}`}
              style={{
                backgroundColor: debate.userVote === 'B' ? 'rgba(0, 173, 165, 0.08)' : 'var(--color-surface-secondary)',
                borderColor: debate.userVote === 'B' ? '#00ADA5' : 'var(--color-border)',
              }}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs font-mono border ${
                      debate.userVote === 'B'
                        ? 'bg-gradient-to-r from-[#00ADA5] to-[#028AC4] text-white border-transparent shadow-sm'
                        : 'border-[#00ADA5]/30 text-[#00ADA5] bg-[#00ADA5]/10'
                    }`}>
                      B
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wider font-mono text-[#00ADA5]">
                      Option B
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold text-white bg-gradient-to-r from-[#00ADA5] to-[#028AC4] shadow-sm">
                    {debate.votesB.toLocaleString()} votes ({pctB}%)
                  </span>
                </div>

                <p className="text-sm sm:text-base font-bold leading-relaxed mb-5" style={{ color: 'var(--color-text-primary)' }}>
                  {debate.sideB}
                </p>
              </div>

              {!isAuthor && (
                <button
                  type="button"
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-mono font-bold uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm ${
                    debate.userVote === 'B'
                      ? 'text-white font-black'
                      : 'border hover:border-[#00ADA5] hover:text-[#00ADA5]'
                  }`}
                  style={debate.userVote === 'B' ? {
                    background: 'linear-gradient(135deg, #00ADA5, #028AC4)',
                  } : {
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  {debate.userVote === 'B' ? '✓ Voted Option B' : 'Vote Option B (+15 FP)'}
                </button>
              )}
            </div>
          </div>

          {/* Duel Progress Bar */}
          <div className="space-y-1.5 pt-1">
            <div className="h-3 rounded-full flex overflow-hidden border p-0.5" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}>
              <div 
                className="h-full rounded-full bg-gradient-to-r from-[#00ADA5] to-[#028AC4] transition-all duration-500" 
                style={{ width: `${pctA}%` }} 
                title={`Option A: ${pctA}%`}
              />
              <div 
                className="h-full rounded-full bg-slate-300 dark:bg-neutral-700 transition-all duration-500" 
                style={{ width: `${pctB}%` }} 
                title={`Option B: ${pctB}%`}
              />
            </div>
            <div className="flex justify-between items-center text-[11px] font-mono font-bold" style={{ color: 'var(--color-text-muted)' }}>
              <span>Option A ({pctA}%)</span>
              <span>Option B ({pctB}%)</span>
            </div>
          </div>

          {/* Social Reactions Bar */}
          <div className="pt-3 border-t flex items-center justify-between gap-3 flex-wrap" style={{ borderColor: 'var(--color-border)' }}>
            <ReactionBar
              reactions={debate.reactions}
              userReaction={debate.userReaction}
              onReact={async (r) => {
                if (!currentUser) {
                  onRequireAuth?.();
                  return;
                }
                setData((prev) => {
                  if (!prev) return prev;
                  const current = prev.debate.userReaction;
                  const rx = { ...(prev.debate.reactions || { LIKE: 0, LOVE: 0, FIRE: 0, MIND_BLOWN: 0, LAUGH: 0, INSIGHTFUL: 0 }) };
                  if (current === r) {
                    rx[r] = Math.max(0, (rx[r] || 1) - 1);
                    return { ...prev, debate: { ...prev.debate, userReaction: undefined, reactions: rx } };
                  } else {
                    if (current && rx[current]) rx[current] = Math.max(0, rx[current] - 1);
                    rx[r] = (rx[r] || 0) + 1;
                    return { ...prev, debate: { ...prev.debate, userReaction: r, reactions: rx } };
                  }
                });
                try {
                  await api.reactDebate(debate.id, r);
                } catch (e) {
                  console.error('React debate error:', e);
                }
              }}
            />

            <button
              onClick={() => onOpenShare(debate.title, debate.description, 'DEBATE', { id: debate.id, slug: debate.slug, debateId: debate.id, votesA: debate.votesA, votesB: debate.votesB, sideA: debate.sideA, sideB: debate.sideB })}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-mono font-bold transition-all cursor-pointer hover:border-[#00ADA5] hover:text-[#00ADA5]"
              style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)' }}
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share Debate</span>
            </button>
          </div>

          {isAuthor && (
            <div className="py-2.5 px-4 rounded-xl text-center text-xs font-mono border" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
              ✍️ You are the creator of this debate. Community voting and argument threads are live.
            </div>
          )}
        </div>
      </div>

      {/* Freak Verdict Card if resolved */}
      {debate.verdict && (
        <div 
          className="p-6 rounded-3xl border space-y-3 shadow-md"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: '#00ADA5',
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              <span className="text-xs font-mono font-bold text-amber-500 uppercase tracking-widest">
                Freak Verdict
              </span>
            </div>
            <span className="text-xs font-mono font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
              MVP: @{debate.verdict.mvpFreakUsername}
            </span>
          </div>

          <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
            {debate.verdict.summary}
          </p>
        </div>
      )}

      {/* Submit Steelmanned Argument Form */}
      <div 
        className="p-6 rounded-3xl border space-y-4 shadow-sm"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b" style={{ borderColor: 'var(--color-border)' }}>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase font-black tracking-wider font-mono text-[#00ADA5]">
              Submit Steelmanned Argument
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#00ADA5]/10 text-[#00ADA5] border border-[#00ADA5]/20">
              +25 FP
            </span>
          </div>

          {isAuthor ? (
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono" style={{ color: 'var(--color-text-muted)' }}>Arguing as Creator for:</span>
              <div className="flex p-0.5 rounded-xl border" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}>
                <button
                  type="button"
                  onClick={() => setArgSide('PRO')}
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-bold uppercase transition-all cursor-pointer ${
                    argSide === 'PRO' ? 'bg-[#00ADA5] text-white shadow-sm' : 'hover:text-[#00ADA5]'
                  }`}
                  style={argSide !== 'PRO' ? { color: 'var(--color-text-secondary)' } : {}}
                >
                  Option A
                </button>
                <button
                  type="button"
                  onClick={() => setArgSide('CON')}
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-bold uppercase transition-all cursor-pointer ${
                    argSide === 'CON' ? 'bg-[#00ADA5] text-white shadow-sm' : 'hover:text-[#00ADA5]'
                  }`}
                  style={argSide !== 'CON' ? { color: 'var(--color-text-secondary)' } : {}}
                >
                  Option B
                </button>
              </div>
            </div>
          ) : debate.userVote ? (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl border" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}>
              <span className="text-[11px] font-mono" style={{ color: 'var(--color-text-muted)' }}>Locked to your stance:</span>
              <span className="text-xs font-mono font-black text-[#00ADA5] uppercase">
                {debate.userVote === 'A' ? `Option A` : `Option B`}
              </span>
            </div>
          ) : (
            <span className="text-xs font-mono font-bold text-amber-500 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
              ⚠️ Cast your vote above first
            </span>
          )}
        </div>

        {isAuthor || debate.userVote ? (
          <form onSubmit={handleAddArgument} className="space-y-4">
            <textarea
              rows={3}
              required
              placeholder="Type your empirical reasoning, steelmanned rebuttal, or facts..."
              value={argContent}
              onChange={(e) => {
                let val = e.target.value;
                if (val.toLowerCase().startsWith('pro:') || val.toLowerCase().startsWith('con:')) {
                  val = val.replace(/^(pro|con):\s*/i, '');
                }
                setArgContent(val);
              }}
              className="w-full border rounded-2xl p-4 text-sm focus:outline-none focus:ring-1 focus:ring-[#00ADA5] transition-all resize-none font-sans"
              style={{
                backgroundColor: 'var(--color-surface-secondary)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            />

            {/* Hidden Arg File Input */}
            <input
              ref={argFileRef}
              type="file"
              accept="image/*"
              onChange={handleArgImageUpload}
              className="hidden"
            />

            {/* Image Preview */}
            {argImageUrl && (
              <div className="relative inline-block border rounded-2xl overflow-hidden max-h-36 p-1" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface-secondary)' }}>
                <img src={argImageUrl} alt="Attachment" className="max-h-36 rounded-xl object-contain" />
                <button
                  type="button"
                  onClick={() => setArgImageUrl('')}
                  className="absolute top-2 right-2 p-1.5 bg-black/80 hover:bg-rose-600 text-white rounded-full transition-colors cursor-pointer shadow"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => argFileRef.current?.click()}
                  disabled={uploadingArgImage}
                  className="px-3.5 py-2 rounded-xl border text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer hover:border-[#00ADA5] hover:text-[#00ADA5]"
                  style={{
                    backgroundColor: 'var(--color-surface-secondary)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-secondary)',
                  }}
                  title="Attach screenshot or evidence image"
                >
                  {uploadingArgImage ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#00ADA5]" />
                  ) : (
                    <ImageIcon className="w-3.5 h-3.5 text-[#00ADA5]" />
                  )}
                  <span>{argImageUrl ? 'Change Attachment' : 'Attach Image'}</span>
                </button>

                <p className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>
                  Arguing for <span className="text-[#00ADA5] font-bold">{isAuthor ? (argSide === 'PRO' ? 'Option A' : 'Option B') : (debate.userVote === 'A' ? 'Option A' : 'Option B')}</span>
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting || (!argContent.trim() && !argImageUrl)}
                className="px-6 py-2.5 rounded-xl text-white text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-sm hover:opacity-95 disabled:opacity-50"
                style={{
                  background: 'linear-gradient(135deg, #00ADA5, #028AC4)',
                }}
              >
                {submitting ? 'Publishing...' : 'Post Argument'}
              </button>
            </div>
          </form>
        ) : (
          <div 
            className="py-5 px-6 rounded-2xl border border-dashed text-center"
            style={{
              backgroundColor: 'var(--color-surface-secondary)',
              borderColor: 'var(--color-border)',
            }}
          >
            <p className="text-xs sm:text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>
              Please cast your vote on <strong className="text-[#00ADA5]">Option A</strong> or <strong className="text-[#00ADA5]">Option B</strong> above to unlock the argument composer.
            </p>
          </div>
        )}
      </div>

      {/* 2-Column Split Arguments with Nested Rebuttal Comments */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* PRO ARGS */}
        <div className="space-y-4">
          <div 
            className="p-4 rounded-2xl border flex items-center justify-between"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div className="min-w-0 pr-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#00ADA5] block">
                OPTION A ARGUMENTS
              </span>
              <h3 className="text-xs font-bold truncate mt-0.5" style={{ color: 'var(--color-text-primary)' }}>
                {debate.sideA}
              </h3>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-[#00ADA5]/10 text-[#00ADA5] border border-[#00ADA5]/20 shrink-0">
              {proArgs.length}
            </span>
          </div>

          <div className="space-y-3.5">
            {proArgs.length === 0 ? (
              <div className="p-8 rounded-2xl border border-dashed text-center" style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
                <p className="text-xs font-mono">No Option A arguments posted yet. Be the first to defend this side!</p>
              </div>
            ) : proArgs.map((arg) => {
              const hasImg = arg.content && arg.content.includes('[img]') && arg.content.includes('[/img]');
              const rawImg = hasImg ? arg.content.match(/\[img\](.*?)\[\/img\]/)?.[1] : null;
              const cleanText = hasImg ? arg.content.replace(/\[img\].*?\[\/img\]/g, '').trim() : arg.content;

              return (
                <div
                  key={arg.id}
                  className="p-5 rounded-2xl border space-y-3.5 shadow-sm transition-all"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                  }}
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-[#00ADA5]/15 border border-[#00ADA5]/30 text-[#00ADA5] font-bold text-xs flex items-center justify-center font-mono">
                        {((arg.authorUsername || 'F')[0]).toUpperCase()}
                      </div>
                      <span className="font-bold" style={{ color: 'var(--color-text-primary)' }}>@{arg.authorUsername}</span>
                    </div>
                    <span className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
                      {new Date(arg.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  
                  {cleanText && (
                    <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                      {cleanText}
                    </p>
                  )}

                  {rawImg && (
                    <div className="pt-1">
                      <img src={rawImg} alt="Argument evidence" className="max-h-48 rounded-xl border object-contain" style={{ borderColor: 'var(--color-border)' }} />
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => handleUpvoteArg(arg.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer hover:border-[#00ADA5] hover:text-[#00ADA5]"
                      style={{
                        backgroundColor: 'var(--color-surface-secondary)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text-secondary)',
                      }}
                    >
                      <ThumbsUp className={`w-3.5 h-3.5 ${arg.upvotes > 0 ? 'text-[#00ADA5] fill-[#00ADA5]' : ''}`} />
                      <span>{arg.upvotes}</span>
                    </button>
                    <button
                      onClick={() => setOpenReplyArgId(openReplyArgId === arg.id ? null : arg.id)}
                      className="px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer hover:border-[#00ADA5] hover:text-[#00ADA5]"
                      style={{
                        backgroundColor: 'var(--color-surface-secondary)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text-secondary)',
                      }}
                    >
                      💬 Rebut
                    </button>
                  </div>

                  {/* Database & Local Argument Reply Thread */}
                  {((arg.replies && arg.replies.length > 0) || (argReplies[arg.id] && argReplies[arg.id].length > 0) || openReplyArgId === arg.id) && (
                    <div className="mt-3 pt-3 border-t space-y-2" style={{ borderColor: 'var(--color-border)' }}>
                      {arg.replies?.map((reply, idx) => (
                        <div 
                          key={reply.id || idx} 
                          className="p-3 rounded-xl border text-xs space-y-1"
                          style={{
                            backgroundColor: 'var(--color-surface-secondary)',
                            borderColor: 'var(--color-border)',
                          }}
                        >
                          <div className="flex items-center justify-between text-[10px] font-mono">
                            <div className="flex items-center gap-1.5">
                              <div className="w-4 h-4 rounded-full bg-[#00ADA5]/20 border border-[#00ADA5]/30 text-[#00ADA5] font-bold text-[8px] flex items-center justify-center font-mono">
                                {((reply.authorUsername || 'F')[0]).toUpperCase()}
                              </div>
                              <span className="font-bold text-[#00ADA5]">@{reply.authorUsername}</span>
                            </div>
                            <span style={{ color: 'var(--color-text-muted)' }}>{reply.createdAt ? new Date(reply.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}</span>
                          </div>
                          <p className="text-[11px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>{reply.text}</p>
                        </div>
                      ))}

                      {argReplies[arg.id]?.map((reply, idx) => (
                        <div 
                          key={idx} 
                          className="p-3 rounded-xl border text-xs space-y-1"
                          style={{
                            backgroundColor: 'var(--color-surface-secondary)',
                            borderColor: 'var(--color-border)',
                          }}
                        >
                          <div className="flex items-center justify-between text-[10px] font-mono">
                            <div className="flex items-center gap-1.5">
                              <div className="w-4 h-4 rounded-full bg-[#00ADA5]/20 border border-[#00ADA5]/30 text-[#00ADA5] font-bold text-[8px] flex items-center justify-center font-mono">
                                {((reply.authorUsername || 'F')[0]).toUpperCase()}
                              </div>
                              <span className="font-bold text-[#00ADA5]">@{reply.authorUsername}</span>
                            </div>
                            <span style={{ color: 'var(--color-text-muted)' }}>{reply.time}</span>
                          </div>
                          <p className="text-[11px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>{reply.text}</p>
                        </div>
                      ))}

                      {openReplyArgId === arg.id && (
                        <div className="flex gap-2 pt-1">
                          <input
                            type="text"
                            placeholder="Write a direct rebuttal / counter..."
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                handleSendReply(arg.id);
                              }
                            }}
                            className="flex-1 border rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#00ADA5]"
                            style={{
                              backgroundColor: 'var(--color-surface-secondary)',
                              borderColor: 'var(--color-border)',
                              color: 'var(--color-text-primary)',
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => handleSendReply(arg.id)}
                            className="px-4 py-2 rounded-xl text-white font-bold text-xs uppercase cursor-pointer transition-opacity hover:opacity-90"
                            style={{ background: 'linear-gradient(135deg, #00ADA5, #028AC4)' }}
                          >
                            Send
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* CON ARGS */}
        <div className="space-y-4">
          <div 
            className="p-4 rounded-2xl border flex items-center justify-between"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div className="min-w-0 pr-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#028AC4] block">
                OPTION B ARGUMENTS
              </span>
              <h3 className="text-xs font-bold truncate mt-0.5" style={{ color: 'var(--color-text-primary)' }}>
                {debate.sideB}
              </h3>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-[#028AC4]/10 text-[#028AC4] border border-[#028AC4]/20 shrink-0">
              {conArgs.length}
            </span>
          </div>

          <div className="space-y-3.5">
            {conArgs.length === 0 ? (
              <div className="p-8 rounded-2xl border border-dashed text-center" style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
                <p className="text-xs font-mono">No Option B arguments posted yet. Be the first to defend this side!</p>
              </div>
            ) : conArgs.map((arg) => {
              const hasImg = arg.content && arg.content.includes('[img]') && arg.content.includes('[/img]');
              const rawImg = hasImg ? arg.content.match(/\[img\](.*?)\[\/img\]/)?.[1] : null;
              const cleanText = hasImg ? arg.content.replace(/\[img\].*?\[\/img\]/g, '').trim() : arg.content;

              return (
                <div
                  key={arg.id}
                  className="p-5 rounded-2xl border space-y-3.5 shadow-sm transition-all"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                  }}
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-[#028AC4]/15 border border-[#028AC4]/30 text-[#028AC4] font-bold text-xs flex items-center justify-center font-mono">
                        {((arg.authorUsername || 'F')[0]).toUpperCase()}
                      </div>
                      <span className="font-bold" style={{ color: 'var(--color-text-primary)' }}>@{arg.authorUsername}</span>
                    </div>
                    <span className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
                      {new Date(arg.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {cleanText && (
                    <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                      {cleanText}
                    </p>
                  )}

                  {rawImg && (
                    <div className="pt-1">
                      <img src={rawImg} alt="Argument evidence" className="max-h-48 rounded-xl border object-contain" style={{ borderColor: 'var(--color-border)' }} />
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => handleUpvoteArg(arg.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer hover:border-[#028AC4] hover:text-[#028AC4]"
                      style={{
                        backgroundColor: 'var(--color-surface-secondary)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text-secondary)',
                      }}
                    >
                      <ThumbsUp className={`w-3.5 h-3.5 ${arg.upvotes > 0 ? 'text-[#028AC4] fill-[#028AC4]' : ''}`} />
                      <span>{arg.upvotes}</span>
                    </button>
                    <button
                      onClick={() => setOpenReplyArgId(openReplyArgId === arg.id ? null : arg.id)}
                      className="px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer hover:border-[#028AC4] hover:text-[#028AC4]"
                      style={{
                        backgroundColor: 'var(--color-surface-secondary)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text-secondary)',
                      }}
                    >
                      💬 Rebut
                    </button>
                  </div>

                  {/* Database & Local Argument Reply Thread */}
                  {((arg.replies && arg.replies.length > 0) || (argReplies[arg.id] && argReplies[arg.id].length > 0) || openReplyArgId === arg.id) && (
                    <div className="mt-3 pt-3 border-t space-y-2" style={{ borderColor: 'var(--color-border)' }}>
                      {arg.replies?.map((reply, idx) => (
                        <div 
                          key={reply.id || idx} 
                          className="p-3 rounded-xl border text-xs space-y-1"
                          style={{
                            backgroundColor: 'var(--color-surface-secondary)',
                            borderColor: 'var(--color-border)',
                          }}
                        >
                          <div className="flex items-center justify-between text-[10px] font-mono">
                            <div className="flex items-center gap-1.5">
                              <div className="w-4 h-4 rounded-full bg-[#028AC4]/20 border border-[#028AC4]/30 text-[#028AC4] font-bold text-[8px] flex items-center justify-center font-mono">
                                {((reply.authorUsername || 'F')[0]).toUpperCase()}
                              </div>
                              <span className="font-bold text-[#028AC4]">@{reply.authorUsername}</span>
                            </div>
                            <span style={{ color: 'var(--color-text-muted)' }}>{reply.createdAt ? new Date(reply.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}</span>
                          </div>
                          <p className="text-[11px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>{reply.text}</p>
                        </div>
                      ))}

                      {argReplies[arg.id]?.map((reply, idx) => (
                        <div 
                          key={idx} 
                          className="p-3 rounded-xl border text-xs space-y-1"
                          style={{
                            backgroundColor: 'var(--color-surface-secondary)',
                            borderColor: 'var(--color-border)',
                          }}
                        >
                          <div className="flex items-center justify-between text-[10px] font-mono">
                            <div className="flex items-center gap-1.5">
                              <div className="w-4 h-4 rounded-full bg-[#028AC4]/20 border border-[#028AC4]/30 text-[#028AC4] font-bold text-[8px] flex items-center justify-center font-mono">
                                {((reply.authorUsername || 'F')[0]).toUpperCase()}
                              </div>
                              <span className="font-bold text-[#028AC4]">@{reply.authorUsername}</span>
                            </div>
                            <span style={{ color: 'var(--color-text-muted)' }}>{reply.time}</span>
                          </div>
                          <p className="text-[11px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>{reply.text}</p>
                        </div>
                      ))}

                      {openReplyArgId === arg.id && (
                        <div className="flex gap-2 pt-1">
                          <input
                            type="text"
                            placeholder="Write a direct rebuttal / counter..."
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                handleSendReply(arg.id);
                              }
                            }}
                            className="flex-1 border rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#028AC4]"
                            style={{
                              backgroundColor: 'var(--color-surface-secondary)',
                              borderColor: 'var(--color-border)',
                              color: 'var(--color-text-primary)',
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => handleSendReply(arg.id)}
                            className="px-4 py-2 rounded-xl text-white font-bold text-xs uppercase cursor-pointer transition-opacity hover:opacity-90"
                            style={{ background: 'linear-gradient(135deg, #00ADA5, #028AC4)' }}
                          >
                            Send
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
