import React, { useState } from 'react';
import { HotTake, User, Community } from '../../types';
import { api } from '../../lib/api';
import { ReactionBar } from '../../components/common/ReactionBar';
import { Flame, Plus, Share2, Swords } from 'lucide-react';

interface HotTakesViewProps {
  hotTakes: HotTake[];
  communities?: Community[];
  currentUser: User;
  onReact: (takeId: string, reaction: 'AGREE' | 'MAYBE' | 'DISAGREE') => void;
  onSocialReact?: (takeId: string, reaction: any) => void;
  onCreateTake: (content: string, topic: string) => Promise<void>;
  onOpenShare: (title: string, subtitle: string, type: 'DEBATE' | 'VERDICT', data: any) => void;
  onChallengeHost?: (opponentUsername: string, topic: string) => void;
  onSelectUser?: (username: string) => void;
}

export const HotTakesView: React.FC<HotTakesViewProps> = ({
  hotTakes,
  communities = [],
  currentUser,
  onReact,
  onSocialReact,
  onCreateTake,
  onOpenShare,
  onChallengeHost,
  onSelectUser,
}) => {
  const [selectedTribeId, setSelectedTribeId] = useState('ALL');
  const [content, setContent] = useState('');
  const [topic, setTopic] = useState('Technology');
  const [posting, setPosting] = useState(false);
  const [challengeModalTake, setChallengeModalTake] = useState<HotTake | null>(null);
  const [challenging, setChallenging] = useState(false);

  const calculateAffinity = React.useCallback((t: HotTake): { score: number; isMatch: boolean } => {
    if (!currentUser) return { score: 0, isMatch: false };
    const followed = new Set(currentUser.followingCommunityIds || []);
    if (currentUser.favoriteCommunityId) followed.add(currentUser.favoriteCommunityId);
    const tTopic = (t.topic || '').toLowerCase();
    const userInterests = Object.keys(currentUser.interests || {}).map(k => k.toLowerCase());
    for (const fId of followed) {
      const c = communities.find(comm => comm.id === fId);
      if (c && (c.name.toLowerCase().includes(tTopic) || c.category.toLowerCase().includes(tTopic) || tTopic.includes(c.category.toLowerCase()) || tTopic.includes(c.name.toLowerCase()))) {
        return { score: 80, isMatch: true };
      }
    }
    if (tTopic && userInterests.some(k => tTopic.includes(k) || k.includes(tTopic))) return { score: 50, isMatch: true };
    return { score: 0, isMatch: false };
  }, [currentUser, communities]);

  const filtered = hotTakes
    .filter((t) => {
      if (!t) return false;
      if (selectedTribeId === 'ALL') return true;
      const comm = communities.find((c) => c.id === selectedTribeId);
      return (
        t.topic.toLowerCase() === selectedTribeId.toLowerCase() ||
        (comm && t.topic.toLowerCase() === comm.category.toLowerCase()) ||
        (comm && t.topic.toLowerCase() === comm.name.toLowerCase())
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

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setPosting(true);
    try {
      await onCreateTake(content, topic);
      setContent('');
    } catch (e) {
      console.error(e);
    } finally {
      setPosting(false);
    }
  };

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
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#00ADA5] font-bold font-sans">
              Hot Takes Stream
            </span>
          </div>
          <h1 className="text-3xl font-black uppercase tracking-tighter" style={{ color: 'var(--color-text-primary)' }}>
            Unfiltered Opinions
          </h1>
          <p className="text-xs mt-1 max-w-xl" style={{ color: 'var(--color-text-secondary)' }}>
            Short, polarizing takes. React with Agree or Disagree to sway the community and claim daily FP.
          </p>
        </div>
      </div>

      {/* Quick Take Creator */}
      <div
        className="p-5 rounded-2xl border space-y-3 transition-all"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <form onSubmit={handlePost} className="space-y-3">
          <textarea
            rows={2}
            required
            placeholder="Drop your most polarizing, unfiltered hot take..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#00ADA5] border"
            style={{
              backgroundColor: 'var(--color-surface-secondary)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-primary)',
            }}
          />

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>Tribe Topic:</span>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="border rounded-lg px-2.5 py-1 text-xs cursor-pointer"
                style={{
                  backgroundColor: 'var(--color-surface-secondary)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <option value="Technology">Technology (AI Freaks)</option>
                <option value="Business">Business (Startup Freaks)</option>
                <option value="Finance">Finance (Finance Freaks)</option>
                <option value="Reading">Reading (Reading Freaks)</option>
                <option value="Food & Drinks">Food & Drinks (Food & Drinks Freaks)</option>
                <option value="Real Estate">Real Estate (Real Estate Freaks)</option>
                <option value="Automobile">Automobile (Automobile Freaks)</option>
                <option value="Pet">Pet (Pet Freaks)</option>
                <option value="Shoes">Shoes (Shoes Freaks)</option>
                <option value="Art">Art (Art Freaks)</option>
                <option value="Health & Wellness">Health & Wellness (Health & Wellness Freaks)</option>
                <option value="Entertainment">Entertainment (Gaming Freaks)</option>
                <option value="Sports">Sports (Sports Freaks)</option>
                <option value="Lifestyle">Lifestyle (Travel Freaks)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={posting}
              className="text-white px-5 py-2.5 rounded-xl font-black uppercase text-xs transition-all shadow-sm cursor-pointer disabled:opacity-50 hover:opacity-95"
              style={{
                background: 'linear-gradient(135deg, #03B9B2, #0087DD)',
              }}
            >
              {posting ? 'Firing...' : 'Drop Take (+15 FP)'}
            </button>
          </div>
        </form>
      </div>

      {/* Tribe Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b pb-2 no-scrollbar" style={{ borderColor: 'var(--color-border)' }}>
        <button
          onClick={() => setSelectedTribeId('ALL')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
            selectedTribeId === 'ALL'
              ? 'text-white font-bold shadow-sm'
              : 'border hover:bg-[var(--color-surface-hover)]'
          }`}
          style={selectedTribeId === 'ALL' ? {
            background: 'linear-gradient(135deg, #03BDB8, #078BD7)',
          } : {
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-text-secondary)',
          }}
        >
          All Tribes
        </button>
        {communities.map((comm) => (
          <button
            key={comm.id}
            onClick={() => setSelectedTribeId(comm.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 border ${
              selectedTribeId === comm.id
                ? 'text-white font-bold shadow-sm'
                : 'hover:bg-[var(--color-surface-hover)]'
            }`}
            style={selectedTribeId === comm.id ? {
              background: 'linear-gradient(135deg, #03BDB8, #078BD7)',
              borderColor: 'transparent',
            } : {
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <span>{comm.icon}</span>
            <span>{comm.name}</span>
          </button>
        ))}
      </div>

      {/* Stream of Takes */}
      <div className="flex flex-col gap-4">
        {filtered.map((take) => (
          <div
            key={take.id}
            className="p-6 rounded-2xl border transition-all space-y-4 shadow-sm"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex items-center justify-between gap-2 flex-wrap text-xs font-mono">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onSelectUser) onSelectUser(take.authorUsername);
                  }}
                  className="flex items-center gap-2 min-w-0 cursor-pointer group/user"
                >
                  <img
                    src={take.authorAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${take.authorUsername}`}
                    alt={take.authorUsername}
                    className="w-8 h-8 rounded-full object-cover border shrink-0 group-hover/user:border-[#00ADA5] transition-colors"
                    style={{ borderColor: 'var(--color-border)' }}
                  />
                  <div className="min-w-0 truncate">
                    <span className="font-bold block truncate group-hover/user:text-[#00ADA5] transition-colors" style={{ color: 'var(--color-text-primary)' }}>@{take.authorUsername}</span>
                    <span className="text-[10px] text-[#00ADA5] dark:text-teal-400 font-bold">LVL {take.authorLevel}</span>
                  </div>
                </div>
                {take.authorId !== currentUser?.id && take.authorUsername !== currentUser?.username && (
                  <button
                    onClick={async () => {
                      try {
                        const isFollowing = currentUser?.followingUserIds?.includes(take.authorId);
                        if (isFollowing) {
                          currentUser.followingUserIds = currentUser.followingUserIds.filter(id => id !== take.authorId);
                        } else {
                          if (!currentUser.followingUserIds) currentUser.followingUserIds = [];
                          currentUser.followingUserIds.push(take.authorId);
                        }
                        currentUser.followingCount = currentUser.followingUserIds.length;
                        await api.toggleFollowUser(take.authorId);
                      } catch (e) {
                        console.error('Follow error:', e);
                      }
                    }}
                    className={`shrink-0 ml-1 px-2.5 py-1 rounded-xl text-[10px] font-mono font-bold uppercase transition-all cursor-pointer ${
                      currentUser?.followingUserIds?.includes(take.authorId)
                        ? 'border hover:text-red-500'
                        : 'text-white shadow-sm'
                    }`}
                    style={currentUser?.followingUserIds?.includes(take.authorId) ? {
                      backgroundColor: 'var(--color-surface-secondary)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text-secondary)',
                    } : {
                      background: 'linear-gradient(135deg, #00ADA5, #028AC4)',
                    }}
                  >
                    {currentUser?.followingUserIds?.includes(take.authorId) ? 'Following' : '+ Follow'}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0 ml-auto">
                {calculateAffinity(take).isMatch && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 uppercase flex items-center gap-1 shrink-0 font-mono">
                    ✨ For You
                  </span>
                )}
                <span className="text-[10px] uppercase font-mono max-w-[110px] truncate" style={{ color: 'var(--color-text-muted)' }}>
                  #{take.topic}
                </span>
                <button
                  onClick={() => onOpenShare(take.content, `Hot Take by @${take.authorUsername}`, 'DEBATE', { id: take.id, takeId: take.id, votesA: take.reactions.agree, votesB: take.reactions.disagree, sideA: 'AGREE', sideB: 'DISAGREE' })}
                  className="hover:opacity-75 transition-colors cursor-pointer"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  <Share2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <p className="text-base font-semibold leading-snug" style={{ color: 'var(--color-text-primary)' }}>
              "{take.content}"
            </p>

            {take.imageUrl && (
              <div className="rounded-xl overflow-hidden border max-h-80 flex items-center justify-center" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}>
                <img src={take.imageUrl} alt="Hot Take Attachment" className="w-full max-h-80 object-contain" />
              </div>
            )}

            {/* Single Competing Dual-Clash Bar (Agree vs Disagree) */}
            {(() => {
              const totalReactions = (take.reactions.agree || 0) + (take.reactions.disagree || 0) || 1;
              const pctAgree = Math.round(((take.reactions.agree || 0) / totalReactions) * 100);
              const pctDisagree = 100 - pctAgree;
              const isAuthor = take.authorId === currentUser?.id || take.authorUsername === currentUser?.username;

              return (
                <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--color-border)' }}>
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#00ADA5] font-bold flex items-center gap-1 font-mono">
                      🔥 AGREE: {pctAgree}% <span className="text-xs font-normal opacity-80">({take.reactions.agree})</span>
                    </span>
                    <span className="text-rose-500 font-bold flex items-center gap-1 font-mono">
                      <span className="text-xs font-normal opacity-80">({take.reactions.disagree})</span> DISAGREE: {pctDisagree}% ❄️
                    </span>
                  </div>

                  {/* Dual Competing Single Bar */}
                  <div 
                    className="h-2.5 w-full rounded-full flex overflow-hidden border p-0.5"
                    style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}
                  >
                    <div 
                      className="h-full bg-gradient-to-r from-[#00ADA5] to-[#028AC4] rounded-full transition-all duration-500" 
                      style={{ width: `${pctAgree}%` }} 
                    />
                    <div 
                      className="h-full bg-gradient-to-r from-rose-500 to-rose-600 rounded-full transition-all duration-500" 
                      style={{ width: `${pctDisagree}%` }} 
                    />
                  </div>

                  {/* Reaction Buttons & Challenge Host */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-2">
                      {isAuthor ? (
                        <div 
                          className="py-1.5 px-3 rounded-xl text-xs font-medium border"
                          style={{
                            backgroundColor: 'var(--color-surface-secondary)',
                            borderColor: 'var(--color-border)',
                            color: 'var(--color-text-muted)',
                          }}
                        >
                          ✍️ Your Hot Take ({take.reactions.agree} Agree • {take.reactions.disagree} Disagree)
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => onReact(take.id, 'AGREE')}
                            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border font-mono ${
                              take.userReaction === 'AGREE'
                                ? 'bg-gradient-to-r from-[#00ADA5] to-[#028AC4] text-white border-transparent shadow-sm'
                                : 'hover:border-[#00ADA5]/50 hover:bg-[#00ADA5]/10 text-[#00ADA5]'
                            }`}
                            style={{
                              backgroundColor: take.userReaction === 'AGREE' ? undefined : 'var(--color-surface)',
                              borderColor: take.userReaction === 'AGREE' ? undefined : 'var(--color-border)',
                            }}
                          >
                            <span>🔥 Agree</span>
                          </button>
                          <button
                            onClick={() => onReact(take.id, 'DISAGREE')}
                            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border font-mono ${
                              take.userReaction === 'DISAGREE'
                                ? 'bg-rose-500 text-white border-rose-500 shadow-sm'
                                : 'hover:border-rose-500/50 hover:bg-rose-500/10 text-rose-500'
                            }`}
                            style={{
                              backgroundColor: take.userReaction === 'DISAGREE' ? '#f43f5e' : 'var(--color-surface)',
                              borderColor: take.userReaction === 'DISAGREE' ? '#f43f5e' : 'var(--color-border)',
                            }}
                          >
                            <span>❄️ Disagree</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Challenge Host Action */}
                    {!isAuthor && (
                      <button
                        onClick={() => setChallengeModalTake(take)}
                        className="flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-gradient-to-r from-[#00ADA5]/15 to-[#028AC4]/15 hover:from-[#00ADA5]/25 hover:to-[#028AC4]/25 text-[#00ADA5] hover:text-[#028AC4] border border-[#00ADA5]/35 hover:border-[#00ADA5]/60 text-xs font-mono font-bold transition-all cursor-pointer shadow-sm hover:scale-[1.02] active:scale-[0.99]"
                        title="Directly challenge author to a 1v1 Arena Battle"
                      >
                        <Swords className="w-3.5 h-3.5 text-[#00ADA5]" />
                        <span>Challenge Host</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}

                {/* Rich Social Reactions */}
                <ReactionBar
                  reactions={take.socialReactions}
                  userReaction={take.userSocialReaction}
                  onReact={(r) => {
                    if (onSocialReact) {
                      onSocialReact(take.id, r);
                    } else {
                      api.socialReactHotTake(take.id, r).catch(console.error);
                    }
                  }}
                />
              </div>
            ))}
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
                className="px-5 py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-xs font-black uppercase font-mono transition-all shadow-md cursor-pointer disabled:opacity-50 flex items-center gap-2"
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
