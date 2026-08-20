import React, { useState } from 'react';
import { PostReactionType, PostReactions } from '../../types';
import { Heart, ThumbsUp, Flame, Sparkles, Laugh, Lightbulb } from 'lucide-react';

interface ReactionBarProps {
  reactions?: PostReactions;
  userReaction?: PostReactionType;
  onReact: (reaction: PostReactionType) => void;
  className?: string;
}

const REACTION_CONFIG: {
  id: PostReactionType;
  label: string;
  emoji: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  hoverBg: string;
}[] = [
  { id: 'LIKE', label: 'Like', emoji: '👍', icon: ThumbsUp, color: 'text-blue-400', hoverBg: 'hover:bg-blue-950/40' },
  { id: 'LOVE', label: 'Love', emoji: '❤️', icon: Heart, color: 'text-rose-500', hoverBg: 'hover:bg-rose-950/40' },
  { id: 'FIRE', label: 'Fire', emoji: '🔥', icon: Flame, color: 'text-amber-400', hoverBg: 'hover:bg-amber-950/40' },
  { id: 'MIND_BLOWN', label: 'Mind Blown', emoji: '🤯', icon: Sparkles, color: 'text-purple-400', hoverBg: 'hover:bg-purple-950/40' },
  { id: 'LAUGH', label: 'Funny', emoji: '😂', icon: Laugh, color: 'text-yellow-400', hoverBg: 'hover:bg-yellow-950/40' },
  { id: 'INSIGHTFUL', label: 'Insightful', emoji: '💡', icon: Lightbulb, color: 'text-emerald-400', hoverBg: 'hover:bg-emerald-950/40' },
];

export const ReactionBar: React.FC<ReactionBarProps> = ({
  reactions = {},
  userReaction,
  onReact,
  className = '',
}) => {
  const [showPicker, setShowPicker] = useState(false);

  const activeReaction = REACTION_CONFIG.find(r => r.id === userReaction);
  const totalReactionsCount = Object.values(reactions).reduce((acc: number, cur) => acc + (cur || 0), 0);

  return (
    <div className={`relative flex items-center gap-2 ${className}`}>
      {/* Primary Reaction Trigger with hover popup */}
      <div
        className="relative"
        onMouseEnter={() => setShowPicker(true)}
        onMouseLeave={() => setShowPicker(false)}
      >
        <button
          type="button"
          onClick={() => onReact(userReaction ? userReaction : 'LIKE')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold font-mono border transition-all cursor-pointer ${
            activeReaction
              ? 'bg-neutral-900 border-neutral-700 text-white shadow-md'
              : 'bg-neutral-950/60 border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700'
          }`}
        >
          {activeReaction ? (
            <>
              <span className="text-sm leading-none">{activeReaction.emoji}</span>
              <span className={activeReaction.color}>{activeReaction.label}</span>
            </>
          ) : (
            <>
              <ThumbsUp className="w-3.5 h-3.5 text-neutral-400" />
              <span>React</span>
            </>
          )}
        </button>

        {/* Hover Emoji Flyout Picker (Facebook / LinkedIn style) */}
        {showPicker && (
          <div className="absolute bottom-full left-0 mb-2 p-1.5 rounded-2xl bg-neutral-900/95 border border-neutral-700 backdrop-blur-md shadow-2xl flex items-center gap-1 z-30 animate-in fade-in zoom-in-95 duration-150">
            {REACTION_CONFIG.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  onReact(r.id);
                  setShowPicker(false);
                }}
                className={`p-2 rounded-xl transition-transform hover:scale-130 active:scale-95 cursor-pointer flex flex-col items-center gap-0.5 group ${
                  userReaction === r.id ? 'bg-neutral-800' : 'hover:bg-neutral-800/80'
                }`}
                title={r.label}
              >
                <span className="text-xl transform group-hover:scale-125 transition-transform duration-150">
                  {r.emoji}
                </span>
                <span className="text-[8px] font-mono text-neutral-400 group-hover:text-white opacity-0 group-hover:opacity-100 transition-opacity">
                  {r.label}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Active Reactions Pills */}
      {totalReactionsCount > 0 && (
        <div className="flex items-center gap-1 overflow-x-auto py-1">
          {REACTION_CONFIG.map((r) => {
            const count = (reactions as any)[r.id] || 0;
            if (count === 0) return null;

            return (
              <button
                key={r.id}
                type="button"
                onClick={() => onReact(r.id)}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border transition-colors cursor-pointer ${
                  userReaction === r.id
                    ? 'bg-neutral-900 border-amber-500/80 text-amber-300'
                    : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                }`}
              >
                <span>{r.emoji}</span>
                <span>{count}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
