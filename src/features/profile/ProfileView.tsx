import React, { useState, useRef } from 'react';
import { User } from '../../types';
import { api } from '../../lib/api';
import {
  Trophy,
  Edit3,
  Share2,
  Lock,
  Camera,
  Upload,
} from 'lucide-react';

interface ProfileViewProps {
  user: User;
  onUpdateProfile: (data: Partial<User>) => Promise<void>;
  onOpenShare: (title: string, subtitle: string, type: 'PROFILE', data: any) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  onUpdateProfile,
  onOpenShare,
}) => {
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState(user.bio || '');
  const [title, setTitle] = useState(user.title);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingAvatar(true);
      try {
        const res = await api.uploadImage(file, 'avatar');
        if (res && res.url) {
          await onUpdateProfile({ avatar: res.url });
          return;
        }
      } catch (uploadErr) {
        console.warn('API avatar upload fallback to data URL:', uploadErr);
      }

      // Fallback to data URL
      const reader = new FileReader();
      reader.onload = async () => {
        if (typeof reader.result === 'string') {
          await onUpdateProfile({ avatar: reader.result });
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error('Failed to upload avatar:', err);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onUpdateProfile({ bio, title });
      setEditing(false);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const levelProgress = Math.min(100, Math.max(10, (user.fp % 500) / 5));

  return (
    <div className="flex flex-col gap-6 pb-16">
      {/* FREAK CHARACTER HERO */}
      <div className="p-6 sm:p-8 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative group">
              <img
                src={user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.username}`}
                alt={user.username}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><rect width="80" height="80" fill="%23f59e0b"/><text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" font-family="monospace" font-weight="black" font-size="32" fill="%23000000">${(user.username[0] || 'F').toUpperCase()}</text></svg>`;
                }}
                className="w-20 h-20 rounded-full object-cover border-2 border-amber-500 bg-neutral-950 shadow-lg"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
                title="Change Avatar"
                className="absolute inset-0 bg-black/60 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all cursor-pointer text-white backdrop-blur-[2px]"
              >
                {uploadingAvatar ? (
                  <div className="w-5 h-5 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Camera className="w-5 h-5 mb-0.5 text-amber-400" />
                    <span className="text-[9px] font-bold uppercase font-mono tracking-wider">Change</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute -top-1 -left-1 p-1.5 rounded-full bg-neutral-900 border border-neutral-700 text-amber-400 hover:bg-neutral-800 hover:scale-110 transition-all shadow-md cursor-pointer sm:hidden"
                title="Upload Photo"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp,image/gif,image/svg+xml,image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
              <span className="absolute -bottom-1 -right-1 px-2 py-0.5 rounded-full bg-amber-500 text-black font-mono font-black text-[10px] shadow">
                LVL {user.level}
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-neutral-950 text-amber-400 border border-neutral-800">
                  {user.freakId}
                </span>
                <span className="text-xs font-mono text-neutral-500">Joined Feb 2026</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black italic uppercase tracking-tighter text-white">
                @{user.username}
              </h1>
              <span className="text-xs font-bold font-mono text-amber-400">
                {user.title}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setEditing(true)}
              className="px-4 py-2 rounded-full bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Bio</span>
            </button>
            <button
              onClick={() => onOpenShare(`Freak Profile: @${user.username}`, `Level ${user.level} ${user.title} • ${user.fp.toLocaleString()} FP`, 'PROFILE', {})}
              className="p-2 rounded-full bg-white text-black hover:bg-amber-500 transition-colors cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Bio Text */}
        <p className="text-sm text-neutral-300 max-w-2xl leading-relaxed">
          {user.bio || 'High-conviction debater & AI systems enthusiast on FeelFreak.'}
        </p>

        {/* LEVEL PROGRESS BAR */}
        <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-neutral-400">Level {user.level} Progression</span>
            <span className="text-amber-400 font-bold">{user.fp.toLocaleString()} / {((user.level) * 500).toLocaleString()} FP</span>
          </div>
          <div className="w-full h-2 rounded-full bg-neutral-900 overflow-hidden border border-neutral-800">
            <div
              className="h-full bg-amber-500 rounded-full transition-all duration-500"
              style={{ width: `${levelProgress}%` }}
            />
          </div>
        </div>

        {/* METRICS ROW */}
        <div className={`grid gap-3 pt-2 ${(user.stats?.debatesWon || 0) > 0 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'}`}>
          <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 text-center">
            <span className="text-[10px] font-mono uppercase text-neutral-500 block">GLOBAL RANK</span>
            <span className="text-lg font-black text-white font-mono">#{user.globalRank || 1}</span>
          </div>
          <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 text-center">
            <span className="text-[10px] font-mono uppercase text-neutral-400 block">REPUTATION</span>
            <span className="text-lg font-black text-amber-400 font-mono">{user.reputation || 100}</span>
          </div>
          <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 text-center">
            <span className="text-[10px] font-mono uppercase text-neutral-400 block">STREAK</span>
            <span className="text-lg font-black text-white font-mono">{user.streakDays || 1} Days</span>
          </div>
          {(user.stats?.debatesWon || 0) > 0 && (
            <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 text-center">
              <span className="text-[10px] font-mono uppercase text-neutral-400 block">BATTLES WON</span>
              <span className="text-lg font-black text-white font-mono">{user.stats?.debatesWon} Wins</span>
            </div>
          )}
        </div>
      </div>

      {/* ACHIEVEMENTS & TROPHY CASE */}
      <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-bold text-white font-mono uppercase">TROPHY CASE & BADGES</h3>
          </div>
          <span className="text-xs font-mono text-neutral-400">
            {user.achievements.length} Badges Unlocked
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {user.achievements.map((ach: any) => (
            <div
              key={ach.id || ach}
              className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-neutral-900 border border-neutral-800 flex items-center justify-center text-xl">
                  {ach.icon}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white leading-none">{ach.title}</h4>
                  <span className="text-[10px] font-mono text-amber-400 mt-1 inline-block">
                    +{ach.rewardFp} FP Earned
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-neutral-400 leading-relaxed">
                {ach.description}
              </p>
            </div>
          ))}

          {/* Locked Badge */}
          <div className="p-4 rounded-xl bg-neutral-950/40 border border-neutral-800/60 space-y-2 opacity-50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-neutral-900 flex items-center justify-center text-neutral-600">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-neutral-400">Tribe Sovereign</h4>
                <span className="text-[10px] font-mono text-neutral-600 mt-1 inline-block">
                  Unlock at Level 20
                </span>
              </div>
            </div>
            <p className="text-[11px] text-neutral-500 leading-relaxed">
              Found and govern a tribe of 500+ active debating freaks.
            </p>
          </div>
        </div>
      </div>

      {/* EDIT PROFILE MODAL */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#0A0A0A] border border-neutral-800 rounded-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <h3 className="text-sm font-bold text-white font-mono uppercase">CUSTOMIZE PROFILE</h3>
              <button onClick={() => setEditing(false)} className="text-neutral-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1 font-mono uppercase">
                  CUSTOM TITLE
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1 font-mono uppercase">
                  BIO / STANCE MANIFESTO
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-full bg-white text-black hover:bg-amber-500 text-xs font-black uppercase font-mono"
                >
                  {saving ? 'SAVING...' : 'SAVE CHANGES'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
