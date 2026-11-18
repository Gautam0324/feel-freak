'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { api } from '../../src/lib/api';
import { User } from '../../src/types';
import { AdminView } from '../../src/features/admin/AdminView';
import { ThemeProvider, useTheme } from '../../src/context/ThemeContext';
import {
  ShieldCheck,
  Lock,
  User as UserIcon,
  KeyRound,
  ArrowRight,
  Flame,
  LogOut,
  Sparkles,
  AlertCircle,
  Eye,
  EyeOff,
  Sun,
  Moon,
  Laptop,
  ShieldAlert
} from 'lucide-react';

function AdminHeaderControls({ adminUser, onLogout }: { adminUser: User | null; onLogout: () => void }) {
  const { theme, resolvedTheme, setTheme } = useTheme();

  const cycleTheme = () => {
    if (theme === 'light') setTheme('dark');
    else if (theme === 'dark') setTheme('system');
    else setTheme('light');
  };

  return (
    <div className="flex items-center gap-3">
      {/* Theme Toggle Button */}
      <button
        onClick={cycleTheme}
        title={`Current theme: ${theme} (${resolvedTheme}) - Click to toggle`}
        className="p-2 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5"
        style={{
          backgroundColor: 'var(--color-surface-secondary)',
          borderColor: 'var(--color-border)',
          color: 'var(--color-text-secondary)',
        }}
      >
        {theme === 'light' ? (
          <Sun className="w-4 h-4 text-amber-500" />
        ) : theme === 'dark' ? (
          <Moon className="w-4 h-4 text-indigo-400" />
        ) : (
          <Laptop className="w-4 h-4 text-emerald-400" />
        )}
        <span className="text-[10px] font-mono font-bold uppercase hidden sm:inline">
          {theme}
        </span>
      </button>

      {adminUser ? (
        <>
          <div
            className="px-3 py-1.5 rounded-xl border text-xs font-mono"
            style={{
              backgroundColor: 'var(--color-surface-secondary)',
              borderColor: 'var(--color-border)',
            }}
          >
            <span style={{ color: 'var(--color-text-muted)' }}>Signed in: </span>
            <span className="text-amber-500 font-bold">@{adminUser.username}</span>
          </div>
          <button
            onClick={onLogout}
            className="px-3 py-1.5 rounded-xl border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Log Out</span>
          </button>
        </>
      ) : (
        <Link
          href="/"
          className="text-xs font-mono hover:opacity-80 transition-colors"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          ← Back to App
        </Link>
      )}
    </div>
  );
}

