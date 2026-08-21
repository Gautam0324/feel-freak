import React, { useState } from 'react';
import { Community, User } from '../../types';
import { 
  Users, 
  Plus, 
  Check, 
  Search, 
  Sparkles, 
  Crown, 
  Swords, 
  Flame, 
  ShieldCheck, 
  ChevronRight, 
  TrendingUp,
  Compass,
  Zap,
  Globe,
  Radio
} from 'lucide-react';

interface CommunitiesViewProps {
  communities: Community[];
  currentUser: User;
  onSelectCommunity: (slug: string) => void;
  onToggleJoin: (communityId: string) => void;
  onOpenCreate: () => void;
}

const CATEGORY_FILTERS = ['ALL', 'Technology', 'AI & Agents', 'Crypto', 'Philosophy', 'Science', 'Culture'];

export const CommunitiesView: React.FC<CommunitiesViewProps> = ({
  communities,
  currentUser,
  onSelectCommunity,
  onToggleJoin,
  onOpenCreate,
}) => {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [activeTab, setActiveTab] = useState<'EXPLORE' | 'MY_TRIBES'>('EXPLORE');
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});

  const toggleCardFlip = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFlippedCards(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const myTribes = communities.filter((c) =>
    currentUser?.followingCommunityIds?.includes(c.id) || (c as any).isJoined
  );

  const displayedSource = activeTab === 'MY_TRIBES' ? myTribes : communities;

  const filtered = displayedSource.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase()) ||
      (c.category && c.category.toLowerCase().includes(search.toLowerCase()));
    
    const matchesCategory =
      activeCategory === 'ALL' ||
      (c.category && c.category.toLowerCase() === activeCategory.toLowerCase());

    return matchesSearch && matchesCategory;
  });

  const totalMembers = communities.reduce((acc, c) => acc + (c.memberCount || 0), 0);
  const totalDebates = communities.reduce((acc, c) => acc + (c.activeDebateCount || (c as any).activeDebatesCount || 0), 0);
  const featuredTribe = communities.find((c) => c.slug === 'ai-freaks') || communities[0];

  return (
    <div className="flex flex-col gap-6 pb-20 max-w-7xl mx-auto">
      {/* HERO SECTION - Cyberpunk Glassmorphism */}
      <div className="relative rounded-3xl bg-gradient-to-br from-[#121524] via-[#0d0f1a] to-[#08090f] border border-white/10 p-6 sm:p-8 overflow-hidden shadow-2xl">
        {/* Ambient background glows */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-[10px] font-mono font-bold tracking-widest text-amber-400 uppercase shadow-inner">
                <Radio className="w-3 h-3 text-amber-400 animate-pulse" />
                Autonomous Opinion Guilds
              </span>
              <span className="text-neutral-500 text-xs font-mono">•</span>
              <span className="text-xs font-mono text-neutral-400">
                {communities.length} Verified Tribes
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white uppercase italic">
              Tribes & <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500">Collectives</span>
            </h1>

            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed font-medium">
              Join high-conviction ideological factions. Stake reputation in community arenas, elect sovereign Tribe Captains, and govern debate policy.
            </p>

            {/* Quick Metrics Strip */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-2 font-mono text-xs">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-cyan-400" />
                <span className="text-neutral-400">Total Citizens:</span>
                <span className="font-bold text-white">{totalMembers.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <Swords className="w-4 h-4 text-amber-400" />
                <span className="text-neutral-400">Active Clashes:</span>
                <span className="font-bold text-white">{totalDebates.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <Crown className="w-4 h-4 text-purple-400" />
                <span className="text-neutral-400">Captaincy Bonus:</span>
                <span className="font-bold text-emerald-400">+500 FP/wk</span>
              </div>
            </div>
          </div>

          {/* Action Hub */}
          <div className="flex flex-col sm:flex-row items-stretch lg:items-center gap-3 w-full lg:w-auto shrink-0">
            <button
              onClick={onOpenCreate}
              className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-black font-black uppercase text-xs tracking-wider transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 hover:scale-[1.02] cursor-pointer"
            >
              <Sparkles className="w-4 h-4 fill-black" />
              <span>Found Tribe (+100 FP)</span>
            </button>
          </div>
        </div>
      </div>

      {/* FEATURED SPOTLIGHT TRIBE CARD (if available) */}
      {featuredTribe && activeTab === 'EXPLORE' && (
        <div 
          onClick={() => onSelectCommunity(featuredTribe.slug)}
          className="relative rounded-2xl bg-gradient-to-r from-amber-950/30 via-neutral-900/60 to-[#121524] border border-amber-500/30 p-5 sm:p-6 transition-all hover:border-amber-400/60 group cursor-pointer shadow-xl overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/40 flex items-center justify-center text-3xl shadow-inner group-hover:scale-105 transition-transform shrink-0">
                {featuredTribe.icon}
              </div>
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-amber-500 text-black text-[9px] font-black font-mono uppercase tracking-wider">
                    ⭐ Spotlight Tribe
                  </span>
                  <span className="text-[11px] font-mono text-neutral-400">
                    Captain: @{(featuredTribe as any).captainUsername || 'Sovereign'}
                  </span>
                </div>
                <h3 className="text-xl font-black text-white group-hover:text-amber-400 transition-colors">
                  {featuredTribe.name}
                </h3>
                <p className="text-xs text-neutral-300 max-w-2xl line-clamp-1">
                  {featuredTribe.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 self-end md:self-center shrink-0">
              <div className="text-right font-mono text-xs hidden sm:block">
                <span className="text-white font-bold block">{featuredTribe.memberCount.toLocaleString()} Citizens</span>
                <span className="text-amber-400 text-[11px]">{featuredTribe.activeDebateCount || (featuredTribe as any).activeDebatesCount || 0} Arena Debates</span>
              </div>
              <span className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-mono font-bold flex items-center gap-1 group-hover:translate-x-0.5 transition-all">
                Enter Arena <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      )}

      {/* TABS & SEARCH / FILTER BAR */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Sub Tab Toggle */}
          <div className="flex p-1 bg-[#10131d] rounded-2xl border border-white/10 w-fit">
            <button
              onClick={() => setActiveTab('EXPLORE')}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                activeTab === 'EXPLORE'
                  ? 'bg-amber-500 text-black shadow-md'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Explore All ({communities.length})
            </button>
            <button
              onClick={() => setActiveTab('MY_TRIBES')}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                activeTab === 'MY_TRIBES'
                  ? 'bg-amber-500 text-black shadow-md'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              My Tribes ({myTribes.length})
            </button>
          </div>

          {/* Search Input */}
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
            <input
              type="text"
              placeholder="Search tribe name or ethos..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#10131d] border border-white/10 focus:border-amber-500/80 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all font-medium"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
          {CATEGORY_FILTERS.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeCategory === cat
                  ? 'bg-white text-black shadow-md'
                  : 'bg-[#10131d] text-neutral-400 hover:text-white border border-white/5 hover:border-white/15'
              }`}
            >
              {cat === 'ALL' ? '🌐 All Guilds' : `#${cat}`}
            </button>
          ))}
        </div>
      </div>

      {/* TRIBES GRID WITH 3D HOVER FLIP CARDS */}
      {filtered.length === 0 ? (
        <div className="py-20 rounded-3xl bg-[#10131d]/60 border border-white/10 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-2xl mx-auto">
            🏕️
          </div>
          <h3 className="text-base font-bold text-white">No Tribes Found</h3>
          <p className="text-xs text-neutral-400 max-w-sm mx-auto">
            {activeTab === 'MY_TRIBES'
              ? "You haven't joined any tribes yet. Explore the collectives above and claim your citizenship!"
              : "No community matches your search criteria. You can be the first to found it!"}
          </p>
          <button
            onClick={onOpenCreate}
            className="px-4 py-2 rounded-xl bg-amber-500 text-black text-xs font-mono font-bold hover:bg-amber-400 transition-colors cursor-pointer"
          >
            + Found New Tribe
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 [perspective:1200px]">
          {filtered.map((comm: any) => {
            const isJoined = Boolean(
              currentUser?.followingCommunityIds?.includes(comm.id) || comm.isJoined
            );
            const debateCount = comm.activeDebateCount ?? (comm as any).activeDebatesCount ?? 0;

            return (
              <div
                key={comm.id}
                className="group relative h-[255px] w-full [perspective:1200px] cursor-pointer"
              >
                {/* 3D Rotator Wrapper */}
                <div className="relative w-full h-full duration-700 [transform-style:preserve-3d] transition-transform ease-out group-hover:[transform:rotateY(180deg)]">
                  {/* FRONT FACE OF CARD */}
                  <div 
                    className="absolute inset-0 w-full h-full rounded-3xl bg-[#10131d]/95 border border-white/10 group-hover:border-amber-500/40 transition-colors p-6 flex flex-col justify-between shadow-xl backdrop-blur-md [backface-visibility:hidden]"
                  >
                    {/* Top Glow Accent */}
                    <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-amber-500/30 to-transparent" />

                    <div className="space-y-3.5">
                      {/* Top Row: Icon + Category Badge + Join Button */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-2xl bg-neutral-900 border border-white/10 flex items-center justify-center text-2xl shadow-inner">
                            {comm.icon || '⚔️'}
                          </div>
                          <div>
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider bg-white/[0.05] text-amber-400 border border-white/10 block w-fit">
                              {comm.category || 'General'}
                            </span>
                            <span className="text-[10px] font-mono text-neutral-500 mt-0.5 block truncate max-w-[120px]">
                              @{comm.captainUsername || 'sovereign'}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleJoin(comm.id);
                          }}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold uppercase transition-all duration-200 cursor-pointer flex items-center gap-1 shadow-sm ${
                            isJoined
                              ? 'bg-white/10 text-neutral-300 hover:bg-rose-500/20 hover:text-rose-400 hover:border-rose-500/30 border border-white/10'
                              : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-black font-black'
                          }`}
                        >
                          {isJoined ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Joined</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              <span>Join</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Title & Description */}
                      <div
                        onClick={() => onSelectCommunity(comm.slug)}
                        className="space-y-1"
                      >
                        <h3 className="text-base font-black text-white group-hover:text-amber-400 transition-colors flex items-center gap-1.5">
                          <span>{comm.name}</span>
                          <ChevronRight className="w-3.5 h-3.5 text-neutral-600 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all" />
                        </h3>
                        <p className="text-xs text-neutral-300 line-clamp-2 leading-relaxed font-medium">
                          {comm.description}
                        </p>
                      </div>
                    </div>

                    {/* Footer Bar with Telemetry */}
                    <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs font-mono text-neutral-400">
                      <div className="flex items-center gap-3.5">
                        <div className="flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-cyan-400" />
                          <span className="font-bold text-white">{(comm.memberCount || 1).toLocaleString()}</span>
                          <span className="text-[10px] text-neutral-500">Freaks</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Swords className="w-3.5 h-3.5 text-amber-400" />
                          <span className="font-bold text-amber-400">{debateCount}</span>
                          <span className="text-[10px] text-neutral-500">Clashes</span>
                        </div>
                      </div>

                      <span className="text-[10px] font-mono text-neutral-500 flex items-center gap-1 group-hover:text-amber-400 transition-colors">
                        <span>Hover for Charter</span>
                        <span>🔄</span>
                      </span>
                    </div>
                  </div>

                  {/* BACK FACE OF CARD (FLIPPED ON HOVER) */}
                  <div 
                    className="absolute inset-0 w-full h-full rounded-3xl bg-gradient-to-br from-[#161a29] via-[#10131d] to-[#0c0e17] border-2 border-amber-500/40 p-5 flex flex-col justify-between shadow-2xl backdrop-blur-xl [transform:rotateY(180deg)] [backface-visibility:hidden]"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between pb-2 border-b border-white/10">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{comm.icon || '📜'}</span>
                          <span className="text-xs font-black text-white font-mono uppercase tracking-wider">
                            Tribe Constitution
                          </span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 text-[9px] font-mono font-bold uppercase border border-amber-500/20">
                          {comm.category || 'Guild'}
                        </span>
                      </div>

                      <div className="space-y-1.5 text-xs text-neutral-300 font-sans">
                        <div className="p-2.5 rounded-xl bg-black/50 border border-white/5 space-y-1">
                          <span className="text-[10px] font-mono font-bold text-amber-400 uppercase block flex items-center gap-1">
                            <span>🏛️ Governance Policy</span>
                          </span>
                          <p className="text-[11px] text-neutral-200 line-clamp-2 leading-relaxed">
                            {comm.rules?.[0] || 'Steelman counter-arguments & back claims with empirical verification.'}
                          </p>
                        </div>

                        <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400 px-1 pt-0.5">
                          <span>Captain: <span className="text-white font-bold">@{comm.captainUsername || 'Sovereign'}</span></span>
                          <span className="text-emerald-400 font-bold">+{comm.totalFpGenerated ? (comm.totalFpGenerated).toLocaleString() : '5,000'} FP Pool</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectCommunity(comm.slug);
                        }}
                        className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-black text-xs font-black uppercase font-mono tracking-wider transition-all text-center flex items-center justify-center gap-1 cursor-pointer shadow-md"
                      >
                        <span>Enter Arena</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleJoin(comm.id);
                        }}
                        className={`px-3.5 py-2.5 rounded-xl text-xs font-mono font-bold uppercase transition-all cursor-pointer ${
                          isJoined
                            ? 'bg-neutral-800 text-neutral-300 hover:bg-rose-500/20 hover:text-rose-400'
                            : 'bg-white/10 text-white hover:bg-white/20 border border-white/10'
                        }`}
                      >
                        {isJoined ? 'Joined' : 'Join'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
