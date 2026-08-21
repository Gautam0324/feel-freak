import React, { useState, useEffect } from 'react';
import { User, Debate, HotTake, Question } from '../../types';
import { api } from '../../lib/api';
import {
  X,
  UserPlus,
  UserCheck,
  Award,
  Flame,
  Swords,
  HelpCircle,
  Trophy,
  Share2,
  Calendar,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  Grid,
  List,
  Loader2
} from 'lucide-react';

interface UserProfileModalProps {
  username: string;
  currentUser: User | null;
  onClose: () => void;
  debates: Debate[];
  hotTakes: HotTake[];
  questions?: Question[];
  onSelectDebate?: (id: string) => void;
  onChallengeUser?: (opponentUsername: string, topic: string) => void;
  onFollowToggle?: (targetUserId: string, isNowFollowing: boolean) => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  username,
  currentUser,
  onClose,
  debates,
  hotTakes,
  questions = [],
  onSelectDebate,
  onChallengeUser,
  onFollowToggle,
}) => {
  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'POSTS' | 'DEBATES' | 'TAKES' | 'ACHIEVEMENTS'>('POSTS');
  const [following, setFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setLoading(true);
        const res = await api.getUserProfile(username);
        if (res?.user) {
          setProfileUser(res.user);
          if (currentUser?.followingUserIds?.includes(res.user.id)) {
            setFollowing(true);
          }
        }
      } catch (err) {
        console.error('Failed to load profile user:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [username, currentUser]);

  const handleFollow = async () => {
    if (!profileUser || !currentUser) return;
    try {
      setFollowLoading(true);
      const res = await api.toggleFollowUser(profileUser.id);
      setFollowing(res.isFollowing);
      if (onFollowToggle) {
        onFollowToggle(profileUser.id, res.isFollowing);
      }
    } catch (err) {
      console.error('Follow action failed:', err);
    } finally {
      setFollowLoading(false);
    }
  };

  const isSelf = currentUser?.username === username || (profileUser && currentUser?.id === profileUser.id);

  // User's authored content
  const userDebates = debates.filter((d) => d.authorUsername === username || d.authorId === profileUser?.id);
  const userHotTakes = hotTakes.filter((h) => h.authorUsername === username || h.authorId === profileUser?.id);
  const userQuestions = questions.filter((q) => q.authorUsername === username || q.authorId === profileUser?.id);

  const allPosts = [
    ...userDebates.map(d => ({ ...d, postType: 'DEBATE' })),
    ...userHotTakes.map(h => ({ ...h, postType: 'HOT_TAKE' })),
    ...userQuestions.map(q => ({ ...q, postType: 'QUESTION' })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 lg:p-6 animate-fade-scale overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        className="relative bg-[#0d0f17]/95 border border-white/10 rounded-3xl w-full lg:w-[65%] max-w-4xl shadow-[0_24px_70px_rgba(0,0,0,0.8),0_0_50px_rgba(245,158,11,0.08)] overflow-hidden my-auto backdrop-filter backdrop-blur-xl"
      >
        {/* Banner Cover (LinkedIn / Instagram Style) */}
        <div className="relative h-36 sm:h-48 w-full bg-gradient-to-r from-amber-600/30 via-purple-600/20 to-cyan-600/30 overflow-hidden border-b border-white/10">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/20 via-transparent to-black/80" />
          
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-black/60 hover:bg-black text-neutral-300 hover:text-white flex items-center justify-center border border-white/10 transition-all cursor-pointer shadow-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Profile Info Header */}
        <div className="px-6 sm:px-8 pb-4 relative">
          {/* Floating Avatar & Follow/Challenge Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 -mt-16 sm:-mt-20 mb-4">
            <div className="relative group">
              <img
                src={profileUser?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${username}`}
                alt={username}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border-4 border-[#0d0f17] bg-neutral-950 shadow-2xl"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" fill="%23f59e0b"/><text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" font-family="monospace" font-weight="black" font-size="36" fill="%23000000">${(username[0] || 'F').toUpperCase()}</text></svg>`;
                }}
              />
              <span className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-[#0d0f17] shadow" title="Active on FeelFreak" />
            </div>

            {/* Actions: Follow / 1v1 Challenge */}
            {!isSelf && profileUser && (
              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <button
                  onClick={handleFollow}
                  disabled={followLoading}
                  className={`flex-1 sm:flex-initial px-5 py-2 rounded-xl text-xs font-bold font-mono transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md ${
                    following
                      ? 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700'
                      : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-black font-black'
                  }`}
                >
                  {followLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : following ? (
                    <>
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Following</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Follow</span>
                    </>
                  )}
                </button>

                {onChallengeUser && (
                  <button
                    onClick={() => {
                      onChallengeUser(profileUser.username, 'Open Challenge');
                      onClose();
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-bold font-mono bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Swords className="w-3.5 h-3.5" />
                    <span>1v1 Battle</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* User Details */}
          {loading ? (
            <div className="py-8 text-center text-xs text-neutral-500 font-mono animate-pulse">
              Loading @{username} profile telemetry...
            </div>
          ) : profileUser ? (
            <div className="space-y-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                    {profileUser.displayName || profileUser.username}
                  </h1>
                  <span className="text-xs font-mono text-neutral-400">
                    @{profileUser.username}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-amber-500/15 text-amber-400 border border-amber-500/30">
                    {profileUser.title || `Level ${profileUser.level || 1} Freak`}
                  </span>
                  {profileUser.role === 'CAPTAIN' && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-purple-500/15 text-purple-400 border border-purple-500/30">
                      Tribe Captain
                    </span>
                  )}
                </div>

                <p className="text-xs text-neutral-300 mt-2 leading-relaxed max-w-2xl">
                  {profileUser.bio || "Debater, idea tester, and high-conviction thinker."}
                </p>
              </div>

              {/* Stats Bar (Followers, Following, FP, Debates Won) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5">
                  <span className="text-[10px] font-mono text-neutral-400 uppercase block">Followers</span>
                  <span className="text-base font-black font-mono text-white">
                    {profileUser.followersCount || profileUser.followerIds?.length || 0}
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5">
                  <span className="text-[10px] font-mono text-neutral-400 uppercase block">Following</span>
                  <span className="text-base font-black font-mono text-white">
                    {profileUser.followingCount || profileUser.followingUserIds?.length || 0}
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5">
                  <span className="text-[10px] font-mono text-neutral-400 uppercase block">Reputation (FP)</span>
                  <span className="text-base font-black font-mono text-amber-400">
                    {(profileUser.fp || 0).toLocaleString()} FP
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5">
                  <span className="text-[10px] font-mono text-neutral-400 uppercase block">Debates Won</span>
                  <span className="text-base font-black font-mono text-emerald-400">
                    {profileUser.stats?.debatesWon || 0}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-rose-400 font-mono">
              User @{username} not found.
            </div>
          )}
        </div>

        {/* Sub-tabs Navigation */}
        <div className="px-6 sm:px-8 border-b border-white/[0.08] flex items-center gap-4 bg-black/30">
          {[
            { id: 'POSTS', label: `All Activity (${allPosts.length})` },
            { id: 'DEBATES', label: `Debates (${userDebates.length})` },
            { id: 'TAKES', label: `Hot Takes (${userHotTakes.length})` },
            { id: 'ACHIEVEMENTS', label: 'Badges & Stats' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-3 text-xs font-mono font-bold transition-all border-b-2 cursor-pointer ${
                activeTab === tab.id
                  ? 'border-amber-400 text-white'
                  : 'border-transparent text-neutral-400 hover:text-neutral-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Contents Area */}
        <div className="p-6 sm:px-8 max-h-[42vh] overflow-y-auto custom-scrollbar space-y-3">
          {activeTab === 'POSTS' || activeTab === 'DEBATES' || activeTab === 'TAKES' ? (
            (() => {
              const displayList = activeTab === 'DEBATES' 
                ? userDebates 
                : activeTab === 'TAKES' 
                ? userHotTakes 
                : allPosts;

              if (displayList.length === 0) {
                return (
                  <div className="py-12 text-center text-neutral-500 font-mono text-xs">
                    No posts shared yet by @{username}.
                  </div>
                );
              }

              return displayList.map((item: any) => (
                <div
                  key={item.id}
                  onClick={() => {
                    if (item.postType === 'DEBATE' || item.sideA) {
                      onSelectDebate?.(item.id);
                      onClose();
                    }
                  }}
                  className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-amber-500/40 transition-all space-y-2 cursor-pointer group"
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-white/[0.05] text-amber-400 border border-white/5">
                        {item.category || item.topic || 'General'}
                      </span>
                      <span className="text-neutral-500 text-[10px]">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <span className="text-[10px] text-neutral-500 uppercase font-mono">
                      {item.sideA ? '⚔️ DEBATE' : item.votesYes !== undefined ? '📊 POLL' : '🔥 HOT TAKE'}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-neutral-100 group-hover:text-amber-400 transition-colors">
                    {item.title || item.content}
                  </h4>

                  {item.description && (
                    <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </div>
              ));
            })()
          ) : activeTab === 'ACHIEVEMENTS' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { name: 'First Blood', desc: 'Participated in first arena clash', icon: '⚔️', earned: true },
                { name: 'Consensus Shifter', desc: 'Authored a debate with 50+ votes', icon: '⚡', earned: (profileUser?.stats?.debatesParticipated || 0) > 0 },
                { name: 'Hot Streaker', desc: 'Maintained a 7-day streak', icon: '🔥', earned: (profileUser?.streakDays || 0) >= 7 },
                { name: 'Grand Oracle', desc: 'High prediction accuracy', icon: '🔮', earned: (profileUser?.stats?.predictionsCorrect || 0) > 0 },
              ].map((badge) => (
                <div
                  key={badge.name}
                  className={`p-3.5 rounded-2xl border flex items-center gap-3 ${
                    badge.earned
                      ? 'bg-amber-500/[0.04] border-amber-500/30'
                      : 'bg-white/[0.02] border-white/5 opacity-50'
                  }`}
                >
                  <span className="text-2xl">{badge.icon}</span>
                  <div>
                    <span className="text-xs font-bold text-white block">{badge.name}</span>
                    <span className="text-[10px] text-neutral-400">{badge.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
