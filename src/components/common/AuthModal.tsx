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
  KeyRound,
  RotateCcw,
  Globe,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { api } from '../../lib/api';
import { User, Community } from '../../types';
import { triggerRewardConfetti } from '../../lib/confetti';
import { FreakNexus } from '../three/FreakNexus';
import { useTheme } from '../../context/ThemeContext';

interface AuthModalProps {
  onSuccess: (user: User) => void;
  initialMode?: 'login' | 'register';
  canClose?: boolean;
  onClose?: () => void;
  availableCommunities?: Community[];
}

const DEFAULT_TRIBES = [
  {
    id: 'comm_sports',
    name: 'Sports Freaks',
    icon: '⚽',
    tagline: 'GOAT debates, cricket rivalries, UCL nights, F1 & clutch plays',
    category: 'Sports',
    badge: 'High Voltage ⚡',
  },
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

export const COUNTRIES = [
  { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'IN', name: 'India', flag: '🇮🇳' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪' },
  { code: 'ZA', name: 'South Africa', flag: '🇿🇦' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺' },
  { code: 'SG', name: 'Singapore', flag: '🇸🇬' },
  { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷' },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷' },
  { code: 'NL', name: 'Netherlands', flag: '🇳🇱' },
  { code: 'SE', name: 'Sweden', flag: '🇸🇪' },
  { code: 'CH', name: 'Switzerland', flag: '🇨🇭' },
  { code: 'GLOBAL', name: 'Global / International', flag: '🌐' },
];

export const AuthModal: React.FC<AuthModalProps> = ({
  onSuccess,
  initialMode = 'login',
  canClose = false,
  onClose,
  availableCommunities,
}) => {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  const [registerStep, setRegisterStep] = useState<'CREDENTIALS' | 'TRIBES'>('CREDENTIALS');
  const [forgotStep, setForgotStep] = useState<'EMAIL' | 'CODE'>('EMAIL');
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [forgotSuccess, setForgotSuccess] = useState(false);
  const [devCode, setDevCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [successStage, setSuccessStage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Form Fields
  const [loginInput, setLoginInput] = useState('');
  const [username, setUsername] = useState('');
  const [usernameStatus, setUsernameStatus] = useState<{ available: boolean; message?: string } | null>(null);
  const [usernameChecking, setUsernameChecking] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [stanceTag, setStanceTag] = useState('Tech Accelerationist (e/acc)');
  const [country, setCountry] = useState('United States');
  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
  const countryDropdownRef = useRef<HTMLDivElement>(null);
  const [bio, setBio] = useState('');

  // Close country dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (countryDropdownRef.current && !countryDropdownRef.current.contains(e.target as Node)) {
        setCountryDropdownOpen(false);
      }
    };
    if (countryDropdownOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [countryDropdownOpen]);

  // Selected tribes
  const [selectedTribes, setSelectedTribes] = useState<string[]>(['comm_ai', 'comm_startup']);

  // Real-time debounce username uniqueness checker
  useEffect(() => {
    const clean = (username || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (!clean || clean.length < 3) {
      setUsernameStatus(null);
      setUsernameChecking(false);
      return;
    }

    setUsernameChecking(true);
    const timer = setTimeout(async () => {
      try {
        const res = await api.checkUsername(clean);
        setUsernameStatus(res);
      } catch {
        setUsernameStatus({ available: true, message: 'Available' });
      } finally {
        setUsernameChecking(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [username]);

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
  }, [mode, registerStep, forgotStep]);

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

    if (usernameStatus && !usernameStatus.available) {
      setError('This username is already taken. Please choose another one.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter.');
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
        country,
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

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.forgotPassword(forgotEmail);
      setDevCode(res.token || null);
      setForgotStep('CODE');
    } catch (err: any) {
      setError(err.message || 'Failed to send reset code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!resetCode || resetCode.length !== 6) {
      setError('Please enter the 6-digit code from your email.');
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      await api.resetPassword(resetCode, newPassword);
      setForgotSuccess(true);
      if (panelRef.current) {
        gsap.to(panelRef.current, {
          boxShadow: '0 0 70px rgba(16,185,129,0.45)',
          duration: 0.7,
          ease: 'power3.out',
        });
      }
      // Auto-switch back to login after 2s
      setTimeout(() => {
        setMode('login');
        setForgotStep('EMAIL');
        setForgotSuccess(false);
        setDevCode(null);
        setResetCode('');
        setNewPassword('');
        setForgotEmail('');
        setError(null);
      }, 2200);
    } catch (err: any) {
      setError(err.message || 'Reset failed. Please try again.');
    } finally {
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

  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === 'light';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-10 overflow-y-auto">
      {/* Complete Heavy Blur & Dimmed Backdrop Overlay */}
      <div 
        onClick={canClose && onClose ? onClose : undefined}
        className={`fixed inset-0 backdrop-blur-xl transition-all duration-300 ${
          isLight ? 'bg-slate-900/40 backdrop-saturate-150' : 'bg-black/80 backdrop-saturate-150'
        }`}
        style={{ backdropFilter: 'blur(20px) saturate(160%)', WebkitBackdropFilter: 'blur(20px) saturate(160%)' }}
      />

      {/* 1. Full-Screen Interactive Three.js Background */}
      <FreakNexus />

      {/* 2. Ambient Atmosphere Orbs */}
      <div
        className={`absolute top-1/4 left-1/4 -translate-x-1/2 w-96 h-96 rounded-full blur-[140px] pointer-events-none ${isLight ? 'bg-amber-400/20' : 'bg-purple-600/15'
          }`}
      />
      <div
        className={`absolute bottom-1/4 right-1/4 w-[28rem] h-[28rem] rounded-full blur-[160px] pointer-events-none ${isLight ? 'bg-indigo-400/20' : 'bg-amber-500/10'
          }`}
      />

      {/* 3. Dual-Pane Futuristic Identity Portal */}
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className={`relative z-10 w-full max-w-5xl rounded-[2.5rem] shadow-2xl border my-auto overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[660px] transition-colors duration-200 ${isLight
          ? 'bg-white/95 border-slate-200 shadow-slate-300/60'
          : 'bg-[#090b13]/90 border-white/[0.09] shadow-purple-950/40'
          }`}
        style={{
          boxShadow: isLight
            ? '0 25px 50px -12px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(0, 0, 0, 0.05)'
            : '0 30px 80px -15px rgba(0,0,0,0.9), inset 0 1px 1px 0 rgba(255,255,255,0.12)',
        }}
      >
        {/* Top Edge Gradient Laser Line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#00ADA5] to-[#028AC4] opacity-90 z-20" />

        {/* Futuristic Corner Tick Marks */}
        <div className="absolute top-3 left-3 w-2.5 h-2.5 border-t border-l border-[#00ADA5]/50 pointer-events-none z-20" />
        <div className="absolute top-3 right-3 w-2.5 h-2.5 border-t border-r border-[#00ADA5]/50 pointer-events-none z-20" />
        <div className="absolute bottom-3 left-3 w-2.5 h-2.5 border-b border-l border-[#00ADA5]/50 pointer-events-none z-20" />
        <div className="absolute bottom-3 right-3 w-2.5 h-2.5 border-b border-r border-[#00ADA5]/50 pointer-events-none z-20" />

        {/* LEFT SIDE: Platform Storytelling & Core Arena Lore */}
        <div
          ref={leftShowcaseRef}
          className={`lg:col-span-6 p-8 sm:p-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r relative overflow-hidden transition-colors ${isLight
            ? 'border-slate-200 bg-gradient-to-br from-slate-50 via-white to-blue-50/20'
            : 'border-white/[0.08] bg-gradient-to-br from-[#0c0e1a]/95 via-[#080a12]/90 to-[#05060b]/95'
            }`}
        >
          {/* Subtle Cyber Grid */}
          <div className="absolute inset-0 bg-[radial-gradient(#00ADA5_1px,transparent_1px)] [background-size:18px_18px] opacity-10 pointer-events-none" />

          {/* Top Branding */}
          <div className="relative z-10">
            <div className="mb-6 flex items-center">
              <BrandLogo size="md" />
            </div>

            {/* Custom Requested Lines */}
            <div className="space-y-3.5">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-mono text-[10px] font-bold uppercase tracking-wider bg-[#00ADA5]/10 border-[#00ADA5]/20 text-[#00ADA5] dark:text-teal-400`}>
                <Zap className="w-3 h-3 text-[#00ADA5] dark:text-teal-400" />
                High-Stakes Debate Protocol
              </span>

              <h2 className={`text-2xl sm:text-3xl font-black leading-tight tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                &ldquo;Stop Whispering. <br />
                <span className="text-[#00ADA5] dark:text-teal-400">Start Debating.&rdquo;</span>
              </h2>

              <p className={`text-xs sm:text-sm leading-relaxed max-w-md ${isLight ? 'text-slate-600' : 'text-neutral-400'}`}>
                Stake your points, back your takes, and rule your tribe. Step inside the digital colosseum where truth is forged through live 1v1 clashes, market predictions, and community consensus.
              </p>
            </div>
          </div>

          {/* Middle 3 Core Pillars Cards */}
          <div className="relative z-10 space-y-3 py-6 my-auto">
            <div className={`p-3.5 rounded-2xl border backdrop-blur-sm flex items-start gap-3 hover:border-[#00ADA5]/40 transition-colors group ${isLight
              ? 'bg-slate-50/90 border-slate-200/80 shadow-sm'
              : 'bg-[#0e111f]/70 border-white/[0.06]'
              }`}>
              <div className="p-2 rounded-xl bg-[#00ADA5]/10 text-[#00ADA5] dark:text-teal-400 shrink-0 mt-0.5 group-hover:scale-110 transition-transform">
                <Swords className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h4 className={`text-xs font-bold font-mono flex items-center gap-1.5 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  <span>1v1 Live Debate Clashes</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-gradient-to-r from-[#00ADA5] to-[#028AC4] text-white font-black uppercase">LIVE</span>
                </h4>
                <p className={`text-[11px] mt-0.5 leading-snug ${isLight ? 'text-slate-500' : 'text-neutral-400'}`}>
                  Challenge opponents in real-time round-based arenas judged by community consensus.
                </p>
              </div>
            </div>

            <div className={`p-3.5 rounded-2xl border backdrop-blur-sm flex items-start gap-3 hover:border-[#00ADA5]/40 transition-colors group ${isLight
              ? 'bg-slate-50/90 border-slate-200/80 shadow-sm'
              : 'bg-[#0e111f]/70 border-white/[0.06]'
              }`}>
              <div className="p-2 rounded-xl bg-[#00ADA5]/10 text-[#00ADA5] dark:text-teal-400 shrink-0 mt-0.5 group-hover:scale-110 transition-transform">
                <Radio className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h4 className={`text-xs font-bold font-mono ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  Autonomous Tribe Governance
                </h4>
                <p className={`text-[11px] mt-0.5 leading-snug ${isLight ? 'text-slate-500' : 'text-neutral-400'}`}>
                  Rise to Tribe Captain, govern community rules, and host high-stakes motions.
                </p>
              </div>
            </div>

            <div className={`p-3.5 rounded-2xl border backdrop-blur-sm flex items-start gap-3 hover:border-[#00ADA5]/40 transition-colors group ${isLight
              ? 'bg-slate-50/90 border-slate-200/80 shadow-sm'
              : 'bg-[#0e111f]/70 border-white/[0.06]'
              }`}>
              <div className="p-2 rounded-xl bg-[#00ADA5]/10 text-[#00ADA5] dark:text-teal-400 shrink-0 mt-0.5 group-hover:scale-110 transition-transform">
                <Trophy className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h4 className={`text-xs font-bold font-mono ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  +100 FP Genesis Starter Bonus
                </h4>
                <p className={`text-[11px] mt-0.5 leading-snug ${isLight ? 'text-slate-500' : 'text-neutral-400'}`}>
                  Every newly registered freak immediately receives 100 starter Freak Points.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE: Interactive Login & Sign-Up Panel */}
        <div className={`lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center relative transition-colors ${isLight ? 'bg-white' : 'bg-black/40'
          }`}>
          {canClose && onClose && (
            <button
              onClick={onClose}
              className={`absolute top-6 right-6 p-2 rounded-xl transition-colors cursor-pointer z-30 ${isLight ? 'text-slate-400 hover:text-slate-800 hover:bg-slate-100' : 'text-neutral-500 hover:text-white hover:bg-white/5'
                }`}
            >
              ✕
            </button>
          )}

          <div className="w-full my-auto">
            {/* Mode Switcher Tabs */}
            {!(mode === 'register' && registerStep === 'TRIBES') && mode !== 'forgot' && (
              <div className={`grid grid-cols-2 p-1.5 border rounded-2xl mb-6 ${isLight ? 'bg-slate-100 border-slate-200' : 'bg-neutral-900/90 border-white/[0.06]'
                }`}>
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                  }}
                  className={`py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer font-mono ${mode === 'login'
                    ? 'bg-gradient-to-r from-[#00ADA5] to-[#028AC4] text-white shadow-sm font-black'
                    : isLight
                      ? 'text-slate-500 hover:text-slate-900'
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
                  className={`py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer font-mono ${mode === 'register'
                    ? 'bg-gradient-to-r from-[#00ADA5] to-[#028AC4] text-white shadow-sm font-black'
                    : isLight
                      ? 'text-slate-500 hover:text-slate-900'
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
                    <h3 className={`text-lg font-bold font-sans ${isLight ? 'text-slate-900' : 'text-white'}`}>Welcome Back, Freak</h3>
                    <p className={`text-xs font-mono ${isLight ? 'text-slate-500' : 'text-neutral-400'}`}>Sign in with your registered username or email.</p>
                  </div>

                  <div>
                    <label className={`block text-[11px] font-mono uppercase tracking-wider mb-1.5 flex items-center justify-between ${isLight ? 'text-slate-600' : 'text-neutral-400'
                      }`}>
                      <span>Username or Email</span>
                      <span className={`text-[10px] font-bold ${isLight ? 'text-slate-400' : 'text-neutral-500'}`}>REQUIRED</span>
                    </label>
                    <div className="relative group">
                      <UserIcon className={`w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${isLight ? 'text-slate-400 group-focus-within:text-[#00ADA5]' : 'text-neutral-500 group-focus-within:text-teal-400'
                        }`} />
                      <input
                        type="text"
                        required
                        placeholder="e.g. username or you@example.com"
                        value={loginInput}
                        onChange={(e) => setLoginInput(e.target.value)}
                        className={`w-full border rounded-xl pl-11 pr-4 py-3 text-xs focus:outline-none focus:ring-1 transition-all font-mono ${isLight
                          ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-[#00ADA5] focus:ring-[#00ADA5]/20'
                          : 'bg-[#05060b]/90 border-neutral-800 text-white placeholder-neutral-600 focus:border-[#00ADA5] focus:ring-[#00ADA5]/50'
                          }`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={`block text-[11px] font-mono uppercase tracking-wider mb-1.5 ${isLight ? 'text-slate-600' : 'text-neutral-400'
                      }`}>
                      Password
                    </label>
                    <div className="relative group">
                      <Lock className={`w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${isLight ? 'text-slate-400 group-focus-within:text-[#00ADA5]' : 'text-neutral-500 group-focus-within:text-teal-400'
                        }`} />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className={`w-full border rounded-xl pl-11 pr-11 py-3 text-xs focus:outline-none focus:ring-1 transition-all font-mono ${isLight
                          ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-[#00ADA5] focus:ring-[#00ADA5]/20'
                          : 'bg-[#05060b]/90 border-neutral-800 text-white placeholder-neutral-600 focus:border-[#00ADA5] focus:ring-[#00ADA5]/50'
                          }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className={`absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors cursor-pointer ${isLight ? 'text-slate-400 hover:text-slate-700' : 'text-neutral-500 hover:text-neutral-300'
                          }`}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    ref={ctaButtonRef}
                    type="submit"
                    disabled={loading}
                    className="w-full mt-3 py-3.5 rounded-xl bg-gradient-to-r from-[#00ADA5] to-[#028AC4] hover:opacity-95 text-white font-black text-xs uppercase tracking-widest font-mono shadow-md transition-all transform hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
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

                  {/* Forgot Password Link */}
                  <div className="text-center mt-3">
                    <button
                      type="button"
                      onClick={() => { setMode('forgot'); setForgotStep('EMAIL'); setError(null); setDevCode(null); }}
                      className={`text-[11px] font-mono underline underline-offset-2 transition-colors cursor-pointer ${isLight ? 'text-slate-400 hover:text-amber-600' : 'text-neutral-500 hover:text-amber-400'
                        }`}
                    >
                      Forgot your password?
                    </button>
                  </div>
                </form>
              )}

              {/* 1b. FORGOT PASSWORD PANEL */}
              {mode === 'forgot' && (
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex items-center gap-3 mb-2">
                    <button
                      type="button"
                      aria-label="Back to sign in"
                      onClick={() => { setMode('login'); setForgotStep('EMAIL'); setError(null); setDevCode(null); }}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${isLight ? 'text-slate-400 hover:text-slate-700 hover:bg-slate-100' : 'text-neutral-500 hover:text-white hover:bg-white/5'
                        }`}
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div>
                      <h3 className={`text-lg font-bold font-sans ${isLight ? 'text-slate-900' : 'text-white'}`}>
                        {forgotStep === 'EMAIL' ? 'Reset Your Password 🔑' : 'Enter Reset Code 🔐'}
                      </h3>
                      <p className={`text-xs font-mono ${isLight ? 'text-slate-500' : 'text-neutral-400'}`}>
                        {forgotStep === 'EMAIL'
                          ? 'Enter your email and we\'ll send a 6-digit code.'
                          : 'Check your email for the 6-digit reset code.'}
                      </p>
                    </div>
                  </div>

                  {/* Success state */}
                  {forgotSuccess ? (
                    <div className="flex flex-col items-center gap-3 py-8">
                      <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
                        <Check className="w-7 h-7 text-emerald-400" />
                      </div>
                      <p className={`text-sm font-bold font-mono ${isLight ? 'text-slate-800' : 'text-white'}`}>Password Reset!</p>
                      <p className={`text-xs text-center ${isLight ? 'text-slate-500' : 'text-neutral-400'}`}>Redirecting you to sign in...</p>
                    </div>
                  ) : forgotStep === 'EMAIL' ? (
                    /* Step 1: Email */
                    <form onSubmit={handleForgotSubmit} className="space-y-4">
                      <div>
                        <label className={`block text-[11px] font-mono uppercase tracking-wider mb-1.5 ${isLight ? 'text-slate-600' : 'text-neutral-400'
                          }`}>
                          Registered Email
                        </label>
                        <div className="relative group">
                          <Mail className={`w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${isLight ? 'text-slate-400 group-focus-within:text-purple-600' : 'text-neutral-500 group-focus-within:text-purple-400'
                            }`} />
                          <input
                            type="email"
                            required
                            placeholder="you@example.com"
                            value={forgotEmail}
                            onChange={(e) => setForgotEmail(e.target.value)}
                            className={`w-full border rounded-xl pl-11 pr-4 py-3 text-xs focus:outline-none focus:ring-1 transition-all font-mono ${isLight
                              ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-purple-500 focus:ring-purple-500/20'
                              : 'bg-[#05060b]/90 border-neutral-800 text-white placeholder-neutral-600 focus:border-purple-500 focus:ring-purple-500/50'
                              }`}
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-95 text-white font-black text-xs uppercase tracking-widest font-mono shadow-xl transition-all transform hover:-translate-y-0.5 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        {loading ? (
                          <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /><span>SENDING CODE...</span></>
                        ) : (
                          <><KeyRound className="w-4 h-4" /><span>SEND RESET CODE</span></>
                        )}
                      </button>
                    </form>
                  ) : (
                    /* Step 2: Code + New Password */
                    <form onSubmit={handleResetSubmit} className="space-y-4">
                      {/* Dev hint banner */}
                      {devCode && (
                        <div className={`p-3 rounded-xl border text-xs font-mono flex items-start gap-2 ${isLight ? 'bg-amber-50 border-amber-300 text-amber-700' : 'bg-amber-950/40 border-amber-600/40 text-amber-300'
                          }`}>
                          <Zap className="w-4 h-4 shrink-0 mt-0.5" />
                          <span><strong>Dev mode:</strong> your code is <strong className="tracking-widest">{devCode}</strong></span>
                        </div>
                      )}

                      <div>
                        <label className={`block text-[11px] font-mono uppercase tracking-wider mb-1.5 ${isLight ? 'text-slate-600' : 'text-neutral-400'
                          }`}>
                          6-Digit Reset Code
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          required
                          placeholder="••••••"
                          value={resetCode}
                          onChange={(e) => setResetCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                          className={`w-full border rounded-xl px-4 py-3 text-center text-xl tracking-[0.5em] font-mono font-bold focus:outline-none focus:ring-1 transition-all ${isLight
                            ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-purple-500 focus:ring-purple-500/20'
                            : 'bg-[#05060b]/90 border-neutral-800 text-white focus:border-purple-500 focus:ring-purple-500/50'
                            }`}
                        />
                      </div>

                      <div>
                        <label className={`block text-[11px] font-mono uppercase tracking-wider mb-1.5 ${isLight ? 'text-slate-600' : 'text-neutral-400'
                          }`}>
                          New Password
                        </label>
                        <div className="relative group">
                          <Lock className={`w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${isLight ? 'text-slate-400 group-focus-within:text-emerald-600' : 'text-neutral-500 group-focus-within:text-emerald-400'
                            }`} />
                          <input
                            type={showNewPassword ? 'text' : 'password'}
                            required
                            minLength={6}
                            placeholder="Min. 6 characters"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className={`w-full border rounded-xl pl-11 pr-11 py-3 text-xs focus:outline-none focus:ring-1 transition-all font-mono ${isLight
                              ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:ring-emerald-500/20'
                              : 'bg-[#05060b]/90 border-neutral-800 text-white placeholder-neutral-600 focus:border-emerald-500 focus:ring-emerald-500/50'
                              }`}
                          />
                          <button
                            type="button"
                            aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            className={`absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors cursor-pointer ${isLight ? 'text-slate-400 hover:text-slate-700' : 'text-neutral-500 hover:text-neutral-300'
                              }`}
                          >
                            {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-95 text-white font-black text-xs uppercase tracking-widest font-mono shadow-xl transition-all transform hover:-translate-y-0.5 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        {loading ? (
                          <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /><span>RESETTING...</span></>
                        ) : (
                          <><Check className="w-4 h-4" /><span>RESET PASSWORD</span></>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => { setForgotStep('EMAIL'); setDevCode(null); setResetCode(''); setError(null); }}
                        className={`w-full text-center text-[11px] font-mono underline underline-offset-2 transition-colors cursor-pointer flex items-center justify-center gap-1 ${isLight ? 'text-slate-400 hover:text-slate-700' : 'text-neutral-500 hover:text-neutral-300'
                          }`}
                      >
                        <RotateCcw className="w-3 h-3" /> Resend code
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* 2. SIGN UP STEP 1: CREDENTIALS & DEBATE STANCE */}
              {mode === 'register' && registerStep === 'CREDENTIALS' && (
                <form onSubmit={handleNextToTribes} className="space-y-3">
                  <div className="mb-1">
                    <h3 className={`text-lg font-bold font-sans ${isLight ? 'text-slate-900' : 'text-white'}`}>Create Your Freak Identity</h3>
                    <p className={`text-xs font-mono ${isLight ? 'text-slate-500' : 'text-neutral-400'}`}>Claim your handle and establish your debate stance.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className={`block text-[10px] font-mono uppercase tracking-wider ${isLight ? 'text-slate-600' : 'text-neutral-400'}`}>
                          Username *
                        </label>
                        {usernameChecking ? (
                          <span className="text-[9px] font-mono text-neutral-400 animate-pulse">Checking...</span>
                        ) : usernameStatus ? (
                          <span className={`text-[9px] font-mono font-bold flex items-center gap-1 ${
                            usernameStatus.available ? 'text-emerald-500' : 'text-rose-500'
                          }`}>
                            {usernameStatus.available ? '✓ AVAILABLE' : '✗ ALREADY TAKEN'}
                          </span>
                        ) : null}
                      </div>
                      <div className="relative group">
                        <span className={`text-xs font-mono absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${
                          usernameStatus && !usernameStatus.available
                            ? 'text-rose-500'
                            : isLight
                              ? 'text-slate-400 group-focus-within:text-amber-600'
                              : 'text-neutral-500 group-focus-within:text-amber-400'
                        }`}>
                          @
                        </span>
                        <input
                          type="text"
                          required
                          placeholder="elena_vasquez"
                          value={username}
                          onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                          className={`w-full border rounded-xl pl-8 pr-3 py-2 text-xs font-mono focus:outline-none transition-colors ${
                            usernameStatus && !usernameStatus.available
                              ? 'border-rose-500 text-rose-300 bg-rose-950/20 focus:border-rose-500'
                              : usernameStatus?.available
                              ? 'border-emerald-500 text-emerald-300 bg-emerald-950/10 focus:border-emerald-500'
                              : isLight
                              ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-amber-500'
                              : 'bg-[#05060b]/90 border-neutral-800 text-white placeholder-neutral-600 focus:border-amber-500'
                          }`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={`block text-[10px] font-mono uppercase tracking-wider mb-1 ${isLight ? 'text-slate-600' : 'text-neutral-400'}`}>
                        Display Name
                      </label>
                      <input
                        type="text"
                        placeholder="Elena Vasquez"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className={`w-full border rounded-xl px-3.5 py-2 text-xs focus:outline-none ${isLight
                          ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-amber-500'
                          : 'bg-[#05060b]/90 border-neutral-800 text-white placeholder-neutral-600 focus:border-amber-500'
                          }`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className={`block text-[10px] font-mono uppercase tracking-wider mb-1 ${isLight ? 'text-slate-600' : 'text-neutral-400'}`}>
                        Email Address *
                      </label>
                      <div className="relative group">
                        <Mail className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors ${isLight ? 'text-slate-400 group-focus-within:text-purple-600' : 'text-neutral-500 group-focus-within:text-purple-400'
                          }`} />
                        <input
                          type="email"
                          required
                          placeholder="elena@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className={`w-full border rounded-xl pl-10 pr-3 py-2 text-xs font-mono focus:outline-none ${isLight
                            ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-purple-500'
                            : 'bg-[#05060b]/90 border-neutral-800 text-white placeholder-neutral-600 focus:border-purple-500'
                            }`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={`block text-[10px] font-mono uppercase tracking-wider mb-1 ${isLight ? 'text-slate-600' : 'text-neutral-400'}`}>
                        Country / Region *
                      </label>
                      <div className="relative" ref={countryDropdownRef}>
                        <button
                          type="button"
                          onClick={() => setCountryDropdownOpen(!countryDropdownOpen)}
                          className={`w-full border rounded-xl pl-10 pr-8 py-2 text-xs font-mono flex items-center justify-between text-left transition-colors cursor-pointer ${
                            isLight
                              ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-amber-500'
                              : 'bg-[#05060b]/90 border-neutral-800 text-white focus:border-amber-500'
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate">
                            <Globe className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors ${
                              isLight ? 'text-slate-400' : 'text-neutral-500'
                            }`} />
                            <span className="text-sm leading-none">
                              {COUNTRIES.find((c) => c.name === country)?.flag || '🌐'}
                            </span>
                            <span className="truncate">{country}</span>
                          </div>
                          <span className="text-[10px] opacity-60">▼</span>
                        </button>

                        {countryDropdownOpen && (
                          <div className={`absolute left-0 right-0 top-full mt-1.5 z-50 max-h-56 overflow-y-auto rounded-xl border shadow-2xl backdrop-blur-md transition-all ${
                            isLight
                              ? 'bg-white/95 border-slate-200 text-slate-900 shadow-slate-900/10 divide-slate-100'
                              : 'bg-[#0c0e1a]/95 border-white/10 text-white shadow-black/80 divide-white/5'
                          }`}>
                            <div className="p-1 space-y-0.5">
                              {COUNTRIES.map((c) => {
                                const isSelected = country === c.name;
                                return (
                                  <button
                                    key={c.code}
                                    type="button"
                                    onClick={() => {
                                      setCountry(c.name);
                                      setCountryDropdownOpen(false);
                                    }}
                                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-mono transition-colors text-left cursor-pointer ${
                                      isSelected
                                        ? 'bg-[#00ADA5]/15 text-[#00ADA5] font-bold dark:text-teal-400'
                                        : isLight
                                        ? 'hover:bg-slate-100 text-slate-700'
                                        : 'hover:bg-white/5 text-neutral-300'
                                    }`}
                                  >
                                    <span className="flex items-center gap-2.5 truncate">
                                      <span className="text-base leading-none">{c.flag}</span>
                                      <span className="truncate">{c.name}</span>
                                    </span>
                                    {isSelected && <Check className="w-3.5 h-3.5 text-[#00ADA5] shrink-0" />}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className={`block text-[10px] font-mono uppercase tracking-wider mb-1 ${isLight ? 'text-slate-600' : 'text-neutral-400'}`}>
                        Password *
                      </label>
                      <div className="relative group">
                        <Lock className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors ${isLight ? 'text-slate-400 group-focus-within:text-purple-600' : 'text-neutral-500 group-focus-within:text-purple-400'
                          }`} />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          placeholder="Create password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className={`w-full border rounded-xl pl-10 pr-9 py-2 text-xs font-mono focus:outline-none ${isLight
                            ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-purple-500'
                            : 'bg-[#05060b]/90 border-neutral-800 text-white placeholder-neutral-600 focus:border-purple-500'
                            }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className={`absolute right-2.5 top-1/2 -translate-y-1/2 transition-colors cursor-pointer ${isLight ? 'text-slate-400 hover:text-slate-700' : 'text-neutral-500 hover:text-neutral-300'
                            }`}
                        >
                          {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className={`block text-[10px] font-mono uppercase tracking-wider mb-1 ${isLight ? 'text-slate-600' : 'text-neutral-400'}`}>
                        Confirm Password *
                      </label>
                      <div className="relative group">
                        <Lock className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors ${isLight ? 'text-slate-400 group-focus-within:text-amber-600' : 'text-neutral-500 group-focus-within:text-amber-400'
                          }`} />
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          required
                          placeholder="Repeat password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className={`w-full border rounded-xl pl-10 pr-9 py-2 text-xs font-mono focus:outline-none ${confirmPassword && password !== confirmPassword
                            ? 'border-rose-500 focus:border-rose-500'
                            : isLight
                              ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-amber-500'
                              : 'bg-[#05060b]/90 border-neutral-800 text-white placeholder-neutral-600 focus:border-amber-500'
                            }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className={`absolute right-2.5 top-1/2 -translate-y-1/2 transition-colors cursor-pointer ${isLight ? 'text-slate-400 hover:text-slate-700' : 'text-neutral-500 hover:text-neutral-300'
                            }`}
                        >
                          {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Password Strength and Matching Status */}
                  {password.length > 0 && (
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <div className="flex-1 flex items-center gap-2">
                        <div className={`flex-1 h-1 rounded-full overflow-hidden flex gap-1 ${isLight ? 'bg-slate-200' : 'bg-neutral-800'}`}>
                          {[1, 2, 3, 4].map((step) => (
                            <div
                              key={step}
                              className={`h-full flex-1 rounded-full transition-all duration-300 ${passStrength >= step ? strengthColors[passStrength - 1] : isLight ? 'bg-slate-200' : 'bg-neutral-800'
                                }`}
                            />
                          ))}
                        </div>
                        <span className={`text-[9px] font-mono font-bold ${isLight ? 'text-slate-500' : 'text-neutral-400'}`}>
                          {strengthLabels[passStrength - 1] || 'TOO SHORT'}
                        </span>
                      </div>

                      {confirmPassword.length > 0 && (
                        <span className={`text-[9px] font-mono font-bold ${password === confirmPassword ? 'text-emerald-500' : 'text-rose-500'
                          }`}>
                          {password === confirmPassword ? '✓ MATCH' : '✕ MISMATCH'}
                        </span>
                      )}
                    </div>
                  )}

                  <button
                    ref={ctaButtonRef}
                    type="submit"
                    className="w-full mt-2 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-purple-600 hover:opacity-95 text-white font-black text-xs uppercase tracking-widest font-mono shadow-xl transition-all transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-2"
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
                      <h3 className={`text-xs font-bold font-mono flex items-center gap-1.5 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                        <Compass className="w-4 h-4 text-amber-500" />
                        <span>CHOOSE YOUR ALLIANCES</span>
                      </h3>
                      <p className={`text-[10px] mt-0.5 ${isLight ? 'text-slate-500' : 'text-neutral-400'}`}>
                        Select 1 or more factions to seed your personalized feed.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRegisterStep('CREDENTIALS')}
                      className={`text-[10px] font-mono hover:underline flex items-center gap-1 ${isLight ? 'text-slate-500 hover:text-slate-900' : 'text-neutral-400 hover:text-white'
                        }`}
                    >
                      <ArrowLeft className="w-3 h-3" />
                      <span>Back</span>
                    </button>
                  </div>

                  <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                    {tribesList.map((tribe) => {
                      const isSelected = selectedTribes.includes(tribe.id);
                      return (
                        <div
                          key={tribe.id}
                          onClick={() => toggleTribe(tribe.id)}
                          className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${isSelected
                            ? 'bg-amber-500/10 border-amber-500/50 shadow-sm'
                            : isLight
                              ? 'bg-slate-50 border-slate-200 hover:border-slate-300'
                              : 'bg-neutral-900/60 border-white/[0.06] hover:border-white/20'
                            }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-xl">{tribe.icon || '🔥'}</span>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className={`text-xs font-bold font-mono ${isLight ? 'text-slate-900' : 'text-white'}`}>
                                  {tribe.name}
                                </span>
                                {tribe.badge && (
                                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-600 font-mono font-bold">
                                    {tribe.badge}
                                  </span>
                                )}
                              </div>
                              <p className={`text-[10px] line-clamp-1 ${isLight ? 'text-slate-500' : 'text-neutral-400'}`}>
                                {tribe.tagline || (tribe as any).description}
                              </p>
                            </div>
                          </div>

                          <div
                            className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-colors ${isSelected
                              ? 'bg-amber-500 border-amber-500 text-black font-bold'
                              : isLight
                                ? 'border-slate-300'
                                : 'border-neutral-700'
                              }`}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5" />}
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
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 hover:opacity-95 text-white font-black text-xs uppercase tracking-widest font-mono shadow-xl transition-all transform hover:-translate-y-0.5 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>FORGING FREAK CITIZENSHIP...</span>
                      </div>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>FINALIZE & ENTER THE ARENA (+100 FP)</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
