import React, { useState } from 'react';
import {
  User,
  Debate,
  Question,
  HotTake,
  Prediction,
  FreakBattle,
  DailyMission,
} from '../../types';
import {
  Share2,
  MessageSquare,
  Zap,
  ArrowRight,
} from 'lucide-react';

interface FreakHQViewProps {
  user: User;
  debates: Debate[];
  questions: Question[];
  hotTakes: HotTake[];
  predictions: Prediction[];
  dailyQuestion?: Question;
  liveBattle?: FreakBattle;
  missions: DailyMission[];
  onVoteDebate: (debateId: string, side: 'A' | 'B') => void;
  onVoteQuestion: (questionId: string, vote: 'YES' | 'NO') => void;
  onReactHotTake: (takeId: string, reaction: 'AGREE' | 'MAYBE' | 'DISAGREE') => void;
  onSelectDebate: (id: string) => void;
  onClaimMission: (id: string) => void;
  onOpenCreate: () => void;
  onOpenShare: (title: string, subtitle: string, type: 'DEBATE' | 'VERDICT', data: any) => void;
  setActiveTab: (tab: string) => void;
}

export const FreakHQView: React.FC<FreakHQViewProps> = ({
  user,
  debates,
  questions,
  hotTakes,
  predictions,
  dailyQuestion,
  liveBattle,
  missions,
  onVoteDebate,
  onVoteQuestion,
  onReactHotTake,
  onSelectDebate,
  onClaimMission,
  onOpenCreate,
  onOpenShare,
  setActiveTab,
}) => {
  const [feedFilter, setFeedFilter] = useState<'FOR_YOU' | 'DEBATES' | 'HOT_TAKES' | 'PREDICTIONS'>('FOR_YOU');

  const levelProgress = Math.min(100, Math.max(15, (user.fp % 500) / 5));
  const activeMission = missions.find(m => !m.claimed) || missions[0];

  return (
    <div className="flex flex-col gap-8 pb-12">
      {/* 1. Header / Level Status Row */}
      <div>
        <h1 className="text-3xl sm:text-4xl font-black italic uppercase tracking-tighter text-white mb-4">
          Your Freak HQ
        </h1>
        <div className="flex flex-col sm:flex-row gap-6 sm:gap-12 sm:items-end p-6 bg-neutral-900/40 border border-neutral-800 rounded-2xl">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold">
              Current Level
            </span>
            <span className="text-5xl font-black text-amber-500 font-sans leading-none mt-1">
              {user.level}
            </span>
          </div>

          <div className="flex-1 pb-1">
            <div className="flex justify-between text-xs mb-2 uppercase font-bold tracking-widest text-neutral-400">
              <span>{user.fp.toLocaleString()} FP</span>
              <span>Top 8% Global</span>
            </div>
            <div className="h-3 w-full bg-neutral-900 border border-neutral-800 rounded-sm p-0.5">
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
                Live Battle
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
              Watch & Vote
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
          </div>
        </div>
      )}

      {/* 4. Stream & Debates Section */}
      <div>
        <div className="flex items-center justify-between mb-4 border-b border-neutral-800 pb-2 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setFeedFilter('FOR_YOU')}
              className={`text-[10px] uppercase font-bold tracking-[0.2em] py-1 px-2.5 rounded-lg transition-colors cursor-pointer ${
                feedFilter === 'FOR_YOU' ? 'text-amber-500 bg-neutral-900' : 'text-neutral-500 hover:text-neutral-300'
              }`}
            >
              For You
            </button>
            <button
              onClick={() => setFeedFilter('DEBATES')}
              className={`text-[10px] uppercase font-bold tracking-[0.2em] py-1 px-2.5 rounded-lg transition-colors cursor-pointer ${
                feedFilter === 'DEBATES' ? 'text-amber-500 bg-neutral-900' : 'text-neutral-500 hover:text-neutral-300'
              }`}
            >
              My Tribes ({user.followingCommunityIds?.length || 0})
            </button>
            <button
              onClick={() => setFeedFilter('HOT_TAKES')}
              className={`text-[10px] uppercase font-bold tracking-[0.2em] py-1 px-2.5 rounded-lg transition-colors cursor-pointer ${
                feedFilter === 'HOT_TAKES' ? 'text-amber-500 bg-neutral-900' : 'text-neutral-500 hover:text-neutral-300'
              }`}
            >
              Hot Takes
            </button>
          </div>

          <button
            onClick={onOpenCreate}
            className="text-xs font-bold text-amber-500 hover:text-amber-400 font-mono cursor-pointer"
          >
            + Post Debate
          </button>
        </div>

        {/* Hot Debates Minimal High-Contrast List */}
        {(feedFilter === 'FOR_YOU' || feedFilter === 'DEBATES') && (
          <div className="flex flex-col gap-3">
            {(() => {
              const displayedDebates = feedFilter === 'DEBATES'
                ? debates.filter(d => user.followingCommunityIds?.includes(d.communityId))
                : [...debates].sort((a, b) => {
                    const aFollowed = user.followingCommunityIds?.includes(a.communityId) ? 1 : 0;
                    const bFollowed = user.followingCommunityIds?.includes(b.communityId) ? 1 : 0;
                    return bFollowed - aFollowed;
                  });

              if (displayedDebates.length === 0) {
                return (
                  <div className="p-8 bg-neutral-900/30 border border-dashed border-neutral-800 rounded-2xl text-center">
                    <p className="text-sm text-neutral-400">No debates found for your selected tribes yet.</p>
                    <button
                      onClick={() => setActiveTab('communities')}
                      className="mt-3 px-4 py-1.5 bg-amber-500 text-black rounded-lg text-xs font-bold font-mono uppercase hover:bg-amber-400 transition-colors cursor-pointer"
                    >
                      Explore & Join Tribes
                    </button>
                  </div>
                );
              }

              return displayedDebates.map((deb) => {
                const total = deb.votesA + deb.votesB || 1;
                const pctA = Math.round((deb.votesA / total) * 100);
                const pctB = Math.round((deb.votesB / total) * 100);
                const isMyTribe = user.followingCommunityIds?.includes(deb.communityId);

              return (
                <div
                  key={deb.id}
                  className="p-5 bg-neutral-900/40 border border-neutral-800/80 rounded-xl hover:bg-neutral-900/70 transition-all space-y-3"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div
                      onClick={() => onSelectDebate(deb.id)}
                      className="cursor-pointer group flex-1"
                    >
                      <span className="text-[10px] text-amber-400 font-bold uppercase mb-1 block tracking-wider font-mono">
                        {deb.communityName}
                      </span>
                      <h4 className="text-base font-bold text-neutral-100 group-hover:text-amber-400 transition-colors">
                        {deb.title}
                      </h4>
                      {deb.imageUrl && (
                        <div className="mt-2.5 rounded-xl overflow-hidden border border-neutral-800 max-h-80 bg-neutral-950/80 flex items-center justify-center">
                          <img src={deb.imageUrl} alt={deb.title} className="w-full max-h-80 object-contain" />
                        </div>
                      )}
                      <p className="text-xs text-neutral-400 mt-1 line-clamp-2">
                        {deb.description}
                      </p>
                    </div>

                    <div className="text-right shrink-0 font-mono">
                      <div className="text-lg font-black text-white leading-none">
                        {(deb.totalVotes / 1000 >= 1 ? `${(deb.totalVotes / 1000).toFixed(1)}k` : deb.totalVotes)}
                      </div>
                      <div className="text-[10px] uppercase text-neutral-500 mt-1">Votes</div>
                    </div>
                  </div>

                  {/* Vote Bars */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-mono font-bold text-neutral-400">
                      <span className="text-neutral-200">{deb.sideA}: {pctA}%</span>
                      <span className="text-neutral-200">{deb.sideB}: {pctB}%</span>
                    </div>
                    <div className="h-2 w-full bg-neutral-950 rounded-full flex overflow-hidden border border-neutral-800">
                      <div className="h-full bg-amber-500" style={{ width: `${pctA}%` }} />
                      <div className="h-full bg-neutral-700" style={{ width: `${pctB}%` }} />
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-1 text-xs">
                    <div className="flex gap-2">
                      <button
                        onClick={() => onVoteDebate(deb.id, 'A')}
                        className={`px-3 py-1 rounded-md text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                          deb.userVote === 'A'
                            ? 'bg-amber-500 text-black'
                            : 'bg-neutral-900 border border-neutral-800 text-neutral-300 hover:border-amber-500'
                        }`}
                      >
                        {deb.sideA}
                      </button>
                      <button
                        onClick={() => onVoteDebate(deb.id, 'B')}
                        className={`px-3 py-1 rounded-md text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                          deb.userVote === 'B'
                            ? 'bg-amber-500 text-black'
                            : 'bg-neutral-900 border border-neutral-800 text-neutral-300 hover:border-amber-500'
                        }`}
                      >
                        {deb.sideB}
                      </button>
                    </div>

                    <div className="flex items-center gap-3 text-neutral-500">
                      <button
                        onClick={() => onSelectDebate(deb.id)}
                        className="flex items-center gap-1 hover:text-white transition-colors cursor-pointer font-mono text-[11px]"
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
            });
          })()}
        </div>
      )}

        {/* Hot Takes Stream */}
        {feedFilter === 'HOT_TAKES' && (
          <div className="flex flex-col gap-3">
            {hotTakes.map((take) => (
              <div
                key={take.id}
                className="p-5 bg-neutral-900/40 border border-neutral-800/80 rounded-xl space-y-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <img
                      src={take.authorAvatar}
                      alt={take.authorUsername}
                      className="w-7 h-7 rounded-full object-cover border border-neutral-700"
                    />
                    <span className="font-bold text-white">@{take.authorUsername}</span>
                    <span className="text-[10px] text-amber-500 font-mono">LVL {take.authorLevel}</span>
                  </div>
                  <span className="text-[10px] uppercase font-mono text-neutral-500">
                    #{take.topic}
                  </span>
                </div>

                <p className="text-sm font-semibold text-neutral-200">
                  "{take.content}"
                </p>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => onReactHotTake(take.id, 'AGREE')}
                    className={`px-3 py-1 rounded-md text-xs font-mono font-bold transition-colors cursor-pointer ${
                      take.userReaction === 'AGREE'
                        ? 'bg-amber-500 text-black'
                        : 'bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    🔥 AGREE ({take.reactions.agree})
                  </button>
                  <button
                    onClick={() => onReactHotTake(take.id, 'MAYBE')}
                    className={`px-3 py-1 rounded-md text-xs font-mono font-bold transition-colors cursor-pointer ${
                      take.userReaction === 'MAYBE'
                        ? 'bg-amber-500 text-black'
                        : 'bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    🤔 MAYBE ({take.reactions.maybe})
                  </button>
                  <button
                    onClick={() => onReactHotTake(take.id, 'DISAGREE')}
                    className={`px-3 py-1 rounded-md text-xs font-mono font-bold transition-colors cursor-pointer ${
                      take.userReaction === 'DISAGREE'
                        ? 'bg-amber-500 text-black'
                        : 'bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    💀 DISAGREE ({take.reactions.disagree})
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
