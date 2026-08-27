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
}) => {
  const [selectedTribeId, setSelectedTribeId] = useState('ALL');
  const [content, setContent] = useState('');
  const [topic, setTopic] = useState('Technology');
  const [posting, setPosting] = useState(false);
  const [challengeModalTake, setChallengeModalTake] = useState<HotTake | null>(null);
  const [challenging, setChallenging] = useState(false);

  const filtered = hotTakes.filter((t) => {
    if (!t) return false;
    if (selectedTribeId === 'ALL') return true;
    const comm = communities.find((c) => c.id === selectedTribeId);
    return (
      t.topic.toLowerCase() === selectedTribeId.toLowerCase() ||
      (comm && t.topic.toLowerCase() === comm.category.toLowerCase()) ||
      (comm && t.topic.toLowerCase() === comm.name.toLowerCase())
    );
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
      <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] uppercase tracking-[0.2em] text-amber-500 font-bold font-sans">
              Hot Takes Stream
            </span>
          </div>
          <h1 className="text-3xl font-black  uppercase tracking-tighter text-white">
            Unfiltered Opinions
          </h1>
          <p className="text-xs text-neutral-400 mt-1 max-w-xl">
            Short, polarizing takes. React with Agree, Maybe, or Disagree to claim daily FP.
          </p>
        </div>
      </div>

      {/* Quick Take Creator */}
      <div className="p-5 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-3">
        <form onSubmit={handlePost} className="space-y-3">
          <textarea
            rows={2}
            required
            placeholder="Drop your most polarizing, unfiltered hot take..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
          />

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <span className="text-xs text-neutral-400 font-mono">Tribe Topic:</span>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="bg-neutral-950 border border-neutral-800 rounded-lg px-2.5 py-1 text-xs text-white"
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
              className="bg-[#f97316] hover:bg-[#ea580c] text-white px-5 py-2.5 rounded-xl font-black uppercase text-xs transition-all shadow-sm cursor-pointer disabled:opacity-50"
            >
              {posting ? 'Firing...' : 'Drop Take (+15 FP)'}
            </button>
          </div>
        </form>
      </div>

      {/* Tribe Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-neutral-800 pb-2">
        <button
          onClick={() => setSelectedTribeId('ALL')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
            selectedTribeId === 'ALL'
              ? 'bg-[#f97316] text-white font-bold shadow-sm'
              : 'text-neutral-400 hover:text-white bg-neutral-900 border border-neutral-800'
          }`}
        >
          All Tribes
        </button>
        {communities.map((comm) => (
          <button
            key={comm.id}
            onClick={() => setSelectedTribeId(comm.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 border ${
              selectedTribeId === comm.id
                ? 'bg-[#f97316] text-white border-[#f97316] font-bold shadow-sm'
                : 'text-neutral-300 hover:text-white bg-neutral-900/80 border-neutral-800 hover:border-neutral-700'
            }`}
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
            className="p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800 hover:border-neutral-700 transition-all space-y-4 shadow-sm"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap text-xs font-mono">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <img
                  src={take.authorAvatar}
                  alt={take.authorUsername}
                  className="w-8 h-8 rounded-full object-cover border border-neutral-700 shrink-0"
                />
                <div className="min-w-0 truncate">
                  <span className="font-bold text-white block truncate">@{take.authorUsername}</span>
                  <span className="text-[10px] text-amber-500">LVL {take.authorLevel}</span>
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
                    className={`shrink-0 ml-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase transition-all cursor-pointer ${
                      currentUser?.followingUserIds?.includes(take.authorId)
                        ? 'bg-neutral-800 text-neutral-400 border border-neutral-700 hover:text-red-400'
                        : 'bg-amber-500 hover:bg-amber-400 text-black font-black'
                    }`}
                  >
                    {currentUser?.followingUserIds?.includes(take.authorId) ? 'Following' : '+ Follow'}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0 ml-auto">
                <span className="text-[10px] text-neutral-400 uppercase font-mono max-w-[110px] truncate">
                  #{take.topic}
                </span>
                <button
                  onClick={() => onOpenShare(take.content, `Hot Take by @${take.authorUsername}`, 'DEBATE', { id: take.id, takeId: take.id, votesA: take.reactions.agree, votesB: take.reactions.disagree, sideA: 'AGREE', sideB: 'DISAGREE' })}
                  className="text-neutral-500 hover:text-white transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <p className="text-base font-semibold text-neutral-100 leading-snug">
              "{take.content}"
            </p>

            {take.imageUrl && (
              <div className="rounded-xl overflow-hidden border border-neutral-800 max-h-80 bg-neutral-950/80 flex items-center justify-center">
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
                    <span className="text-emerald-500 font-bold flex items-center gap-1">
                      🔥 Agree: {pctAgree}% <span className="text-xs font-normal opacity-80">({take.reactions.agree})</span>
                    </span>
                    <span className="text-rose-500 font-bold flex items-center gap-1">
                      <span className="text-xs font-normal opacity-80">({take.reactions.disagree})</span> Disagree: {pctDisagree}% ❄️
                    </span>
                  </div>

                  {/* Dual Competing Single Bar */}
                  <div 
                    className="h-3 w-full rounded-full flex overflow-hidden border p-0.5"
                    style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}
                  >
                    <div 
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-l-full transition-all duration-500" 
                      style={{ width: `${pctAgree}%` }} 
                    />
                    <div 
                      className="h-full bg-gradient-to-r from-rose-500 to-red-600 rounded-r-full transition-all duration-500" 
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
                            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                              take.userReaction === 'AGREE'
                                ? 'bg-emerald-500 text-black border-emerald-500 shadow-sm'
                                : 'hover:border-emerald-500/50 hover:bg-emerald-500/10 text-emerald-500'
                            }`}
                            style={{
                              backgroundColor: take.userReaction === 'AGREE' ? '#10b981' : 'var(--color-surface)',
                              borderColor: take.userReaction === 'AGREE' ? '#10b981' : 'var(--color-border)',
                            }}
                          >
                            <span>🔥 Agree</span>
                          </button>
                          <button
                            onClick={() => onReact(take.id, 'DISAGREE')}
                            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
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
                        className="flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30 text-xs font-bold transition-all cursor-pointer shadow-sm"
                        title="Directly challenge author to a 1v1 Arena Battle"
                      >
                        <Swords className="w-3.5 h-3.5" />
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
