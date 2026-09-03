import React, { useState } from 'react';
import { Copy, Check, Twitter, Share2, Sparkles, Scale, HelpCircle, Flame } from 'lucide-react';
import { slugify } from '../../lib/slugify';

interface ShareModalProps {
  title: string;
  subtitle?: string;
  type: 'DEBATE' | 'VERDICT' | 'ACHIEVEMENT' | 'PROFILE';
  data?: any;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  title,
  subtitle,
  type,
  data,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  // Generate an accurate deep link URL with SEO slug for posts
  const getShareUrl = () => {
    if (typeof window === 'undefined') return 'https://feelfreak.com';
    const origin = window.location.origin;

    const postSlug = data?.slug || slugify(title, data?.debateId || data?.questionId || data?.id);

    if (data?.debateId || (data?.id && type === 'DEBATE') || type === 'DEBATE') {
      return `${origin}/debates/${postSlug}`;
    }
    if (data?.questionId || (data?.id && type === 'VERDICT') || type === 'VERDICT') {
      return `${origin}/polls#${postSlug}`;
    }
    if (data?.username || type === 'PROFILE') {
      const uName = data?.username || data?.user?.username;
      return uName ? `${origin}/?user=${encodeURIComponent(uName)}` : `${origin}/?tab=profile`;
    }
    if (data?.takeId || data?.id) {
      return `${origin}/takes#${data.takeId || data.id}`;
    }
    return `${origin}/debates/${postSlug}`;
  };

