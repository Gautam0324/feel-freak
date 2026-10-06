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
  const [activeTab, setActiveTab] = useState<'POSTS' | 'POLLS' | 'DEBATES' | 'TAKES' | 'ACHIEVEMENTS'>('POSTS');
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

  const isSelf = 
    currentUser?.username?.toLowerCase() === username.toLowerCase().replace(/^@/, '') || 
    (profileUser && currentUser?.id === profileUser.id);

  const cleanUsername = username.toLowerCase().replace(/^@/, '');
  const profileId = profileUser?.id;

  // User's authored content with robust author matching
  const userDebates = debates.filter((d) => 
    d.authorUsername?.toLowerCase().replace(/^@/, '') === cleanUsername || 
    (profileId && d.authorId === profileId)
  );
  const userHotTakes = hotTakes.filter((h) => 
    h.authorUsername?.toLowerCase().replace(/^@/, '') === cleanUsername || 
    (profileId && h.authorId === profileId)
  );
  const userQuestions = questions.filter((q) => 
    q.authorUsername?.toLowerCase().replace(/^@/, '') === cleanUsername || 
    (profileId && q.authorId === profileId)
  );

  const allPosts = [
    ...userDebates.map(d => ({ ...d, postType: 'DEBATE' })),
    ...userHotTakes.map(h => ({ ...h, postType: 'HOT_TAKE' })),
    ...userQuestions.map(q => ({ ...q, postType: 'QUESTION' })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 lg:p-6 animate-fade-scale overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="relative border rounded-3xl w-full lg:w-[65%] max-w-4xl shadow-2xl overflow-hidden my-auto backdrop-filter backdrop-blur-xl"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        {/* Banner Cover */}
        <div className="relative h-36 sm:h-48 w-full bg-gradient-to-r from-amber-500/20 via-orange-500/20 to-purple-500/20 overflow-hidden border-b" style={{ borderColor: 'var(--color-border)' }}>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-black/30" />

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full border transition-all cursor-pointer shadow-md flex items-center justify-center"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-primary)',
            }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Profile Info Header */}
        <div className="px-6 sm:px-8 pb-4 relative">
          {/* Floating Avatar & Follow/Challenge Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 -mt-16 sm:-mt-20 mb-4">
            <div className="relative group shrink-0">
              <div className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1 transition-all duration-300 ${(profileUser?.level ?? 1) >= 50
                  ? 'bg-gradient-to-tr from-amber-400 via-rose-500 to-purple-600 shadow-2xl shadow-purple-600/50 ring-2 ring-purple-400 animate-pulse'
                  : (profileUser?.level ?? 1) >= 25
                    ? 'bg-gradient-to-tr from-cyan-400 via-blue-200 to-fuchsia-500 shadow-2xl shadow-cyan-500/40 ring-2 ring-cyan-400 animate-pulse'
                    : (profileUser?.level ?? 1) >= 12
                      ? 'bg-gradient-to-tr from-amber-500 via-yellow-200 to-amber-600 shadow-xl shadow-amber-500/40 ring-1 ring-amber-400'
                      : (profileUser?.level ?? 1) >= 5
                        ? 'bg-gradient-to-tr from-slate-300 via-zinc-100 to-slate-400 shadow-lg shadow-slate-400/30'
                        : 'bg-gradient-to-tr from-amber-800 via-amber-700 to-stone-700 shadow-md'
                }`}>
                <div className="w-full h-full rounded-full bg-[#0b0c16] overflow-hidden">
                  <img
                    src={profileUser?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${username}`}
                    alt={username}
                    className="w-full h-full object-cover rounded-full"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" fill="%23f59e0b"/><text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" font-family="monospace" font-weight="black" font-size="36" fill="%23000000">${(username[0] || 'F').toUpperCase()}</text></svg>`;
                    }}
                  />
                </div>
              </div>
              <span className={`absolute bottom-0 right-0 px-2 py-0.5 rounded-full font-mono font-black text-[10px] shadow-lg border ${(profileUser?.level ?? 1) >= 50
                  ? 'bg-gradient-to-r from-rose-500 to-purple-600 text-white border-purple-300'
                  : (profileUser?.level ?? 1) >= 25
                    ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-black border-cyan-200 font-black'
                    : (profileUser?.level ?? 1) >= 12
                      ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-black border-yellow-300 font-black'
                      : (profileUser?.level ?? 1) >= 5
                        ? 'bg-slate-200 text-slate-900 border-slate-300 font-black'
                        : 'bg-amber-800 text-amber-100 border-amber-900'
                }`}>
                LVL {profileUser?.level || 1}
              </span>
            </div>

            {/* Actions: Follow / 1v1 Challenge */}
            {!isSelf && profileUser && (
              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <button
                  onClick={handleFollow}
                  disabled={followLoading}
                  className={`flex-1 sm:flex-initial px-5 py-2 rounded-xl text-xs font-bold font-mono transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md ${following
                      ? 'border'
                      : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-black font-black'
                    }`}
                  style={following ? {
                    backgroundColor: 'var(--color-surface-secondary)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-primary)',
                  } : {}}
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
                    className="px-4 py-2 rounded-xl text-xs font-bold font-mono bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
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
            <div className="py-8 text-center text-xs font-mono animate-pulse" style={{ color: 'var(--color-text-muted)' }}>
              Loading @{username} profile telemetry...
            </div>
          ) : profileUser ? (
            <div className="space-y-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-black tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
                    {profileUser.displayName || profileUser.username}
                  </h1>
                  <span className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>
                    @{profileUser.username}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-amber-500/15 text-amber-500 border border-amber-500/30">
                    {profileUser.title || `Level ${profileUser.level || 1} Freak`}
                  </span>
                  {profileUser.role === 'CAPTAIN' && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-purple-500/15 text-purple-500 border border-purple-500/30">
                      Tribe Captain
                    </span>
                  )}
                </div>

                <p className="text-xs mt-2 leading-relaxed max-w-2xl" style={{ color: 'var(--color-text-secondary)' }}>
                  {profileUser.bio || "Debater, idea tester, and high-conviction thinker."}
                </p>
              </div>

              {/* Stats Bar (Followers, Following, FP, Reputation) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                <div className="p-3 rounded-2xl border" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}>
                  <span className="text-[10px] font-mono uppercase block" style={{ color: 'var(--color-text-muted)' }}>Followers</span>
                  <span className="text-base font-black font-mono" style={{ color: 'var(--color-text-primary)' }}>
                    {profileUser.followersCount || profileUser.followerIds?.length || 0}
                  </span>
                </div>
                <div className="p-3 rounded-2xl border" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}>
                  <span className="text-[10px] font-mono uppercase block" style={{ color: 'var(--color-text-muted)' }}>Following</span>
                  <span className="text-base font-black font-mono" style={{ color: 'var(--color-text-primary)' }}>
                    {profileUser.followingCount || profileUser.followingUserIds?.length || 0}
                  </span>
                </div>
                <div className="p-3 rounded-2xl border" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}>
                  <span className="text-[10px] font-mono uppercase block text-amber-500 font-bold">FREAK POINTS (FP)</span>
                  <span className="text-base font-black font-mono text-amber-400">
                    {(profileUser.fp || 0).toLocaleString()} <span className="text-[10px] text-neutral-400">FP</span>
                  </span>
                </div>
                <div className="p-3 rounded-2xl border" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}>
                  <span className="text-[10px] font-mono uppercase block text-purple-400 font-bold">TOTAL FP EARN</span>
                  <span className="text-base font-black font-mono text-purple-300">
                    {(profileUser.totalFpEarned || profileUser.fp || 0).toLocaleString()} <span className="text-[10px] text-neutral-400">FP</span>
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-rose-500 font-mono">
              User @{username} not found.
            </div>
          )}
        </div>

        {/* Sub-tabs Navigation */}
        <div className="px-6 sm:px-8 border-b flex items-center gap-4 overflow-x-auto no-scrollbar" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}>
          {[
            { id: 'POSTS', label: `All Activity (${allPosts.length})` },
            { id: 'POLLS', label: `Polls (${userQuestions.length})` },
            { id: 'DEBATES', label: `Debates (${userDebates.length})` },
            { id: 'TAKES', label: `Hot Takes (${userHotTakes.length})` },
            { id: 'ACHIEVEMENTS', label: 'Badges & Stats' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-3 text-xs font-mono font-bold transition-all border-b-2 cursor-pointer shrink-0 ${activeTab === tab.id
                  ? 'border-amber-500 text-amber-500'
                  : 'border-transparent hover:text-amber-500'
                }`}
              style={activeTab !== tab.id ? { color: 'var(--color-text-muted)' } : {}}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Contents Area */}
        <div className="p-6 sm:px-8 max-h-[42vh] overflow-y-auto custom-scrollbar space-y-3">
          {activeTab === 'POSTS' || activeTab === 'POLLS' || activeTab === 'DEBATES' || activeTab === 'TAKES' ? (
            (() => {
              const displayList = activeTab === 'DEBATES'
                ? userDebates
                : activeTab === 'POLLS'
                  ? userQuestions
                  : activeTab === 'TAKES'
                    ? userHotTakes
                    : allPosts;

              if (displayList.length === 0) {
                return (
                  <div className="py-12 text-center font-mono text-xs" style={{ color: 'var(--color-text-muted)' }}>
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
                  className="p-4 rounded-2xl border transition-all space-y-2 cursor-pointer group hover:border-amber-500/50 hover:shadow-sm"
                  style={{
                    backgroundColor: 'var(--color-surface-secondary)',
                    borderColor: 'var(--color-border)',
                  }}
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <div className="flex items-center gap-2">
                      <span
                        className="text-[10px] font-bold uppercase px-2 py-0.5 rounded border text-amber-500"
                        style={{
                          backgroundColor: 'var(--color-surface)',
                          borderColor: 'var(--color-border)',
                        }}
                      >
                        {item.category || item.topic || 'General'}
                      </span>
                      <span className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
                        {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <span className="text-[10px] uppercase font-mono" style={{ color: 'var(--color-text-muted)' }}>
                      {item.sideA ? '⚔️ DEBATE' : item.votesYes !== undefined ? '📊 POLL' : '🔥 HOT TAKE'}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold group-hover:text-amber-500 transition-colors" style={{ color: 'var(--color-text-primary)' }}>
                    {item.title || item.content}
                  </h4>

                  {item.description && (
                    <p className="text-xs line-clamp-2 leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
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
                  className={`p-3.5 rounded-2xl border flex items-center gap-3 ${badge.earned
                      ? 'border-amber-500/30'
                      : 'opacity-50'
                    }`}
                  style={{
                    backgroundColor: badge.earned ? 'rgba(245, 158, 11, 0.05)' : 'var(--color-surface-secondary)',
                    borderColor: 'var(--color-border)',
                  }}
                >
                  <span className="text-2xl">{badge.icon}</span>
                  <div>
                    <span className="text-xs font-bold block" style={{ color: 'var(--color-text-primary)' }}>{badge.name}</span>
                    <span className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>{badge.desc}</span>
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
