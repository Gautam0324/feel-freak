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
  const hideTimerRef = React.useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = () => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    setShowPicker(true);
  };

  const handleMouseLeave = () => {
    hideTimerRef.current = setTimeout(() => {
      setShowPicker(false);
    }, 280);
  };

  const activeReaction = REACTION_CONFIG.find(r => r.id === userReaction);
  const totalReactionsCount = Object.values(reactions).reduce((acc: number, cur) => acc + (cur || 0), 0);

  return (
    <div className={`relative flex items-center gap-2 ${className}`}>
      {/* Primary Reaction Trigger with hover popup */}
      <div
        className="relative"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <button
          type="button"
          onClick={() => onReact(userReaction ? userReaction : 'LIKE')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold font-mono border transition-all cursor-pointer ${
            activeReaction
              ? 'bg-amber-500/10 border-amber-500/50 text-amber-500 shadow-sm'
              : 'border hover:border-amber-500/50 hover:text-amber-500'
          }`}
          style={{
            backgroundColor: activeReaction ? 'rgba(245, 158, 11, 0.12)' : 'var(--color-surface)',
            borderColor: activeReaction ? '#f59e0b' : 'var(--color-border)',
            color: activeReaction ? '#f59e0b' : 'var(--color-text-secondary)',
          }}
        >
          {activeReaction ? (
            <>
              <span className="text-sm leading-none scale-110">{activeReaction.emoji}</span>
              <span className="font-bold">{activeReaction.label}</span>
            </>
          ) : (
            <>
              <ThumbsUp className="w-3.5 h-3.5 opacity-70" />
              <span>React</span>
            </>
          )}
        </button>

        {/* Hover Emoji Flyout Picker (LinkedIn / Facebook style) */}
        {showPicker && (
          <div 
            className="absolute bottom-full left-0 mb-1.5 p-1.5 rounded-2xl border backdrop-blur-xl shadow-2xl flex items-center gap-1 z-30 animate-in fade-in zoom-in-95 duration-150"
            style={{
              backgroundColor: 'var(--color-surface-secondary)',
              borderColor: 'var(--color-border)',
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.4)',
            }}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            {/* Invisible hover bridge */}
            <div className="absolute -bottom-3 left-0 right-0 h-4 bg-transparent" />

            {REACTION_CONFIG.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  onReact(r.id);
                  setShowPicker(false);
                }}
                className={`p-2 rounded-xl transition-all hover:scale-135 active:scale-95 cursor-pointer flex flex-col items-center gap-0.5 group ${
                  userReaction === r.id ? 'bg-amber-500/20 ring-1 ring-amber-500/40' : 'hover:bg-black/10 dark:hover:bg-white/10'
                }`}
                title={r.label}
              >
                <span className="text-xl transform group-hover:scale-125 transition-transform duration-150 drop-shadow-sm">
                  {r.emoji}
                </span>
                <span 
                  className="text-[8px] font-mono opacity-0 group-hover:opacity-100 transition-opacity font-bold"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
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