function AdminContent() {
  const searchParams = useSearchParams();
  const urlKey = searchParams.get('key') || '';
  
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const [accessKey, setAccessKey] = useState<string>('');
  const [isKeyValid, setIsKeyValid] = useState<boolean>(false);
  const [keyChecking, setKeyChecking] = useState<boolean>(true);
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // 1. Check if access key matches via server verification
  useEffect(() => {
    let keyToTest = urlKey;
    if (!keyToTest && typeof window !== 'undefined') {
      keyToTest = sessionStorage.getItem('feelfreak_admin_key') || '';
    }

    if (!keyToTest) {
      setIsKeyValid(false);
      setKeyChecking(false);
      return;
    }

    api.verifyAdminKey(keyToTest)
      .then((res) => {
        if (res.authorized) {
          setIsKeyValid(true);
          setAccessKey(keyToTest);
          if (typeof window !== 'undefined') {
            sessionStorage.setItem('feelfreak_admin_key', keyToTest);
          }
        } else {
          setIsKeyValid(false);
        }
      })
      .catch(() => {
        setIsKeyValid(false);
      })
      .finally(() => {
        setKeyChecking(false);
      });
  }, [urlKey]);

  // 2. Check if existing session token belongs to an admin
  const checkAuth = async () => {
    try {
      setLoading(true);
      const res = await api.getMe();
      if (res?.user && (res.user.role === 'ADMIN' || (res.user.role as any) === 'SUPER_ADMIN')) {
        setAdminUser(res.user);
      } else {
        setAdminUser(null);
      }
    } catch {
      setAdminUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) return;
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await api.adminLogin(username.trim(), password.trim(), accessKey);
      if (res?.user) {
        setAdminUser(res.user);
      }
    } catch (e: any) {
      setErrorMsg(e.message || 'Invalid administrator credentials');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    api.logout();
    setAdminUser(null);
    setUsername('');
    setPassword('');
  };

  if (loading || keyChecking) {
    return (
      <div
        className="min-h-screen flex items-center justify-center font-mono text-xs animate-pulse"
        style={{
          backgroundColor: 'var(--color-bg-primary)',
          color: 'var(--color-primary)',
        }}
      >
        Authenticating Sovereign Terminal...
      </div>
    );
  }

  // If not logged in as admin AND access key is invalid/missing, hide the page completely (404-style secure gate)
  if (!adminUser && !isKeyValid) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center p-6 text-center"
        style={{
          backgroundColor: 'var(--color-bg-primary)',
          color: 'var(--color-text-primary)',
        }}
      >
        <div className="w-16 h-16 rounded-3xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-500 mb-6 shadow-xl shadow-rose-500/10">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight mb-2">404 - Page Not Found</h1>
        <p className="text-sm max-w-md mb-8" style={{ color: 'var(--color-text-secondary)' }}>
          The requested resource could not be found or has been moved to another location.
        </p>
        <Link
          href="/"
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-black font-bold text-xs tracking-wide shadow-lg shadow-amber-500/20 hover:brightness-110 transition-all"
        >
          Return to FeelFreak Home
        </Link>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col transition-colors duration-200"
      style={{
        backgroundColor: 'var(--color-bg-primary)',
        color: 'var(--color-text-primary)',
      }}
    >
      {/* Sovereign Top Header */}
      <header
        className="sticky top-0 z-50 border-b backdrop-blur-md px-6 py-3.5 flex items-center justify-between transition-colors"
        style={{
          backgroundColor: 'var(--nav-bg)',
          borderColor: 'var(--nav-border)',
        }}
      >
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-black font-black shadow-md shadow-amber-500/20">
              <Flame className="w-4 h-4 fill-black text-black" />
            </div>
            <span className="font-mono font-black text-base tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
              FEEL<span className="text-amber-500">FREAK</span>
            </span>
          </Link>
          <span className="font-mono" style={{ color: 'var(--color-text-muted)' }}>/</span>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[10px] font-mono font-bold tracking-widest text-amber-500 uppercase">
            <ShieldCheck className="w-3 h-3 text-amber-500" />
            Admin Portal
          </div>
        </div>

        <AdminHeaderControls adminUser={adminUser} onLogout={handleLogout} />
      </header>

      {/* Body Content */}
      <main className="flex-1 flex flex-col">
        {adminUser ? (
          <div className="max-w-7xl w-full mx-auto p-6 md:p-8">
            <AdminView currentUser={adminUser} />
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-12 relative overflow-hidden">
            {/* Ambient Background Glows */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-orange-600/10 rounded-full blur-3xl pointer-events-none translate-x-1/2 translate-y-1/2" />

            <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
              
              {/* Left Column: Platform Security Overview */}
              <div className="hidden lg:flex lg:col-span-5 flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-600 border border-amber-500/30">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                    <span>SOVEREIGN NETWORK GATEWAY</span>
                  </div>
                  <h2 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
                    FeelFreak Control Center
                  </h2>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                    Centralized platform governance, community moderation, real-time sanctions, debate settlement, and marketplace rewards deployment.
                  </p>
                </div>

                {/* Live Telemetry Pills */}
                <div className="space-y-2.5">
                  <div 
                    className="p-3 rounded-2xl border flex items-center justify-between text-xs"
                    style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
                  >
                    <span style={{ color: 'var(--color-text-muted)' }}>Database Engine:</span>
                    <span className="font-semibold text-emerald-500 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      MySQL Connected
                    </span>
                  </div>

                  <div 
                    className="p-3 rounded-2xl border flex items-center justify-between text-xs"
                    style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
                  >
                    <span style={{ color: 'var(--color-text-muted)' }}>Authentication Protocol:</span>
                    <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                      JWT Bearer + Role ACL
                    </span>
                  </div>

                  <div 
                    className="p-3 rounded-2xl border flex items-center justify-between text-xs"
                    style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
                  >
                    <span style={{ color: 'var(--color-text-muted)' }}>Coupon & FP Economy:</span>
                    <span className="font-semibold text-amber-500">
                      Live & Operational
                    </span>
                  </div>
                </div>

                <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                  🔒 All administrative actions are cryptographically signed and logged for transparency.
                </div>
              </div>

              {/* Right Column: Interactive Login Card */}
              <div className="lg:col-span-7">
                <div
                  className="rounded-3xl border p-7 sm:p-9 shadow-2xl space-y-6 relative overflow-hidden backdrop-blur-xl transition-all"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    boxShadow: 'var(--shadow-modal)',
                  }}
                >
                  {/* Top Accent Strip */}
                  <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-amber-500 via-orange-500 to-purple-600" />

                  <div className="space-y-2">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 border border-amber-400/40 flex items-center justify-center text-black shadow-lg shadow-amber-500/20">
                      <Lock className="w-6 h-6" />
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
                      Administrator Sign In
                    </h1>
                    <p className="text-xs font-normal" style={{ color: 'var(--color-text-secondary)' }}>
                      Enter your authorized administrator credentials to manage users, tribes, debates, and reward coupons.
                    </p>
                  </div>

                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                        Administrator ID / Username
                      </label>
                      <div className="relative">
                        <UserIcon className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-muted)' }} />
                        <input
                          type="text"
                          required
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          placeholder="Admin username"
                          className="w-full border rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 transition-all"
                          style={{
                            backgroundColor: 'var(--color-surface-secondary)',
                            borderColor: 'var(--color-border)',
                            color: 'var(--color-text-primary)',
                          }}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                        Master Password
                      </label>
                      <div className="relative">
                        <KeyRound className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-muted)' }} />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••••••"
                          className="w-full border rounded-xl pl-10 pr-10 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 transition-all"
                          style={{
                            backgroundColor: 'var(--color-surface-secondary)',
                            borderColor: 'var(--color-border)',
                            color: 'var(--color-text-primary)',
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer hover:opacity-80 p-1"
                          style={{ color: 'var(--color-text-muted)' }}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {errorMsg && (
                      <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 text-xs font-medium flex items-center gap-2.5 animate-in fade-in">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{errorMsg}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-black font-bold text-sm tracking-wide transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 cursor-pointer disabled:opacity-50"
                    >
                      <span>{submitting ? 'Authenticating Console...' : 'Access Admin Console'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>

                  <div className="pt-3 border-t text-center" style={{ borderColor: 'var(--color-border)' }}>
                    <Link
                      href="/"
                      className="text-xs font-medium hover:text-amber-500 transition-colors inline-flex items-center gap-1.5"
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      ← Return to FeelFreak Public Marketplace
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function AdminPage() {
  return (
    <ThemeProvider>
      <Suspense
        fallback={
          <div
            className="min-h-screen flex items-center justify-center font-mono text-xs animate-pulse"
            style={{
              backgroundColor: 'var(--color-bg-primary)',
              color: 'var(--color-primary)',
            }}
          >
            Authenticating Sovereign Terminal...
          </div>
        }
      >
        <AdminContent />
      </Suspense>
    </ThemeProvider>
  );
}

