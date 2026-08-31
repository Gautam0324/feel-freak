import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Flame, Zap, Shield, Sparkles } from 'lucide-react';

interface PreloaderProps {
  onComplete: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Syncing Neural Engine...');

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 400);
          return 100;
        }
        const next = prev + Math.floor(Math.random() * 15) + 8;
        if (next >= 30 && next < 60) {
          setStatusText('Calibrating Freak Reputation Matrix...');
        } else if (next >= 60 && next < 90) {
          setStatusText('Loading Live Arenas & Predictions...');
        } else if (next >= 90) {
          setStatusText('Ready for Battle 🔥');
        }
        return next > 100 ? 100 : next;
      });
    }, 120);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.5, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 bg-[#050508] flex flex-col items-center justify-center p-6 select-none overflow-hidden"
    >
      {/* Dynamic Background Glows */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-pink-600/20 rounded-full blur-[120px] pointer-events-none animate-pulse" />

      {/* Cyber Grid Lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

      <div className="relative flex flex-col items-center max-w-sm w-full">
        {/* Animated Brand Emblem */}
        <motion.div
          animate={{
            scale: [1, 1.08, 1],
            rotate: [0, 2, -2, 0],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="relative mb-8"
        >
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-[#00ADA5] via-[#028AC4] to-[#0489E3] p-0.5 shadow-2xl shadow-[#00ADA5]/30">
            <div className="w-full h-full bg-[#0d0d14] rounded-[22px] flex items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-tr from-[#00ADA5]/20 to-transparent opacity-50" />
              <img src="/5e1c137b-101c-4614-ac4c-f3879c6fe059.png" alt="FeelFreak Logo" className="w-16 h-16 rounded-xl object-contain drop-shadow-[0_0_20px_rgba(0,173,165,0.8)]" />
            </div>
          </div>
          <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-gradient-to-r from-[#00ADA5] to-[#028AC4] border border-white/20 flex items-center justify-center shadow-lg">
            <Zap className="w-4 h-4 text-white fill-white" />
          </div>
        </motion.div>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          <h1 className="text-3xl font-black  tracking-tighter text-white uppercase font-sans">
            FEEL<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00ADA5] via-[#028AC4] to-[#0489E3]">FREAK</span>
          </h1>
          <p className="text-xs tracking-widest text-zinc-400 uppercase font-mono mt-1">
            Raw Takes • Pure Stakes • Daily Arena
          </p>
        </motion.div>

        {/* Progress Bar Container */}
        <div className="w-full bg-zinc-900/90 border border-zinc-800 rounded-full h-3 p-0.5 overflow-hidden shadow-inner mb-3">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[#00ADA5] via-[#028AC4] to-[#0489E3]"
            style={{ width: `${progress}%` }}
            transition={{ ease: 'easeOut', duration: 0.2 }}
          />
        </div>

        {/* Progress % and Status Text */}
        <div className="w-full flex items-center justify-between text-xs font-mono text-zinc-400">
          <span className="text-zinc-500">{statusText}</span>
          <span className="text-amber-400 font-bold">{progress}%</span>
        </div>
      </div>
    </motion.div>
  );
};
