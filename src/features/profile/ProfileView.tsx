import React, { useState, useEffect, useRef } from 'react';
import { User, Debate, HotTake, Question } from '../../types';
import { api } from '../../lib/api';
import { ThemeSelector } from '../../components/theme/ThemeSelector';
import {
  Trophy,
  Edit3,
  Share2,
  Lock,
  Camera,
  Grid,
  List,
  Bookmark,
  Heart,
  MessageSquare,
  Trash2,
  Loader2,
  Palette,
  Sparkles,
  Zap,
  MapPin,
  Swords,
  UserPlus,
  UserCheck,
  ArrowLeft,
  Flame,
  HelpCircle,
  ExternalLink,
  ShieldCheck,
  Award,
  CheckCircle,
  Clock,
  Calendar,
} from 'lucide-react';

interface ProfileViewProps {
  user: User | null; // currentUser or inspected user profile
  targetUsername?: string | null; // when viewing someone else by username
  currentUser?: User | null; // logged in user context
  onUpdateProfile: (data: Partial<User>) => Promise<void>;
  onOpenShare: (title: string, subtitle: string, type: 'PROFILE', data: any) => void;
  debates?: Debate[];
  hotTakes?: HotTake[];
  questions?: Question[];
  onSelectDebate?: (id: string) => void;
  onReactHotTake?: (takeId: string, reaction: 'AGREE' | 'MAYBE' | 'DISAGREE') => void;
  onDeletePost?: (postId: string, postType: 'DEBATE' | 'HOT_TAKE' | 'QUESTION') => Promise<void>;
  onBack?: () => void;
  onChallengeUser?: (opponentUsername: string, topic: string) => void;
  onFollowToggle?: (targetUserId: string, isNowFollowing: boolean) => void;
  onRequireAuth?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user: initialUser,
  targetUsername,
  currentUser,
  onUpdateProfile,
  onOpenShare,
  debates = [],
  hotTakes = [],
  questions = [],
  onSelectDebate,
  onReactHotTake,
  onDeletePost,
  onBack,
  onChallengeUser,
  onFollowToggle,
  onRequireAuth,
}) => {
  // Determine if viewing own profile or another freak
  const cleanTarget = targetUsername ? targetUsername.trim().toLowerCase().replace(/^@/, '') : '';
  const currentClean = currentUser?.username ? currentUser.username.trim().toLowerCase().replace(/^@/, '') : '';
  
  const isViewingSelf = !cleanTarget || (Boolean(currentClean) && cleanTarget === currentClean);

  const [profileUser, setProfileUser] = useState<User | null>(isViewingSelf ? (currentUser || initialUser) : null);
  const [loadingProfile, setLoadingProfile] = useState(!isViewingSelf && Boolean(cleanTarget));
  const [following, setFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  // Sub-tabs & view settings
  const [activeSubTab, setActiveSubTab] = useState<'POSTS' | 'POLLS' | 'DEBATES' | 'TAKES' | 'SAVED' | 'BADGES' | 'APPEARANCE'>('POSTS');
  const [postViewMode, setPostViewMode] = useState<'GRID' | 'FEED'>('GRID');

  // Edit profile state (for self)
  const [usernameInput, setUsernameInput] = useState('');
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState('');
  const [title, setTitle] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [selectedPostModal, setSelectedPostModal] = useState<any | null>(null);
  const [challengeTopic, setChallengeTopic] = useState('');
  const [showChallengeInput, setShowChallengeInput] = useState(false);
  const [nowMs] = useState(() => Date.now());
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync profile state when initialUser or targetUsername changes
  useEffect(() => {
    if (isViewingSelf) {
      const active = currentUser || initialUser;
      setProfileUser(active);
      if (active) {
        setUsernameInput(active.username || '');
        setBio(active.bio || '');
        setTitle(active.title || '');
      }
      setLoadingProfile(false);
    } else if (cleanTarget) {
      const fetchTargetUser = async () => {
        try {
          setLoadingProfile(true);
          const res = await api.getUserProfile(cleanTarget);
          if (res?.user) {
            setProfileUser(res.user);
            if (currentUser?.followingUserIds?.includes(res.user.id)) {
              setFollowing(true);
            } else {
              setFollowing(false);
            }
          }
        } catch (err) {
          console.error('Failed to load profile for user:', cleanTarget, err);
        } finally {
          setLoadingProfile(false);
        }
      };
      fetchTargetUser();
    }
  }, [cleanTarget, currentUser?.username, isViewingSelf]);

  const activeUser = isViewingSelf ? (currentUser || initialUser) : (profileUser || null);

  if (!activeUser && loadingProfile) {
    return (
      <div className="flex flex-col items-center justify-center py-24 min-h-[50vh]">
        <div className="w-8 h-8 border-2 border-[#00ADA5] border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 text-xs font-mono text-neutral-400">Loading @{cleanTarget}'s Profile...</p>
      </div>
    );
  }

  if (!activeUser) {
    return (
      <div className="flex flex-col items-center justify-center py-24 min-h-[50vh] text-center">
        <p className="text-base font-bold text-neutral-300">User @{cleanTarget} not found</p>
        <button
          onClick={onBack}
          className="mt-4 px-4 py-2 rounded-xl bg-[#00ADA5] text-white text-xs font-bold cursor-pointer hover:brightness-110"
        >
          Go Back
        </button>
      </div>
    );
  }

  // Handle follow / unfollow toggle
  const handleFollow = async () => {
    if (!currentUser) {
      if (onRequireAuth) onRequireAuth();
      return;
    }
    if (!profileUser) return;

    try {
      setFollowLoading(true);
      const res = await api.toggleFollowUser(profileUser.id);
      setFollowing(res.isFollowing);
      setProfileUser(prev => prev ? {
        ...prev,
        followersCount: Math.max(0, (prev.followersCount || 0) + (res.isFollowing ? 1 : -1))
      } : prev);

      if (onFollowToggle) {
        onFollowToggle(profileUser.id, res.isFollowing);
      }
    } catch (err) {
      console.error('Follow action failed:', err);
    } finally {
      setFollowLoading(false);
    }
  };

  const handleChallenge = () => {
    if (!currentUser) {
      if (onRequireAuth) onRequireAuth();
      return;
    }
    if (!activeUser || !onChallengeUser) return;
    const topic = challengeTopic.trim() || `Who has higher conviction on AI & Future Systems?`;
    onChallengeUser(activeUser.username, topic);
    setShowChallengeInput(false);
    setChallengeTopic('');
  };

  if (loadingProfile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-center p-6">
        <Loader2 className="w-8 h-8 animate-spin text-[#00ADA5]" />
        <p className="text-xs font-mono text-neutral-400">Loading Freak profile telemetry...</p>
      </div>
    );
  }

  if (!activeUser) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center p-6">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 font-black text-2xl font-mono">
          👤
        </div>
        <h2 className="text-xl font-bold font-mono" style={{ color: 'var(--color-text-primary)' }}>
          {targetUsername ? `User @${targetUsername} Not Found` : 'Sign In to View Character Profile'}
        </h2>
        <p className="text-sm max-w-md" style={{ color: 'var(--color-text-secondary)' }}>
          {targetUsername
            ? 'The requested citizen could not be found on FeelFreak, or their handle has changed.'
            : 'Create an account or sign in to track your global rank, debates, prediction stats, and customizable Freak avatar.'}
        </p>
        {onBack && (
          <button
            onClick={onBack}
            className="px-4 py-2 rounded-xl text-xs font-bold font-mono uppercase bg-neutral-800 hover:bg-neutral-700 text-white cursor-pointer transition-all flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go Back</span>
          </button>
        )}
      </div>
    );
  }

  // Calculate 3-month (90 days) cooldown
  const ninetyDaysMs = 90 * 24 * 60 * 60 * 1000;
  const lastChangedMs = activeUser.usernameChangedAt ? new Date(activeUser.usernameChangedAt).getTime() : 0;
  const isUsernameLocked = lastChangedMs > 0 && nowMs - lastChangedMs < ninetyDaysMs;
  const daysUntilUsernameChange = isUsernameLocked
    ? Math.ceil((ninetyDaysMs - (nowMs - lastChangedMs)) / (24 * 60 * 60 * 1000))
    : 0;

  // Filter posts authored by this user with clean username matching
  const cleanUsername = (activeUser.username || '').toLowerCase().replace(/^@/, '');
  const activeUserId = activeUser.id;

  const myDebates = debates.filter((d: any) => 
    (d.authorUsername && d.authorUsername.toLowerCase().replace(/^@/, '') === cleanUsername) || 
    (activeUserId && d.authorId === activeUserId)
  );

  const myHotTakes = hotTakes.filter((h: any) => 
    (h.authorUsername && h.authorUsername.toLowerCase().replace(/^@/, '') === cleanUsername) || 
    (activeUserId && h.authorId === activeUserId)
  );

  const myQuestions = questions.filter((q: any) => 
    (q.authorUsername && q.authorUsername.toLowerCase().replace(/^@/, '') === cleanUsername) || 
    (activeUserId && q.authorId === activeUserId)
  );

  const allMyPosts = [
    ...myDebates.map(d => ({ ...d, postType: 'DEBATE' })),
    ...myHotTakes.map(h => ({ ...h, postType: 'HOT_TAKE' })),
    ...myQuestions.map(q => ({ ...q, postType: 'QUESTION' })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Filter saved / bookmarked posts (only for self)
  const bookmarkedIds = activeUser.bookmarkedIds || [];
  const mySavedPosts = isViewingSelf ? [
    ...debates.filter(d => bookmarkedIds.includes(d.id)).map(d => ({ ...d, postType: 'DEBATE' })),
    ...hotTakes.filter(h => bookmarkedIds.includes(h.id)).map(h => ({ ...h, postType: 'HOT_TAKE' })),
    ...questions.filter(q => bookmarkedIds.includes(q.id)).map(q => ({ ...q, postType: 'QUESTION' })),
  ] : [];

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingAvatar(true);
      try {
        const res = await api.uploadImage(file, 'avatar');
        if (res && res.url) {
          await onUpdateProfile({ avatar: res.url });
          return;
        }
      } catch (uploadErr) {
        console.warn('API avatar upload fallback to data URL:', uploadErr);
      }

      // Fallback to data URL
      const reader = new FileReader();
      reader.onload = async () => {
        if (typeof reader.result === 'string') {
          await onUpdateProfile({ avatar: reader.result });
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error('Failed to upload avatar:', err);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Partial<User> = { bio, title };
      if (usernameInput && usernameInput.trim() !== activeUser.username) {
        payload.username = usernameInput.trim().toLowerCase();
      }
      await onUpdateProfile(payload);
      setEditing(false);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full max-w-full overflow-hidden flex flex-col gap-4 sm:gap-6 pb-16 animate-fade-scale">
      {/* Top Header Controls (Back Navigation & Profile context) */}
      <div className="flex items-center justify-between gap-3">
        {onBack ? (
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer hover:bg-[var(--color-surface-hover)]"
            style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
        ) : <div />}

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
            {isViewingSelf ? 'Your Public Profile' : `@${activeUser.username}'s Profile`}
          </span>
          <button
            onClick={() => onOpenShare(`Freak Profile: @${activeUser.username}`, `Level ${activeUser.level} ${activeUser.title} • ${activeUser.fp.toLocaleString()} FP`, 'PROFILE', {})}
            className="p-1.5 sm:p-2 rounded-xl bg-[#00ADA5] text-white hover:bg-[#028AC4] transition-colors cursor-pointer shadow-sm shrink-0"
            title="Share Profile"
          >
            <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>
      </div>

      {/* FREAK CHARACTER HERO */}
      <div
        className="p-4 sm:p-6 lg:p-8 rounded-2xl border space-y-4 sm:space-y-6 transition-all w-full max-w-full overflow-hidden"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0 w-full sm:w-auto">
            {/* Visual Avatar Frame with #00ADA5 Ring */}
            <div className="relative group shrink-0">
              <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 rounded-full p-[3px] transition-all duration-300 bg-[#00ADA5] shadow-md">
                <div className="w-full h-full rounded-full bg-white dark:bg-neutral-900 overflow-hidden relative border border-white/20">
                  <img
                    src={activeUser.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${activeUser.username}`}
                    alt={activeUser.username}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><rect width="80" height="80" fill="%230f3473"/><text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" font-family="monospace" font-weight="black" font-size="32" fill="%23ffffff">${(activeUser.username[0] || 'F').toUpperCase()}</text></svg>`;
                    }}
                    className="w-full h-full rounded-full object-cover"
                  />
                  {isViewingSelf && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingAvatar}
                      title="Change Avatar"
                      className="absolute inset-0 bg-black/60 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all cursor-pointer text-white backdrop-blur-[2px]"
                    >
                      {uploadingAvatar ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <Camera className="w-5 h-5 mb-0.5 text-white" />
                          <span className="text-[9px] font-bold uppercase font-mono tracking-wider">Change</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {isViewingSelf && (
                <>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute -top-1 -left-1 p-1.5 rounded-full border text-[#00ADA5] dark:text-blue-400 hover:scale-110 transition-all shadow-md cursor-pointer sm:hidden"
                    style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}
                    title="Upload Photo"
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/jpg,image/webp,image/gif,image/svg+xml,image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </>
              )}
              <span className="absolute -bottom-1 -right-1 px-2 py-0.5 rounded-full font-mono font-black text-[10px] shadow-sm bg-[#00ADA5] text-white border border-white/30">
                LVL {activeUser.level || 1}
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 sm:gap-2 mb-1 flex-wrap">
                <span
                  className="text-[10px] font-mono font-bold px-2 py-0.5 rounded border"
                  style={{
                    backgroundColor: 'var(--color-surface-secondary)',
                    borderColor: 'var(--color-border)',
                    color: '#00ADA5',
                  }}
                >
                  {activeUser.freakId || 'CITIZEN'}
                </span>

                {activeUser.country && (
                  <span
                    className="text-[10px] font-mono font-bold px-2 py-0.5 rounded border flex items-center gap-1"
                    style={{
                      backgroundColor: 'var(--color-surface-secondary)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    <MapPin className="w-2.5 h-2.5 text-[#00ADA5] dark:text-blue-400" />
                    <span>{activeUser.country}</span>
                  </span>
                )}

                <span className="text-[10px] sm:text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>
                  Joined Feb 2026
                </span>
              </div>
              <h1
                className="text-xl sm:text-3xl font-black uppercase tracking-tighter truncate"
                style={{ color: 'var(--color-text-primary)' }}
              >
                @{activeUser.username}
              </h1>
              <div className="flex items-center gap-2 flex-wrap mt-0.5">
                <span className="text-xs font-bold font-mono text-[#00ADA5] dark:text-blue-400">
                  {activeUser.title || 'Freak Contributor'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
            {isViewingSelf ? (
              <button
                onClick={() => setEditing(true)}
                className="flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer border hover:bg-[var(--color-surface-hover)]"
                style={{
                  backgroundColor: 'var(--color-surface-secondary)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Profile</span>
              </button>
            ) : (
              <>
                <button
                  onClick={handleFollow}
                  disabled={followLoading}
                  className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-bold font-mono uppercase flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm ${
                    following
                      ? 'bg-neutral-800 border border-neutral-700 text-neutral-300 hover:bg-neutral-700'
                      : 'bg-[#00ADA5] text-white hover:bg-[#028AC4]'
                  }`}
                >
                  {followLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : following ? (
                    <>
                      <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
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
                    onClick={() => setShowChallengeInput(!showChallengeInput)}
                    className="flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-bold font-mono uppercase flex items-center justify-center gap-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:opacity-90 transition-all cursor-pointer shadow-sm"
                  >
                    <Swords className="w-3.5 h-3.5" />
                    <span>1v1 Challenge</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Challenge Input Drawer */}
        {showChallengeInput && !isViewingSelf && (
          <div className="p-4 rounded-xl border border-purple-500/30 bg-purple-500/5 space-y-2.5 animate-fade-scale">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-purple-400 flex items-center gap-1.5">
                <Swords className="w-3.5 h-3.5" />
                <span>Issue 1v1 Battle Challenge to @{activeUser.username}</span>
              </span>
              <button
                onClick={() => setShowChallengeInput(false)}
                className="text-xs text-neutral-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>
            <input
              type="text"
              placeholder="e.g. Remote work vs In-Office productivity debate..."
              value={challengeTopic}
              onChange={(e) => setChallengeTopic(e.target.value)}
              className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2 text-xs text-white focus:border-purple-500 outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={handleChallenge}
                className="px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold font-mono uppercase cursor-pointer transition-all shadow-sm"
              >
                Launch Arena Challenge ⚔️
              </button>
            </div>
          </div>
        )}

        {/* Bio Text */}
        <p className="text-sm max-w-2xl leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
          {activeUser.bio || 'High-conviction debater & AI systems enthusiast on FeelFreak.'}
        </p>

        {/* LEVEL PROGRESS BAR */}
        {(() => {
          const totalLifetimeFp = activeUser.totalFpEarned || activeUser.fp || 0;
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
          const progress = Math.min(100, Math.max(5, Math.round((currentLevelFp / costForNext) * 100)));

          return (
            <div
              className="p-4 sm:p-5 rounded-2xl border space-y-2.5 shadow-sm"
              style={{
                backgroundColor: 'var(--color-surface-secondary)',
                borderColor: 'var(--color-border)',
              }}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs font-mono">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold uppercase tracking-wider text-xs" style={{ color: 'var(--color-text-primary)' }}>
                    Level {activeUser.level || 1} Progression
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#00ADA5]/10 text-[#00ADA5] dark:text-blue-400 font-bold border border-[#00ADA5]/20">
                    {fpNeededForNext.toLocaleString()} FP to LVL {(activeUser.level || 1) + 1}
                  </span>
                </div>
                <span className="text-[#00ADA5] dark:text-blue-400 font-bold text-xs sm:text-sm">
                  {currentLevelFp.toLocaleString()} / {costForNext.toLocaleString()} FP ({progress}%)
                </span>
              </div>

              {/* Progress Track */}
              <div
                className="w-full h-2.5 rounded-full overflow-hidden border p-0.5 relative"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <div
                  className="h-full bg-gradient-to-r from-[#00ADA5] to-[#028AC4] rounded-full transition-all duration-500 shadow-sm"
                  style={{ width: `${progress}%`, minWidth: '8px' }}
                />
              </div>
            </div>
          );
        })()}

        {/* METRICS ROW - FP, REPUTATION, GLOBAL RANK, POSTS, FOLLOWERS, FOLLOWING */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3 pt-2">
          {/* FP Card */}
          <div
            className="p-3 sm:p-3.5 rounded-xl border text-center shadow-sm relative overflow-hidden group"
            style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}
          >
            <div className="flex items-center justify-center gap-1 mb-0.5">
              <Sparkles className="w-3 h-3 text-[#00ADA5] dark:text-blue-400" />
              <span className="text-[10px] font-mono uppercase font-bold text-[#00ADA5] dark:text-blue-400">
                FREAK POINTS
              </span>
            </div>
            <span className="text-xl font-black text-[#00ADA5] dark:text-blue-400 font-mono tracking-tight">
              {(activeUser.fp || 0).toLocaleString()}
            </span>
            <span className="text-[9px] font-mono block text-neutral-400">FP Balance</span>
          </div>

          {/* Lifetime Total FP Earned Card */}
          <div
            className="p-3 sm:p-3.5 rounded-xl border text-center shadow-sm relative overflow-hidden group"
            style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}
          >
            <div className="flex items-center justify-center gap-1 mb-0.5">
              <Zap className="w-3 h-3 text-[#00ADA5] dark:text-blue-400" />
              <span className="text-[10px] font-mono uppercase font-bold text-[#00ADA5] dark:text-blue-400">
                TOTAL FP EARN
              </span>
            </div>
            <span className="text-xl font-black text-[#00ADA5] dark:text-blue-400 font-mono tracking-tight">
              {(activeUser.totalFpEarned || activeUser.fp || 0).toLocaleString()}
            </span>
            <span className="text-[9px] font-mono block text-neutral-400">Lifetime Earned</span>
          </div>

          {/* Global Rank Card */}
          <div
            className="p-3 sm:p-3.5 rounded-xl border text-center shadow-sm"
            style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}
          >
            <div className="flex items-center justify-center gap-1 mb-0.5">
              <Trophy className="w-3 h-3 text-[#00ADA5] dark:text-blue-400" />
              <span className="text-[10px] font-mono uppercase font-bold text-[#00ADA5] dark:text-blue-400">
                GLOBAL RANK
              </span>
            </div>
            <span className="text-xl font-black font-mono text-[#00ADA5] dark:text-blue-400">
              #{activeUser.globalRank || 1}
            </span>
            <span className="text-[9px] font-mono block text-neutral-400">Leaderboard</span>
          </div>

          {/* Posts Card */}
          <div
            className="p-3 sm:p-3.5 rounded-xl border text-center shadow-sm"
            style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}
          >
            <span className="text-[10px] font-mono uppercase block font-bold" style={{ color: 'var(--color-text-muted)' }}>
              POSTS
            </span>
            <span className="text-lg font-black font-mono" style={{ color: 'var(--color-text-primary)' }}>
              {allMyPosts.length}
            </span>
            <span className="text-[9px] font-mono block text-neutral-400">Published</span>
          </div>

          {/* Followers Card */}
          <div
            className="p-3 sm:p-3.5 rounded-xl border text-center shadow-sm"
            style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}
          >
            <span className="text-[10px] font-mono uppercase block font-bold" style={{ color: 'var(--color-text-muted)' }}>
              FOLLOWERS
            </span>
            <span className="text-lg font-black font-mono" style={{ color: 'var(--color-text-primary)' }}>
              {activeUser.followersCount ?? (activeUser.followerIds?.length || 0)}
            </span>
            <span className="text-[9px] font-mono block text-neutral-400">Audience</span>
          </div>

          {/* Following Card */}
          <div
            className="p-3 sm:p-3.5 rounded-xl border text-center shadow-sm"
            style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}
          >
            <span className="text-[10px] font-mono uppercase block font-bold" style={{ color: 'var(--color-text-muted)' }}>
              FOLLOWING
            </span>
            <span className="text-lg font-black font-mono" style={{ color: 'var(--color-text-primary)' }}>
              {activeUser.followingCount ?? (activeUser.followingUserIds?.length || 0)}
            </span>
            <span className="text-[9px] font-mono block text-neutral-400">Freaks</span>
          </div>
        </div>
      </div>

      {/* INSTAGRAM-STYLE PROFILE NAVIGATION TABS */}
      <div className="flex items-center justify-between border-b pb-px overflow-x-auto custom-scrollbar" style={{ borderColor: 'var(--color-border)' }}>
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            onClick={() => setActiveSubTab('POSTS')}
            className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 sm:py-3 text-xs font-mono font-bold uppercase tracking-wider transition-all border-b-2 cursor-pointer shrink-0 ${activeSubTab === 'POSTS'
                ? 'border-[#00ADA5] text-[#00ADA5] dark:text-blue-400 bg-[#00ADA5]/5'
                : 'border-transparent hover:opacity-80'
              }`}
            style={activeSubTab !== 'POSTS' ? { color: 'var(--color-text-secondary)' } : {}}
          >
            <Grid className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>All ({allMyPosts.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('POLLS')}
            className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 sm:py-3 text-xs font-mono font-bold uppercase tracking-wider transition-all border-b-2 cursor-pointer shrink-0 ${activeSubTab === 'POLLS'
                ? 'border-[#00ADA5] text-[#00ADA5] dark:text-blue-400 bg-[#00ADA5]/5'
                : 'border-transparent hover:opacity-80'
              }`}
            style={activeSubTab !== 'POLLS' ? { color: 'var(--color-text-secondary)' } : {}}
          >
            <HelpCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Polls ({myQuestions.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('DEBATES')}
            className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 sm:py-3 text-xs font-mono font-bold uppercase tracking-wider transition-all border-b-2 cursor-pointer shrink-0 ${activeSubTab === 'DEBATES'
                ? 'border-[#00ADA5] text-[#00ADA5] dark:text-blue-400 bg-[#00ADA5]/5'
                : 'border-transparent hover:opacity-80'
              }`}
            style={activeSubTab !== 'DEBATES' ? { color: 'var(--color-text-secondary)' } : {}}
          >
            <Swords className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Debates ({myDebates.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('TAKES')}
            className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 sm:py-3 text-xs font-mono font-bold uppercase tracking-wider transition-all border-b-2 cursor-pointer shrink-0 ${activeSubTab === 'TAKES'
                ? 'border-[#00ADA5] text-[#00ADA5] dark:text-blue-400 bg-[#00ADA5]/5'
                : 'border-transparent hover:opacity-80'
              }`}
            style={activeSubTab !== 'TAKES' ? { color: 'var(--color-text-secondary)' } : {}}
          >
            <Flame className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Hot Takes ({myHotTakes.length})</span>
          </button>

          {isViewingSelf && (
            <button
              onClick={() => setActiveSubTab('SAVED')}
              className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 sm:py-3 text-xs font-mono font-bold uppercase tracking-wider transition-all border-b-2 cursor-pointer shrink-0 ${activeSubTab === 'SAVED'
                  ? 'border-[#00ADA5] text-[#00ADA5] dark:text-blue-400 bg-[#00ADA5]/5'
                  : 'border-transparent hover:opacity-80'
                }`}
              style={activeSubTab !== 'SAVED' ? { color: 'var(--color-text-secondary)' } : {}}
            >
              <Bookmark className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Saved ({mySavedPosts.length})</span>
            </button>
          )}

          <button
            onClick={() => setActiveSubTab('BADGES')}
            className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 sm:py-3 text-xs font-mono font-bold uppercase tracking-wider transition-all border-b-2 cursor-pointer shrink-0 ${activeSubTab === 'BADGES'
                ? 'border-amber-500 text-amber-400 bg-amber-500/5'
                : 'border-transparent text-neutral-400 hover:text-white'
              }`}
          >
            <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Badges ({(activeUser.achievements || []).length})</span>
          </button>

          {isViewingSelf && (
            <button
              onClick={() => setActiveSubTab('APPEARANCE')}
              className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 sm:py-3 text-xs font-mono font-bold uppercase tracking-wider transition-all border-b-2 cursor-pointer shrink-0 ${activeSubTab === 'APPEARANCE'
                  ? 'border-amber-500 text-amber-400 bg-amber-500/5'
                  : 'border-transparent text-neutral-400 hover:text-white'
                }`}
            >
              <Palette className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Theme</span>
            </button>
          )}
        </div>

        {['POSTS', 'POLLS', 'DEBATES', 'TAKES'].includes(activeSubTab) && (
          <div
            className="hidden sm:flex items-center gap-1 border p-1 rounded-xl shrink-0"
            style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}
          >
            <button
              onClick={() => setPostViewMode('GRID')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${postViewMode === 'GRID' ? 'bg-[#00ADA5] text-white' : 'hover:opacity-75'}`}
              style={{ color: postViewMode === 'GRID' ? '#ffffff' : 'var(--color-text-muted)' }}
              title="Grid View"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPostViewMode('FEED')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${postViewMode === 'FEED' ? 'bg-[#00ADA5] text-white' : 'hover:opacity-75'}`}
              style={{ color: postViewMode === 'FEED' ? '#ffffff' : 'var(--color-text-muted)' }}
              title="Feed View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* POSTS / POLLS / DEBATES / TAKES LISTINGS */}
      {['POSTS', 'POLLS', 'DEBATES', 'TAKES'].includes(activeSubTab) && (() => {
        const displayedPosts = activeSubTab === 'POLLS'
          ? myQuestions.map(q => ({ ...q, postType: 'QUESTION' }))
          : activeSubTab === 'DEBATES'
            ? myDebates.map(d => ({ ...d, postType: 'DEBATE' }))
            : activeSubTab === 'TAKES'
              ? myHotTakes.map(h => ({ ...h, postType: 'HOT_TAKE' }))
              : allMyPosts;

        return (
          <div>
            {displayedPosts.length === 0 ? (
              <div
                className="text-center py-16 px-4 rounded-2xl border border-dashed space-y-3"
                style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
              >
                <div
                  className="w-12 h-12 rounded-full border flex items-center justify-center mx-auto text-xl"
                  style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}
                >
                  ✍️
                </div>
                <h3 className="text-sm font-bold font-mono uppercase" style={{ color: 'var(--color-text-primary)' }}>
                  No {activeSubTab === 'POLLS' ? 'Polls' : activeSubTab === 'DEBATES' ? 'Debates' : activeSubTab === 'TAKES' ? 'Hot Takes' : 'Posts'} Published Yet
                </h3>
                <p className="text-xs max-w-sm mx-auto" style={{ color: 'var(--color-text-muted)' }}>
                  {isViewingSelf
                    ? 'Create hot takes, questions or publish high-conviction debates to showcase them directly on your profile.'
                    : `@${activeUser.username} hasn't published anything in this category yet.`}
                </p>
              </div>
            ) : postViewMode === 'GRID' ? (
              /* 2-COLUMN RESPONSIVE GRID */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                {displayedPosts.map((post: any) => {
                  const totalVotes = post.postType === 'DEBATE'
                    ? (post.totalVotes || 0)
                    : post.postType === 'QUESTION'
                      ? (post.totalVotes || ((post.votesYes || 0) + (post.votesNo || 0)))
                      : ((post.reactions?.agree || 0) + (post.reactions?.maybe || 0) + (post.reactions?.disagree || 0));
                  const commentsCount = post.commentsCount || 0;

                  return (
                    <div
                      key={post.id}
                      onClick={() => {
                        if (post.postType === 'DEBATE' && onSelectDebate) {
                          onSelectDebate(post.slug || post.id);
                        } else {
                          setSelectedPostModal(post);
                        }
                      }}
                      className="group relative rounded-2xl overflow-hidden border hover:border-[#00ADA5]/60 transition-all cursor-pointer shadow-sm flex flex-col justify-between p-4 min-h-[160px]"
                      style={{
                        backgroundColor: 'var(--color-surface)',
                        borderColor: 'var(--color-border)',
                        boxShadow: 'var(--shadow-card)',
                      }}
                    >
                      {post.imageUrl ? (
                        <div className="space-y-3 flex-1 flex flex-col justify-between">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border"
                              style={{
                                backgroundColor: 'var(--color-surface-hover)',
                                borderColor: 'var(--color-border)',
                                color: post.postType === 'DEBATE' ? '#8b5cf6' : post.postType === 'QUESTION' ? '#06b6d4' : '#f97316',
                              }}
                            >
                              {post.postType === 'DEBATE' ? '⚖️ DEBATE' : post.postType === 'QUESTION' ? '🗳️ POLL' : '🔥 TAKE'}
                            </span>
                            <span className="text-[10px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
                              {new Date(post.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                            </span>
                          </div>

                          <div className="w-full h-28 rounded-xl overflow-hidden border" style={{ borderColor: 'var(--color-border)' }}>
                            <img
                              src={post.imageUrl}
                              alt={post.title || post.topic || post.question}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          </div>

                          <p className="text-xs sm:text-sm font-bold line-clamp-2 leading-snug" style={{ color: 'var(--color-text-primary)' }}>
                            {post.title || post.question || post.content}
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2.5 flex-1 flex flex-col justify-between">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border"
                              style={{
                                backgroundColor: 'var(--color-surface-hover)',
                                borderColor: 'var(--color-border)',
                                color: post.postType === 'DEBATE' ? '#8b5cf6' : post.postType === 'QUESTION' ? '#06b6d4' : '#f97316',
                              }}
                            >
                              {post.postType === 'DEBATE' ? '⚖️ DEBATE' : post.postType === 'QUESTION' ? '🗳️ POLL' : '🔥 TAKE'}
                            </span>
                            <span className="text-[10px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
                              {new Date(post.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                            </span>
                          </div>

                          <p className="text-xs sm:text-sm font-bold line-clamp-3 leading-snug flex-1" style={{ color: 'var(--color-text-primary)' }}>
                            "{post.title || post.question || post.content}"
                          </p>

                          <div className="text-[10px] font-mono uppercase truncate" style={{ color: 'var(--color-text-muted)' }}>
                            #{post.category || post.topic || 'General'}
                          </div>
                        </div>
                      )}

                      {/* Stats Footer Bar */}
                      <div className="flex items-center justify-between pt-2.5 mt-2.5 border-t text-[11px] font-mono" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
                        <span className="flex items-center gap-1 text-[#00ADA5] font-bold">
                          ⚡ {totalVotes} {post.postType === 'HOT_TAKE' ? 'Reactions' : 'Votes'}
                        </span>
                        <span className="flex items-center gap-1">
                          💬 {commentsCount} Comments
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* FEED VIEW */
              <div className="space-y-4 max-w-2xl mx-auto">
                {displayedPosts.map((post: any) => (
                  <div
                    key={post.id}
                    className="p-5 sm:p-6 rounded-2xl border space-y-4 transition-all"
                    style={{
                      backgroundColor: 'var(--color-surface)',
                      borderColor: 'var(--color-border)',
                      boxShadow: 'var(--shadow-card)',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <img
                          src={activeUser.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${activeUser.username}`}
                          alt={activeUser.username}
                          className="w-10 h-10 rounded-full border border-[#00ADA5] object-cover"
                        />
                        <div>
                          <h4 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>@{activeUser.username}</h4>
                          <span className="text-[11px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
                            {post.category || post.topic || 'General'} • {new Date(post.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <span
                        className="text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase border"
                        style={{
                          backgroundColor: 'var(--color-surface-hover)',
                          borderColor: 'var(--color-border)',
                          color: post.postType === 'DEBATE' ? '#8b5cf6' : post.postType === 'QUESTION' ? '#06b6d4' : '#f97316',
                        }}
                      >
                        {post.postType}
                      </span>
                    </div>

                    <p className="text-sm leading-relaxed font-medium" style={{ color: 'var(--color-text-primary)' }}>
                      {post.title || post.question || post.content}
                    </p>

                    {post.imageUrl && (
                      <img
                        src={post.imageUrl}
                        alt="Post attachment"
                        className="w-full max-h-80 object-cover rounded-xl border"
                        style={{ borderColor: 'var(--color-border)' }}
                      />
                    )}

                    <div className="flex items-center justify-between pt-2 border-t text-xs font-mono" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
                      <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1 text-[#00ADA5] font-bold">
                          <Heart className="w-4 h-4" />
                          {post.postType === 'DEBATE'
                            ? `${post.totalVotes || 0} Votes`
                            : post.postType === 'QUESTION'
                              ? `${post.totalVotes || ((post.votesYes || 0) + (post.votesNo || 0))} Votes`
                              : `${(post.reactions?.agree || 0) + (post.reactions?.maybe || 0) + (post.reactions?.disagree || 0)} Reactions`}
                        </span>
                        <span className="flex items-center gap-1">
                          <MessageSquare className="w-4 h-4" />
                          {post.commentsCount || 0} Comments
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        {post.postType === 'DEBATE' && onSelectDebate && (
                          <button
                            onClick={() => onSelectDebate(post.slug || post.id)}
                            className="text-[#00ADA5] hover:underline font-bold"
                          >
                            View Arena →
                          </button>
                        )}

                        {isViewingSelf && onDeletePost && (
                          <button
                            onClick={async () => {
                              if (window.confirm(`Are you sure you want to delete this ${post.postType.toLowerCase()}? This action cannot be undone.`)) {
                                await onDeletePost(post.id, post.postType);
                              }
                            }}
                            className="p-1.5 rounded-lg hover:text-rose-500 hover:bg-rose-500/10 transition-all cursor-pointer flex items-center gap-1 text-[11px]"
                            style={{ color: 'var(--color-text-muted)' }}
                            title="Delete your post"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })()}

      {/* SAVED / BOOKMARKS TAB */}
      {activeSubTab === 'SAVED' && isViewingSelf && (
        <div>
          {mySavedPosts.length === 0 ? (
            <div
              className="text-center py-16 px-4 rounded-2xl border border-dashed space-y-3"
              style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
            >
              <Bookmark className="w-10 h-10 mx-auto" style={{ color: 'var(--color-text-muted)' }} />
              <h3 className="text-sm font-bold font-mono uppercase" style={{ color: 'var(--color-text-primary)' }}>No Saved Posts</h3>
              <p className="text-xs max-w-sm mx-auto" style={{ color: 'var(--color-text-muted)' }}>
                Bookmark debates, takes, and questions across FeelFreak to access them instantly from your profile.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mySavedPosts.map((post: any) => (
                <div
                  key={post.id}
                  onClick={() => post.postType === 'DEBATE' && onSelectDebate ? onSelectDebate(post.slug || post.id) : setSelectedPostModal(post)}
                  className="p-5 rounded-2xl border hover:border-[#00ADA5]/50 transition-all cursor-pointer space-y-3 shadow-sm"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded border"
                      style={{
                        backgroundColor: 'var(--color-surface-hover)',
                        borderColor: 'var(--color-border)',
                        color: post.postType === 'DEBATE' ? '#8b5cf6' : post.postType === 'QUESTION' ? '#06b6d4' : '#f97316',
                      }}
                    >
                      {post.postType}
                    </span>
                    <span className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>@{post.authorUsername}</span>
                  </div>
                  <h4 className="text-sm font-bold line-clamp-2" style={{ color: 'var(--color-text-primary)' }}>
                    {post.title || post.question || post.content}
                  </h4>
                  <div className="flex items-center justify-between text-xs font-mono pt-2 border-t" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
                    <span>{post.category || post.topic}</span>
                    <span className="text-[#00ADA5] font-bold">Open Post →</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ACHIEVEMENTS & TROPHY CASE */}
      {activeSubTab === 'BADGES' && (
        <div
          className="p-6 rounded-2xl border space-y-5 transition-all"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-lg border flex items-center justify-center"
                style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}
              >
                <Trophy className="w-4 h-4 text-amber-500" />
              </div>
              <div>
                <h3 className="text-base font-bold font-mono uppercase tracking-tight" style={{ color: 'var(--color-text-primary)' }}>TROPHY CASE & BADGES</h3>
                <p className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>Complete challenges, win debates and rank up to collect badges.</p>
              </div>
            </div>
            <span
              className="text-xs font-mono font-bold border px-3 py-1 rounded-full"
              style={{
                backgroundColor: 'var(--color-surface-hover)',
                borderColor: 'var(--color-border)',
                color: '#d97706',
              }}
            >
              {(activeUser.achievements || []).length} Unlocked
            </span>
          </div>

          {(() => {
            const ALL_CATALOGUE = [
              {
                id: 'early_freak',
                name: 'Early Freak',
                title: 'Early Freak',
                description: 'Joined the platform during the Genesis phase.',
                icon: '🏆',
                rarity: 'COMMON',
                rewardFp: 100,
              },
              {
                id: 'ach_first_vote',
                name: 'First Vote Cast',
                title: 'First Vote Cast',
                description: 'Participated and voted in your first community debate or daily poll.',
                icon: '🗳️',
                rarity: 'COMMON',
                rewardFp: 50,
              },
              {
                id: 'debate_beast',
                name: 'Debate Beast',
                title: 'Debate Beast',
                description: 'Won 5 structured community debates with top steelmanned arguments.',
                icon: '⚔️',
                rarity: 'EPIC',
                rewardFp: 400,
              },
              {
                id: 'thought_leader',
                name: 'Thought Leader',
                title: 'Thought Leader',
                description: 'Authored an argument that reached 100+ community upvotes.',
                icon: '💡',
                rarity: 'RARE',
                rewardFp: 250,
              },
              {
                id: 'streak_30',
                name: '30-Day Streak',
                title: '30-Day Streak',
                description: 'Maintained an unbroken 30-day active streak in FeelFreak.',
                icon: '🔥',
                rarity: 'LEGENDARY',
                rewardFp: 1000,
              },
              {
                id: 'tribe_sovereign',
                name: 'Tribe Sovereign',
                title: 'Tribe Sovereign',
                description: 'Found and govern a tribe of 500+ active debating freaks.',
                icon: '👑',
                rarity: 'LEGENDARY',
                rewardFp: 1500,
              },
            ];

            const userAchIds: string[] = (activeUser.achievements || []).map((a: any) => typeof a === 'string' ? a : (a.id || a.name));

            return (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ALL_CATALOGUE.map((badge) => {
                  const isUnlocked = userAchIds.includes(badge.id) || userAchIds.includes(badge.name);

                  return (
                    <div
                      key={badge.id}
                      className="p-4 rounded-xl border transition-all relative overflow-hidden flex flex-col justify-between"
                      style={{
                        backgroundColor: isUnlocked ? 'var(--color-surface)' : 'var(--color-surface-secondary)',
                        borderColor: isUnlocked ? '#f59e0b50' : 'var(--color-border)',
                        opacity: isUnlocked ? 1 : 0.65,
                        boxShadow: isUnlocked ? 'var(--shadow-card)' : 'none',
                      }}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-2.5">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl border"
                              style={{
                                backgroundColor: isUnlocked ? 'var(--color-surface-hover)' : 'var(--color-surface)',
                                borderColor: isUnlocked ? '#f59e0b40' : 'var(--color-border)',
                              }}
                            >
                              {isUnlocked ? badge.icon : <Lock className="w-5 h-5" style={{ color: 'var(--color-text-muted)' }} />}
                            </div>
                            <div>
                              <h4 className="text-xs font-bold leading-tight" style={{ color: 'var(--color-text-primary)' }}>
                                {badge.title}
                              </h4>
                              <span className="text-[10px] font-mono mt-0.5 inline-block text-amber-500 font-semibold">
                                +{badge.rewardFp} FP {isUnlocked ? 'Earned' : 'Reward'}
                              </span>
                            </div>
                          </div>

                          <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full font-bold uppercase ${badge.rarity === 'LEGENDARY'
                              ? 'bg-purple-500/20 text-purple-600 border border-purple-500/30'
                              : badge.rarity === 'EPIC'
                                ? 'bg-amber-500/20 text-amber-600 border border-amber-500/30'
                                : badge.rarity === 'RARE'
                                  ? 'bg-cyan-500/20 text-cyan-600 border border-cyan-500/30'
                                  : 'border'
                            }`}
                            style={{
                              backgroundColor: ['LEGENDARY', 'EPIC', 'RARE'].includes(badge.rarity) ? undefined : 'var(--color-surface-hover)',
                              borderColor: ['LEGENDARY', 'EPIC', 'RARE'].includes(badge.rarity) ? undefined : 'var(--color-border)',
                              color: ['LEGENDARY', 'EPIC', 'RARE'].includes(badge.rarity) ? undefined : 'var(--color-text-muted)',
                            }}
                          >
                            {badge.rarity}
                          </span>
                        </div>

                        <p className="text-[11px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                          {badge.description}
                        </p>
                      </div>

                      <div className="mt-3 pt-2.5 border-t flex items-center justify-between text-[10px] font-mono" style={{ borderColor: 'var(--color-border)' }}>
                        <span className={isUnlocked ? 'text-emerald-500 font-bold' : ''} style={{ color: isUnlocked ? undefined : 'var(--color-text-muted)' }}>
                          {isUnlocked ? '✓ UNLOCKED' : '🔒 LOCKED'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </div>
      )}

      {/* APPEARANCE & THEME SETTINGS TAB CONTENT */}
      {activeSubTab === 'APPEARANCE' && isViewingSelf && (
        <div
          className="p-6 sm:p-8 rounded-2xl border transition-all"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
          }}
        >
          <ThemeSelector />
        </div>
      )}

      {/* POST DETAIL MODAL */}
      {selectedPostModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#0A0A0A] border border-neutral-800 rounded-2xl w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <span className="text-xs font-mono font-bold text-[#00ADA5] uppercase">
                {selectedPostModal.postType} DETAILS
              </span>
              <button onClick={() => setSelectedPostModal(null)} className="text-neutral-400 hover:text-white cursor-pointer">✕</button>
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-bold text-white">
                {selectedPostModal.title || selectedPostModal.question || selectedPostModal.topic}
              </h3>
              <p className="text-sm text-neutral-300 leading-relaxed">
                {selectedPostModal.content || selectedPostModal.description}
              </p>
              {selectedPostModal.imageUrl && (
                <img
                  src={selectedPostModal.imageUrl}
                  alt="Attachment"
                  className="w-full rounded-xl border border-neutral-800 object-cover max-h-72"
                />
              )}
            </div>

            <div className="pt-3 border-t border-neutral-800 flex justify-between items-center gap-3">
              {isViewingSelf && onDeletePost ? (
                <button
                  type="button"
                  onClick={async () => {
                    if (window.confirm(`Are you sure you want to delete this ${selectedPostModal.postType.toLowerCase()}? This action cannot be undone.`)) {
                      await onDeletePost(selectedPostModal.id, selectedPostModal.postType);
                      setSelectedPostModal(null);
                    }
                  }}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/30 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Post</span>
                </button>
              ) : <div />}

              <button
                type="button"
                onClick={() => setSelectedPostModal(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-neutral-800 text-neutral-300 hover:bg-neutral-700 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT PROFILE MODAL */}
      {editing && isViewingSelf && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#0A0A0A] border border-neutral-800 rounded-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <h3 className="text-sm font-bold text-white font-mono uppercase">EDIT PROFILE</h3>
              <button onClick={() => setEditing(false)} className="text-neutral-400 hover:text-white cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              {/* Username with 3-month cooldown restriction */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-neutral-400 font-mono uppercase">
                    USERNAME (@)
                  </label>
                  <span className="text-[10px] font-mono text-amber-500">
                    Once in 3 months
                  </span>
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-xs font-mono text-neutral-500">@</span>
                  <input
                    type="text"
                    value={usernameInput}
                    disabled={isUsernameLocked}
                    onChange={(e) => setUsernameInput(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                    className={`w-full bg-neutral-950 border rounded-xl pl-7 pr-3 py-2 text-xs text-white ${isUsernameLocked
                        ? 'border-neutral-800/60 opacity-60 cursor-not-allowed text-neutral-400'
                        : 'border-neutral-800 focus:border-amber-500'
                      }`}
                  />
                </div>
                {isUsernameLocked ? (
                  <p className="text-[10px] text-amber-500/90 font-mono mt-1">
                    🔒 Username changed recently. Available in {daysUntilUsernameChange} days.
                  </p>
                ) : (
                  <p className="text-[10px] text-neutral-500 font-mono mt-1">
                    Changing your username will lock it for the next 90 days (3 months).
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1 font-mono uppercase">
                  CUSTOM TITLE
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1 font-mono uppercase">
                  BIO / STANCE MANIFESTO
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:border-amber-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-400 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-[#00ADA5] text-white hover:bg-[#028AC4] text-xs font-black uppercase font-mono cursor-pointer disabled:opacity-50 shadow-sm transition-all"
                >
                  {saving ? 'SAVING...' : 'SAVE CHANGES'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
