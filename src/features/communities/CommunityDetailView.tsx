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
        className="flex items-center gap-2 text-xs font-mono font-bold text-neutral-400 hover:text-white transition-colors cursor-pointer w-fit px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/5 hover:border-white/20"
      >
        <ArrowLeft className="w-4 h-4 text-amber-400" />
        <span>Return to All Guilds</span>
      </button>

      {/* TRIBE CITADEL HERO BANNER */}
      <div className="relative rounded-3xl bg-gradient-to-br from-[#121524] via-[#0d0f1a] to-[#08090f] border border-white/10 p-6 sm:p-8 space-y-5 shadow-2xl overflow-hidden">
        {/* Ambient Corner Blur */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-3xl bg-neutral-900 border-2 border-amber-500/40 flex items-center justify-center text-4xl sm:text-5xl shadow-xl shadow-amber-950/20 shrink-0">
              {community.icon || '⚔️'}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] uppercase tracking-widest font-mono text-amber-400 font-bold px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20">
                  {community.category || 'Opinion Collective'}
                </span>
                <span className="text-neutral-500 text-xs font-mono">•</span>
                <div className="flex items-center gap-1 text-xs font-mono text-neutral-300">
                  <Crown className="w-3.5 h-3.5 text-purple-400" />
                  <span>Captain: @{community.captainUsername || 'sovereign'}</span>
                </div>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black  uppercase tracking-tighter text-white">
                {community.name}
              </h1>
            </div>
          </div>

          <button
            onClick={() => onToggleJoin(community.id)}
            className={`px-5 py-2.5 rounded-xl text-xs font-mono font-bold uppercase transition-all duration-200 cursor-pointer flex items-center gap-2 shadow-sm ${
              isJoined
                ? 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] border border-[var(--color-border)] hover:bg-rose-500/10 hover:text-rose-500 hover:border-rose-500/30'
                : 'bg-[#f97316] hover:bg-[#ea580c] text-white'
            }`}
          >
            {isJoined ? (
              <>
                <Check className="w-4 h-4" />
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

        <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed max-w-3xl font-medium">
          {community.description}
        </p>

        {/* Telemetry Metrics Bar */}
        <div className="flex flex-wrap items-center gap-4 sm:gap-8 pt-3 border-t border-white/[0.08] text-xs font-mono text-neutral-400">
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-cyan-400" />
            <span className="font-bold text-white">{(community.memberCount || 1).toLocaleString()}</span>
            <span className="text-neutral-500">Citizens</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Swords className="w-4 h-4 text-amber-400" />
            <span className="font-bold text-amber-400">{community.activeDebateCount ?? (community as any).activeDebatesCount ?? 0}</span>
            <span className="text-neutral-500">Live Clashes</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span className="text-emerald-400 font-bold">Lounge Online</span>
          </div>
        </div>
      </div>

      {/* 2-Column: Live Tribe Debates & Lounge Chat */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Debates Arena (8 Cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs uppercase font-bold tracking-wider font-mono text-neutral-300 flex items-center gap-2">
              <Swords className="w-4 h-4 text-amber-400" />
              <span>Tribe Arena Debates ({debates.length})</span>
            </h3>
            <span className="text-[10px] font-mono text-neutral-500 uppercase">
              Ranked by community impact
            </span>
          </div>

          {debates.length === 0 ? (
            <div className="py-16 rounded-3xl bg-[#10131d]/60 border border-white/10 text-center space-y-2">
              <p className="text-xs font-mono text-neutral-400">No active debates under this tribe yet.</p>
              <p className="text-[11px] text-neutral-500">Be the first citizen to launch a thesis clash!</p>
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
                    className="p-5 rounded-2xl bg-[#10131d]/90 border border-white/10 hover:border-amber-500/40 transition-all cursor-pointer space-y-3 group shadow-md"
                  >
                    <div className="flex items-center justify-between text-xs font-mono">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          Arena Clash
                        </span>
                        <span className="text-neutral-400">@{deb.authorUsername}</span>
                      </div>
                      <span className="text-amber-400 font-bold">{(deb.totalVotes || 0).toLocaleString()} Votes</span>
                    </div>

                    <h4 className="text-base font-bold text-neutral-100 group-hover:text-amber-400 transition-colors leading-snug">
                      {deb.title}
                    </h4>

                    {deb.imageUrl && (
                      <div className="rounded-xl overflow-hidden border border-white/10 max-h-64 bg-black/60 flex items-center justify-center">
                        <img src={deb.imageUrl} alt={deb.title} className="w-full max-h-64 object-cover" />
                      </div>
                    )}

                    <p className="text-xs text-neutral-300 line-clamp-2 leading-relaxed font-medium">
                      {deb.description}
                    </p>

                    {/* Clash Meter */}
                    <div className="space-y-1 pt-1">
                      <div className="flex justify-between text-[10px] font-mono font-bold text-neutral-400">
                        <span className="text-emerald-400">{deb.sideA}: {pctA}%</span>
                        <span className="text-rose-400">{deb.sideB}: {pctB}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-neutral-950 rounded-full flex overflow-hidden border border-white/5">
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
        <div className="lg:col-span-4 rounded-3xl bg-[#10131d]/90 border border-white/10 p-5 space-y-3 flex flex-col h-[520px] shadow-xl relative">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                Tribe Lounge
              </span>
            </div>
            <span className="text-[10px] font-mono text-neutral-400">
              Live Chat
            </span>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 space-y-2.5 overflow-y-auto pr-1 text-xs custom-scrollbar">
            {loungeMessages.map((m) => (
              <div key={m.id} className="p-3 rounded-2xl bg-white/[0.03] border border-white/5 space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <div className="flex items-center gap-1.5">
                    <img 
                      src={m.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${m.user}`} 
                      alt={m.user} 
                      className="w-4 h-4 rounded-full border border-neutral-700 object-cover" 
                    />
                    <span className="font-bold text-amber-400">@{m.user}</span>
                  </div>
                  <span className="px-1.5 py-0.2 rounded text-[8px] bg-white/[0.05] text-neutral-400 uppercase">
                    {m.role}
                  </span>
                </div>
                <p className="text-neutral-200 font-sans text-xs leading-relaxed">{m.text}</p>
              </div>
            ))}
          </div>

          {/* Message Input Box */}
          <form onSubmit={handleSendChat} className="flex gap-2 pt-2 border-t border-white/[0.08]">
            <input
              type="text"
              placeholder="Post in tribe lounge..."
              value={chatMsg}
              onChange={(e) => setChatMsg(e.target.value)}
              className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 font-medium"
            />
            <button
              type="submit"
              className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-black hover:brightness-110 text-xs font-bold transition-all cursor-pointer flex items-center justify-center shadow-md"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
