import React, { useState } from 'react';
import {
  User,
  Debate,
  Question,
  HotTake,
  Prediction,
  FreakBattle,
  DailyMission,
  Community,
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
} from 'lucide-react';
import { ReactionBar } from '../../components/common/ReactionBar';
import { api } from '../../lib/api';

interface FreakHQViewProps {
  user: User;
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
  onToggleJoinCommunity?: (communityId: string) => void;
  onChallengeHost?: (opponentUsername: string, topic: string) => void;
  onSelectDebate: (id: string) => void;
  onClaimMission: (id: string) => void;
  onOpenCreate: () => void;
  onOpenShare: (title: string, subtitle: string, type: 'DEBATE' | 'VERDICT', data: any) => void;
  setActiveTab: (tab: string) => void;
  onSelectUser?: (username: string) => void;
  onDeletePost?: (postId: string, postType: 'DEBATE' | 'HOT_TAKE' | 'QUESTION') => Promise<void>;
}

export const FreakHQView: React.FC<FreakHQViewProps> = ({
  user,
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

  const levelProgress = Math.min(100, Math.max(15, (user.fp % 500) / 5));
  const activeMission = missions.find(m => !m.claimed) || missions[0];

  // Unify everything into a single chronological feed, sorted latest first
  const unifiedFeed = [
    ...debates.map((d) => ({ ...d, feedItemType: 'DEBATE' as const, sortDate: new Date(d.createdAt).getTime() })),
    ...hotTakes.map((h) => ({ ...h, feedItemType: 'HOT_TAKE' as const, sortDate: new Date(h.createdAt).getTime() })),
    ...questions.map((q) => ({ ...q, feedItemType: 'QUESTION' as const, sortDate: new Date(q.createdAt).getTime() })),
    ...communities.map((c) => ({ ...c, feedItemType: 'TRIBE' as const, sortDate: new Date((c as any).createdAt || 0).getTime() || 1000 })),
  ].sort((a, b) => b.sortDate - a.sortDate);

  // Filter based on active selection
  const filteredFeed = unifiedFeed.filter((item) => {
    if (feedFilter === 'ALL') return true;
    if (feedFilter === 'DEBATES') return item.feedItemType === 'DEBATE';
    if (feedFilter === 'HOT_TAKES') return item.feedItemType === 'HOT_TAKE';
    if (feedFilter === 'POLLS') return item.feedItemType === 'QUESTION';
    if (feedFilter === 'TRIBES') return item.feedItemType === 'TRIBE';
    if (feedFilter === 'MY_TRIBES') {
      if (item.feedItemType === 'DEBATE') return user.followingCommunityIds?.includes((item as Debate).communityId);
      if (item.feedItemType === 'QUESTION') return user.followingCommunityIds?.includes((item as Question).communityId);
      if (item.feedItemType === 'TRIBE') return user.followingCommunityIds?.includes((item as Community).id);
      return true;
    }
    return true;
  });

  return (
    <div className="flex flex-col gap-8 pb-16">
      {/* 1. Header / Level Status Row */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h1
            className="text-3xl sm:text-4xl font-black italic uppercase tracking-tighter"
            style={{ color: 'var(--color-text-primary)' }}
          >
            Freak HQ Feed
          </h1>
          <button
            onClick={onOpenCreate}
            className="px-4 py-2 rounded-full bg-amber-500 hover:bg-amber-400 text-black font-black uppercase text-xs font-mono transition-colors shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>Create Post</span>
          </button>
        </div>

        <div
          className="flex flex-col sm:flex-row gap-6 sm:gap-12 sm:items-end p-6 border rounded-2xl transition-all"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-widest font-bold" style={{ color: 'var(--color-text-muted)' }}>
              Current Level
            </span>
            <span className="text-5xl font-black text-amber-500 font-sans leading-none mt-1">
              {user.level}
            </span>
          </div>

          <div className="flex-1 pb-1">
            <div className="flex justify-between text-xs mb-2 uppercase font-bold tracking-widest" style={{ color: 'var(--color-text-secondary)' }}>
              <span>{user.fp.toLocaleString()} FP</span>
              <span>Top 8% Global</span>
            </div>
            <div
              className="h-3 w-full border rounded-sm p-0.5"
              style={{
                backgroundColor: 'var(--color-bg-primary)',
                borderColor: 'var(--color-border)',
              }}
            >
              <div
                className="h-full bg-amber-500 transition-all duration-500"
                style={{ width: `${levelProgress}%` }}
              />
            </div>
          </div>

          <div className="flex flex-col sm:items-center">
            <span className="text-3xl font-black text-white font-mono leading-none">
              {user.streakDays}
            </span>
            <span className="text-[10px] uppercase text-neutral-500 font-bold tracking-widest mt-1">
              Streak
            </span>
          </div>
        </div>
      </div>

      {/* 2. Grid (Next Mission + Live Battle) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Next Mission Box */}
        <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 p-4 opacity-10 font-black text-6xl italic select-none pointer-events-none text-white">
            MISSION
          </div>
          <div>
            <h3 className="text-[10px] uppercase font-bold tracking-[0.2em] text-amber-500 mb-4 font-sans">
              Next Mission
            </h3>
            <p className="text-lg sm:text-xl font-bold mb-6 text-neutral-200 leading-snug">
              {activeMission?.title || "Defend 2 Opinions in 'AI & Tech' community."}
            </p>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-neutral-800/80">
            <span className="text-sm text-neutral-400 font-mono">
              Reward: +{activeMission?.rewardFp || 75} FP
            </span>
            {activeMission?.isCompleted && !activeMission.claimed ? (
              <button
                onClick={() => onClaimMission(activeMission.id)}
                className="bg-amber-500 text-black px-6 py-2 rounded-full font-black uppercase text-xs hover:bg-amber-400 transition-colors cursor-pointer"
              >
                Claim
              </button>
            ) : (
              <button
                onClick={() => setActiveTab('debates')}
                className="bg-white text-black px-6 py-2 rounded-full font-black uppercase text-xs hover:bg-amber-500 transition-colors cursor-pointer"
              >
                Start
              </button>
            )}
          </div>
        </div>

        {/* Live Battle Box */}
        {liveBattle && (
          <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl flex flex-col justify-between">
            <div>
              <h3 className="text-[10px] uppercase font-bold tracking-[0.2em] text-red-500 mb-4 flex items-center gap-2 font-sans">
                <span className="block w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                Live Battle Arena
              </h3>
              <div className="flex items-center justify-between mt-2 px-4">
                <div className="text-center">
                  <img
                    src={liveBattle.userA.avatar}
                    alt={liveBattle.userA.username}
                    className="w-12 h-12 bg-neutral-800 rounded-full mx-auto mb-2 border border-neutral-700 object-cover"
                  />
                  <div className="text-xs font-bold text-neutral-200">@{liveBattle.userA.username}</div>
                </div>
                <div className="text-2xl italic font-black text-neutral-600">VS</div>
                <div className="text-center">
                  <img
                    src={liveBattle.userB.avatar}
                    alt={liveBattle.userB.username}
                    className="w-12 h-12 bg-neutral-800 rounded-full mx-auto mb-2 border border-neutral-700 object-cover"
                  />
                  <div className="text-xs font-bold text-neutral-200">@{liveBattle.userB.username}</div>
                </div>
              </div>
              <p className="text-xs text-center text-neutral-400 mt-4 px-2 font-medium">
                "{liveBattle.topic}"
              </p>
            </div>
            <button
              onClick={() => setActiveTab('battles')}
              className="w-full mt-4 border border-neutral-700 py-2.5 rounded-lg text-xs font-bold uppercase hover:bg-neutral-800 hover:text-white transition-colors cursor-pointer text-neutral-300"
            >
              Watch & Vote Live
            </button>
          </div>
        )}
      </div>

      {/* 3. Daily Freak Global Question */}
      {dailyQuestion && (
        <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[10px] uppercase font-bold tracking-[0.2em] text-amber-500 font-sans flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              Daily Freak • Global Poll
            </h3>
            <span className="text-xs font-mono text-neutral-400">
              +{(dailyQuestion as any).fpReward} FP • {dailyQuestion.totalVotes.toLocaleString()} Votes
            </span>
          </div>

          <h3 className="text-lg font-bold text-neutral-100">
            {dailyQuestion.title}
          </h3>

          <div className="grid grid-cols-2 gap-3 pt-1">
            {dailyQuestion.authorId === user?.id || dailyQuestion.authorUsername === user?.username ? (
              <div className="col-span-2 py-2.5 px-4 rounded-xl text-center text-xs font-mono text-neutral-500 bg-neutral-950 border border-neutral-800">
                ✍️ You authored this poll ({dailyQuestion.votesYes} YES vs {dailyQuestion.votesNo} NO)
              </div>
            ) : (
              <>
                <button
                  onClick={() => onVoteQuestion(dailyQuestion.id, 'YES')}
                  className={`py-2.5 px-4 rounded-xl text-xs font-bold font-mono uppercase transition-all cursor-pointer ${
                    dailyQuestion.userVote === 'YES'
                      ? 'bg-amber-500 text-black font-black'
                      : 'bg-neutral-950 border border-neutral-800 text-neutral-300 hover:border-amber-500'
                  }`}
                >
                  YES ({dailyQuestion.votesYes})
                </button>
                <button
                  onClick={() => onVoteQuestion(dailyQuestion.id, 'NO')}
                  className={`py-2.5 px-4 rounded-xl text-xs font-bold font-mono uppercase transition-all cursor-pointer ${
                    dailyQuestion.userVote === 'NO'
                      ? 'bg-amber-500 text-black font-black'
                      : 'bg-neutral-950 border border-neutral-800 text-neutral-300 hover:border-amber-500'
                  }`}
                >
                  NO ({dailyQuestion.votesNo})
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* 4. Complete Unified Stream (For You, Debates, Takes, Polls, Tribes) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b pb-3 flex-wrap gap-2" style={{ borderColor: 'var(--color-border)' }}>
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setFeedFilter('ALL')}
              className={`text-xs font-mono font-bold uppercase tracking-wider py-1.5 px-3 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                feedFilter === 'ALL'
                  ? 'text-black bg-amber-500 shadow-sm'
                  : 'hover:opacity-80 border'
              }`}
              style={{
                backgroundColor: feedFilter === 'ALL' ? '#f59e0b' : 'var(--color-surface)',
                borderColor: feedFilter === 'ALL' ? '#f59e0b' : 'var(--color-border)',
                color: feedFilter === 'ALL' ? '#000000' : 'var(--color-text-secondary)',
              }}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>For You (Everything)</span>
            </button>

            <button
              onClick={() => setFeedFilter('HOT_TAKES')}
              className={`text-xs font-mono font-bold uppercase tracking-wider py-1.5 px-3 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                feedFilter === 'HOT_TAKES'
                  ? 'text-black bg-amber-500 shadow-sm'
                  : 'hover:opacity-80 border'
              }`}
              style={{
                backgroundColor: feedFilter === 'HOT_TAKES' ? '#f59e0b' : 'var(--color-surface)',
                borderColor: feedFilter === 'HOT_TAKES' ? '#f59e0b' : 'var(--color-border)',
                color: feedFilter === 'HOT_TAKES' ? '#000000' : 'var(--color-text-secondary)',
              }}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Hot Takes ({hotTakes.length})</span>
            </button>

            <button
              onClick={() => setFeedFilter('DEBATES')}
              className={`text-xs font-mono font-bold uppercase tracking-wider py-1.5 px-3 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                feedFilter === 'DEBATES'
                  ? 'text-black bg-amber-500 shadow-sm'
                  : 'hover:opacity-80 border'
              }`}
              style={{
                backgroundColor: feedFilter === 'DEBATES' ? '#f59e0b' : 'var(--color-surface)',
                borderColor: feedFilter === 'DEBATES' ? '#f59e0b' : 'var(--color-border)',
                color: feedFilter === 'DEBATES' ? '#000000' : 'var(--color-text-secondary)',
              }}
            >
              <Scale className="w-3.5 h-3.5" />
              <span>Debates ({debates.length})</span>
            </button>

            <button
              onClick={() => setFeedFilter('POLLS')}
              className={`text-xs font-mono font-bold uppercase tracking-wider py-1.5 px-3 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                feedFilter === 'POLLS'
                  ? 'text-black bg-amber-500 shadow-sm'
                  : 'hover:opacity-80 border'
              }`}
              style={{
                backgroundColor: feedFilter === 'POLLS' ? '#f59e0b' : 'var(--color-surface)',
                borderColor: feedFilter === 'POLLS' ? '#f59e0b' : 'var(--color-border)',
                color: feedFilter === 'POLLS' ? '#000000' : 'var(--color-text-secondary)',
              }}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Polls ({questions.length})</span>
            </button>

            <button
              onClick={() => setFeedFilter('TRIBES')}
              className={`text-xs font-mono font-bold uppercase tracking-wider py-1.5 px-3 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                feedFilter === 'TRIBES'
                  ? 'text-black bg-amber-500 shadow-sm'
                  : 'hover:opacity-80 border'
              }`}
              style={{
                backgroundColor: feedFilter === 'TRIBES' ? '#f59e0b' : 'var(--color-surface)',
                borderColor: feedFilter === 'TRIBES' ? '#f59e0b' : 'var(--color-border)',
                color: feedFilter === 'TRIBES' ? '#000000' : 'var(--color-text-secondary)',
              }}
            >
              <Users className="w-3.5 h-3.5" />
              <span>New Tribes ({communities.length})</span>
            </button>
          </div>

          <span className="text-[11px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
            {filteredFeed.length} Latest Items
          </span>
        </div>

        {/* FEED STREAM - Chronological & Latest First */}
        <div className="flex flex-col gap-4">
          {filteredFeed.length === 0 ? (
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
            filteredFeed.map((item: any) => {
              /* ---------------- A. DEBATE ITEM ---------------- */
              if (item.feedItemType === 'DEBATE') {
                const deb = item as Debate;
                const total = deb.votesA + deb.votesB || 1;
                const pctA = Math.round((deb.votesA / total) * 100);
                const pctB = Math.round((deb.votesB / total) * 100);
                const isAuthor = deb.authorId === user?.id || deb.authorUsername === user?.username;

                return (
                  <div
                    key={`deb_${deb.id}`}
                    className="p-5 bg-neutral-900/50 border border-neutral-800/90 rounded-2xl hover:border-neutral-700 transition-all space-y-3 shadow-sm"
                  >
                    <div className="flex items-center justify-between text-xs font-mono">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase flex items-center gap-1">
                          <Scale className="w-3 h-3" /> DEBATE
                        </span>
                        <span className="text-neutral-400 font-bold uppercase">{deb.communityName}</span>
                        <span className="text-neutral-600">•</span>
                        <button
                          type="button"
                          onClick={() => onSelectUser?.(deb.authorUsername)}
                          className="text-neutral-400 hover:text-amber-400 transition-colors cursor-pointer"
                        >
                          @{deb.authorUsername}
                        </button>
                      </div>
                      <span className="text-[10px] text-neutral-500">
                        {new Date(deb.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div
                      onClick={() => onSelectDebate(deb.id)}
                      className="cursor-pointer group"
                    >
                      <h4 className="text-base sm:text-lg font-bold text-neutral-100 group-hover:text-amber-400 transition-colors">
                        {deb.title}
                      </h4>
                      {deb.imageUrl && (
                        <div className="mt-2.5 rounded-xl overflow-hidden border border-neutral-800 max-h-80 bg-neutral-950/80 flex items-center justify-center">
                          <img src={deb.imageUrl} alt={deb.title} className="w-full max-h-80 object-contain" />
                        </div>
                      )}
                      <p className="text-xs text-neutral-400 mt-1 leading-relaxed line-clamp-2">
                        {deb.description}
                      </p>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-mono font-bold text-neutral-300">
                        <span className="text-amber-400">{deb.sideA}: {pctA}% ({deb.votesA})</span>
                        <span className="text-neutral-400">{deb.sideB}: {pctB}% ({deb.votesB})</span>
                      </div>
                      <div className="h-2 w-full bg-neutral-950 rounded-full flex overflow-hidden border border-neutral-800">
                        <div className="h-full bg-amber-500 transition-all duration-500" style={{ width: `${pctA}%` }} />
                        <div className="h-full bg-neutral-700 transition-all duration-500" style={{ width: `${pctB}%` }} />
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-1 text-xs">
                      {isAuthor ? (
                        <div className="py-1.5 px-3 rounded-lg text-[11px] font-mono text-neutral-500 bg-neutral-950 border border-neutral-800">
                          ✍️ Your Debate
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <button
                            onClick={() => onVoteDebate(deb.id, 'A')}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-colors cursor-pointer ${
                              deb.userVote === 'A'
                                ? 'bg-amber-500 text-black'
                                : 'bg-neutral-950 border border-neutral-800 text-neutral-300 hover:border-amber-500'
                            }`}
                          >
                            Vote {deb.sideA}
                          </button>
                          <button
                            onClick={() => onVoteDebate(deb.id, 'B')}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-colors cursor-pointer ${
                              deb.userVote === 'B'
                                ? 'bg-amber-500 text-black'
                                : 'bg-neutral-950 border border-neutral-800 text-neutral-300 hover:border-amber-500'
                            }`}
                          >
                            Vote {deb.sideB}
                          </button>
                        </div>
                      )}

                      <div className="flex items-center gap-3 text-neutral-500 font-mono text-xs">
                        <button
                          onClick={() => onSelectDebate(deb.id)}
                          className="flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>{deb.commentsCount} Arena Args</span>
                        </button>
                        <button
                          onClick={() => onOpenShare(deb.title, deb.description, 'DEBATE', { votesA: deb.votesA, votesB: deb.votesB, sideA: deb.sideA, sideB: deb.sideB })}
                          className="hover:text-white transition-colors cursor-pointer"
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
                            className="text-neutral-500 hover:text-rose-400 transition-colors cursor-pointer p-0.5"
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

                return (
                  <div
                    key={`take_${take.id}`}
                    className="p-5 bg-neutral-900/50 border border-neutral-800/90 rounded-2xl hover:border-neutral-700 transition-all space-y-3 shadow-sm"
                  >
                    <div className="flex items-center justify-between text-xs font-mono">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-orange-500/10 text-orange-400 border border-orange-500/20 uppercase flex items-center gap-1">
                          <Flame className="w-3 h-3 text-orange-400" /> HOT TAKE
                        </span>
                        <img
                          src={take.authorAvatar}
                          alt={take.authorUsername}
                          onClick={() => onSelectUser?.(take.authorUsername)}
                          className="w-5 h-5 rounded-full object-cover border border-neutral-700 cursor-pointer hover:border-amber-400 transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => onSelectUser?.(take.authorUsername)}
                          className="font-bold text-white hover:text-amber-400 transition-colors cursor-pointer"
                        >
                          @{take.authorUsername}
                        </button>
                        <span className="text-[10px] text-amber-500">LVL {take.authorLevel}</span>
                        {!isAuthor && (
                          <button
                            onClick={async () => {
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
                            className={`ml-1.5 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase transition-all cursor-pointer ${
                              user?.followingUserIds?.includes(take.authorId)
                                ? 'bg-neutral-800 text-neutral-400 border border-neutral-700 hover:text-red-400'
                                : 'bg-amber-500 hover:bg-amber-400 text-black font-black'
                            }`}
                          >
                            {user?.followingUserIds?.includes(take.authorId) ? 'Following' : '+ Follow'}
                          </button>
                        )}
                      </div>
                      <span className="text-[10px] uppercase text-neutral-500 font-mono">
                        #{take.topic}
                      </span>
                    </div>

                    <p className="text-base font-semibold text-neutral-100 leading-snug">
                      "{take.content}"
                    </p>

                    {take.imageUrl && (
                      <div className="rounded-xl overflow-hidden border border-neutral-800 max-h-80 bg-neutral-950/80 flex items-center justify-center">
                        <img src={take.imageUrl} alt="Attachment" className="w-full max-h-80 object-contain" />
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2 border-t border-neutral-800/80">
                      {isAuthor ? (
                        <div className="py-1.5 px-3 rounded-lg text-[11px] font-mono text-neutral-500 bg-neutral-950 border border-neutral-800">
                          ✍️ Your Hot Take ({take.reactions.agree} Agree • {take.reactions.disagree} Disagree)
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => onReactHotTake(take.id, 'AGREE')}
                            className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
                              take.userReaction === 'AGREE'
                                ? 'bg-amber-500 text-black'
                                : 'bg-neutral-950 border border-neutral-800 text-neutral-400 hover:text-white'
                            }`}
                          >
                            🔥 AGREE ({take.reactions.agree})
                          </button>
                          <button
                            onClick={() => onReactHotTake(take.id, 'MAYBE')}
                            className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
                              take.userReaction === 'MAYBE'
                                ? 'bg-amber-500 text-black'
                                : 'bg-neutral-950 border border-neutral-800 text-neutral-400 hover:text-white'
                            }`}
                          >
                            🤔 MAYBE ({take.reactions.maybe})
                          </button>
                          <button
                            onClick={() => onReactHotTake(take.id, 'DISAGREE')}
                            className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
                              take.userReaction === 'DISAGREE'
                                ? 'bg-amber-500 text-black'
                                : 'bg-neutral-950 border border-neutral-800 text-neutral-400 hover:text-white'
                            }`}
                          >
                            💀 DISAGREE ({take.reactions.disagree})
                          </button>
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        {!isAuthor && (
                          <button
                            onClick={() => setChallengeModalTake(take)}
                            className="flex items-center gap-1.5 py-1 px-2.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-mono font-bold transition-all cursor-pointer shadow-sm hover:scale-[1.02]"
                            title="Directly challenge host to a 1v1 Arena Battle"
                          >
                            <Swords className="w-3.5 h-3.5" />
                            <span>Challenge Host</span>
                          </button>
                        )}

                        <button
                          onClick={() => onOpenShare(take.content, `Hot Take by @${take.authorUsername}`, 'DEBATE', { votesA: take.reactions.agree, votesB: take.reactions.disagree, sideA: 'AGREE', sideB: 'DISAGREE' })}
                          className="text-neutral-500 hover:text-white transition-colors cursor-pointer p-1"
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
                            className="text-neutral-500 hover:text-rose-400 transition-colors cursor-pointer p-1"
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
                const isAuthor = q.authorId === user?.id || q.authorUsername === user?.username;

                return (
                  <div
                    key={`q_${q.id}`}
                    className="p-5 bg-neutral-900/50 border border-neutral-800/90 rounded-2xl hover:border-neutral-700 transition-all space-y-3 shadow-sm"
                  >
                    <div className="flex items-center justify-between text-xs font-mono">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 uppercase flex items-center gap-1">
                          <HelpCircle className="w-3 h-3 text-cyan-400" /> POLL
                        </span>
                        <span className="text-neutral-400 font-bold uppercase">{q.communityName}</span>
                        <span className="text-neutral-600">•</span>
                        <button
                          type="button"
                          onClick={() => onSelectUser?.(q.authorUsername)}
                          className="text-neutral-400 hover:text-cyan-400 transition-colors cursor-pointer"
                        >
                          @{q.authorUsername}
                        </button>
                      </div>
                      <span className="text-[10px] text-neutral-500">
                        {q.totalVotes.toLocaleString()} Votes
                      </span>
                    </div>

                    <h4 className="text-base sm:text-lg font-bold text-neutral-100">
                      {q.title}
                    </h4>

                    {q.imageUrl && (
                      <div className="rounded-xl overflow-hidden border border-neutral-800 max-h-80 bg-neutral-950/80 flex items-center justify-center">
                        <img src={q.imageUrl} alt="Poll Attachment" className="w-full max-h-80 object-contain" />
                      </div>
                    )}

                    {/* Poll Meter */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-mono font-bold text-neutral-300">
                        <span className="text-amber-400">YES: {pctYes}% ({q.votesYes})</span>
                        <span className="text-neutral-400">NO: {pctNo}% ({q.votesNo})</span>
                      </div>
                      <div className="h-2 rounded-full bg-neutral-950 flex overflow-hidden border border-neutral-800">
                        <div className="h-full bg-amber-500 transition-all duration-500" style={{ width: `${pctYes}%` }} />
                        <div className="h-full bg-neutral-700 transition-all duration-500" style={{ width: `${pctNo}%` }} />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      {isAuthor ? (
                        <div className="py-1.5 px-3 rounded-lg text-[11px] font-mono text-neutral-500 bg-neutral-950 border border-neutral-800">
                          ✍️ Your Poll ({q.votesYes} YES • {q.votesNo} NO)
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-2 w-full sm:w-auto">
                          <button
                            onClick={() => onVoteQuestion(q.id, 'YES')}
                            className={`py-1.5 px-4 rounded-lg text-xs font-mono font-bold uppercase transition-colors cursor-pointer ${
                              q.userVote === 'YES'
                                ? 'bg-amber-500 text-black'
                                : 'bg-neutral-950 border border-neutral-800 text-neutral-300 hover:border-amber-500'
                            }`}
                          >
                            YES ({q.votesYes})
                          </button>
                          <button
                            onClick={() => onVoteQuestion(q.id, 'NO')}
                            className={`py-1.5 px-4 rounded-lg text-xs font-mono font-bold uppercase transition-colors cursor-pointer ${
                              q.userVote === 'NO'
                                ? 'bg-amber-500 text-black'
                                : 'bg-neutral-950 border border-neutral-800 text-neutral-300 hover:border-amber-500'
                            }`}
                          >
                            NO ({q.votesNo})
                          </button>
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onOpenShare(q.title, 'FeelFreak Quick Poll', 'DEBATE', { votesA: q.votesYes, votesB: q.votesNo, sideA: 'YES', sideB: 'NO' })}
                          className="text-neutral-500 hover:text-white transition-colors cursor-pointer p-1"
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
                            className="text-neutral-500 hover:text-rose-400 transition-colors cursor-pointer p-1"
                            title="Delete your question/poll"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              }

              /* ---------------- D. TRIBE SPOTLIGHT ITEM ---------------- */
              if (item.feedItemType === 'TRIBE') {
                const comm = item as Community;
                const isJoined = user.followingCommunityIds?.includes(comm.id);

                return (
                  <div
                    key={`comm_${comm.id}`}
                    className="p-5 bg-gradient-to-r from-neutral-900/70 to-neutral-950 border border-neutral-800/90 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-2xl">
                        {comm.icon || '⚔️'}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 uppercase font-mono">
                            TRIBE
                          </span>
                          <h4 className="text-base font-bold text-white">{comm.name}</h4>
                        </div>
                        <p className="text-xs text-neutral-400 mt-1 max-w-md line-clamp-1">
                          {comm.description}
                        </p>
                        <span className="text-[10px] font-mono text-neutral-500 mt-1 block">
                          {(comm.memberCount || 0).toLocaleString()} Freaks Active
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => onToggleJoinCommunity && onToggleJoinCommunity(comm.id)}
                      className={`px-5 py-2 rounded-xl text-xs font-mono font-bold uppercase transition-all cursor-pointer shrink-0 flex items-center gap-1.5 ${
                        isJoined
                          ? 'bg-neutral-800 text-neutral-300 border border-neutral-700 hover:border-red-500 hover:text-red-400'
                          : 'bg-white text-black hover:bg-amber-500 shadow'
                      }`}
                    >
                      {isJoined ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Joined</span>
                        </>
                      ) : (
                        <span>Join Tribe</span>
                      )}
                    </button>
                  </div>
                );
              }

              return null;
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
              <p className="text-xs text-neutral-300 italic font-medium leading-relaxed">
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
