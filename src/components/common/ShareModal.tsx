import React, { useState } from 'react';
import { Copy, Check, Twitter, MessageCircle } from 'lucide-react';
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
    const text = encodeURIComponent(`"${title}"\n${subtitle || 'Cast your Freak Verdict on FeelFreak'}\n\n`);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(shareUrl)}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-5">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase tracking-[0.2em] text-amber-500 font-bold font-sans">
              Share Opinion Card
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white transition-colors cursor-pointer text-sm"
          >
            ✕
          </button>
        </div>

        {/* Viral Social Share Graphic Card */}
        <div className="p-6 rounded-xl bg-[#050505] border border-neutral-800 space-y-4 shadow-lg text-left">
          <div className="flex items-center justify-between">
            <span className="text-sm font-black  tracking-tighter text-amber-500 font-sans">
              FEEL<span className="text-white">FREAK</span>
            </span>
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-neutral-900 text-neutral-400 border border-neutral-800">
              {type}
            </span>
          </div>

          <h3 className="text-base font-bold text-white leading-snug">
            {title}
          </h3>

          {subtitle && (
            <p className="text-xs text-neutral-400 leading-relaxed">
              {subtitle}
            </p>
          )}

          {data?.sideA && data?.sideB && (
            <div className="space-y-1 pt-1">
              <div className="flex justify-between text-[10px] font-mono text-neutral-400 font-bold">
                <span className="text-amber-400">{data.sideA}</span>
                <span className="text-neutral-300">{data.sideB}</span>
              </div>
              <div className="h-1.5 w-full bg-neutral-900 rounded-full flex overflow-hidden">
                <div className="h-full bg-amber-500 w-1/2" />
                <div className="h-full bg-neutral-700 w-1/2" />
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-neutral-900 flex justify-between items-center text-[10px] text-neutral-600 font-mono">
            <span>feelfreak.app</span>
            <span>#HaveAnOpinion</span>
          </div>
        </div>

        {/* Share Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleTwitterShare}
            className="py-2.5 px-4 rounded-xl bg-neutral-950 border border-neutral-800 hover:border-neutral-700 text-xs font-semibold text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Twitter className="w-4 h-4 text-sky-400 fill-sky-400" />
            <span>Post to X</span>
          </button>
          <button
            onClick={handleCopy}
            className="py-2.5 px-4 rounded-xl bg-white text-black hover:bg-amber-500 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-black" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied' : 'Copy Link'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