  const shareUrl = getShareUrl();

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTwitterShare = () => {
    const text = encodeURIComponent(`"${title}"\n${subtitle || 'Vote & argue your stance on FeelFreak'}\n\n`);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(shareUrl)}`, '_blank');
  };

  // Determine display format & calculations
  const hasMultipleOptions = Boolean(data?.options && Array.isArray(data.options) && data.options.length > 0);
  const optionsList = hasMultipleOptions ? data.options : [];
  const totalMultiVotes = hasMultipleOptions
    ? optionsList.reduce((sum: number, o: any) => sum + (Number(o.votes) || 0), 0) || 1
    : 1;

  const votesA = Number(data?.votesA) || 0;
  const votesB = Number(data?.votesB) || 0;
  const totalDuelVotes = (votesA + votesB) || 1;
  const pctA = Math.round((votesA / totalDuelVotes) * 100);
  const pctB = 100 - pctA;

  const displayType = hasMultipleOptions
    ? 'POLL'
    : type === 'DEBATE'
    ? 'DEBATE'
    : type === 'VERDICT'
    ? 'POLL'
    : type;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        className="rounded-3xl w-full max-w-lg shadow-2xl p-6 sm:p-7 space-y-5 animate-in fade-in zoom-in-95 duration-200 border"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-modal)',
        }}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
          <div className="flex items-center gap-2">
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#00ADA5] font-black font-mono flex items-center gap-1.5">
              <Share2 className="w-3.5 h-3.5 text-[#00ADA5]" /> Share Opinion Card
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer text-xs border"
            style={{
              backgroundColor: 'var(--color-surface-secondary)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-muted)',
            }}
          >
            ✕
          </button>
        </div>

        {/* Viral Social Share Graphic Card */}
        <div
          className="p-6 rounded-2xl border space-y-4 text-left relative overflow-hidden"
          style={{
            backgroundColor: 'var(--color-surface-secondary)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          {/* Subtle Ambient Glow */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-[#00ADA5]/10 rounded-full blur-3xl pointer-events-none" />

          {/* Top Brand & Metadata Bar */}
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-2">
              <span className="text-base font-black tracking-tight text-[#00ADA5] font-sans">
                FEEL<span style={{ color: 'var(--color-text-primary)' }}>FREAK</span>
              </span>
              {data?.communityName && (
                <span
                  className="text-[10px] font-mono uppercase border-l pl-2"
                  style={{
                    color: 'var(--color-text-muted)',
                    borderColor: 'var(--color-border)',
                  }}
                >
                  {data.communityName}
                </span>
              )}
            </div>
            <span className="text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#00ADA5]/10 text-[#00ADA5] border border-[#00ADA5]/25">
              {displayType}
            </span>
          </div>

          {/* Question / Debate Title */}
          <h3
            className="text-base sm:text-lg font-black leading-snug relative z-10"
            style={{ color: 'var(--color-text-primary)' }}
          >
            {title}
          </h3>

          {subtitle && (
            <p
              className="text-xs leading-relaxed relative z-10"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              {subtitle}
            </p>
          )}

          {/* A. Multi-Option Poll Breakdown */}
          {hasMultipleOptions ? (
            <div className="space-y-2 pt-1 relative z-10">
              {optionsList.map((opt: any, idx: number) => {
                const optVotes = Number(opt.votes) || 0;
                const optPct = Math.round((optVotes / totalMultiVotes) * 100);

                return (
                  <div
                    key={opt.id || idx}
                    className="p-2.5 rounded-xl border relative overflow-hidden flex flex-col justify-center"
                    style={{
                      backgroundColor: 'var(--color-surface)',
                      borderColor: 'var(--color-border)',
                    }}
                  >
                    {/* Background Progress Fill */}
                    <div
                      className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#00ADA5]/20 to-[#028AC4]/15 transition-all duration-500 rounded-xl"
                      style={{ width: `${optPct}%` }}
                    />

                    <div className="relative z-10 flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-5 h-5 rounded-md bg-[#00ADA5]/15 text-[#00ADA5] font-mono font-bold text-[10px] flex items-center justify-center shrink-0 border border-[#00ADA5]/30">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span
                          className="font-bold truncate text-xs"
                          style={{ color: 'var(--color-text-primary)' }}
                        >
                          {opt.text}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] font-bold text-[#00ADA5] shrink-0">
                        {optVotes} votes ({optPct}%)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : data?.sideA && data?.sideB ? (
            /* B. 2-Sided Duel / Debate / Binary Poll Breakdown */
            <div className="space-y-2 pt-1 relative z-10">
              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                <div className="p-2.5 rounded-xl bg-[#00ADA5]/10 border border-[#00ADA5]/30 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-[#00ADA5] font-bold mb-1">
                    <span>OPTION A</span>
                    <span>{pctA}%</span>
                  </div>
                  <p
                    className="font-bold text-xs leading-snug line-clamp-2"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    {data.sideA}
                  </p>
                </div>

                <div
                  className="p-2.5 rounded-xl border flex flex-col justify-between"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                  }}
                >
                  <div
                    className="flex items-center justify-between font-bold mb-1"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    <span>OPTION B</span>
                    <span>{pctB}%</span>
                  </div>
                  <p
                    className="font-bold text-xs leading-snug line-clamp-2"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    {data.sideB}
                  </p>
                </div>
              </div>

              {/* Progress Duel Bar */}
              <div
                className="h-2 w-full rounded-full flex overflow-hidden border p-0.5"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <div
                  className="h-full bg-gradient-to-r from-[#00ADA5] to-[#028AC4] rounded-full transition-all duration-500"
                  style={{ width: `${pctA}%` }}
                />
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${pctB}%`,
                    backgroundColor: 'var(--color-border-hover)',
                  }}
                />
              </div>
            </div>
          ) : null}

          {/* Social Card Footer Tag */}
          <div
            className="pt-2 border-t flex justify-between items-center text-[10px] font-mono relative z-10"
            style={{
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-muted)',
            }}
          >
            <span className="text-[#00ADA5] font-semibold">feelfreak.app</span>
            <span>#HaveAnOpinion</span>
          </div>
        </div>

        {/* Share Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleTwitterShare}
            className="py-3 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer hover:bg-[var(--color-surface-hover)]"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-primary)',
            }}
          >
            <Twitter className="w-4 h-4 text-sky-400 fill-sky-400" />
            <span>Post to X</span>
          </button>
          <button
            onClick={handleCopy}
            className="py-3 px-4 rounded-xl text-white font-black uppercase text-xs tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm hover:opacity-95"
            style={{
              background: 'linear-gradient(135deg, #00ADA5, #028AC4)',
            }}
          >
            {copied ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4 text-white" />}
            <span>{copied ? 'Copied Link!' : 'Copy Link'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

