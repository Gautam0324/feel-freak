import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  Flame,
  Mail,
  Lock,
  User as UserIcon,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  Eye,
  EyeOff,
  Check,
  Compass,
  Radio,
  Swords,
  Layers,
  Cpu,
  Trophy,
  Zap,
  Target,
  FileText,
} from 'lucide-react';
import { api } from '../../lib/api';
import { User, Community } from '../../types';
import { triggerRewardConfetti } from '../../lib/confetti';
import { FreakNexus } from '../three/FreakNexus';

interface AuthModalProps {
  onSuccess: (user: User) => void;
  initialMode?: 'login' | 'register';
  canClose?: boolean;
  onClose?: () => void;
  availableCommunities?: Community[];
}

const DEFAULT_TRIBES = [
  {
    id: 'comm_ai',
    name: 'AI Freaks',
    icon: '🤖',
    tagline: 'AGI frontiers, neural architectures & synthetic minds',
    category: 'Technology',
    badge: 'Trending 🔥',
  },
  {
    id: 'comm_startup',
    name: 'Startup Freaks',
    icon: '🚀',
    tagline: 'PMF bets, founder truths, bootstrapping & venture leverage',
    category: 'Business',
    badge: 'High Stakes ⚡',
  },
  {
    id: 'comm_gaming',
    name: 'Gaming Freaks',
    icon: '🎮',
    tagline: 'GOTY battles, competitive metas & engine physics',
    category: 'Entertainment',
    badge: 'Popular 🏆',
  },
  {
    id: 'comm_money',
    name: 'Money Freaks',
    icon: '💰',
    tagline: 'Macroeconomics, crypto alpha, real estate & sovereignty',
    category: 'Finance',
    badge: 'Alpha 📈',
  },
  {
    id: 'comm_travel',
    name: 'Travel Freaks',
    icon: '✈️',
    tagline: 'Nomad hotspots, authentic gems vs tourist traps',
    category: 'Lifestyle',
    badge: 'Scouted 🌍',
  },
  {
    id: 'comm_relationship',
    name: 'Relationship Freaks',
    icon: '❤️',
    tagline: 'Modern dating dynamics, prenups, trust & boundaries',
    category: 'Life',
    badge: 'Hot Debates 💬',
  },
];

const POPULAR_STANCES = [
  'Tech Accelerationist (e/acc)',
  'Free Speech Absolutist',
  'Macro Bull 🚀',
  'Market Contrarian',
  'AI Doomer / Alignment First',
  'Decentralization Purist',
  'Pragmatic Realist',
];

