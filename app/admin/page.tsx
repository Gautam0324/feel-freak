'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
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
  Laptop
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
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Check if existing token belongs to an admin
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
      const res = await api.adminLogin(username.trim(), password.trim());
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

  if (loading) {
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
          <div className="flex-1 flex items-center justify-center p-4">
            <div
              className="w-full max-w-md rounded-3xl border p-8 shadow-2xl space-y-6 relative overflow-hidden backdrop-blur-xl"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
              }}
            >
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 border border-amber-400/40 flex items-center justify-center text-black mx-auto shadow-lg shadow-amber-500/20">
                  <Lock className="w-7 h-7" />
                </div>
                <h1 className="text-2xl font-black uppercase font-mono tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
                  Sovereign Admin Panel
                </h1>
                <p className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                  Enter administrator credentials to access platform controls, user sanctions & tribe creation.
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5" style={{ color: 'var(--color-text-secondary)' }}>
                    ADMIN ID / USERNAME
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-muted)' }} />
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="admin"
                      className="w-full border rounded-xl pl-10 pr-4 py-2.5 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                      style={{
                        backgroundColor: 'var(--color-surface-secondary)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text-primary)',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5" style={{ color: 'var(--color-text-secondary)' }}>
                    SECRET PASSWORD
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-muted)' }} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full border rounded-xl pl-10 pr-10 py-2.5 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                      style={{
                        backgroundColor: 'var(--color-surface-secondary)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text-primary)',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer hover:opacity-80"
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-mono flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-black font-black uppercase text-xs font-mono tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 cursor-pointer"
                >
                  <span>{submitting ? 'AUTHENTICATING...' : 'ACCESS SOVEREIGN CONSOLE'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* <div 
                className="p-3 rounded-xl border text-[11px] font-mono space-y-1 text-center"
                style={{
                  backgroundColor: 'var(--color-surface-secondary)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-muted)',
                }}
              >
                <span className="text-amber-500 font-bold block">DEFAULT ROOT CREDENTIALS:</span>
                <div>ID: <code className="font-bold px-1.5 py-0.5 rounded border" style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}>admin</code></div>
                <div>PASS: <code className="font-bold px-1.5 py-0.5 rounded border" style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}>admin123</code></div>
              </div> */}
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
      <AdminContent />
    </ThemeProvider>
  );
}

