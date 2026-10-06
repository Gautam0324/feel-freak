import React, { useState, useEffect } from 'react';
import {
  User,
  Debate,
  Question,
  HotTake,
  Prediction,
  FreakBattle,
  DailyMission,
  Community,
  Coupon,
} from '../../types';
import {
  Share2,
  MessageSquare,
  Zap,
  Flame,
  Scale,
  HelpCircle,
  Users,
  Check,
  Plus,
  Compass,
  Swords,
  Trash2,
  Gift,
  Ticket,
  RotateCw,
  Info,
  Target,
  ChevronRight,
} from 'lucide-react';
import { ReactionBar } from '../../components/common/ReactionBar';
import { VideoPlayer } from '../../components/common/VideoPlayer';
import { InFeedSponsorCard } from '../../components/common/InFeedSponsorCard';
import { api } from '../../lib/api';

const BattleTimerBadge: React.FC<{ endsAt?: string; endsInSeconds?: number }> = React.memo(({ endsAt, endsInSeconds }) => {
  const [mounted, setMounted] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(() => endsInSeconds ?? 3600);

  useEffect(() => {
    setMounted(true);
    if (endsAt) {
      const remaining = Math.floor((new Date(endsAt).getTime() - Date.now()) / 1000);
      setSecondsRemaining(Math.max(0, remaining));
    } else if (typeof endsInSeconds === 'number') {
      setSecondsRemaining(Math.max(0, endsInSeconds));
    }
  }, [endsAt, endsInSeconds]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const mins = Math.floor(secondsRemaining / 60);
  const secs = secondsRemaining % 60;
  const formatted = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

  return (
    <span className="text-[10px] font-mono font-bold text-[#00ADA5] bg-[#00ADA5]/10 px-2 py-0.5 rounded-md border border-[#00ADA5]/20" suppressHydrationWarning>
      ⏳ {mounted ? formatted : '00:00'}
    </span>
  );
});

interface FreakHQViewProps {
  user: User | null;
  loading?: boolean;
  debates: Debate[];
  questions: Question[];
  hotTakes: HotTake[];
  communities?: Community[];
  predictions: Prediction[];
  dailyQuestion?: Question;
  liveBattle?: FreakBattle;
  missions: DailyMission[];
  onVoteDebate: (debateId: string, side: 'A' | 'B') => void;
  onVoteQuestion: (questionId: string, vote: 'YES' | 'NO') => void;
  onReactHotTake: (takeId: string, reaction: 'AGREE' | 'MAYBE' | 'DISAGREE') => void;
  onReactDebate?: (debateId: string, reaction: any) => void;
  onReactQuestion?: (questionId: string, reaction: any) => void;
  onToggleJoinCommunity?: (communityId: string) => void;
  onChallengeHost?: (opponentUsername: string, topic: string) => void;
  onSelectDebate: (id: string) => void;
  onClaimMission: (id: string) => void;
  onOpenCreate: (initialTab?: 'QUESTION' | 'POLL' | 'DEBATE' | 'DISCUSSION' | 'HOT_TAKE') => void;
  onOpenShare: (title: string, subtitle: string, type: 'DEBATE' | 'VERDICT', data: any) => void;
  setActiveTab: (tab: string) => void;
  onSelectUser?: (username: string) => void;
  onDeletePost?: (postId: string, postType: 'DEBATE' | 'HOT_TAKE' | 'QUESTION') => Promise<void>;
}

export const FreakHQView: React.FC<FreakHQViewProps> = ({
  user,
  loading = false,
  debates,
  questions,
  hotTakes,
  communities = [],
  predictions,
  dailyQuestion,
  liveBattle,
  missions,
  onVoteDebate,
  onVoteQuestion,
  onReactHotTake,
  onReactDebate,
  onReactQuestion,
  onToggleJoinCommunity,
  onChallengeHost,
  onSelectDebate,
  onClaimMission,
  onOpenCreate,
  onOpenShare,
  setActiveTab,
  onSelectUser,
  onDeletePost,
}) => {
  const [feedFilter, setFeedFilter] = useState<'ALL' | 'HOT_TAKES' | 'DEBATES' | 'POLLS' | 'TRIBES' | 'MY_TRIBES'>('ALL');
  const [challengeModalTake, setChallengeModalTake] = useState<HotTake | null>(null);
  const [challenging, setChallenging] = useState(false);
  const [featuredCoupons, setFeaturedCoupons] = useState<Coupon[]>([]);
  const [flippedHqCouponIds, setFlippedHqCouponIds] = useState<Set<string>>(new Set());
  const [openCommentsId, setOpenCommentsId] = useState<string | null>(null);
  const [commentsMap, setCommentsMap] = useState<Record<string, any[]>>({});
  const [loadingComments, setLoadingComments] = useState(false);
  const [newCommentText, setNewCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [replyTargetId, setReplyTargetId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    api.getCoupons()
      .then((data) => setFeaturedCoupons(data || []))
      .catch((e) => console.error('Failed to load coupons in HQ:', e));
  }, []);

  const toggleHqFlip = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setFlippedHqCouponIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const togglePollComments = async (pollId: string) => {
    if (openCommentsId === pollId) {
      setOpenCommentsId(null);
      return;
    }
    setOpenCommentsId(pollId);
    if (!commentsMap[pollId]) {
      setLoadingComments(true);
      try {
        const res: any = await api.getQuestionComments(pollId);
        const list = Array.isArray(res) ? res : res?.comments || [];
        setCommentsMap(prev => ({ ...prev, [pollId]: list }));
      } catch (err) {
        console.error('Failed to load poll comments:', err);
      } finally {
        setLoadingComments(false);
      }
    }
  };

  const handlePostPollComment = async (e: React.FormEvent, pollId: string) => {
    e.preventDefault();
    if (!user) {
      onOpenCreate('POLL');
      return;
    }
    if (!newCommentText.trim() || submittingComment) return;
    setSubmittingComment(true);
    try {
      const res = await api.addQuestionComment(pollId, newCommentText.trim());
      if (res?.comment) {
        setCommentsMap(prev => ({
          ...prev,
          [pollId]: [res.comment, ...(prev[pollId] || [])]
        }));
        setNewCommentText('');
        // Update comments count on question item
        const targetQ = questions.find(q => q.id === pollId);
        if (targetQ) targetQ.commentsCount = (targetQ.commentsCount || 0) + 1;
      }
    } catch (err) {
      console.error('Failed to post comment:', err);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleSendPollReply = async (pollId: string, commentId: string) => {
    if (!user) {
      onOpenCreate('POLL');
      return;
    }
    if (!replyText.trim()) return;
    try {
      const res = await api.replyQuestionComment(pollId, commentId, replyText.trim());
      if (res?.reply) {
        setCommentsMap(prev => ({
          ...prev,
          [pollId]: (prev[pollId] || []).map(c => {
            if (c.id === commentId) {
              return { ...c, replies: [...(c.replies || []), res.reply] };
            }
            return c;
          })
        }));
        setReplyText('');
        setReplyTargetId(null);
      }
    } catch (err) {
      console.error('Failed to send reply:', err);
    }
  };

  // Calculate exact FP progress and FP needed for next level
  const totalLifetimeFp = user?.totalFpEarned || user?.fp || 0;
  let levelAccum = 0;
  let costForNext = 100;
  for (let l = 1; l < 100; l++) {
    const cost = Math.floor(100 * Math.pow(l, 1.25));
    if (totalLifetimeFp < levelAccum + cost) {
      costForNext = cost;
      break;
    }
    levelAccum += cost;
  }
  const currentLevelFp = Math.max(0, totalLifetimeFp - levelAccum);
  const fpNeededForNext = Math.max(0, costForNext - currentLevelFp);
  const levelProgress = Math.min(100, Math.max(5, Math.round((currentLevelFp / costForNext) * 100)));
  const activeMission = missions.find(m => !m.claimed) || missions[0];

  // Personalization score calculator based on user's selected Freak persona, followed tribes & interests
  const calculateAffinity = React.useCallback((item: any): { score: number; isMatch: boolean; reason?: string } => {
    if (!user) return { score: 0, isMatch: false };
    let score = 0;
    let reason = '';

    // 0. User's Own Post (Top Priority: +500)
    if (
      (item.authorId && (item.authorId === user.id || item.authorId === user.username)) ||
      (item.authorUsername && (item.authorUsername === user.username || item.authorUsername === user.id))
    ) {
      score += 500;
      reason = 'Your Post';
    }

    const followedCommIds = new Set(user.followingCommunityIds || []);
    if (user.favoriteCommunityId) followedCommIds.add(user.favoriteCommunityId);

    // 1. Direct Community ID Match (Highest Priority: +100)
    if (item.communityId && followedCommIds.has(item.communityId)) {
      score += 100;
      if (!reason) reason = 'Followed Tribe';
    }

    // 2. Favorite Community Bonus (+50)
    if (user.favoriteCommunityId && item.communityId === user.favoriteCommunityId) {
      score += 50;
      reason = 'Favorite Tribe';
    }

    // 3. User Interests Match (+60)
    const userInterestKeys = Object.keys(user.interests || {}).map(k => k.toLowerCase());
    const itemCat = (item.category || item.topic || '').toLowerCase();
    const itemCommName = (item.communityName || '').toLowerCase();

    // Check if user interests or followed tribes match category or community
    for (const followedId of followedCommIds) {
      const comm = communities.find(c => c.id === followedId);
      if (comm) {
        if (comm.name.toLowerCase() === itemCommName || (comm.category && comm.category.toLowerCase() === itemCat)) {
          score += 60;
          if (!reason) reason = comm.name;
        }
      }
    }

    if (itemCat && userInterestKeys.some(k => itemCat.includes(k) || k.includes(itemCat))) {
      score += 40;
      if (!reason) reason = item.category || item.topic;
    }

    // 4. Stance Tag / Persona Keyword Match (e.g. Sports, e/acc, Bull, Contrarian)
    if (user.stanceTag) {
      const tagLower = user.stanceTag.toLowerCase();
      if (itemCat && (tagLower.includes(itemCat) || itemCat.includes(tagLower))) {
        score += 30;
      }
    }

    return { score, isMatch: score > 0, reason };
  }, [user, communities]);

  // Unify everything into a single chronological feed with personalized prioritization
  const filteredFeed = React.useMemo(() => {
    const parseItemDate = (d: any): number => {
      if (!d) return 0;
      if (typeof d === 'number') return d;
      if (typeof d === 'string' && /^\d+$/.test(d)) return parseInt(d, 10);
      const normalized = typeof d === 'string' && d.includes(' ') ? d.replace(' ', 'T') + 'Z' : String(d);
      const time = new Date(normalized).getTime();
      return isNaN(time) ? new Date(d).getTime() || 0 : time;
    };

    const unified = [
      ...debates.map((d) => {
        const aff = calculateAffinity(d);
        return { ...d, feedItemType: 'DEBATE' as const, sortDate: parseItemDate(d.createdAt), affinityScore: aff.score, isPersonalizedMatch: aff.isMatch, matchReason: aff.reason };
      }),
      ...hotTakes.map((h) => {
        const aff = calculateAffinity(h);
        return { ...h, feedItemType: 'HOT_TAKE' as const, sortDate: parseItemDate(h.createdAt), affinityScore: aff.score, isPersonalizedMatch: aff.isMatch, matchReason: aff.reason };
      }),
      ...questions.map((q) => {
        const aff = calculateAffinity(q);
        return { ...q, feedItemType: 'QUESTION' as const, sortDate: parseItemDate(q.createdAt), affinityScore: aff.score, isPersonalizedMatch: aff.isMatch, matchReason: aff.reason };
      }),
    ];

    const filtered = unified.filter((item) => {
      if (feedFilter === 'ALL') return true;
      if (feedFilter === 'DEBATES') return item.feedItemType === 'DEBATE';
      if (feedFilter === 'HOT_TAKES') return item.feedItemType === 'HOT_TAKE';
      if (feedFilter === 'POLLS') return item.feedItemType === 'QUESTION';
      if (feedFilter === 'MY_TRIBES') {
        if (item.feedItemType === 'DEBATE') return user?.followingCommunityIds?.includes((item as Debate).communityId) || item.isPersonalizedMatch;
        if (item.feedItemType === 'QUESTION') return user?.followingCommunityIds?.includes((item as Question).communityId) || item.isPersonalizedMatch;
        return item.isPersonalizedMatch;
      }
      return true;
    });

    // Sort strictly chronologically: latest post always on top (no criteria)
    return filtered.sort((a, b) => b.sortDate - a.sortDate);
  }, [debates, hotTakes, questions, feedFilter, user, calculateAffinity]);

  return (
    <div className="w-full max-w-full overflow-hidden flex flex-col gap-5 sm:gap-6 pb-16">
      {/* 1. Quora-Style Ask / Share Input Bar */}
      <div
        id="hq-ask-bar"
        onClick={() => onOpenCreate()}
        className="p-3 sm:p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 shadow-sm hover:border-neutral-400 dark:hover:border-neutral-600"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        <img
          src={user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user?.username || 'freak'}`}
          alt={user?.username || 'User'}
          className="w-9 h-9 rounded-full object-cover border shrink-0"
          style={{ borderColor: 'var(--color-border)' }}
        />
        <div
          className="flex-1 py-2 px-4 rounded-xl border text-xs sm:text-sm font-medium transition-colors"
          style={{
            backgroundColor: 'var(--color-surface-secondary)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-text-muted)',
          }}
        >
          What do you want to ask or debate?
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenCreate('QUESTION');
            }}
            className="p-2 rounded-xl border text-[var(--color-text-secondary)] hover:text-[#00ADA5] hover:border-[#00ADA5]/50 transition-colors hidden sm:flex items-center gap-1 text-xs font-semibold cursor-pointer"
            style={{
              backgroundColor: 'var(--color-surface-secondary)',
              borderColor: 'var(--color-border)',
            }}
            title="Upload an Image or Video"
          >
            <span className="text-sm">🎬</span>
            <span className="hidden md:inline">Media</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenCreate();
            }}
            className="px-4 py-2 rounded-xl text-white font-bold text-xs uppercase font-mono transition-all shadow-sm flex items-center gap-1.5 cursor-pointer shrink-0 hover:opacity-95"
            style={{
              background: 'linear-gradient(135deg, #03B9B2, #0087DD)',
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Post</span>
          </button>
        </div>
      </div>
      {/* Level & FP Indicator Banner */}
      <div
        className="flex flex-col sm:flex-row gap-4 sm:gap-8 sm:items-end p-4 sm:p-5 border rounded-2xl transition-all w-full max-w-full overflow-hidden"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex items-center justify-between sm:justify-start sm:flex-col gap-1">
          <span className="text-[10px] uppercase tracking-widest font-bold" style={{ color: 'var(--color-text-muted)' }}>
            Current Level
          </span>
          <span className="text-3xl sm:text-4xl font-black text-[#00ADA5] font-sans leading-none">
            {user?.level || 1}
          </span>
        </div>

        <div className="flex-1 pb-1">
          <div className="flex justify-between items-center text-xs mb-2 uppercase font-bold tracking-widest font-mono" style={{ color: 'var(--color-text-secondary)' }}>
            <div className="flex items-center gap-2">
              <span className="text-[#00ADA5] font-bold">{(user?.fp || 0).toLocaleString()} FP</span>
              <span className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
                ({fpNeededForNext.toLocaleString()} FP needed for LVL {(user?.level || 1) + 1})
              </span>
            </div>
            <span className="text-[11px] font-bold text-[#028AC4]">
              {levelProgress}% • LVL {(user?.level || 1) + 1}
            </span>
          </div>
          <div
            className="h-3 w-full border rounded-lg p-0.5"
            style={{
              backgroundColor: 'var(--color-bg-primary)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div
              className="h-full transition-all duration-500 rounded-md"
              style={{
                width: `${levelProgress}%`,
                background: 'linear-gradient(90deg, #00ADA5, #028AC4)',
              }}
            />
          </div>
        </div>

        <div className="flex flex-col sm:items-center">
          <span className="text-3xl font-black font-mono leading-none" style={{ color: 'var(--color-text-primary)' }}>
            {user?.streakDays || 1}
          </span>
          <span className="text-[10px] uppercase font-bold tracking-widest mt-1" style={{ color: 'var(--color-text-muted)' }}>
            Streak
          </span>
        </div>
      </div>

      {/* 2. Grid (Next Mission + Live Battle) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Featured Latest Coupon Showcase Card (Replacing static Mission box) */}
        {featuredCoupons.length > 0 ? (() => {
          const topCoupon = featuredCoupons[0];
          const isFlipped = flippedHqCouponIds.has(topCoupon.id);
          const canAfford = (user?.fp || 0) >= topCoupon.costFp;
          const meetsLevel = (user?.level || 1) >= topCoupon.minLevel;

          return (
            <div className="relative [perspective:1000px] min-h-[220px]">
              <div
                className={`w-full h-full transition-transform duration-500 [transform-style:preserve-3d] flex flex-col ${isFlipped ? '[transform:rotateY(180deg)]' : ''
                  }`}
              >
                {/* === FRONT FACE === */}
                <div
                  className="border p-5 sm:p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between transition-all [backface-visibility:hidden] w-full h-full shadow-sm"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#0f3473] via-[#1a4494] to-[#2563eb]" />

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#0f3473]/10 text-[#0f3473] dark:text-blue-400 border border-[#0f3473]/30 flex items-center gap-1.5 font-mono">
                          <Gift className="w-3 h-3 text-[#0f3473]" />
                          <span> Featured Perk </span>
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-lg bg-[#0f3473]/10 text-[#0f3473] dark:text-blue-400 text-[10px] font-bold border border-[#0f3473]/20 font-mono">
                          {topCoupon.discountValue}
                        </span>
                        <button
                          onClick={(e) => toggleHqFlip(topCoupon.id, e)}
                          title="View reward details & specs"
                          className="p-1.5 rounded-lg border text-[10px] font-bold flex items-center gap-1 hover:bg-[#0f3473]/10 hover:border-[#0f3473]/30 hover:text-[#0f3473] transition-colors cursor-pointer"
                          style={{
                            backgroundColor: 'var(--color-surface-secondary)',
                            borderColor: 'var(--color-border)',
                            color: 'var(--color-text-secondary)',
                          }}
                        >
                          <Info className="w-3.5 h-3.5" />
                          <span>Details</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex items-start gap-4">
                      {topCoupon.imageUrl ? (
                        <img
                          src={topCoupon.imageUrl}
                          alt={topCoupon.title}
                          className="w-16 h-16 rounded-xl object-cover border shrink-0"
                          style={{ borderColor: 'var(--color-border)' }}
                        />
                      ) : (
                        <div
                          className="w-12 h-12 rounded-xl border flex items-center justify-center text-2xl shadow-inner shrink-0"
                          style={{
                            backgroundColor: 'var(--color-surface-secondary)',
                            borderColor: 'var(--color-border)',
                          }}
                        >
                          {topCoupon.icon || '🎁'}
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="text-base sm:text-lg font-bold leading-snug truncate" style={{ color: 'var(--color-text-primary)' }}>
                          {topCoupon.title}
                        </p>
                        <p className="text-xs mt-1 line-clamp-2 leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                          {topCoupon.description}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 mt-3 border-t" style={{ borderColor: 'var(--color-border)' }}>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#00ADA5] to-[#028AC4]">
                        {topCoupon.costFp.toLocaleString()} FP
                      </span>
                      <span className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
                        • Lvl {topCoupon.minLevel}+
                      </span>
                    </div>

                    <button
                      onClick={() => setActiveTab('redeem')}
                      className="text-white px-4 py-2 rounded-xl font-bold uppercase text-xs transition-all cursor-pointer flex items-center gap-1.5 shadow-sm hover:opacity-95"
                      style={{
                        background: 'linear-gradient(135deg, #03BEB7, #0382D2)',
                      }}
                    >
                      <Ticket className="w-3.5 h-3.5" />
                      <span>Redeem Perks</span>
                    </button>
                  </div>
                </div>

                {/* === BACK FACE (FLIP) === */}
                <div
                  className="border p-5 sm:p-6 rounded-2xl absolute inset-0 flex flex-col justify-between transition-all [transform:rotateY(180deg)] [backface-visibility:hidden] w-full h-full shadow-xl"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  <div className="flex items-center justify-between pb-2 border-b" style={{ borderColor: 'var(--color-border)' }}>
                    <div className="flex items-center gap-2 text-xs font-bold text-[#00ADA5]">
                      <Info className="w-4 h-4" />
                      <span>Reward Terms & Details</span>
                    </div>
                    <button
                      onClick={(e) => toggleHqFlip(topCoupon.id, e)}
                      className="px-2 py-0.5 rounded-lg border text-[10px] font-bold flex items-center gap-1 hover:bg-[#00ADA5]/10 hover:text-[#00ADA5] cursor-pointer"
                      style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)' }}
                    >
                      <RotateCw className="w-3 h-3 text-[#00ADA5]" />
                      <span>Back</span>
                    </button>
                  </div>

                  <div className="space-y-1.5 py-1 text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                    <div className="flex justify-between">
                      <span style={{ color: 'var(--color-text-muted)' }}>Partner:</span>
                      <span className="font-bold" style={{ color: 'var(--color-text-primary)' }}>{topCoupon.partnerName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: 'var(--color-text-muted)' }}>Value:</span>
                      <span className="font-bold text-emerald-500">{topCoupon.discountValue}</span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: 'var(--color-text-muted)' }}>Remaining:</span>
                      <span style={{ color: 'var(--color-text-primary)' }}>{topCoupon.totalQuantity - topCoupon.claimedQuantity} / {topCoupon.totalQuantity}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t flex items-center justify-between" style={{ borderColor: 'var(--color-border)' }}>
                    <span className="text-xs font-bold text-[#00ADA5]">{topCoupon.costFp} FP</span>
                    <button
                      onClick={() => setActiveTab('redeem')}
                      className="text-white px-4 py-1.5 rounded-xl font-bold text-xs cursor-pointer shadow-sm transition-all hover:opacity-95"
                      style={{
                        background: 'linear-gradient(135deg, #03BEB7, #0382D2)',
                      }}
                    >
                      View Marketplace →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })() : (
          /* Fallback Mission Box */
          <div
            className="border p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between transition-all"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div>
              <h3 className="text-[10px] uppercase font-bold tracking-[0.2em] text-[#00ADA5] mb-4 font-sans">
                Next Mission
              </h3>
              <p className="text-lg sm:text-xl font-bold mb-6 leading-snug" style={{ color: 'var(--color-text-primary)' }}>
                {activeMission?.title || "Defend 2 Opinions in 'AI & Tech' community."}
              </p>
            </div>
            <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: 'var(--color-border)' }}>
              <span className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                Reward: +{activeMission?.rewardFp || 75} FP
              </span>
              <button
                onClick={() => setActiveTab('debates')}
                className="text-white px-6 py-2 rounded-xl font-black uppercase text-xs transition-all cursor-pointer shadow-sm hover:opacity-95"
                style={{
                  background: 'linear-gradient(135deg, #03BEB7, #0382D2)',
                }}
              >
                Start
              </button>
            </div>
          </div>
        )}

        {/* Right Card: Live Battle Arena (if active) OR Next Mission & Daily Challenge */}
        {liveBattle ? (
          <div
            className="border p-6 rounded-2xl flex flex-col justify-between transition-all"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[10px] uppercase font-bold tracking-[0.2em] text-[#00ADA5] flex items-center gap-2 font-sans">
                  <span className="block w-2 h-2 bg-[#00ADA5] rounded-full animate-pulse" />
                  Live Battle Arena
                </h3>
                <BattleTimerBadge endsAt={liveBattle.endsAt} endsInSeconds={liveBattle.endsInSeconds} />
              </div>
              <div className="flex items-center justify-between mt-2 px-4">
                <div className="text-center flex flex-col items-center">
                  {liveBattle.userA.avatar ? (
                    <img
                      src={liveBattle.userA.avatar}
                      alt={liveBattle.userA.username}
                      className="w-12 h-12 rounded-full mb-2 border object-cover"
                      style={{ borderColor: 'var(--color-border)' }}
                    />
                  ) : (
                    <div
                      className="w-12 h-12 rounded-full mb-2 border flex items-center justify-center font-bold text-sm bg-gradient-to-tr from-[#00ADA5]/20 to-[#028AC4]/20 text-[#00ADA5]"
                      style={{ borderColor: 'var(--color-border)' }}
                    >
                      {liveBattle.userA.username.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="text-xs font-bold truncate max-w-[100px]" style={{ color: 'var(--color-text-primary)' }}>@{liveBattle.userA.username}</div>
                  <span className="text-[10px] text-[#00ADA5] font-mono">Lvl {liveBattle.userA.level || 5}</span>
                </div>

                <div className="flex flex-col items-center">
                  <span className="text-xl font-black italic tracking-widest text-[#00ADA5]">VS</span>
                  <span className="text-[9px] uppercase font-bold text-neutral-500 tracking-wider font-mono">
                    {((liveBattle.userA?.votes || 0) + (liveBattle.userB?.votes || 0))} Votes
                  </span>
                </div>

                <div className="text-center flex flex-col items-center">
                  {liveBattle.userB.avatar ? (
                    <img
                      src={liveBattle.userB.avatar}
                      alt={liveBattle.userB.username}
                      className="w-12 h-12 rounded-full mb-2 border object-cover"
                      style={{ borderColor: 'var(--color-border)' }}
                    />
                  ) : (
                    <div
                      className="w-12 h-12 rounded-full mb-2 border flex items-center justify-center font-bold text-sm bg-gradient-to-tr from-purple-500/20 to-indigo-500/20 text-purple-400"
                      style={{ borderColor: 'var(--color-border)' }}
                    >
                      {liveBattle.userB.username.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="text-xs font-bold truncate max-w-[100px]" style={{ color: 'var(--color-text-primary)' }}>@{liveBattle.userB.username}</div>
                  <span className="text-[10px] text-purple-400 font-mono">Lvl {liveBattle.userB.level || 6}</span>
                </div>
              </div>
              <p className="text-xs text-center mt-3 px-2 font-medium line-clamp-2" style={{ color: 'var(--color-text-secondary)' }}>
                "{liveBattle.topic}"
              </p>
            </div>
            <button
              onClick={() => setActiveTab('battles')}
              className="w-full mt-4 text-white py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-sm flex items-center justify-center gap-2 hover:opacity-95"
              style={{
                background: 'linear-gradient(135deg, #01C9BB, #057ED5)',
              }}
            >
              <Swords className="w-4 h-4" />
              <span>Enter Arena • Vote Live</span>
            </button>
          </div>
        ) : (
          /* Next Mission / Daily Challenge Card to fill right column */
          <div
            className="border p-5 sm:p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between transition-all shadow-sm"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600" />

            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-cyan-500/10 text-cyan-600 border border-cyan-500/30 flex items-center gap-1.5 font-mono">
                  <Target className="w-3 h-3 text-cyan-500" />
                  <span>Daily Freak Mission</span>
                </span>
                <span className="text-[10px] font-bold text-[#f97316] font-mono">
                  +{activeMission?.rewardFp || 75} FP REWARD
                </span>
              </div>

              <h3 className="text-base sm:text-lg font-bold leading-snug" style={{ color: 'var(--color-text-primary)' }}>
                {activeMission?.title || "Vote & Defend 2 Opinions in 'AI & Tech' Tribe."}
              </h3>
              <p className="text-xs mt-1.5 leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                Participate in community conviction debates and earn bonus XP to level up your global Freak standing.
              </p>
            </div>

            <div className="flex items-center justify-between pt-3 mt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold tracking-wider" style={{ color: 'var(--color-text-muted)' }}>
                  Status: {activeMission?.claimed ? '✓ Completed' : 'In Progress'}
                </span>
              </div>
              <button
                onClick={() => {
                  if (activeMission && !activeMission.claimed) {
                    onClaimMission(activeMission.id);
                  }
                }}
                className={`px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase transition-all cursor-pointer shadow-sm ${activeMission?.claimed
                    ? 'bg-[var(--color-surface-secondary)] text-[var(--color-text-muted)] border border-[var(--color-border)] cursor-default'
                    : 'bg-[#f97316] hover:bg-[#ea580c] text-white'
                  }`}
              >
                {activeMission?.claimed ? 'Claimed' : 'Claim Reward'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 3. Daily Freak Global Question */}
      {dailyQuestion && (
        <div
          className="p-6 rounded-2xl border space-y-4 transition-all"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-[10px] uppercase font-bold tracking-[0.2em] text-[#00ADA5] font-sans flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 fill-[#00ADA5] text-[#00ADA5]" />
              Daily Freak • Global Poll
            </h3>
            <span className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>
              +{(dailyQuestion as any).fpReward} FP • {dailyQuestion.totalVotes.toLocaleString()} Votes
            </span>
          </div>

          <h3 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
            {dailyQuestion.title}
          </h3>

          <div className="grid grid-cols-2 gap-3 pt-1">
            {dailyQuestion.authorId === user?.id || dailyQuestion.authorUsername === user?.username ? (
              <div
                className="col-span-2 py-2.5 px-4 rounded-xl text-center text-xs font-mono border"
                style={{
                  backgroundColor: 'var(--color-surface-secondary)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-muted)',
                }}
              >
                ✍️ You authored this poll ({dailyQuestion.votesYes} YES vs {dailyQuestion.votesNo} NO)
              </div>
            ) : (
              <>
                <button
                  onClick={() => onVoteQuestion(dailyQuestion.id, 'YES')}
                  className={`py-2.5 px-4 rounded-xl text-xs font-bold font-mono uppercase transition-all cursor-pointer border ${dailyQuestion.userVote === 'YES'
                      ? 'bg-gradient-to-r from-[#00ADA5] to-[#028AC4] text-white border-transparent font-black shadow-sm'
                      : 'hover:border-[#00ADA5]'
                    }`}
                  style={{
                    backgroundColor: dailyQuestion.userVote === 'YES' ? undefined : 'var(--color-surface-hover)',
                    borderColor: dailyQuestion.userVote === 'YES' ? undefined : 'var(--color-border)',
                    color: dailyQuestion.userVote === 'YES' ? '#ffffff' : 'var(--color-text-primary)',
                  }}
                >
                  YES ({dailyQuestion.votesYes}) • +5 FP
                </button>
                <button
                  onClick={() => onVoteQuestion(dailyQuestion.id, 'NO')}
                  className={`py-2.5 px-4 rounded-xl text-xs font-bold font-mono uppercase transition-all cursor-pointer border ${dailyQuestion.userVote === 'NO'
                      ? 'bg-gradient-to-r from-[#00ADA5] to-[#028AC4] text-white border-transparent font-black shadow-sm'
                      : 'hover:border-[#00ADA5]'
                    }`}
                  style={{
                    backgroundColor: dailyQuestion.userVote === 'NO' ? undefined : 'var(--color-surface-hover)',
                    borderColor: dailyQuestion.userVote === 'NO' ? undefined : 'var(--color-border)',
                    color: dailyQuestion.userVote === 'NO' ? '#ffffff' : 'var(--color-text-primary)',
                  }}
                >
                  NO ({dailyQuestion.votesNo}) • +5 FP
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* 4. Complete Unified Stream (For You, Debates, Takes, Polls, Tribes) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b pb-3 flex-wrap sm:flex-nowrap gap-2" style={{ borderColor: 'var(--color-border)' }}>
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 no-scrollbar">
            <button
              onClick={() => setFeedFilter('ALL')}
              className={`text-xs font-mono font-bold uppercase tracking-wider py-1.5 px-3 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${feedFilter === 'ALL'
                  ? 'text-white shadow-sm'
                  : 'hover:opacity-80 border'
                }`}
              style={{
                background: feedFilter === 'ALL' ? 'linear-gradient(135deg, #03BDB8, #078BD7)' : 'var(--color-surface)',
                borderColor: feedFilter === 'ALL' ? 'transparent' : 'var(--color-border)',
                color: feedFilter === 'ALL' ? '#ffffff' : 'var(--color-text-secondary)',
              }}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>For You</span>
            </button>

            <button
              onClick={() => setFeedFilter('HOT_TAKES')}
              className={`text-xs font-mono font-bold uppercase tracking-wider py-1.5 px-3 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${feedFilter === 'HOT_TAKES'
                  ? 'text-white shadow-sm'
                  : 'hover:opacity-80 border'
                }`}
              style={{
                background: feedFilter === 'HOT_TAKES' ? 'linear-gradient(135deg, #03BDB8, #078BD7)' : 'var(--color-surface)',
                borderColor: feedFilter === 'HOT_TAKES' ? 'transparent' : 'var(--color-border)',
                color: feedFilter === 'HOT_TAKES' ? '#ffffff' : 'var(--color-text-secondary)',
              }}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Hot Takes ({hotTakes.length})</span>
            </button>

            <button
              onClick={() => setFeedFilter('DEBATES')}
              className={`text-xs font-mono font-bold uppercase tracking-wider py-1.5 px-3 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${feedFilter === 'DEBATES'
                  ? 'text-white shadow-sm'
                  : 'hover:opacity-80 border'
                }`}
              style={{
                background: feedFilter === 'DEBATES' ? 'linear-gradient(135deg, #03BDB8, #078BD7)' : 'var(--color-surface)',
                borderColor: feedFilter === 'DEBATES' ? 'transparent' : 'var(--color-border)',
                color: feedFilter === 'DEBATES' ? '#ffffff' : 'var(--color-text-secondary)',
              }}
            >
              <Scale className="w-3.5 h-3.5" />
              <span>Debates ({debates.length})</span>
            </button>

            <button
              onClick={() => setFeedFilter('POLLS')}
              className={`text-xs font-mono font-bold uppercase tracking-wider py-1.5 px-3 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${feedFilter === 'POLLS'
                  ? 'text-white shadow-sm'
                  : 'hover:opacity-80 border'
                }`}
              style={{
                background: feedFilter === 'POLLS' ? 'linear-gradient(135deg, #03BDB8, #078BD7)' : 'var(--color-surface)',
                borderColor: feedFilter === 'POLLS' ? 'transparent' : 'var(--color-border)',
                color: feedFilter === 'POLLS' ? '#ffffff' : 'var(--color-text-secondary)',
              }}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Polls ({questions.length})</span>
            </button>
          </div>

          <span className="text-[11px] font-mono shrink-0 hidden sm:inline" style={{ color: 'var(--color-text-muted)' }}>
            {filteredFeed.length} Latest Items
          </span>
        </div>

        {/* FEED STREAM - Chronological & Latest First */}
        <div className="flex flex-col gap-4">
          {loading ? (
            /* Elegant Shimmer Skeleton Loaders while fetching */
            <div className="flex flex-col gap-4 animate-pulse">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="p-6 rounded-2xl border flex flex-col gap-4"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-neutral-800" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-32 bg-neutral-800 rounded" />
                      <div className="h-2 w-20 bg-neutral-800/60 rounded" />
                    </div>
                  </div>
                  <div className="h-4 w-3/4 bg-neutral-800 rounded" />
                  <div className="h-3 w-full bg-neutral-800/40 rounded" />
                  <div className="h-10 w-full bg-neutral-800/30 rounded-xl" />
                </div>
              ))}
            </div>
          ) : filteredFeed.length === 0 ? (
            <div className="p-12 bg-neutral-900/30 border border-dashed border-neutral-800 rounded-2xl text-center space-y-3">
              <p className="text-sm text-neutral-400">No items found for this feed filter.</p>
              <button
                onClick={() => setFeedFilter('ALL')}
                className="px-4 py-2 bg-amber-500 text-black rounded-full text-xs font-bold font-mono uppercase hover:bg-amber-400 transition-colors cursor-pointer"
              >
                Reset to For You Feed
              </button>
            </div>
          ) : (
            filteredFeed.map((item: any, idx: number) => {
              let renderedCard = null;

              /* ---------------- A. DEBATE ITEM ---------------- */
              if (item.feedItemType === 'DEBATE') {
                const deb = item as Debate;
                const total = deb.votesA + deb.votesB || 1;
                const pctA = Math.round((deb.votesA / total) * 100);
                const pctB = Math.round((deb.votesB / total) * 100);
                const isAuthor = deb.authorId === user?.id || deb.authorUsername === user?.username;

                renderedCard = (
                  <div
                    key={`deb_${deb.id}`}
                    className="p-5 border rounded-2xl transition-all space-y-3 shadow-sm"
                    style={{
                      backgroundColor: 'var(--color-surface)',
                      borderColor: 'var(--color-border)',
                      boxShadow: 'var(--shadow-card)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-mono pb-0.5">
                      <div className="flex items-center gap-2 min-w-0 flex-1 flex-wrap">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#00ADA5]/10 text-[#00ADA5] border border-[#00ADA5]/25 uppercase flex items-center gap-1 shrink-0 font-mono">
                          <Scale className="w-3 h-3 text-[#00ADA5]" /> DEBATE
                        </span>
                        {item.isPersonalizedMatch && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 uppercase flex items-center gap-1 shrink-0 font-mono">
                            ✨ For You
                          </span>
                        )}
                        <span className="font-bold uppercase text-[11px] truncate max-w-[120px]" style={{ color: 'var(--color-text-secondary)' }}>
                          {deb.communityName}
                        </span>
                        <span className="text-neutral-500 shrink-0">•</span>
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectUser?.(deb.authorUsername);
                          }}
                          className="flex items-center gap-1.5 cursor-pointer group/user min-w-0"
                        >
                          <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-[#00ADA5]/20 to-[#028AC4]/20 border border-[#00ADA5]/40 text-[#00ADA5] font-bold text-[10px] flex items-center justify-center font-mono shrink-0">
                            {((deb.authorUsername || 'F')[0]).toUpperCase()}
                          </div>
                          <span
                            className="hover:text-[#00ADA5] transition-colors font-medium truncate max-w-[140px]"
                            style={{ color: 'var(--color-text-secondary)' }}
                          >
                            @{deb.authorUsername}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono whitespace-nowrap shrink-0 ml-auto" style={{ color: 'var(--color-text-muted)' }}>
                        {new Date(deb.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div
                      onClick={() => onSelectDebate(deb.slug || deb.id)}
                      className="cursor-pointer group"
                    >
                      <h4 className="text-base sm:text-lg font-bold group-hover:text-amber-500 transition-colors" style={{ color: 'var(--color-text-primary)' }}>
                        {deb.title}
                      </h4>
                      {deb.imageUrl && (() => {
                        const isVideo = /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(deb.imageUrl) || deb.imageUrl.includes('/uploads/video/');
                        if (isVideo) {
                          return (
                            <div className="mt-2.5 my-2">
                              <VideoPlayer src={deb.imageUrl} />
                            </div>
                          );
                        }
                        return (
                          <div className="mt-2.5 rounded-xl overflow-hidden border max-h-80 flex items-center justify-center" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}>
                            <img src={deb.imageUrl} alt={deb.title} className="w-full max-h-80 object-contain" />
                          </div>
                        );
                      })()}
                      <p className="text-xs mt-1 leading-relaxed line-clamp-2" style={{ color: 'var(--color-text-secondary)' }}>
                        {deb.description}
                      </p>
                    </div>

                    {/* MCQ Style Stance Options & Voting Arena */}
                    <div className="space-y-3 pt-1">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {/* OPTION A */}
                        <div
                          onClick={() => {
                            if (!isAuthor) onVoteDebate(deb.id, 'A');
                          }}
                          className={`p-3.5 rounded-2xl border transition-all flex flex-col justify-between relative group ${!isAuthor ? 'cursor-pointer hover:border-[#0f3473]/80 hover:shadow-sm' : 'cursor-default'
                            }`}
                          style={{
                            backgroundColor: deb.userVote === 'A' ? 'rgba(15, 52, 115, 0.08)' : 'var(--color-surface-secondary)',
                            borderColor: deb.userVote === 'A' ? '#0f3473' : 'var(--color-border)',
                          }}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <div className="flex items-center gap-1.5">
                              <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-black text-xs font-mono border ${deb.userVote === 'A'
                                  ? 'bg-[#0f3473] text-white border-[#0f3473]'
                                  : 'border-[#0f3473]/30 text-[#0f3473] dark:text-blue-400 bg-[#0f3473]/10'
                                }`}>
                                A
                              </span>
                              <span className="text-[10px] font-bold uppercase tracking-wider font-mono text-[#0f3473] dark:text-blue-400">
                                Option A
                              </span>
                            </div>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold text-[#0f3473] dark:text-blue-400 bg-[#0f3473]/10 border border-[#0f3473]/20">
                              {deb.votesA.toLocaleString()} ({pctA}%)
                            </span>
                          </div>

                          <p className="text-xs font-semibold leading-relaxed mb-2.5" style={{ color: 'var(--color-text-primary)' }}>
                            {deb.sideA}
                          </p>

                          {!isAuthor && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onVoteDebate(deb.id, 'A');
                              }}
                              className={`w-full py-1.5 px-3 rounded-xl text-xs font-mono font-bold uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm ${deb.userVote === 'A'
                                  ? 'bg-[#0f3473] text-white shadow-sm font-black'
                                  : 'border hover:border-[#0f3473] hover:text-[#0f3473]'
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

                        {/* OPTION B */}
                        <div
                          onClick={() => {
                            if (!isAuthor) onVoteDebate(deb.id, 'B');
                          }}
                          className={`p-3.5 rounded-2xl border transition-all flex flex-col justify-between relative group ${!isAuthor ? 'cursor-pointer hover:border-[#0f3473]/80 hover:shadow-sm' : 'cursor-default'
                            }`}
                          style={{
                            backgroundColor: deb.userVote === 'B' ? 'rgba(15, 52, 115, 0.08)' : 'var(--color-surface-secondary)',
                            borderColor: deb.userVote === 'B' ? '#0f3473' : 'var(--color-border)',
                          }}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <div className="flex items-center gap-1.5">
                              <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-black text-xs font-mono border ${deb.userVote === 'B'
                                  ? 'bg-[#0f3473] text-white border-[#0f3473]'
                                  : 'border-[#0f3473]/30 text-[#0f3473] dark:text-blue-400 bg-[#0f3473]/10'
                                }`}>
                                B
                              </span>
                              <span className="text-[10px] font-bold uppercase tracking-wider font-mono text-[#0f3473] dark:text-blue-400">
                                Option B
                              </span>
                            </div>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold text-[#0f3473] dark:text-blue-400 bg-[#0f3473]/10 border border-[#0f3473]/20">
                              {deb.votesB.toLocaleString()} ({pctB}%)
                            </span>
                          </div>

                          <p className="text-xs font-semibold leading-relaxed mb-2.5" style={{ color: 'var(--color-text-primary)' }}>
                            {deb.sideB}
                          </p>

                          {!isAuthor && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onVoteDebate(deb.id, 'B');
                              }}
                              className={`w-full py-1.5 px-3 rounded-xl text-xs font-mono font-bold uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm ${deb.userVote === 'B'
                                  ? 'bg-[#0f3473] text-white shadow-sm font-black'
                                  : 'border hover:border-[#0f3473] hover:text-[#0f3473]'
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

                      {/* Duel Progress Bar */}
                      <div className="space-y-1 pt-0.5">
                        <div className="h-2.5 w-full rounded-full flex overflow-hidden border p-0.5" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}>
                          <div className="h-full rounded-full bg-gradient-to-r from-[#00ADA5] to-[#028AC4] transition-all duration-500" style={{ width: `${pctA}%` }} />
                          <div className="h-full rounded-full bg-neutral-300 dark:bg-neutral-700 transition-all duration-500" style={{ width: `${pctB}%` }} />
                        </div>
                      </div>

                      {isAuthor && (
                        <div className="py-1.5 px-3 rounded-xl text-center text-[11px] font-mono" style={{ backgroundColor: 'var(--color-surface-secondary)', color: 'var(--color-text-muted)' }}>
                          ✍️ You authored this debate • Community voting live
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2 border-t" style={{ borderColor: 'var(--color-border)' }}>
                      <ReactionBar
                        reactions={deb.reactions}
                        userReaction={deb.userReaction}
                        onReact={(r) => onReactDebate?.(deb.id, r)}
                      />

                      <div className="flex items-center gap-3 font-mono text-xs" style={{ color: 'var(--color-text-muted)' }}>
                        <button
                          onClick={() => onSelectDebate(deb.slug || deb.id)}
                          className="flex items-center gap-1 hover:text-amber-500 transition-colors cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>{deb.commentsCount} Arena Args</span>
                        </button>
                        <button
                          onClick={() => onOpenShare(deb.title, deb.description, 'DEBATE', { id: deb.id, slug: deb.slug, debateId: deb.id, votesA: deb.votesA, votesB: deb.votesB, sideA: deb.sideA, sideB: deb.sideB })}
                          className="hover:text-amber-500 transition-colors cursor-pointer"
                          title="Share"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                        {isAuthor && onDeletePost && (
                          <button
                            onClick={async () => {
                              if (window.confirm('Are you sure you want to delete your debate?')) {
                                await onDeletePost(deb.id, 'DEBATE');
                              }
                            }}
                            className="hover:text-rose-500 transition-colors cursor-pointer p-0.5"
                            title="Delete your debate"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              }

              /* ---------------- B. HOT TAKE ITEM ---------------- */
              if (item.feedItemType === 'HOT_TAKE') {
                const take = item as HotTake;
                const isAuthor = take.authorId === user?.id || take.authorUsername === user?.username;

                renderedCard = (
                  <div
                    key={`take_${take.id}`}
                    className="p-5 border rounded-2xl transition-all space-y-3 shadow-sm"
                    style={{
                      backgroundColor: 'var(--color-surface)',
                      borderColor: 'var(--color-border)',
                      boxShadow: 'var(--shadow-card)',
                    }}
                  >
                    {/* Top Metadata Header */}
                    <div className="flex flex-col gap-2.5">
                      <div className="flex items-center justify-between gap-2">
                        {/* Author Info */}
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={take.authorAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${take.authorUsername}`}
                            alt={take.authorUsername}
                            onClick={() => onSelectUser?.(take.authorUsername)}
                            className="w-7 h-7 rounded-full object-cover border cursor-pointer hover:border-amber-500 transition-colors shrink-0"
                            style={{ borderColor: 'var(--color-border)' }}
                          />
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => onSelectUser?.(take.authorUsername)}
                              className="font-bold text-xs hover:text-amber-500 transition-colors cursor-pointer block truncate text-left"
                              style={{ color: 'var(--color-text-primary)' }}
                            >
                              @{take.authorUsername}
                            </button>
                            <span className="text-[10px] text-amber-500 font-bold block font-mono">LVL {take.authorLevel}</span>
                          </div>
                        </div>

                        {/* Follow Button */}
                        {!isAuthor && (
                          <button
                            onClick={async () => {
                              if (!user) {
                                onOpenCreate('QUESTION'); // opens auth modal
                                return;
                              }
                              try {
                                const isFollowing = user?.followingUserIds?.includes(take.authorId);
                                if (isFollowing) {
                                  user.followingUserIds = user.followingUserIds.filter(id => id !== take.authorId);
                                } else {
                                  if (!user.followingUserIds) user.followingUserIds = [];
                                  user.followingUserIds.push(take.authorId);
                                }
                                user.followingCount = user.followingUserIds.length;
                                await api.toggleFollowUser(take.authorId);
                              } catch (e) {
                                console.error('Follow error:', e);
                              }
                            }}
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase transition-all cursor-pointer border shrink-0 ${user?.followingUserIds?.includes(take.authorId)
                                ? 'hover:text-red-500'
                                : 'bg-[#0f3473] hover:bg-[#1a4494] text-white border-[#0f3473] font-black'
                              }`}
                            style={{
                              backgroundColor: user?.followingUserIds?.includes(take.authorId) ? 'var(--color-surface-hover)' : '#0f3473',
                              borderColor: user?.followingUserIds?.includes(take.authorId) ? 'var(--color-border)' : '#0f3473',
                              color: user?.followingUserIds?.includes(take.authorId) ? 'var(--color-text-muted)' : '#ffffff',
                            }}
                          >
                            {user?.followingUserIds?.includes(take.authorId) ? 'Following' : '+ Follow'}
                          </button>
                        )}
                      </div>

                      {/* Tag & Topic Row */}
                      <div className="flex items-center justify-between text-[10px] font-mono">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold px-2 py-0.5 rounded bg-[#0f3473]/10 text-[#0f3473] dark:text-blue-400 border border-[#0f3473]/20 uppercase flex items-center gap-1">
                            <Flame className="w-3 h-3 text-[#0f3473] dark:text-blue-400" /> HOT TAKE
                          </span>
                          {item.isPersonalizedMatch && (
                            <span className="font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 uppercase flex items-center gap-1">
                              ✨ For You
                            </span>
                          )}
                        </div>
                        <span className="uppercase truncate max-w-[140px]" style={{ color: 'var(--color-text-muted)' }}>
                          #{take.topic}
                        </span>
                      </div>
                    </div>

                    <p className="text-base font-semibold leading-snug" style={{ color: 'var(--color-text-primary)' }}>
                      "{take.content}"
                    </p>

                    {take.imageUrl && (
                      <div className="rounded-xl overflow-hidden border max-h-80 flex items-center justify-center" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}>
                        <img src={take.imageUrl} alt="Attachment" className="w-full max-h-80 object-contain" />
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t" style={{ borderColor: 'var(--color-border)' }}>
                      {isAuthor ? (
                        <div className="py-1.5 px-3 rounded-lg text-[11px] font-mono border text-center" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
                          ✍️ Your Hot Take ({take.reactions.agree} Agree • {take.reactions.disagree} Disagree)
                        </div>
                      ) : (
                        <div className="grid grid-cols-3 gap-1.5 flex-1">
                          <button
                            onClick={() => onReactHotTake(take.id, 'AGREE')}
                            className={`py-1.5 px-2 rounded-xl text-xs font-mono font-bold transition-colors cursor-pointer border flex items-center justify-center gap-1 ${take.userReaction === 'AGREE'
                                ? 'bg-[#0f3473] text-white border-[#0f3473]'
                                : 'hover:border-[#0f3473]'
                              }`}
                            style={{
                              backgroundColor: take.userReaction === 'AGREE' ? '#0f3473' : 'var(--color-surface-hover)',
                              borderColor: take.userReaction === 'AGREE' ? '#0f3473' : 'var(--color-border)',
                              color: take.userReaction === 'AGREE' ? '#ffffff' : 'var(--color-text-primary)',
                            }}
                          >
                            <span>🔥 AGREE</span>
                            <span className="opacity-80 font-normal">({take.reactions.agree})</span>
                          </button>
                          <button
                            onClick={() => onReactHotTake(take.id, 'MAYBE')}
                            className={`py-1.5 px-2 rounded-xl text-xs font-mono font-bold transition-colors cursor-pointer border flex items-center justify-center gap-1 ${take.userReaction === 'MAYBE'
                                ? 'bg-[#0f3473] text-white border-[#0f3473]'
                                : 'hover:border-[#0f3473]'
                              }`}
                            style={{
                              backgroundColor: take.userReaction === 'MAYBE' ? '#0f3473' : 'var(--color-surface-hover)',
                              borderColor: take.userReaction === 'MAYBE' ? '#0f3473' : 'var(--color-border)',
                              color: take.userReaction === 'MAYBE' ? '#ffffff' : 'var(--color-text-primary)',
                            }}
                          >
                            <span>🤔 MAYBE</span>
                            <span className="opacity-80 font-normal">({take.reactions.maybe})</span>
                          </button>
                          <button
                            onClick={() => onReactHotTake(take.id, 'DISAGREE')}
                            className={`py-1.5 px-2 rounded-xl text-xs font-mono font-bold transition-colors cursor-pointer border flex items-center justify-center gap-1 ${take.userReaction === 'DISAGREE'
                                ? 'bg-[#0f3473] text-white border-[#0f3473]'
                                : 'hover:border-[#0f3473]'
                              }`}
                            style={{
                              backgroundColor: take.userReaction === 'DISAGREE' ? '#0f3473' : 'var(--color-surface-hover)',
                              borderColor: take.userReaction === 'DISAGREE' ? '#0f3473' : 'var(--color-border)',
                              color: take.userReaction === 'DISAGREE' ? '#ffffff' : 'var(--color-text-primary)',
                            }}
                          >
                            <span>💀 DISAGREE</span>
                            <span className="opacity-80 font-normal">({take.reactions.disagree})</span>
                          </button>
                        </div>
                      )}

                      <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                        {!isAuthor && (
                          <button
                            onClick={() => setChallengeModalTake(take)}
                            className="flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-gradient-to-r from-[#00ADA5]/15 to-[#028AC4]/15 hover:from-[#00ADA5]/25 hover:to-[#028AC4]/25 text-[#00ADA5] hover:text-[#028AC4] border border-[#00ADA5]/35 hover:border-[#00ADA5]/60 text-xs font-mono font-bold transition-all cursor-pointer shadow-sm hover:scale-[1.02] active:scale-[0.99]"
                            title="Directly challenge host to a 1v1 Arena Battle"
                          >
                            <Swords className="w-3.5 h-3.5 text-[#00ADA5]" />
                            <span>Challenge Host</span>
                          </button>
                        )}

                        <button
                          onClick={() => onOpenShare(take.content, `Hot Take by @${take.authorUsername}`, 'DEBATE', { votesA: take.reactions.agree, votesB: take.reactions.disagree, sideA: 'AGREE', sideB: 'DISAGREE' })}
                          className="hover:text-amber-500 transition-colors cursor-pointer p-1.5 rounded-lg border ml-auto sm:ml-0"
                          style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}
                          title="Share"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>

                        {isAuthor && onDeletePost && (
                          <button
                            onClick={async () => {
                              if (window.confirm('Are you sure you want to delete your hot take?')) {
                                await onDeletePost(take.id, 'HOT_TAKE');
                              }
                            }}
                            className="hover:text-rose-500 transition-colors cursor-pointer p-1.5 rounded-lg border"
                            style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}
                            title="Delete your hot take"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              }

              /* ---------------- C. QUESTION / POLL ITEM ---------------- */
              if (item.feedItemType === 'QUESTION') {
                const q = item as Question;
                const totalQ = q.votesYes + q.votesNo || 1;
                const pctYes = Math.round((q.votesYes / totalQ) * 100);
                const pctNo = Math.round((q.votesNo / totalQ) * 100);
                const isPoll = (q.options && q.options.length > 0) || (q.votesYes > 0 || q.votesNo > 0);
                const isQnA = !isPoll;
                const isAuthor = q.authorId === user?.id || q.authorUsername === user?.username;

                renderedCard = (
                  <div
                    key={`q_${q.id}`}
                    className="p-5 border rounded-2xl transition-all space-y-3 shadow-sm"
                    style={{
                      backgroundColor: 'var(--color-surface)',
                      borderColor: 'var(--color-border)',
                      boxShadow: 'var(--shadow-card)',
                    }}
                  >
                    {/* Top Header */}
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-6 h-6 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-cyan-500 font-bold text-[10px] flex items-center justify-center font-mono shrink-0">
                            {((q.authorUsername || 'F')[0]).toUpperCase()}
                          </div>
                          <button
                            type="button"
                            onClick={() => onSelectUser?.(q.authorUsername)}
                            className="font-bold text-xs hover:text-cyan-500 transition-colors cursor-pointer truncate text-left"
                            style={{ color: 'var(--color-text-primary)' }}
                          >
                            @{q.authorUsername}
                          </button>
                        </div>

                        <span className="text-[10px] font-mono shrink-0" style={{ color: 'var(--color-text-muted)' }}>
                          {isQnA ? `${(q.commentsCount || 0)} Answers` : `${q.totalVotes.toLocaleString()} Votes`}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[10px] font-mono">
                        <div className="flex items-center gap-1.5">
                          {isQnA ? (
                            <span className="font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 uppercase flex items-center gap-1">
                              <MessageSquare className="w-3 h-3 text-emerald-500" /> Q&A DISCUSSION
                            </span>
                          ) : (
                            <span className="font-bold px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-600 border border-cyan-500/20 uppercase flex items-center gap-1">
                              <HelpCircle className="w-3 h-3 text-cyan-500" /> POLL
                            </span>
                          )}
                          {item.isPersonalizedMatch && (
                            <span className="font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 uppercase flex items-center gap-1">
                              ✨ For You
                            </span>
                          )}
                        </div>
                        <span className="font-bold uppercase truncate max-w-[150px]" style={{ color: 'var(--color-text-secondary)' }}>
                          {q.communityName}
                        </span>
                      </div>
                    </div>

                    <h4 className="text-base sm:text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
                      {q.title}
                    </h4>

                    {q.description && (
                      <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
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

                      // Extract brands from comparison title if present (e.g. "Apple Vision Pro vs Meta Quest 3")
                      const vsParts = q.title ? q.title.split(/\s+(?:vs\.?|versus)\s+/i) : [];
                      const cleanSideA = vsParts[0]?.split(/[:?]/)[0]?.trim() || '';
                      const cleanSideB = vsParts[1]?.split(/[:?]/)[0]?.trim() || '';
                      const isVsComparison = Boolean(cleanSideA && cleanSideB && vsParts.length >= 2);

                      return (
                        <div className="rounded-2xl overflow-hidden border max-h-[520px] flex items-center justify-center my-3 shadow-inner relative group" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}>
                          <img src={q.imageUrl} alt={q.title} className="w-full max-h-[520px] object-contain" />

                          {/* Brand Identification Labels Overlay */}
                          {isVsComparison ? (
                            <div className="absolute top-3 inset-x-3 flex items-center justify-between pointer-events-none gap-2">
                              <span className="px-3 py-1.5 rounded-xl bg-black/75 backdrop-blur-md text-white text-[11px] font-bold tracking-wide border border-white/20 shadow-lg flex items-center gap-1.5 truncate max-w-[45%]">
                                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
                                <span className="truncate">{cleanSideA}</span>
                              </span>
                              <span className="px-2 py-1 rounded-lg bg-amber-500 text-black text-[10px] font-black tracking-wider uppercase shadow-md">
                                VS
                              </span>
                              <span className="px-3 py-1.5 rounded-xl bg-black/75 backdrop-blur-md text-white text-[11px] font-bold tracking-wide border border-white/20 shadow-lg flex items-center gap-1.5 truncate max-w-[45%]">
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

                    {/* Multi-Option Poll vs Binary YES/NO vs Open Q&A Discussion */}
                    {q.options && q.options.length > 0 ? (
                      <div className="space-y-2 pt-1">
                        {q.options.map((opt: any, idx: number) => {
                          const totalOpts = q.options.reduce((sum: number, o: any) => sum + (o.votes || 0), 0) || q.totalVotes || 1;
                          const optPct = Math.round(((opt.votes || 0) / totalOpts) * 100);
                          const isSelected = q.userOptionId === opt.id || q.userVote === opt.id || q.userVote === opt.text;

                          return (
                            <button
                              key={opt.id || idx}
                              disabled={isAuthor}
                              onClick={() => onVoteQuestion(q.id, opt.id)}
                              className={`w-full p-2.5 rounded-xl border text-left transition-all relative overflow-hidden group ${isSelected
                                  ? 'border-[#0f3473] shadow-sm'
                                  : isAuthor
                                    ? 'border-border opacity-90 cursor-default'
                                    : 'hover:border-[#0f3473]/60 cursor-pointer'
                                }`}
                              style={{
                                backgroundColor: isSelected ? 'rgba(15, 52, 115, 0.12)' : 'var(--color-surface-secondary)',
                                borderColor: isSelected ? '#0f3473' : 'var(--color-border)',
                              }}
                            >
                              {/* Progress bar fill */}
                              <div
                                className="absolute inset-0 opacity-20 transition-all duration-500"
                                style={{
                                  width: `${optPct}%`,
                                  backgroundColor: isSelected ? '#0f3473' : 'var(--color-text-muted)',
                                }}
                              />

                              <div className="relative z-10 flex items-center justify-between gap-3 text-xs">
                                <div className="flex items-center gap-2 min-w-0">
                                  <span
                                    className="w-5 h-5 rounded-md flex items-center justify-center font-mono font-bold text-[10px] shrink-0 border"
                                    style={{
                                      backgroundColor: isSelected ? '#0f3473' : 'var(--color-surface)',
                                      color: isSelected ? '#ffffff' : 'var(--color-text-secondary)',
                                      borderColor: isSelected ? '#0f3473' : 'var(--color-border)',
                                    }}
                                  >
                                    {String.fromCharCode(65 + idx)}
                                  </span>
                                  <span
                                    className="font-semibold truncate"
                                    style={{
                                      color: isSelected ? '#0f3473' : 'var(--color-text-primary)',
                                    }}
                                  >
                                    {typeof opt.text === 'object' && opt.text !== null
                                      ? (opt.text.text || opt.text.title || JSON.stringify(opt.text))
                                      : (typeof opt === 'string' ? opt : String(opt.text || ''))}
                                  </span>
                                </div>

                                <div className="flex items-center gap-2 shrink-0 font-mono">
                                  {!isSelected && !isAuthor && (
                                    <span className="px-1.5 py-0.5 rounded bg-[#0f3473]/10 text-[#0f3473] dark:text-blue-400 text-[9px] font-bold">
                                      +5 FP
                                    </span>
                                  )}
                                  <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                                    {opt.votes || 0} votes
                                  </span>
                                  <span
                                    className="font-bold text-xs"
                                    style={{ color: isSelected ? '#0f3473' : 'var(--color-text-primary)' }}
                                  >
                                    {optPct}%
                                  </span>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    ) : (q.votesYes > 0 || q.votesNo > 0) ? (
                      <div className="space-y-2">
                        {/* Binary Poll Meter */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px] font-mono font-bold">
                            <span className="text-[#00ADA5]">YES: {pctYes}% ({q.votesYes})</span>
                            <span style={{ color: 'var(--color-text-muted)' }}>NO: {pctNo}% ({q.votesNo})</span>
                          </div>
                          <div className="h-2.5 rounded-full flex overflow-hidden border p-0.5" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}>
                            <div className="h-full rounded-full bg-gradient-to-r from-[#00ADA5] to-[#028AC4] transition-all duration-500" style={{ width: `${pctYes}%` }} />
                            <div className="h-full rounded-full transition-all duration-500 opacity-60 bg-neutral-300 dark:bg-neutral-700" style={{ width: `${pctNo}%` }} />
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          {isAuthor ? (
                            <div className="py-1.5 px-3 rounded-lg text-[11px] font-mono border" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
                              ✍️ Your Poll ({q.votesYes} YES • {q.votesNo} NO)
                            </div>
                          ) : (
                            <div className="grid grid-cols-2 gap-2 w-full sm:w-auto">
                              <button
                                onClick={() => onVoteQuestion(q.id, 'YES')}
                                className={`py-1.5 px-4 rounded-xl text-xs font-mono font-bold uppercase transition-colors cursor-pointer border ${q.userVote === 'YES'
                                    ? 'bg-[#0f3473] text-white border-[#0f3473]'
                                    : 'hover:border-[#0f3473]'
                                  }`}
                                style={{
                                  backgroundColor: q.userVote === 'YES' ? '#0f3473' : 'var(--color-surface-hover)',
                                  borderColor: q.userVote === 'YES' ? '#0f3473' : 'var(--color-border)',
                                  color: q.userVote === 'YES' ? '#ffffff' : 'var(--color-text-primary)',
                                }}
                              >
                                YES ({q.votesYes}) • +5 FP
                              </button>
                              <button
                                onClick={() => onVoteQuestion(q.id, 'NO')}
                                className={`py-1.5 px-4 rounded-xl text-xs font-mono font-bold uppercase transition-colors cursor-pointer border ${q.userVote === 'NO'
                                    ? 'bg-[#0f3473] text-white border-[#0f3473]'
                                    : 'hover:border-[#0f3473]'
                                  }`}
                                style={{
                                  backgroundColor: q.userVote === 'NO' ? '#0f3473' : 'var(--color-surface-hover)',
                                  borderColor: q.userVote === 'NO' ? '#0f3473' : 'var(--color-border)',
                                  color: q.userVote === 'NO' ? '#ffffff' : 'var(--color-text-primary)',
                                }}
                              >
                                NO ({q.votesNo}) • +5 FP
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : null}

                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pt-2 border-t flex-wrap gap-2" style={{ borderColor: 'var(--color-border)' }}>
                      <ReactionBar
                        reactions={q.reactions}
                        userReaction={q.userReaction}
                        onReact={(r) => onReactQuestion?.(q.id, r)}
                      />

                      <div className="flex items-center gap-2 flex-wrap" style={{ color: 'var(--color-text-muted)' }}>
                        {isAuthor && (
                          <div className="text-[11px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
                            ✍️ You created this {isQnA ? 'discussion' : 'poll'}
                          </div>
                        )}
                        <button
                          onClick={() => togglePollComments(q.id)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold font-mono transition-all flex items-center gap-1.5 cursor-pointer border ${openCommentsId === q.id
                              ? 'bg-[#0f3473] text-white border-[#0f3473]'
                              : 'hover:border-[#0f3473]'
                            }`}
                          style={{
                            backgroundColor: openCommentsId === q.id ? '#0f3473' : 'var(--color-surface-hover)',
                            borderColor: openCommentsId === q.id ? '#0f3473' : 'var(--color-border)',
                            color: openCommentsId === q.id ? '#ffffff' : 'var(--color-text-primary)',
                          }}
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>{q.commentsCount || 0} {isQnA ? 'Answers' : 'Arguments'}</span>
                        </button>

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
                          className="hover:text-[#0f3473] dark:hover:text-blue-400 transition-colors cursor-pointer p-1"
                          title="Share"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>

                        {isAuthor && onDeletePost && (
                          <button
                            onClick={async () => {
                              if (window.confirm('Are you sure you want to delete your question/poll?')) {
                                await onDeletePost(q.id, 'QUESTION');
                              }
                            }}
                            className="hover:text-rose-500 transition-colors cursor-pointer p-1"
                            title="Delete your question/poll"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Collapsible Argument & Discussion Drawer in HQ Feed */}
                    {openCommentsId === q.id && (
                      <div className="pt-3 border-t space-y-3" style={{ borderColor: 'var(--color-border)' }}>
                        {/* Argument Submission Form */}
                        <form onSubmit={(e) => handlePostPollComment(e, q.id)} className="flex gap-2">
                          <input
                            type="text"
                            value={newCommentText}
                            onChange={(e) => setNewCommentText(e.target.value)}
                            placeholder="Add your argument or perspective..."
                            className="flex-1 px-3 py-2 rounded-xl text-xs border focus:outline-none focus:border-[#0f3473] transition-all"
                            style={{
                              backgroundColor: 'var(--color-surface-secondary)',
                              borderColor: 'var(--color-border)',
                              color: 'var(--color-text-primary)',
                            }}
                          />
                          <button
                            type="submit"
                            disabled={submittingComment || !newCommentText.trim()}
                            className="px-3.5 py-2 rounded-xl bg-[#0f3473] hover:bg-[#1a4494] disabled:opacity-50 text-white font-bold text-xs transition-colors cursor-pointer shrink-0"
                          >
                            Argue
                          </button>
                        </form>

                        {/* Arguments List */}
                        <div className="space-y-2.5">
                          {loadingComments ? (
                            <div className="text-center py-3 text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>
                              Loading arguments...
                            </div>
                          ) : (commentsMap[q.id] || []).length > 0 ? (
                            (commentsMap[q.id] || []).map((comm: any) => (
                              <div
                                key={comm.id}
                                className="p-3 rounded-xl border space-y-1.5"
                                style={{
                                  backgroundColor: 'var(--color-surface-secondary)',
                                  borderColor: 'var(--color-border)',
                                }}
                              >
                                <div className="flex items-center justify-between text-xs">
                                  <div className="flex items-center gap-2">
                                    <img
                                      src={comm.author_avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${comm.author_username}`}
                                      alt={comm.author_username}
                                      className="w-5 h-5 rounded-full object-cover border border-amber-500/30"
                                    />
                                    <span className="font-bold" style={{ color: 'var(--color-text-primary)' }}>
                                      @{comm.author_username}
                                    </span>
                                    <span
                                      className="text-[9px] px-1.5 py-0.5 rounded font-mono border"
                                      style={{
                                        backgroundColor: 'var(--color-surface)',
                                        borderColor: 'var(--color-border)',
                                        color: '#f59e0b',
                                      }}
                                    >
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

                                <p className="text-xs leading-relaxed pl-7" style={{ color: 'var(--color-text-secondary)' }}>
                                  {comm.content}
                                </p>

                                {/* Nested Reply Input */}
                                {replyTargetId === comm.id && (
                                  <div className="pl-7 pt-2 flex gap-2">
                                    <input
                                      type="text"
                                      value={replyText}
                                      onChange={(e) => setReplyText(e.target.value)}
                                      placeholder={`Rebut @${comm.author_username}...`}
                                      className="flex-1 px-3 py-1.5 rounded-lg text-xs border focus:outline-none focus:border-amber-500"
                                      style={{
                                        backgroundColor: 'var(--color-surface)',
                                        borderColor: 'var(--color-border)',
                                        color: 'var(--color-text-primary)',
                                      }}
                                    />
                                    <button
                                      onClick={() => handleSendPollReply(q.id, comm.id)}
                                      className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold cursor-pointer shrink-0"
                                    >
                                      Reply
                                    </button>
                                  </div>
                                )}

                                {/* Nested Counter Rebuttals */}
                                {comm.replies && comm.replies.length > 0 && (
                                  <div className="pl-7 pt-1 space-y-1.5">
                                    {comm.replies.map((rep: any, rIdx: number) => (
                                      <div
                                        key={rep.id || rIdx}
                                        className="p-2 rounded-lg border text-xs flex items-start gap-2"
                                        style={{
                                          backgroundColor: 'var(--color-surface)',
                                          borderColor: 'var(--color-border)',
                                        }}
                                      >
                                        <span className="font-bold shrink-0 text-amber-500 font-mono">
                                          ↳ @{rep.author_username || rep.authorUsername}:
                                        </span>
                                        <span style={{ color: 'var(--color-text-secondary)' }}>
                                          {rep.content || rep.text}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            ))
                          ) : (
                            <div className="text-center py-2 text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>
                              No arguments yet. Be the first to share your perspective!
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              if (!renderedCard) return null;

              return (
                <React.Fragment key={`feed_${item.id || idx}`}>
                  {renderedCard}

                  {/* In-Feed Rotating Sponsored Partner Creative (Every 4 to 5 posts) */}
                  {(idx + 1) % 5 === 0 && (
                    <InFeedSponsorCard 
                      index={idx} 
                      seed={item.id} 
                      category={item.category || item.topic || ''}
                      isTravel={
                        (item.category && item.category.toLowerCase().includes('travel')) ||
                        (item.topic && item.topic.toLowerCase().includes('travel')) ||
                        (item.title && item.title.toLowerCase().includes('hotel'))
                      }
                      isEduTech={
                        (item.category && (item.category.toLowerCase().includes('tech') || item.category.toLowerCase().includes('edu') || item.category.toLowerCase().includes('code') || item.category.toLowerCase().includes('career') || item.category.toLowerCase().includes('ai'))) ||
                        (item.topic && (item.topic.toLowerCase().includes('tech') || item.topic.toLowerCase().includes('edu') || item.topic.toLowerCase().includes('code') || item.topic.toLowerCase().includes('career') || item.topic.toLowerCase().includes('ai'))) ||
                        (item.title && (item.title.toLowerCase().includes('tech') || item.title.toLowerCase().includes('course') || item.title.toLowerCase().includes('learn') || item.title.toLowerCase().includes('python') || item.title.toLowerCase().includes('coding') || item.title.toLowerCase().includes('developer') || item.title.toLowerCase().includes('ai') || item.title.toLowerCase().includes('certificate')))
                      }
                    />
                  )}
                </React.Fragment>
              );
            })
          )}
        </div>
      </div>

      {/* CHALLENGE HOST CONFIRMATION MODAL */}
      {challengeModalTake && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#0A0A0A] border border-red-500/40 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/30 flex items-center justify-center">
                  <Swords className="w-4 h-4 text-red-500" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white font-mono uppercase">1v1 Direct Challenge</h3>
                  <p className="text-[10px] text-neutral-500">Host will be immediately notified</p>
                </div>
              </div>
              <button
                onClick={() => setChallengeModalTake(null)}
                className="text-neutral-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="text-neutral-500">OPPONENT:</span>
                <span className="text-amber-400 font-bold">@{challengeModalTake.authorUsername}</span>
              </div>
              <p className="text-xs text-neutral-300  font-medium leading-relaxed">
                "{challengeModalTake.content}"
              </p>
            </div>

            <div className="text-xs text-neutral-400 space-y-1.5 font-mono">
              <div className="flex items-center gap-2 text-emerald-400 font-bold">
                <span>✓ Direct notification sent to @{challengeModalTake.authorUsername}</span>
              </div>
              <div className="flex items-center gap-2 text-neutral-400">
                <span>✓ Spawns live 1v1 Battle Arena for community votes</span>
              </div>
              <div className="flex items-center gap-2 text-neutral-400">
                <span>✓ Win rewards: +100 FP & Reputation boost</span>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setChallengeModalTake(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-400 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={challenging}
                onClick={async () => {
                  try {
                    setChallenging(true);
                    if (onChallengeHost) {
                      await onChallengeHost(challengeModalTake.authorUsername, challengeModalTake.content);
                    } else {
                      await api.createBattle({
                        opponentUsername: challengeModalTake.authorUsername,
                        topic: challengeModalTake.content,
                        userStance: 'CON',
                        opponentStance: 'PRO',
                      });
                    }
                    setChallengeModalTake(null);
                  } catch (e: any) {
                    console.error('Challenge error:', e);
                  } finally {
                    setChallenging(false);
                  }
                }}
                className="px-5 py-2 rounded-full bg-red-600 hover:bg-red-500 text-white text-xs font-black uppercase font-mono transition-colors shadow-lg cursor-pointer disabled:opacity-50 flex items-center gap-2"
              >
                <Swords className="w-3.5 h-3.5" />
                <span>{challenging ? 'ISSUING...' : 'ISSUE CHALLENGE'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