export const AuthModal: React.FC<AuthModalProps> = ({
  onSuccess,
  initialMode = 'login',
  canClose = false,
  onClose,
  availableCommunities,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [registerStep, setRegisterStep] = useState<'CREDENTIALS' | 'TRIBES'>('CREDENTIALS');
  const [loading, setLoading] = useState(false);
  const [successStage, setSuccessStage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Form Fields
  const [loginInput, setLoginInput] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [stanceTag, setStanceTag] = useState('Tech Accelerationist (e/acc)');
  const [bio, setBio] = useState('');

  // Selected tribes
  const [selectedTribes, setSelectedTribes] = useState<string[]>(['comm_ai', 'comm_startup']);

  // GSAP Animation Refs
  const panelRef = useRef<HTMLDivElement>(null);
  const leftShowcaseRef = useRef<HTMLDivElement>(null);
  const formContainerRef = useRef<HTMLDivElement>(null);
  const ctaButtonRef = useRef<HTMLButtonElement>(null);

  // Password strength score (0-4)
  const getPasswordStrength = (pass: string) => {
    let score = 0;
    if (pass.length >= 6) score++;
    if (pass.length >= 10) score++;
    if (/[A-Z]/.test(pass) && /[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    return score;
  };
  const passStrength = getPasswordStrength(password);
  const strengthLabels = ['WEAK', 'FAIR', 'STRONG', 'VERY STRONG'];
  const strengthColors = ['bg-rose-500', 'bg-amber-500', 'bg-purple-500', 'bg-emerald-400'];

  // GSAP Intro Sequence on Mount
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo(
        panelRef.current,
        { scale: 0.95, opacity: 0, y: 30 },
        { scale: 1, opacity: 1, y: 0, duration: 0.65 }
      )
        .fromTo(
          leftShowcaseRef.current,
          { x: -20, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.55 },
          '-=0.35'
        )
        .fromTo(
          formContainerRef.current,
          { x: 20, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.5 },
          '-=0.3'
        )
        .fromTo(
          ctaButtonRef.current,
          { scale: 0.95, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.4 },
          '-=0.15'
        );
    }, panelRef);

    return () => ctx.revert();
  }, []);

  // Animate form transitions on mode/step change
  useEffect(() => {
    if (!formContainerRef.current) return;
    gsap.fromTo(
      formContainerRef.current,
      { opacity: 0, y: 12, scale: 0.98 },
      { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'power3.out' }
    );
  }, [mode, registerStep]);

  // Error Shake Animation
  useEffect(() => {
    if (error && panelRef.current) {
      gsap.fromTo(
        panelRef.current,
        { x: -6 },
        { x: 6, duration: 0.08, repeat: 4, yoyo: true, ease: 'power2.inOut' }
      );
    }
  }, [error]);

  const toggleTribe = (id: string) => {
    setSelectedTribes((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((t) => t !== id)
          : prev
        : [...prev, id]
    );
  };

  const tribesList =
    availableCommunities && availableCommunities.length > 0
      ? availableCommunities.map((c) => ({
          id: c.id,
          name: c.name,
          icon: c.icon || '🔥',
          tagline: c.tagline || c.description,
          category: c.category || 'General',
          badge: 'Tribe',
        }))
      : DEFAULT_TRIBES;

  const handleNextToTribes = (e: React.FormEvent) => {
    if (e && e.preventDefault) {
      e.preventDefault();
    }
    setError(null);

    const cleanUser = (username || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    const cleanMail = (email || '').trim().toLowerCase();

    if (!cleanUser || !cleanMail || !password) {
      setError('Please fill in all required credentials.');
      return;
    }

    if (cleanUser.length < 3) {
      setError('Username must be at least 3 characters alphanumeric');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setUsername(cleanUser);
    setEmail(cleanMail);
    setRegisterStep('TRIBES');
  };

  const handleFinalRegister = async () => {
    setError(null);
    setLoading(true);

    try {
      const interestsMap: Record<string, number> = {};
      selectedTribes.forEach((tribeId) => {
        const tribe = tribesList.find((t) => t.id === tribeId);
        const catKey = (tribe?.category || 'TECH').toUpperCase();
        interestsMap[catKey] = 90;
      });

      const res = await api.register({
        username,
        displayName: displayName || username,
        email,
        password,
        stanceTag,
        bio,
        selectedCommunityIds: selectedTribes,
        interests: interestsMap,
      });

      // Holographic Success Sequence
      setSuccessStage(true);
      if (panelRef.current) {
        gsap.to(panelRef.current, {
          scale: 1.02,
          boxShadow: '0 0 70px rgba(139, 92, 246, 0.45)',
          duration: 0.7,
          ease: 'power3.out',
        });
      }

      triggerRewardConfetti();
      setTimeout(() => {
        onSuccess(res.user);
      }, 850);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
      setRegisterStep('CREDENTIALS');
      setLoading(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (!loginInput || !password) {
        throw new Error('Please enter both your identifier and password');
      }
      const res = await api.login({ login: loginInput, password });

      // Holographic Success Sequence
      setSuccessStage(true);
      if (panelRef.current) {
        gsap.to(panelRef.current, {
          scale: 1.02,
          boxShadow: '0 0 70px rgba(245, 158, 11, 0.45)',
          duration: 0.7,
          ease: 'power3.out',
        });
      }

      triggerRewardConfetti();
      setTimeout(() => {
        onSuccess(res.user);
      }, 850);
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please verify your credentials.');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-10 overflow-y-auto">
      {/* 1. Full-Screen Interactive Three.js Background */}
      <FreakNexus />

      {/* 2. Ambient Atmosphere Orbs */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 w-96 h-96 bg-purple-600/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[28rem] h-[28rem] bg-amber-500/10 rounded-full blur-[160px] pointer-events-none" />

      {/* 3. Dual-Pane Futuristic Identity Portal */}
      <div
        ref={panelRef}
        className="relative z-10 w-full max-w-5xl rounded-[2.5rem] shadow-2xl backdrop-blur-2xl border border-white/[0.09] bg-[#090b13]/90 shadow-purple-950/40 my-auto overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[660px]"
        style={{
          boxShadow: '0 30px 80px -15px rgba(0,0,0,0.9), inset 0 1px 1px 0 rgba(255,255,255,0.12)',
        }}
      >
        {/* Top Edge Gradient Laser Line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400 via-rose-500 to-purple-500 opacity-90 z-20" />

        {/* Futuristic Corner Tick Marks */}
        <div className="absolute top-3 left-3 w-2.5 h-2.5 border-t border-l border-amber-500/50 pointer-events-none z-20" />
        <div className="absolute top-3 right-3 w-2.5 h-2.5 border-t border-r border-purple-500/50 pointer-events-none z-20" />
        <div className="absolute bottom-3 left-3 w-2.5 h-2.5 border-b border-l border-purple-500/50 pointer-events-none z-20" />
        <div className="absolute bottom-3 right-3 w-2.5 h-2.5 border-b border-r border-amber-500/50 pointer-events-none z-20" />

        {/* LEFT SIDE: Platform Storytelling & Core Arena Lore */}
        <div
          ref={leftShowcaseRef}
          className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/[0.08] bg-gradient-to-br from-[#0c0e1a]/95 via-[#080a12]/90 to-[#05060b]/95 relative overflow-hidden"
        >
          {/* Subtle Cyber Grid */}
          <div className="absolute inset-0 bg-[radial-gradient(#3e3e58_1px,transparent_1px)] [background-size:18px_18px] opacity-15 pointer-events-none" />

          {/* Top Branding */}
          <div className="relative z-10">
            <div className="flex items-center gap-3.5 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 p-[1.5px] shadow-lg shadow-purple-500/30">
                <div className="w-full h-full rounded-[14px] bg-[#0b0c16] flex items-center justify-center">
                  <Flame className="w-6 h-6 text-amber-400 fill-amber-400" />
                </div>
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black italic tracking-tighter text-white uppercase font-sans">
                  FEEL<span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-pink-400 to-purple-400">FREAK</span>
                </h1>
                <p className="text-[10px] font-mono tracking-widest text-neutral-400 uppercase">
                  Arena of High Conviction
                </p>
              </div>
            </div>

            {/* Custom Requested Lines */}
            <div className="space-y-3.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono text-[10px] font-bold uppercase tracking-wider">
                <Zap className="w-3 h-3 text-amber-400" />
                High-Stakes Debate Protocol
              </span>

              <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight tracking-tight">
                &ldquo;Stop Whispering. <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-rose-400 to-purple-400">Start Debating.&rdquo;</span>
              </h2>

              <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed max-w-md">
                Stake your points, back your takes, and rule your tribe. Step inside the digital colosseum where truth is forged through live 1v1 clashes, market predictions, and community consensus.
              </p>
            </div>
          </div>

          {/* Middle 3 Core Pillars Cards */}
          <div className="relative z-10 space-y-3 py-6 my-auto">
            <div className="p-3.5 rounded-2xl bg-[#0e111f]/70 border border-white/[0.06] backdrop-blur-sm flex items-start gap-3 hover:border-amber-500/40 transition-colors group">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 shrink-0 mt-0.5 group-hover:scale-110 transition-transform">
                <Swords className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-white font-mono flex items-center gap-1.5">
                  <span>1v1 Live Debate Clashes</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500 text-black font-black uppercase">LIVE</span>
                </h4>
                <p className="text-[11px] text-neutral-400 mt-0.5 leading-snug">
                  Challenge opponents in real-time round-based arenas judged by community consensus.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#0e111f]/70 border border-white/[0.06] backdrop-blur-sm flex items-start gap-3 hover:border-purple-500/40 transition-colors group">
              <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 shrink-0 mt-0.5 group-hover:scale-110 transition-transform">
                <Radio className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-white font-mono">
                  Autonomous Tribe Governance
                </h4>
                <p className="text-[11px] text-neutral-400 mt-0.5 leading-snug">
                  Rise to Tribe Captain, govern community rules, and host high-stakes motions.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#0e111f]/70 border border-white/[0.06] backdrop-blur-sm flex items-start gap-3 hover:border-emerald-500/40 transition-colors group">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 shrink-0 mt-0.5 group-hover:scale-110 transition-transform">
                <Trophy className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-white font-mono">
                  +100 FP Genesis Starter Bonus
                </h4>
                <p className="text-[11px] text-neutral-400 mt-0.5 leading-snug">
                  Every newly registered freak immediately receives 100 starter Freak Points.
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Live System Indicator */}
          <div className="relative z-10 pt-4 border-t border-white/[0.06] flex items-center justify-between text-[10px] font-mono text-neutral-400">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-neutral-300 font-semibold uppercase">Database Online</span>
            </div>
            <span className="text-neutral-500">2026 GENESIS NEXUS</span>
          </div>
        </div>

        {/* RIGHT SIDE: Interactive Login & Sign-Up Panel */}
        <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-between relative bg-black/40">
          {canClose && onClose && (
            <button
              onClick={onClose}
              className="absolute top-6 right-6 text-neutral-500 hover:text-white p-2 rounded-xl hover:bg-white/5 transition-colors cursor-pointer"
            >
              ✕
            </button>
          )}

          <div>
            {/* Mode Switcher Tabs */}
            {!(mode === 'register' && registerStep === 'TRIBES') && (
              <div className="grid grid-cols-2 p-1.5 bg-neutral-900/90 border border-white/[0.06] rounded-2xl mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                  }}
                  className={`py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer font-mono ${
                    mode === 'login'
                      ? 'bg-neutral-800 text-white shadow-lg shadow-black/60 border border-white/10'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setRegisterStep('CREDENTIALS');
                    setError(null);
                  }}
                  className={`py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer font-mono ${
                    mode === 'register'
                      ? 'bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 text-white shadow-lg shadow-purple-950/60 font-black'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Create Freak ID
                </button>
              </div>
            )}

            {/* Error Banner */}
            {error && (
              <div className="mb-5 p-3.5 bg-rose-950/50 border border-rose-600/50 rounded-xl flex items-start gap-2.5 text-xs text-rose-200 animate-in fade-in zoom-in-95 duration-150">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold font-mono block">⚠ Authentication Error</span>
                  <span>{error}</span>
                </div>
              </div>
            )}

            {/* Dynamic Form Container */}
            <div ref={formContainerRef}>
              {/* 1. SIGN IN FORM */}
              {mode === 'login' && (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div className="mb-2">
                    <h3 className="text-lg font-bold text-white font-sans">Welcome Back, Freak</h3>
                    <p className="text-xs text-neutral-400 font-mono">Sign in with your registered username or email.</p>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-400 mb-1.5 flex items-center justify-between">
                      <span>Username or Email</span>
                      <span className="text-[10px] text-neutral-500 font-bold">REQUIRED</span>
                    </label>
                    <div className="relative group">
                      <UserIcon className="w-4 h-4 text-neutral-500 group-focus-within:text-amber-400 absolute left-4 top-1/2 -translate-y-1/2 transition-colors" />
                      <input
                        type="text"
                        required
                        placeholder="e.g. gautam or you@domain.com"
                        value={loginInput}
                        onChange={(e) => setLoginInput(e.target.value)}
                        className="w-full bg-[#05060b]/90 border border-neutral-800 rounded-xl pl-11 pr-4 py-3 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50 transition-all font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
                      Password
                    </label>
                    <div className="relative group">
                      <Lock className="w-4 h-4 text-neutral-500 group-focus-within:text-purple-400 absolute left-4 top-1/2 -translate-y-1/2 transition-colors" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-[#05060b]/90 border border-neutral-800 rounded-xl pl-11 pr-11 py-3 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/50 transition-all font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 transition-colors cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    ref={ctaButtonRef}
                    type="submit"
                    disabled={loading}
                    className="w-full mt-3 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 hover:opacity-95 text-white font-black text-xs uppercase tracking-widest font-mono shadow-xl shadow-purple-950/50 transition-all transform hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>{successStage ? 'CONNECTED ✓' : 'AUTHENTICATING...'}</span>
                      </div>
                    ) : (
                      <>
                        <span>ENTER THE ARENA</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* 2. SIGN UP STEP 1: CREDENTIALS & DEBATE STANCE */}
              {mode === 'register' && registerStep === 'CREDENTIALS' && (
                <form onSubmit={handleNextToTribes} className="space-y-3">
                  <div className="mb-1">
                    <h3 className="text-lg font-bold text-white font-sans">Create Your Freak Identity</h3>
                    <p className="text-xs text-neutral-400 font-mono">Claim your handle and establish your debate stance.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-mono uppercase tracking-wider text-neutral-400 mb-1">
                        Username *
                      </label>
                      <div className="relative group">
                        <span className="text-xs font-mono text-neutral-500 group-focus-within:text-amber-400 absolute left-3 top-1/2 -translate-y-1/2 transition-colors">
                          @
                        </span>
                        <input
                          type="text"
                          required
                          placeholder="unique_handle"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          className="w-full bg-[#05060b]/90 border border-neutral-800 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-amber-500 font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono uppercase tracking-wider text-neutral-400 mb-1">
                        Display Name
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Satoshi Slayer"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="w-full bg-[#05060b]/90 border border-neutral-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-neutral-400 mb-1">
                      Email Address *
                    </label>
                    <div className="relative group">
                      <Mail className="w-4 h-4 text-neutral-500 group-focus-within:text-purple-400 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
                      <input
                        type="email"
                        required
                        placeholder="freak@feelfreak.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-[#05060b]/90 border border-neutral-800 rounded-xl pl-10 pr-3 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-purple-500 font-mono"
                      />
                    </div>
                  </div>

                  {/* Debate Stance / Philosophy Tag */}
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-neutral-400 mb-1 flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Target className="w-3 h-3 text-amber-400" />
                        <span>Debate Philosophy Stance</span>
                      </span>
                      <span className="text-[9px] text-amber-400 font-mono">ARENA TITLE</span>
                    </label>
                    <select
                      value={stanceTag}
                      onChange={(e) => setStanceTag(e.target.value)}
                      className="w-full bg-[#05060b]/90 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono cursor-pointer"
                    >
                      {POPULAR_STANCES.map((s) => (
                        <option key={s} value={s} className="bg-neutral-900 text-white">
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Personal Bio / Mantra */}
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-neutral-400 mb-1 flex items-center gap-1">
                      <FileText className="w-3 h-3 text-purple-400" />
                      <span>Personal Mantra / Bio (Optional)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Conviction beats consensus. Ready to debate AGI."
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      maxLength={120}
                      className="w-full bg-[#05060b]/90 border border-neutral-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-purple-500 font-sans"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-neutral-400 mb-1">
                      Password *
                    </label>
                    <div className="relative group">
                      <Lock className="w-4 h-4 text-neutral-500 group-focus-within:text-purple-400 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        placeholder="Create a secure password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-[#05060b]/90 border border-neutral-800 rounded-xl pl-10 pr-10 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-purple-500 font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 transition-colors cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>

                    {/* Password Strength Indicator */}
                    {password.length > 0 && (
                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="flex-1 h-1 rounded-full bg-neutral-800 overflow-hidden flex gap-1">
                          {[1, 2, 3, 4].map((step) => (
                            <div
                              key={step}
                              className={`h-full flex-1 rounded-full transition-all duration-300 ${
                                passStrength >= step ? strengthColors[passStrength - 1] : 'bg-neutral-800'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-[9px] font-mono font-bold text-neutral-400">
                          {strengthLabels[passStrength - 1] || 'TOO SHORT'}
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    ref={ctaButtonRef}
                    type="submit"
                    className="w-full mt-2 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-purple-600 hover:opacity-95 text-white font-black text-xs uppercase tracking-widest font-mono shadow-xl shadow-purple-950/40 transition-all transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>STEP 2: CHOOSE YOUR TRIBES</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}

              {/* 3. SIGN UP STEP 2: TRIBE SELECTION */}
              {mode === 'register' && registerStep === 'TRIBES' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xs font-bold text-white font-mono flex items-center gap-1.5">
                        <Compass className="w-4 h-4 text-amber-400" />
                        <span>CHOOSE YOUR ALLIANCES</span>
                      </h3>
                      <p className="text-[10px] text-neutral-400 mt-0.5">
                        Select 1 or more factions to seed your personalized feed.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRegisterStep('CREDENTIALS')}
                      className="flex items-center gap-1 text-[10px] font-mono text-neutral-400 hover:text-white transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-3 h-3" />
                      <span>Back</span>
                    </button>
                  </div>

                  {/* Tribe Picker Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
                    {tribesList.map((tribe) => {
                      const isSelected = selectedTribes.includes(tribe.id);
                      return (
                        <div
                          key={tribe.id}
                          onClick={() => toggleTribe(tribe.id)}
                          className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-2.5 select-none ${
                            isSelected
                              ? 'bg-neutral-900/90 border-amber-500 shadow-md shadow-amber-950/20 ring-1 ring-amber-500/50'
                              : 'bg-[#05060b]/70 border-neutral-800/80 hover:border-neutral-700 opacity-60 hover:opacity-90'
                          }`}
                        >
                          <span className="text-xl shrink-0 mt-0.5">{tribe.icon}</span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-white truncate">{tribe.name}</span>
                              {isSelected && (
                                <span className="w-4 h-4 rounded-full bg-amber-500 text-black flex items-center justify-center text-[9px] font-black shrink-0">
                                  <Check className="w-3 h-3 stroke-[3]" />
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-neutral-400 line-clamp-1 mt-0.5">{tribe.tagline}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    ref={ctaButtonRef}
                    type="button"
                    onClick={handleFinalRegister}
                    disabled={loading || selectedTribes.length === 0}
                    className="w-full mt-2 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 hover:opacity-95 text-white font-black text-xs uppercase tracking-widest font-mono shadow-xl shadow-purple-950/50 transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>{successStage ? 'CONNECTED ✓' : 'INITIALIZING IDENTITY...'}</span>
                      </div>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-amber-300" />
                        <span>INITIALIZE & CLAIM +100 FP</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Security Information */}
          <div className="pt-6 mt-6 border-t border-white/[0.06] flex items-center justify-between text-[10px] font-mono text-neutral-500">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>NEXUS SECURED</span>
            </div>
            <span>JWT AUTH • MYSQL ENCRYPTED</span>
          </div>
        </div>
      </div>
    </div>
  );
};
