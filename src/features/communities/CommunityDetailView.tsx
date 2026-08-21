import React, { useState, useEffect } from 'react';
import { Community, Debate, User } from '../../types';
import { api } from '../../lib/api';
import { ArrowLeft, Users, MessageSquare, Send } from 'lucide-react';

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
  const [loungeMessages, setLoungeMessages] = useState<Array<{ id: string; user: string; text: string; role: string }>>([
    { id: '1', user: 'TechSage', text: 'Welcome all new tech freaks! Tonight we debate open-source vs closed foundation models.', role: 'CAPTAIN' },
    { id: '2', user: 'QuantumPhilosopher', text: 'Staking 200 FP on open source catching up in parameter efficiency.', role: 'MEMBER' },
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
      { id: Date.now().toString(), user: currentUser.username, text: chatMsg, role: currentUser.role },
    ]);
    setChatMsg('');
  };

  if (loading || !data) {
    return (
      <div className="text-center py-20 text-neutral-500 font-mono text-xs animate-pulse">
        Loading Tribe HQ and lounge messages...
      </div>
    );
  }

  const community: any = data.community;
  const debates = data.debates;

  return (
    <div className="flex flex-col gap-6 pb-16">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white transition-colors cursor-pointer w-fit"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Communities</span>
      </button>

      {/* Tribe Hero */}
      <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center justify-center text-3xl">
              {community.icon}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] uppercase tracking-widest font-mono text-amber-500 font-bold">
                  {community.category}
                </span>
                <span className="text-xs text-neutral-500">•</span>
                <span className="text-xs font-mono text-neutral-400">Captain: @{community.captainUsername}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black italic uppercase tracking-tighter text-white">
                {community.name}
              </h1>
            </div>
          </div>

          <button
            onClick={() => onToggleJoin(community.id)}
            className={`px-5 py-2 rounded-full text-xs font-mono font-bold uppercase transition-colors cursor-pointer ${
              currentUser?.followingCommunityIds?.includes(community.id) || community.isJoined
                ? 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                : 'bg-white text-black hover:bg-amber-500'
            }`}
          >
            {currentUser?.followingCommunityIds?.includes(community.id) || community.isJoined
              ? 'Joined Tribe'
              : 'Join Tribe (+15 FP)'}
          </button>
        </div>

        <p className="text-sm text-neutral-300 leading-relaxed max-w-3xl">
          {community.description}
        </p>

        <div className="flex items-center gap-6 pt-2 border-t border-neutral-800 text-xs font-mono text-neutral-400">
          <span>{community.memberCount.toLocaleString()} Active Freaks</span>
          <span>{community.activeDebatesCount} Live Debates</span>
        </div>
      </div>

      {/* 2-Column: Live Tribe Debates & Lounge Chat */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Debates Column */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-[10px] uppercase font-bold tracking-[0.2em] text-neutral-400 font-sans">
            Tribe Debates ({debates.length})
          </h3>

          <div className="space-y-3">
            {debates.map((deb) => (
              <div
                key={deb.id}
                onClick={() => onSelectDebate(deb.id)}
                className="p-5 rounded-2xl bg-neutral-900/60 border border-neutral-800 hover:border-neutral-700 transition-all cursor-pointer space-y-2"
              >
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-neutral-400">@{deb.authorUsername}</span>
                  <span className="text-amber-400 font-bold">{deb.totalVotes.toLocaleString()} Votes</span>
                </div>
                <h4 className="text-base font-bold text-neutral-100 hover:text-amber-400 transition-colors">
                  {deb.title}
                </h4>
                {deb.imageUrl && (
                  <div className="rounded-xl overflow-hidden border border-neutral-800 max-h-64 bg-neutral-950/80 flex items-center justify-center">
                    <img src={deb.imageUrl} alt={deb.title} className="w-full max-h-64 object-contain" />
                  </div>
                )}
                <p className="text-xs text-neutral-400 line-clamp-2">
                  {deb.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Tribe Lounge Chat Column */}
        <div className="p-5 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-3 flex flex-col h-[480px]">
          <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-amber-500 font-sans block pb-2 border-b border-neutral-800">
            Tribe Lounge Chat
          </span>

          <div className="flex-1 space-y-2 overflow-y-auto pr-1 text-xs font-mono">
            {loungeMessages.map((m) => (
              <div key={m.id} className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800/80 space-y-1">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-bold text-amber-400">@{m.user}</span>
                  <span className="text-neutral-500">{m.role}</span>
                </div>
                <p className="text-neutral-300 font-sans">{m.text}</p>
              </div>
            ))}
          </div>

          <form onSubmit={handleSendChat} className="flex gap-2 pt-2 border-t border-neutral-800">
            <input
              type="text"
              placeholder="Message tribe members..."
              value={chatMsg}
              onChange={(e) => setChatMsg(e.target.value)}
              className="flex-1 bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-lg bg-white text-black hover:bg-amber-500 text-xs font-bold transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
