import React, { useState } from 'react';
import { HotTake, User } from '../../types';
import { api } from '../../lib/api';
import { ReactionBar } from '../../components/common/ReactionBar';
import { Flame, Plus, Share2 } from 'lucide-react';

interface HotTakesViewProps {
  hotTakes: HotTake[];
  currentUser: User;
  onReact: (takeId: string, reaction: 'AGREE' | 'MAYBE' | 'DISAGREE') => void;
  onCreateTake: (content: string, topic: string) => Promise<void>;
  onOpenShare: (title: string, subtitle: string, type: 'DEBATE' | 'VERDICT', data: any) => void;
}

export const HotTakesView: React.FC<HotTakesViewProps> = ({
  hotTakes,
  currentUser,
  onReact,
  onCreateTake,
  onOpenShare,
}) => {
  const [topicFilter, setTopicFilter] = useState('All');
  const [content, setContent] = useState('');
  const [topic, setTopic] = useState('Technology');
  const [posting, setPosting] = useState(false);

  const topics = ['All', 'Technology', 'Culture', 'Workplace', 'Finance', 'Lifestyle'];

  const filtered = hotTakes.filter(
    (t) => topicFilter === 'All' || t.topic.toLowerCase() === topicFilter.toLowerCase()
  );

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
          <h1 className="text-3xl font-black italic uppercase tracking-tighter text-white">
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
              <span className="text-xs text-neutral-400 font-mono">Topic:</span>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="bg-neutral-950 border border-neutral-800 rounded-lg px-2.5 py-1 text-xs text-white"
              >
                <option value="Technology">Technology</option>
                <option value="Culture">Culture</option>
                <option value="Workplace">Workplace</option>
                <option value="Finance">Finance</option>
                <option value="Lifestyle">Lifestyle</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={posting}
              className="bg-white text-black hover:bg-amber-500 px-5 py-2 rounded-full font-black uppercase text-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              {posting ? 'Firing...' : 'Drop Take (+15 FP)'}
            </button>
          </div>
        </form>
      </div>

      {/* Topics Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-neutral-800 pb-2">
        {topics.map((top) => (
          <button
            key={top}
            onClick={() => setTopicFilter(top)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              topicFilter === top
                ? 'bg-neutral-900 text-white border border-neutral-700'
                : 'text-neutral-500 hover:text-white'
            }`}
          >
            {top}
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
            <div className="flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2">
                <img
                  src={take.authorAvatar}
                  alt={take.authorUsername}
                  className="w-8 h-8 rounded-full object-cover border border-neutral-700"
                />
                <div>
                  <span className="font-bold text-white block">@{take.authorUsername}</span>
                  <span className="text-[10px] text-amber-500">LVL {take.authorLevel}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[10px] text-neutral-400 uppercase">
                  #{take.topic}
                </span>
                <button
                  onClick={() => onOpenShare(take.content, `Hot Take by @${take.authorUsername}`, 'DEBATE', { votesA: take.reactions.agree, votesB: take.reactions.disagree, sideA: 'AGREE', sideB: 'DISAGREE' })}
                  className="text-neutral-500 hover:text-white transition-colors"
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

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2 border-t border-neutral-800/80">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                {take.authorId === currentUser?.id || take.authorUsername === currentUser?.username ? (
                  <div className="py-1.5 px-3 rounded-lg text-[11px] font-mono text-neutral-500 bg-neutral-950 border border-neutral-800">
                    ✍️ Your Hot Take ({take.reactions.agree} Agree • {take.reactions.disagree} Disagree)
                  </div>
                ) : (
                  <>
                    <button
                      onClick={() => onReact(take.id, 'AGREE')}
                      className={`flex-1 sm:flex-none py-1.5 px-3 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
                        take.userReaction === 'AGREE'
                          ? 'bg-amber-500 text-black'
                          : 'bg-neutral-950 border border-neutral-800 text-neutral-400 hover:text-white'
                      }`}
                    >
                      🔥 AGREE ({take.reactions.agree})
                    </button>
                    <button
                      onClick={() => onReact(take.id, 'MAYBE')}
                      className={`flex-1 sm:flex-none py-1.5 px-3 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
                        take.userReaction === 'MAYBE'
                          ? 'bg-amber-500 text-black'
                          : 'bg-neutral-950 border border-neutral-800 text-neutral-400 hover:text-white'
                      }`}
                    >
                      🤔 MAYBE ({take.reactions.maybe})
                    </button>
                    <button
                      onClick={() => onReact(take.id, 'DISAGREE')}
                      className={`flex-1 sm:flex-none py-1.5 px-3 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
                        take.userReaction === 'DISAGREE'
                          ? 'bg-amber-500 text-black'
                          : 'bg-neutral-950 border border-neutral-800 text-neutral-400 hover:text-white'
                      }`}
                    >
                      💀 DISAGREE ({take.reactions.disagree})
                    </button>
                  </>
                )}
              </div>

              {/* Rich Social Reactions */}
              <ReactionBar
                reactions={take.socialReactions}
                userReaction={take.userSocialReaction}
                onReact={(r) => {
                  take.userSocialReaction = r;
                  if (!take.socialReactions) take.socialReactions = {};
                  take.socialReactions[r] = (take.socialReactions[r] || 0) + 1;
                  api.socialReactHotTake(take.id, r).catch(console.error);
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
