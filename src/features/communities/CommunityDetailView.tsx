import React, { useState, useEffect } from 'react';
import { Community, Debate, User } from '../../types';
import { api } from '../../lib/api';
import { 
  ArrowLeft, 
  Users, 
  MessageSquare, 
  Send, 
  Crown, 
  Swords, 
  Sparkles, 
  Flame, 
  Check, 
  Plus, 
  Radio, 
  ChevronRight,
  TrendingUp,
  ShieldAlert
} from 'lucide-react';

interface CommunityDetailViewProps {
  slug: string;
  currentUser: User;
  onBack: () => void;
  onSelectDebate: (id: string) => void;
  onToggleJoin: (communityId: string) => void;
}

export const CommunityDetailView: React.FC<CommunityDetailViewProps> = ({
  slug,
  currentUser,
  onBack,
  onSelectDebate,
  onToggleJoin,
}) => {
  const [data, setData] = useState<{ community: Community; debates: Debate[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [chatMsg, setChatMsg] = useState('');
  const [loungeMessages, setLoungeMessages] = useState<Array<{ id: string; user: string; text: string; role: string; avatar?: string }>>([
    { id: '1', user: 'TechSage', text: 'Welcome all new freaks to the Tribe! Tonight we clash on open-weight vs closed AI foundation models.', role: 'CAPTAIN', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=TechSage' },
    { id: '2', user: 'QuantumPhilosopher', text: 'Staking 200 FP on local models matching GPT-4 reasoning by Q4.', role: 'MEMBER', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=QuantumPhilosopher' },
  ]);

  useEffect(() => {
    const fetchTribe = async () => {
      try {
        setLoading(true);
        const res = await api.getCommunityBySlug(slug);
        setData(res);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchTribe();
  }, [slug]);

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMsg.trim()) return;
    setLoungeMessages(prev => [
      ...prev,
      { 
        id: Date.now().toString(), 
        user: currentUser.username, 
        text: chatMsg, 
        role: currentUser.role,
        avatar: currentUser.avatar 
      },
    ]);
    setChatMsg('');
  };

  if (loading || !data) {
    return (
      <div className="text-center py-24 text-neutral-500 font-mono text-xs animate-pulse space-y-2">
        <div className="w-8 h-8 rounded-full border-2 border-amber-500 border-t-transparent animate-spin mx-auto" />
        <p>Calibrating Tribe Citadel & Lounge Telemetry...</p>
      </div>
    );
  }

  const community: any = data.community;
  const debates = data.debates;
  const isJoined = Boolean(
    currentUser?.followingCommunityIds?.includes(community.id) || community.isJoined
  );

  return (
    <div className="flex flex-col gap-6 pb-20 max-w-7xl mx-auto">
      {/* Back Navigation Button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-xs font-mono font-bold transition-all cursor-pointer w-fit px-3.5 py-2 rounded-xl border shadow-sm hover:border-amber-500/50"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          color: 'var(--color-text-primary)',
        }}
      >
        <ArrowLeft className="w-4 h-4 text-amber-500" />
        <span>Return to All Guilds</span>
      </button>

      {/* TRIBE CITADEL HERO BANNER */}
      <div 
        className="relative rounded-3xl border p-6 sm:p-8 space-y-5 shadow-xl overflow-hidden"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        {/* Ambient Corner Glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-5 min-w-0">
            <div 
              className="w-18 h-18 sm:w-20 sm:h-20 rounded-3xl border-2 border-amber-500/40 flex items-center justify-center text-4xl sm:text-5xl shadow-md shrink-0"
              style={{
                backgroundColor: 'var(--color-surface-secondary)',
                borderColor: 'rgba(245, 158, 11, 0.4)',
              }}
            >
              {community.icon || '⚔️'}
            </div>
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span 
                  className="text-[10px] uppercase tracking-widest font-mono font-bold px-2.5 py-0.5 rounded-full border"
                  style={{
                    backgroundColor: 'rgba(249, 115, 22, 0.1)',
                    borderColor: 'rgba(249, 115, 22, 0.25)',
                    color: '#f97316',
                  }}
                >
                  {community.category || 'Opinion Collective'}
                </span>
                <span style={{ color: 'var(--color-text-muted)' }} className="text-xs font-mono">•</span>
                <div 
                  className="flex items-center gap-1 text-xs font-mono font-medium"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  <Crown className="w-3.5 h-3.5 text-purple-500" />
                  <span>Captain: @{community.captainUsername || 'sovereign'}</span>
                </div>
              </div>
              <h1 
                className="text-2xl sm:text-3xl lg:text-4xl font-black uppercase tracking-tight truncate"
                style={{ color: 'var(--color-text-primary)' }}
              >
                {community.name}
              </h1>
            </div>
          </div>

          <button
            onClick={() => onToggleJoin(community.id)}
            className={`px-5 py-2.5 rounded-xl text-xs font-mono font-bold uppercase transition-all duration-200 cursor-pointer flex items-center gap-2 shadow-sm shrink-0 ${
              isJoined
                ? 'hover:bg-rose-500/10 hover:text-rose-500 hover:border-rose-500/30'
                : 'bg-[#f97316] hover:bg-[#ea580c] text-white'
            }`}
            style={isJoined ? {
              backgroundColor: 'var(--color-surface-secondary)',
              color: 'var(--color-text-secondary)',
              borderColor: 'var(--color-border)',
              borderWidth: '1px',
            } : {}}
          >
            {isJoined ? (
              <>
                <Check className="w-4 h-4 text-emerald-500" />
                <span>Joined Collective</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>Join Tribe (+15 FP)</span>
              </>
            )}
          </button>
        </div>

        <p 
          className="text-xs sm:text-sm leading-relaxed max-w-3xl font-medium"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          {community.description}
        </p>

        {/* Telemetry Metrics Bar */}
        <div 
          className="flex flex-wrap items-center gap-4 sm:gap-8 pt-3 border-t text-xs font-mono"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-cyan-500" />
            <span className="font-bold" style={{ color: 'var(--color-text-primary)' }}>{(community.memberCount || 1).toLocaleString()}</span>
            <span style={{ color: 'var(--color-text-muted)' }}>Citizens</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Swords className="w-4 h-4 text-amber-500" />
            <span className="font-bold text-amber-500">{community.activeDebateCount ?? (community as any).activeDebatesCount ?? 0}</span>
            <span style={{ color: 'var(--color-text-muted)' }}>Live Clashes</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Radio className="w-4 h-4 text-emerald-500 animate-pulse" />
            <span className="text-emerald-500 font-bold">Lounge Online</span>
          </div>
        </div>
      </div>

      {/* 2-Column: Live Tribe Debates & Lounge Chat */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Debates Arena (8 Cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h3 
              className="text-xs uppercase font-bold tracking-wider font-mono flex items-center gap-2"
              style={{ color: 'var(--color-text-primary)' }}
            >
              <Swords className="w-4 h-4 text-amber-500" />
              <span>Tribe Arena Debates ({debates.length})</span>
            </h3>
            <span className="text-[10px] font-mono uppercase" style={{ color: 'var(--color-text-muted)' }}>
              Ranked by community impact
            </span>
          </div>

          {debates.length === 0 ? (
            <div 
              className="py-16 rounded-3xl border text-center space-y-2"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <p className="text-xs font-mono font-bold" style={{ color: 'var(--color-text-secondary)' }}>
                No active debates under this tribe yet.
              </p>
              <p className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                Be the first citizen to launch a thesis clash!
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {debates.map((deb) => {
                const total = deb.votesA + deb.votesB || 1;
                const pctA = Math.round((deb.votesA / total) * 100);
                const pctB = Math.round((deb.votesB / total) * 100);

                return (
                  <div
                    key={deb.id}
                    onClick={() => onSelectDebate(deb.slug || deb.id)}
                    className="p-5 rounded-2xl border hover:border-amber-500/60 transition-all cursor-pointer space-y-3 group shadow-sm"
                    style={{
                      backgroundColor: 'var(--color-surface)',
                      borderColor: 'var(--color-border)',
                      boxShadow: 'var(--shadow-card)',
                    }}
                  >
                    <div className="flex items-center justify-between text-xs font-mono">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-amber-500/10 text-amber-500 border border-amber-500/20">
                          Arena Clash
                        </span>
                        <span style={{ color: 'var(--color-text-muted)' }}>@{deb.authorUsername}</span>
                      </div>
                      <span className="text-amber-500 font-bold">{(deb.totalVotes || 0).toLocaleString()} Votes</span>
                    </div>

                    <h4 
                      className="text-base font-bold group-hover:text-amber-500 transition-colors leading-snug"
                      style={{ color: 'var(--color-text-primary)' }}
                    >
                      {deb.title}
                    </h4>

                    {deb.imageUrl && (
                      <div 
                        className="rounded-xl overflow-hidden border max-h-64 flex items-center justify-center"
                        style={{
                          backgroundColor: 'var(--color-surface-secondary)',
                          borderColor: 'var(--color-border)',
                        }}
                      >
                        <img src={deb.imageUrl} alt={deb.title} className="w-full max-h-64 object-cover" />
                      </div>
                    )}

                    <p 
                      className="text-xs line-clamp-2 leading-relaxed font-medium"
                      style={{ color: 'var(--color-text-secondary)' }}
                    >
                      {deb.description}
                    </p>

                    {/* Clash Meter */}
                    <div className="space-y-1 pt-1">
                      <div className="flex justify-between text-[10px] font-mono font-bold" style={{ color: 'var(--color-text-secondary)' }}>
                        <span className="text-emerald-500">{deb.sideA}: {pctA}%</span>
                        <span className="text-rose-500">{deb.sideB}: {pctB}%</span>
                      </div>
                      <div 
                        className="h-1.5 w-full rounded-full flex overflow-hidden border"
                        style={{
                          backgroundColor: 'var(--color-surface-secondary)',
                          borderColor: 'var(--color-border)',
                        }}
                      >
                        <div className="h-full bg-emerald-500" style={{ width: `${pctA}%` }} />
                        <div className="h-full bg-rose-500" style={{ width: `${pctB}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Tribe Lounge Live Chat (4 Cols) */}
        <div 
          className="lg:col-span-4 rounded-3xl border p-5 space-y-3 flex flex-col h-[520px] shadow-xl relative"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div 
            className="flex items-center justify-between pb-3 border-b"
            style={{ borderColor: 'var(--color-border)' }}
          >
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span 
                className="text-xs font-mono font-bold uppercase tracking-wider"
                style={{ color: 'var(--color-text-primary)' }}
              >
                Tribe Lounge
              </span>
            </div>
            <span className="text-[10px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
              Live Chat
            </span>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 space-y-2.5 overflow-y-auto pr-1 text-xs custom-scrollbar">
            {loungeMessages.map((m) => (
              <div 
                key={m.id} 
                className="p-3 rounded-2xl border space-y-1.5"
                style={{
                  backgroundColor: 'var(--color-surface-secondary)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <div className="flex items-center gap-1.5">
                    <img 
                      src={m.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${m.user}`} 
                      alt={m.user} 
                      className="w-4 h-4 rounded-full border object-cover" 
                      style={{ borderColor: 'var(--color-border)' }}
                    />
                    <span className="font-bold text-amber-500">@{m.user}</span>
                  </div>
                  <span 
                    className="px-1.5 py-0.2 rounded text-[8px] font-bold uppercase border"
                    style={{
                      backgroundColor: 'var(--color-surface)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text-muted)',
                    }}
                  >
                    {m.role}
                  </span>
                </div>
                <p 
                  className="font-sans text-xs leading-relaxed"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  {m.text}
                </p>
              </div>
            ))}
          </div>

          {/* Message Input Box */}
          <form 
            onSubmit={handleSendChat} 
            className="flex gap-2 pt-2 border-t"
            style={{ borderColor: 'var(--color-border)' }}
          >
            <input
              type="text"
              placeholder="Post in tribe lounge..."
              value={chatMsg}
              onChange={(e) => setChatMsg(e.target.value)}
              className="flex-1 border rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-amber-500 font-medium"
              style={{
                backgroundColor: 'var(--color-input-bg, var(--color-surface-secondary))',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            />
            <button
              type="submit"
              className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:brightness-110 text-xs font-bold transition-all cursor-pointer flex items-center justify-center shadow-md shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
