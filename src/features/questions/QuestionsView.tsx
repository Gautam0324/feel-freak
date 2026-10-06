import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Question, User, Community } from '../../types';
import { api } from '../../lib/api';
import { ReactionBar } from '../../components/common/ReactionBar';
import { VideoPlayer } from '../../components/common/VideoPlayer';
import { InFeedSponsorCard } from '../../components/common/InFeedSponsorCard';
import { HelpCircle, Plus, Share2, MessageSquare, Image as ImageIcon, X, Loader2 } from 'lucide-react';

interface QuestionsViewProps {
  questions: Question[];
  communities?: Community[];
  dailyQuestion?: Question;
  currentUser: User | null;
  onVoteQuestion: (questionId: string, vote: 'YES' | 'NO' | string) => void;
  onReactQuestion?: (questionId: string, reaction: any) => void;
  onOpenCreate: (initialTab?: 'QUESTION' | 'POLL' | 'DEBATE' | 'DISCUSSION' | 'HOT_TAKE') => void;
  onOpenShare: (title: string, subtitle: string, type: 'DEBATE' | 'VERDICT', data: any) => void;
  onSelectUser?: (username: string) => void;
}

export const QuestionsView: React.FC<QuestionsViewProps> = ({
  questions,
  communities = [],
  dailyQuestion,
  currentUser,
  onVoteQuestion,
  onReactQuestion,
  onOpenCreate,
  onOpenShare,
  onSelectUser,
}) => {
  const [selectedTribeId, setSelectedTribeId] = useState('ALL');
  const [visibleCount, setVisibleCount] = useState(10);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const observerRef = useRef<HTMLDivElement | null>(null);

  const [openCommentsId, setOpenCommentsId] = useState<string | null>(null);
  const [commentsMap, setCommentsMap] = useState<Record<string, any[]>>({});
  const [loadingComments, setLoadingComments] = useState(false);
  const [newCommentText, setNewCommentText] = useState('');
  const [commentImageUrl, setCommentImageUrl] = useState('');
  const [uploadingCommentImage, setUploadingCommentImage] = useState(false);
  const [replyTargetId, setReplyTargetId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const commentFileRef = useRef<HTMLInputElement>(null);

  // Reset pagination on filter change
  useEffect(() => {
    setVisibleCount(10);
  }, [selectedTribeId]);

  const handleCommentImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCommentImage(true);
    try {
      const res = await api.uploadImage(file, 'post');
      if (res && res.url) setCommentImageUrl(res.url);
    } catch (err) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') setCommentImageUrl(reader.result);
      };
      reader.readAsDataURL(file);
    } finally {
      setUploadingCommentImage(false);
    }
  };

  const toggleComments = async (questionId: string) => {
    if (openCommentsId === questionId) {
      setOpenCommentsId(null);
      return;
    }
    setOpenCommentsId(questionId);
    if (!commentsMap[questionId]) {
      setLoadingComments(true);
      try {
        const comments = await api.getQuestionComments(questionId);
        setCommentsMap(prev => ({ ...prev, [questionId]: comments }));
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingComments(false);
      }
    }
  };

  const handlePostComment = async (e: React.FormEvent, questionId: string) => {
    e.preventDefault();
    if (!currentUser) {
      onOpenCreate('POLL');
      return;
    }
    const textToSubmit = commentImageUrl 
      ? `${newCommentText.trim()}\n\n[img]${commentImageUrl}[/img]`
      : newCommentText.trim();
    if (!textToSubmit || submittingComment) return;
    setSubmittingComment(true);
    try {
      const res = await api.addQuestionComment(questionId, textToSubmit);
      setCommentsMap(prev => ({
        ...prev,
        [questionId]: [...(prev[questionId] || []), res.comment]
      }));
      setNewCommentText('');
      setCommentImageUrl('');
    } catch (e) {
      console.error(e);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleSendReply = async (questionId: string, parentCommentId: string) => {
    if (!currentUser) {
      onOpenCreate('POLL');
      return;
    }
    if (!replyText.trim() || submittingComment) return;
    setSubmittingComment(true);
    try {
      const res = await api.replyQuestionComment(questionId, parentCommentId, replyText.trim());
      setCommentsMap(prev => ({
        ...prev,
        [questionId]: [...(prev[questionId] || []), res.reply]
      }));
      setReplyText('');
      setReplyTargetId(null);
    } catch (e) {
      console.error(e);
    } finally {
      setSubmittingComment(false);
    }
  };

  const calculateAffinity = React.useCallback((q: Question): { score: number; isMatch: boolean } => {
    if (!currentUser) return { score: 0, isMatch: false };
    // 0. User's Own Post (Top Priority: +500)
    if (
      (q.authorId && (q.authorId === currentUser.id || q.authorId === currentUser.username)) ||
      (q.authorUsername && (q.authorUsername === currentUser.username || q.authorUsername === currentUser.id))
    ) {
      return { score: 500, isMatch: true };
    }
    const followed = new Set(currentUser.followingCommunityIds || []);
    if (currentUser.favoriteCommunityId) followed.add(currentUser.favoriteCommunityId);
    if (q.communityId && followed.has(q.communityId)) return { score: 100, isMatch: true };
    const qCat = (q.category || '').toLowerCase();
    const userInterests = Object.keys(currentUser.interests || {}).map(k => k.toLowerCase());
    for (const fId of followed) {
      const c = communities.find(comm => comm.id === fId);
      if (c && (c.name.toLowerCase() === q.communityName?.toLowerCase() || c.category.toLowerCase() === qCat)) {
        return { score: 80, isMatch: true };
      }
    }
    if (qCat && userInterests.some(k => qCat.includes(k) || k.includes(qCat))) return { score: 50, isMatch: true };
    return { score: 0, isMatch: false };
  }, [currentUser, communities]);

  const filtered = questions
    .filter((q) => {
      if (!q) return false;
      return (
        selectedTribeId === 'ALL' ||
        q.communityId === selectedTribeId ||
        q.communityName?.toLowerCase() === selectedTribeId.toLowerCase() ||
        q.category?.toLowerCase() === selectedTribeId.toLowerCase()
      );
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

  // Infinite scroll observer: load next batch of 10 items on scroll
  useEffect(() => {
    if (!observerRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && visibleCount < filtered.length) {
          setIsLoadingMore(true);
          setTimeout(() => {
            setVisibleCount((prev) => Math.min(prev + 10, filtered.length));
            setIsLoadingMore(false);
          }, 250);
        }
      },
      { threshold: 0.1, rootMargin: '250px' }
    );

    observer.observe(observerRef.current);
    return () => observer.disconnect();
  }, [visibleCount, filtered.length]);

  const visibleQuestions = filtered.slice(0, visibleCount);

  return (
    <div className="flex flex-col gap-6 pb-16">
      {/* Header */}
      <div
        className="p-6 rounded-2xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#00ADA5] dark:text-blue-400 font-bold font-sans">
              Daily Questions & Quick Polls
            </span>
          </div>
          <h1 className="text-3xl font-black uppercase tracking-tighter" style={{ color: 'var(--color-text-primary)' }}>
            Instant Sentiment Polls
          </h1>
          <p className="text-xs mt-1 max-w-xl" style={{ color: 'var(--color-text-secondary)' }}>
            Multi-option consensus polls. Vote instantly to see how the global tribe consensus tilts.
          </p>
        </div>

        <button
          onClick={() => onOpenCreate('POLL')}
          className="bg-[#00ADA5] hover:bg-[#028AC4] text-white px-5 py-2.5 rounded-xl font-black uppercase text-xs transition-all shadow-sm cursor-pointer"
        >
          + Ask Question / Poll (+20 FP)
        </button>
      </div>

      {/* Tribe Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b no-scrollbar" style={{ borderColor: 'var(--color-border)' }}>
        <button
          onClick={() => setSelectedTribeId('ALL')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
            selectedTribeId === 'ALL'
              ? 'bg-[#00ADA5] text-white font-bold shadow-sm'
              : 'border hover:bg-[var(--color-surface-hover)]'
          }`}
          style={selectedTribeId !== 'ALL' ? {
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-text-secondary)',
          } : {}}
        >
          All Tribes
        </button>
        {communities.map((comm) => (
          <button
            key={comm.id}
            onClick={() => setSelectedTribeId(comm.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 border ${
              selectedTribeId === comm.id
                ? 'bg-[#00ADA5] text-white border-[#00ADA5] font-bold shadow-sm'
                : 'hover:bg-[var(--color-surface-hover)]'
            }`}
            style={selectedTribeId !== comm.id ? {
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
            } : {}}
          >
            <span>{comm.icon}</span>
            <span>{comm.name}</span>
          </button>
        ))}
      </div>

      {/* Questions Grid */}
      <div className="flex flex-col gap-4">
        {visibleQuestions.map((q: any, idx: number) => {
          const isPoll = (q.options && q.options.length > 0) || (q.votesYes > 0 || q.votesNo > 0);
          const isQnA = !isPoll;
          const total = q.votesYes + q.votesNo || 1;
          const pctYes = Math.round((q.votesYes / total) * 100);
          const pctNo = Math.round((q.votesNo / total) * 100);

          return (
            <React.Fragment key={q.id}>
              <div
                className="p-6 rounded-2xl border transition-all space-y-4 shadow-sm"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-2">
                  {isQnA ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#00ADA5]/10 text-[#00ADA5] dark:text-blue-400 border border-[#00ADA5]/20 uppercase flex items-center gap-1">
                      <MessageSquare className="w-3 h-3 text-[#00ADA5]" /> Q&A DISCUSSION
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#00ADA5]/10 text-[#00ADA5] dark:text-blue-400 border border-[#00ADA5]/20 uppercase flex items-center gap-1">
                      <HelpCircle className="w-3 h-3 text-[#00ADA5]" /> POLL
                    </span>
                  )}
                  {calculateAffinity(q).isMatch && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 uppercase flex items-center gap-1">
                      ✨ For You
                    </span>
                  )}
                  <span className="text-base">{q.communityIcon}</span>
                  <span className="font-bold uppercase" style={{ color: 'var(--color-text-primary)' }}>{q.communityName}</span>
                  <span className="text-neutral-400">•</span>
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onSelectUser) onSelectUser(q.authorUsername);
                    }}
                    className="cursor-pointer hover:text-[#00ADA5] transition-colors font-medium"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    @{q.authorUsername}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
                    {isQnA ? `${(q.commentsCount || 0)} Answers` : `${(q.totalVotes || 0).toLocaleString()} Votes`}
                  </span>
                  {q.isDaily && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#00ADA5]/10 text-[#00ADA5] dark:text-blue-400 border border-[#00ADA5]/20">
                      DAILY FREAK
                    </span>
                  )}
                  <button
                    onClick={() => onOpenShare(
                      q.title,
                      q.description || (q.options?.length ? 'FeelFreak Community Poll' : 'FeelFreak Quick Poll'),
                      'VERDICT',
                      {
                        id: q.id,
                        slug: q.slug,
                        questionId: q.id,
                        options: q.options,
                        votesA: q.votesYes,
                        votesB: q.votesNo,
                        sideA: q.options?.[0]?.text || 'YES',
                        sideB: q.options?.[1]?.text || 'NO',
                        category: q.category,
                        communityName: q.communityName,
                        authorUsername: q.authorUsername,
                      }
                    )}
                    className="p-1.5 rounded-lg border hover:opacity-80 transition-opacity"
                    style={{
                      backgroundColor: 'var(--color-surface-secondary)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text-muted)',
                    }}
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <h3 className="text-base sm:text-lg font-bold leading-snug" style={{ color: 'var(--color-text-primary)' }}>
                {q.title}
              </h3>

              {q.description && (
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                  {q.description}
                </p>
              )}

              {q.imageUrl && (() => {
                const isVideo = /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(q.imageUrl) || q.imageUrl.includes('/uploads/video/');
                if (isVideo) {
                  return (
                    <div className="my-3">
                      <VideoPlayer src={q.imageUrl} />
                    </div>
                  );
                }

                const vsParts = q.title ? q.title.split(/\s+(?:vs\.?|versus)\s+/i) : [];
                const cleanSideA = vsParts[0]?.split(/[:?]/)[0]?.trim() || '';
                const cleanSideB = vsParts[1]?.split(/[:?]/)[0]?.trim() || '';
                const isVsComparison = Boolean(cleanSideA && cleanSideB && vsParts.length >= 2);

                return (
                  <div className="rounded-2xl overflow-hidden border border-neutral-800 max-h-[520px] bg-neutral-950/80 flex items-center justify-center my-3 shadow-inner relative group">
                    <img src={q.imageUrl} alt={q.title} className="w-full max-h-[520px] object-contain" />
                    
                    {/* Brand Identification Labels Overlay */}
                    {isVsComparison ? (
                      <div className="absolute top-3 inset-x-3 flex items-center justify-between pointer-events-none gap-2">
                        <span className="px-3 py-1.5 rounded-xl bg-black/80 backdrop-blur-md text-white text-[11px] font-bold tracking-wide border border-white/20 shadow-lg flex items-center gap-1.5 truncate max-w-[45%]">
                          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
                          <span className="truncate">{cleanSideA}</span>
                        </span>
                        <span className="px-2 py-1 rounded-lg bg-[#00ADA5] text-white text-[10px] font-black tracking-wider uppercase shadow-md">
                          VS
                        </span>
                        <span className="px-3 py-1.5 rounded-xl bg-black/80 backdrop-blur-md text-white text-[11px] font-bold tracking-wide border border-white/20 shadow-lg flex items-center gap-1.5 truncate max-w-[45%]">
                          <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse"></span>
                          <span className="truncate">{cleanSideB}</span>
                        </span>
                      </div>
                    ) : (
                      <div className="absolute top-3 left-3 pointer-events-none">
                        <span className="px-2.5 py-1 rounded-xl bg-black/70 backdrop-blur-md text-neutral-200 text-[10px] font-semibold border border-white/10 shadow-sm flex items-center gap-1">
                          <span>✨</span>
                          <span>{q.category || 'Topic Visual'}</span>
                        </span>
                      </div>
                    )}
                  </div>
                );
              })()}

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
                              ? 'border-[#00ADA5] shadow-sm'
                              : isAuthor
                              ? 'border-neutral-800 bg-neutral-950/60 cursor-default'
                              : 'border-neutral-800 bg-neutral-950 hover:border-[#00ADA5]/60 hover:bg-neutral-900 cursor-pointer'
                          }`}
                          style={{
                            backgroundColor: isSelected ? 'rgba(15, 52, 115, 0.08)' : 'var(--color-surface-secondary)',
                            borderColor: isSelected ? '#00ADA5' : 'var(--color-border)',
                          }}
                        >
                          {/* Progress fill layer */}
                          <div
                            className={`absolute inset-0 opacity-15 transition-all duration-500 ${
                              isSelected ? 'bg-[#00ADA5]' : 'bg-[#00ADA5]/30'
                            }`}
                            style={{ width: `${optPct}%` }}
                          />

                          <div className="relative z-10 flex items-center justify-between gap-3 text-xs">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`w-5 h-5 rounded-md flex items-center justify-center font-mono font-bold text-[10px] shrink-0 border ${
                                  isSelected
                                    ? 'bg-[#00ADA5] text-white border-[#00ADA5]'
                                    : 'border-[var(--color-border)] text-[var(--color-text-secondary)]'
                                }`}
                                style={!isSelected ? { backgroundColor: 'var(--color-surface)' } : {}}
                              >
                                {String.fromCharCode(65 + idx)}
                              </span>
                              <span className="font-semibold truncate" style={{ color: 'var(--color-text-primary)' }}>
                                {typeof opt.text === 'object' && opt.text !== null
                                  ? (opt.text.text || opt.text.title || JSON.stringify(opt.text))
                                  : (typeof opt === 'string' ? opt : String(opt.text || ''))}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 font-mono">
                              {!isSelected && !isAuthor && (
                                <span className="px-1.5 py-0.5 rounded bg-[#00ADA5]/10 text-[#00ADA5] dark:text-blue-400 text-[9px] font-bold">
                                  +5 FP
                                </span>
                              )}
                              <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                                {opt.votes || 0} votes
                              </span>
                              <span className={`font-bold text-xs ${isSelected ? 'text-[#00ADA5] dark:text-blue-400' : ''}`} style={!isSelected ? { color: 'var(--color-text-primary)' } : {}}>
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
                      <span className="text-[#00ADA5]">YES: {pctYes}% ({q.votesYes.toLocaleString()} votes)</span>
                      <span className="text-neutral-400">NO: {pctNo}% ({q.votesNo.toLocaleString()} votes)</span>
                    </div>
                    <div className="h-2.5 rounded-full flex overflow-hidden border p-0.5" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}>
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#00ADA5] to-[#028AC4] transition-all duration-500"
                        style={{ width: `${pctYes}%` }}
                      />
                      <div
                        className="h-full rounded-full bg-neutral-300 dark:bg-neutral-700 transition-all duration-500"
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
                          ? 'bg-[#00ADA5] text-white'
                          : 'bg-neutral-950 hover:bg-neutral-900 text-neutral-300 border border-neutral-800 hover:border-[#00ADA5]'
                      }`}
                    >
                      YES ({q.votesYes}) • +5 FP
                    </button>
                    <button
                      onClick={() => onVoteQuestion(q.id, 'NO')}
                      className={`py-2.5 px-4 rounded-xl text-xs font-bold font-mono uppercase transition-colors cursor-pointer ${
                        q.userVote === 'NO'
                          ? 'bg-[#00ADA5] text-white'
                          : 'bg-neutral-950 hover:bg-neutral-900 text-neutral-300 border border-neutral-800 hover:border-[#00ADA5]'
                      }`}
                    >
                      NO ({q.votesNo}) • +5 FP
                    </button>
                  </div>
                </div>
              )}

              {/* Social Reactions & Arguments Toggle */}
              <div className="pt-2 border-t border-neutral-800/80 flex items-center justify-between gap-2 flex-wrap">
                <ReactionBar
                  reactions={q.reactions}
                  userReaction={q.userReaction}
                  onReact={(r) => {
                    if (onReactQuestion) {
                      onReactQuestion(q.id, r);
                    } else {
                      api.reactQuestion(q.id, r).catch(console.error);
                    }
                  }}
                />

                <button
                  onClick={() => toggleComments(q.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
                    openCommentsId === q.id
                      ? 'bg-[#00ADA5] text-white'
                      : 'bg-neutral-800/60 hover:bg-neutral-800 text-neutral-300 border border-neutral-700/60 hover:border-[#00ADA5]/50'
                  }`}
                >
                  <span>💬</span>
                  <span>{q.commentsCount || 0} Arguments</span>
                </button>
              </div>

              {/* Collapsible Arguments & Rebuttals Drawer */}
              {openCommentsId === q.id && (
                <div className="pt-4 border-t border-neutral-800/80 space-y-4">
                  {/* Post an Argument Form */}
                  <form onSubmit={(e) => handlePostComment(e, q.id)} className="space-y-2">
                    <div className="flex gap-2 items-center">
                      <input
                        type="text"
                        value={newCommentText}
                        onChange={(e) => setNewCommentText(e.target.value)}
                        placeholder="Add your argument or perspective..."
                        className="flex-1 px-3.5 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#00ADA5]"
                      />
                      
                      <input
                        ref={commentFileRef}
                        type="file"
                        accept="image/*"
                        onChange={handleCommentImageUpload}
                        className="hidden"
                      />
                      
                      <button
                        type="button"
                        onClick={() => commentFileRef.current?.click()}
                        disabled={uploadingCommentImage}
                        className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-400 hover:text-[#00ADA5] transition-colors cursor-pointer"
                        title="Attach image / screenshot"
                      >
                        {uploadingCommentImage ? (
                          <Loader2 className="w-4 h-4 animate-spin text-[#00ADA5]" />
                        ) : (
                          <ImageIcon className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        type="submit"
                        disabled={submittingComment || (!newCommentText.trim() && !commentImageUrl)}
                        className="px-4 py-2 rounded-xl bg-[#00ADA5] hover:bg-[#028AC4] disabled:opacity-50 text-white font-bold text-xs transition-colors cursor-pointer shrink-0"
                      >
                        Argue
                      </button>
                    </div>

                    {commentImageUrl && (
                      <div className="relative inline-block border border-neutral-800 rounded-xl overflow-hidden max-h-28">
                        <img src={commentImageUrl} alt="Attachment" className="max-h-28 rounded-xl object-contain bg-black/50" />
                        <button
                          type="button"
                          onClick={() => setCommentImageUrl('')}
                          className="absolute top-1 right-1 p-1 bg-black/80 hover:bg-rose-600 text-white rounded-full transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </form>

                  {/* Arguments List */}
                  <div className="space-y-3">
                    {loadingComments ? (
                      <div className="text-center py-4 text-xs font-mono text-neutral-500">Loading arguments...</div>
                    ) : (commentsMap[q.id] || []).length > 0 ? (
                      (commentsMap[q.id] || []).map((comm: any) => {
                        const hasImg = comm.content && comm.content.includes('[img]') && comm.content.includes('[/img]');
                        const rawImg = hasImg ? comm.content.match(/\[img\](.*?)\[\/img\]/)?.[1] : null;
                        const cleanContent = hasImg ? comm.content.replace(/\[img\].*?\[\/img\]/g, '').trim() : comm.content;

                        return (
                          <div key={comm.id} className="p-3 rounded-xl bg-neutral-950/80 border border-neutral-800/80 space-y-2">
                            <div className="flex items-center justify-between text-xs">
                              <div className="flex items-center gap-2">
                                <img
                                  src={comm.author_avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${comm.author_username}`}
                                  alt={comm.author_username}
                                  className="w-5 h-5 rounded-full object-cover border border-amber-500/30"
                                />
                                <span className="font-bold text-neutral-200">@{comm.author_username}</span>
                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-amber-400 font-mono">
                                  Lvl {comm.author_level || 1}
                                </span>
                              </div>
                              <button
                                onClick={() => setReplyTargetId(replyTargetId === comm.id ? null : comm.id)}
                                className="text-[10px] font-mono text-amber-500 hover:text-amber-400 font-bold cursor-pointer"
                              >
                                Reply / Rebut
                              </button>
                            </div>

                            {cleanContent && (
                              <p className="text-xs text-neutral-300 leading-relaxed pl-7">
                                {cleanContent}
                              </p>
                            )}

                            {rawImg && (
                              <div className="pl-7 pt-1">
                                <img src={rawImg} alt="Attachment" className="max-h-48 rounded-xl border border-neutral-800 object-contain" />
                              </div>
                            )}

                          {/* Reply Input Box */}
                          {replyTargetId === comm.id && (
                            <div className="pl-7 pt-2 flex gap-2">
                              <input
                                type="text"
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                placeholder={`Rebut @${comm.author_username}...`}
                                className="flex-1 px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                              />
                              <button
                                onClick={() => handleSendReply(q.id, comm.id)}
                                disabled={submittingComment || !replyText.trim()}
                                className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold transition-colors cursor-pointer"
                              >
                                Send
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })
                    ) : (
                      <div className="text-center py-3 text-xs text-neutral-500 font-mono">
                        No arguments yet. Be the first to take a stand!
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* In-Feed Rotating Sponsored Partner Creative (Every 4 to 5 questions) */}
            {(idx + 1) % 5 === 0 && (
              <InFeedSponsorCard 
                index={idx} 
                seed={q.id} 
                category={q.category}
                isTravel={
                  (q.category && (q.category.toLowerCase().includes('travel') || q.category.toLowerCase().includes('hotel') || q.category.toLowerCase().includes('trip') || q.category.toLowerCase().includes('vacation'))) ||
                  (q.communityName && q.communityName.toLowerCase().includes('travel')) ||
                  (q.title && (q.title.toLowerCase().includes('travel') || q.title.toLowerCase().includes('hotel') || q.title.toLowerCase().includes('flight') || q.title.toLowerCase().includes('resort') || q.title.toLowerCase().includes('trip')))
                }
                isEduTech={
                  (q.category && (q.category.toLowerCase().includes('tech') || q.category.toLowerCase().includes('edu') || q.category.toLowerCase().includes('code') || q.category.toLowerCase().includes('learn') || q.category.toLowerCase().includes('career') || q.category.toLowerCase().includes('ai'))) ||
                  (q.communityName && (q.communityName.toLowerCase().includes('tech') || q.communityName.toLowerCase().includes('code') || q.communityName.toLowerCase().includes('learn') || q.communityName.toLowerCase().includes('ai'))) ||
                  (q.title && (q.title.toLowerCase().includes('tech') || q.title.toLowerCase().includes('coding') || q.title.toLowerCase().includes('course') || q.title.toLowerCase().includes('career') || q.title.toLowerCase().includes('python') || q.title.toLowerCase().includes('developer') || q.title.toLowerCase().includes('ai')))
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
              Loading more questions ({visibleCount} of {filtered.length})...
            </span>
          </div>
        )}

        {filtered.length > 0 && visibleCount >= filtered.length && (
          <div
            className="py-8 text-center text-xs font-mono border-t"
            style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}
          >
            ✓ You have explored all {filtered.length} questions & polls
          </div>
        )}

        {filtered.length === 0 && (
          <div className="py-16 text-center text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>
            No questions found for this tribe yet.
          </div>
        )}
      </div>
    </div>
  );
};
