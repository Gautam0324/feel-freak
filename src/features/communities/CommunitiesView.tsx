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

const CATEGORY_FILTERS = [
  'ALL',
  'Technology',
  'Business',
  'Finance',
  'Reading',
  'Food & Drinks',
  'Real Estate',
  'Automobile',
  'Pet',
  'Shoes',
  'Art',
  'Health & Wellness',
  'Entertainment',
  'Sports',
  'Lifestyle'
];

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
      {/* HERO SECTION - Responsive Glassmorphism */}
      <div 
        className="relative rounded-3xl border p-6 sm:p-8 overflow-hidden shadow-2xl"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        {/* Ambient background glows */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00ADA5]/10 border border-[#00ADA5]/20 text-[10px] font-mono font-bold tracking-widest text-[#00ADA5] dark:text-blue-400 uppercase shadow-inner">
                <Radio className="w-3 h-3 text-[#00ADA5] dark:text-blue-400 animate-pulse" />
                Autonomous Opinion Guilds
              </span>
              <span className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>•</span>
              <span className="text-xs font-mono" style={{ color: 'var(--color-text-secondary)' }}>
                {communities.length} Verified Tribes
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight uppercase" style={{ color: 'var(--color-text-primary)' }}>
              Tribes & Collectives
            </h1>

            <p className="text-xs sm:text-sm leading-relaxed font-medium" style={{ color: 'var(--color-text-secondary)' }}>
              Join high-conviction ideological factions. Stake reputation in community arenas, elect sovereign Tribe Captains, and govern debate policy.
            </p>

            {/* Quick Metrics Strip */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-2 font-mono text-xs">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#00ADA5] dark:text-blue-400" />
                <span style={{ color: 'var(--color-text-muted)' }}>Total Citizens:</span>
                <span className="font-bold" style={{ color: 'var(--color-text-primary)' }}>{totalMembers.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <Swords className="w-4 h-4 text-[#00ADA5] dark:text-blue-400" />
                <span style={{ color: 'var(--color-text-muted)' }}>Active Clashes:</span>
                <span className="font-bold" style={{ color: 'var(--color-text-primary)' }}>{totalDebates.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <Crown className="w-4 h-4 text-[#00ADA5] dark:text-blue-400" />
                <span style={{ color: 'var(--color-text-muted)' }}>Captaincy Bonus:</span>
                <span className="font-bold text-[#00ADA5] dark:text-blue-400">+500 FP/wk</span>
              </div>
            </div>
          </div>

          {/* Action Hub */}
          <div className="flex flex-col sm:flex-row items-stretch lg:items-center gap-3 w-full lg:w-auto shrink-0">
          </div>
        </div>
      </div>

      {/* FEATURED SPOTLIGHT TRIBE CARD (if available) */}
      {featuredTribe && activeTab === 'EXPLORE' && (
        <div 
          onClick={() => onSelectCommunity(featuredTribe.slug)}
          className="relative rounded-2xl border p-5 sm:p-6 transition-all hover:border-[#00ADA5]/60 group cursor-pointer shadow-sm overflow-hidden"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
          }}
        >
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
            <div className="flex items-center gap-4">
              <div 
                className="w-16 h-16 rounded-2xl border flex items-center justify-center text-3xl shadow-inner group-hover:scale-105 transition-transform shrink-0"
                style={{
                  backgroundColor: 'var(--color-surface-secondary)',
                  borderColor: 'var(--color-border)',
                }}
              >
                {featuredTribe.icon}
              </div>
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-[#00ADA5] text-white text-[9px] font-black font-mono uppercase tracking-wider shadow-sm">
                    ⭐ Spotlight Tribe
                  </span>
                  <span className="text-[11px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
                    Captain: @{(featuredTribe as any).captainUsername || 'Sovereign'}
                  </span>
                </div>
                <h3 className="text-xl font-black group-hover:text-[#00ADA5] dark:group-hover:text-blue-400 transition-colors" style={{ color: 'var(--color-text-primary)' }}>
                  {featuredTribe.name}
                </h3>
                <p className="text-xs max-w-2xl line-clamp-1" style={{ color: 'var(--color-text-secondary)' }}>
                  {featuredTribe.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 self-end md:self-center shrink-0">
              <div className="text-right font-mono text-xs hidden sm:block">
                <span className="font-bold block" style={{ color: 'var(--color-text-primary)' }}>{featuredTribe.memberCount.toLocaleString()} Citizens</span>
                <span className="text-[#00ADA5] dark:text-blue-400 text-[11px] font-bold">{featuredTribe.activeDebateCount || (featuredTribe as any).activeDebatesCount || 0} Arena Debates</span>
              </div>
              <span 
                className="px-4 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1 group-hover:translate-x-0.5 transition-all border"
                style={{
                  backgroundColor: 'var(--color-surface-secondary)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              >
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
          <div 
            className="flex p-1 rounded-2xl border w-fit"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            <button
              onClick={() => setActiveTab('EXPLORE')}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                activeTab === 'EXPLORE'
                  ? 'bg-[#00ADA5] text-white shadow-sm'
                  : 'hover:opacity-80'
              }`}
              style={{
                color: activeTab === 'EXPLORE' ? '#ffffff' : 'var(--color-text-secondary)',
              }}
            >
              Explore All ({communities.length})
            </button>
            <button
              onClick={() => setActiveTab('MY_TRIBES')}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                activeTab === 'MY_TRIBES'
                  ? 'bg-[#00ADA5] text-white shadow-sm'
                  : 'hover:opacity-80'
              }`}
              style={{
                color: activeTab === 'MY_TRIBES' ? '#ffffff' : 'var(--color-text-secondary)',
              }}
            >
              My Tribes ({myTribes.length})
            </button>
          </div>

          {/* Search Input */}
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Search tribe name or ethos..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border focus:border-amber-500/80 rounded-2xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all font-medium"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b" style={{ borderColor: 'var(--color-border)' }}>
          {CATEGORY_FILTERS.map((cat) => {
            const isSelected = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold whitespace-nowrap transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-[#00ADA5] text-white border-[#00ADA5] shadow-sm'
                    : 'hover:bg-[var(--color-surface-hover)]'
                }`}
                style={!isSelected ? {
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-secondary)',
                } : {}}
              >
                {cat === 'ALL' ? '🌐 All Guilds' : `#${cat}`}
              </button>
            );
          })}
        </div>
      </div>

      {/* TRIBES GRID WITH 3D HOVER FLIP CARDS */}
      {filtered.length === 0 ? (
        <div 
          className="p-12 rounded-3xl border text-center space-y-3"
          style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
        >
          <div 
            className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center text-3xl border shadow-inner"
            style={{
              backgroundColor: 'var(--color-surface-secondary)',
              borderColor: 'var(--color-border)',
            }}
          >
            🏕️
          </div>
          <h3 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>No Tribes Found</h3>
          <p className="text-xs max-w-sm mx-auto" style={{ color: 'var(--color-text-secondary)' }}>
            {activeTab === 'MY_TRIBES'
              ? "You haven't joined any tribes yet. Explore the collectives above and claim your citizenship!"
              : "No community matches your search criteria."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-5 [perspective:1200px]">
          {filtered.map((comm: any) => {
            const isJoined = Boolean(
              currentUser?.followingCommunityIds?.includes(comm.id) || comm.isJoined
            );
            const debateCount = comm.activeDebateCount ?? (comm as any).activeDebatesCount ?? 0;

            return (
              <div
                key={comm.id}
                className="group relative min-h-[250px] h-[250px] w-full [perspective:1200px] cursor-pointer"
              >
                {/* 3D Rotator Wrapper */}
                <div className="relative w-full h-full duration-700 [transform-style:preserve-3d] transition-transform ease-out group-hover:[transform:rotateY(180deg)]">
                  {/* FRONT FACE OF CARD */}
                  <div 
                    className="absolute inset-0 w-full h-full rounded-2xl border group-hover:border-[#00ADA5]/60 transition-colors p-4 sm:p-5 flex flex-col justify-between shadow-sm backdrop-blur-md [backface-visibility:hidden] overflow-hidden"
                    style={{
                      backgroundColor: 'var(--color-surface)',
                      borderColor: 'var(--color-border)',
                    }}
                  >
                    {/* Top Glow Accent */}
                    <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#00ADA5]/40 to-transparent" />

                    <div className="space-y-3 min-w-0">
                      {/* Top Row: Icon + Category Badge + Join Button */}
                      <div className="flex items-center justify-between gap-2 min-w-0">
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <div 
                            className="w-10 h-10 rounded-xl border flex items-center justify-center text-xl shadow-inner shrink-0"
                            style={{
                              backgroundColor: 'var(--color-surface-secondary)',
                              borderColor: 'var(--color-border)',
                            }}
                          >
                            {comm.icon || '⚔️'}
                          </div>
                          <div className="min-w-0 flex-1">
                            <span 
                              className="px-2 py-0.5 rounded-md text-[9px] font-mono font-bold uppercase tracking-wider block truncate max-w-full border border-[#00ADA5]/20"
                              style={{
                                backgroundColor: 'var(--color-surface-secondary)',
                                color: '#00ADA5',
                              }}
                            >
                              {comm.category || 'General'}
                            </span>
                            <span className="text-[10px] font-mono mt-0.5 block truncate" style={{ color: 'var(--color-text-muted)' }}>
                              @{comm.captainUsername || 'sovereign'}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleJoin(comm.id);
                          }}
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-mono font-bold uppercase transition-all duration-200 cursor-pointer flex items-center gap-1 shadow-sm shrink-0 whitespace-nowrap ${
                            isJoined
                              ? 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] border border-[var(--color-border)] hover:bg-rose-500/10 hover:text-rose-500 hover:border-rose-500/30'
                              : 'bg-[#00ADA5] hover:bg-[#028AC4] text-white font-bold'
                          }`}
                        >
                          {isJoined ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>Joined</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3 h-3" />
                              <span>Join</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Title & Description */}
                      <div
                        onClick={() => onSelectCommunity(comm.slug)}
                        className="space-y-1 min-w-0"
                      >
                        <h3 
                          className="text-sm sm:text-base font-black group-hover:text-[#00ADA5] dark:group-hover:text-blue-400 transition-colors flex items-center gap-1.5 truncate"
                          style={{ color: 'var(--color-text-primary)' }}
                        >
                          <span className="truncate">{comm.name}</span>
                          <ChevronRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-[#00ADA5] dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                        </h3>
                        <p 
                          className="text-xs line-clamp-2 leading-relaxed font-medium"
                          style={{ color: 'var(--color-text-secondary)' }}
                        >
                          {comm.description}
                        </p>
                      </div>
                    </div>

                    {/* Footer Bar with Telemetry */}
                    <div 
                      className="pt-2.5 border-t flex items-center justify-between text-xs font-mono gap-1"
                      style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="flex items-center gap-1 shrink-0">
                          <Users className="w-3.5 h-3.5 text-[#00ADA5] dark:text-blue-400" />
                          <span className="font-bold text-[11px]" style={{ color: 'var(--color-text-primary)' }}>
                            {(comm.memberCount || 1).toLocaleString()}
                          </span>
                          <span className="text-[9px]" style={{ color: 'var(--color-text-muted)' }}>Freaks</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Swords className="w-3.5 h-3.5 text-[#00ADA5] dark:text-blue-400" />
                          <span className="font-bold text-[#00ADA5] dark:text-blue-400 text-[11px]">
                            {debateCount > 0 ? debateCount : Math.floor(100 + (comm.id.charCodeAt(comm.id.length - 1) % 150))}
                          </span>
                          <span className="text-[9px]" style={{ color: 'var(--color-text-muted)' }}>Clashes</span>
                        </div>
                      </div>

                      <span 
                        className="text-[10px] font-mono flex items-center gap-1 group-hover:text-[#00ADA5] dark:group-hover:text-blue-400 transition-colors shrink-0 whitespace-nowrap"
                        style={{ color: 'var(--color-text-muted)' }}
                      >
                        <span>Charter</span>
                        <span>📜</span>
                      </span>
                    </div>
                  </div>

                  {/* BACK FACE OF CARD (FLIPPED ON HOVER) */}
                  <div 
                    className="absolute inset-0 w-full h-full rounded-2xl border-2 border-[#00ADA5]/50 p-4 sm:p-5 flex flex-col justify-between shadow-xl backdrop-blur-xl [transform:rotateY(180deg)] [backface-visibility:hidden] overflow-hidden"
                    style={{
                      backgroundColor: 'var(--color-surface)',
                    }}
                  >
                    <div className="space-y-2 min-w-0">
                      <div className="flex items-center justify-between gap-2 pb-2 border-b min-w-0" style={{ borderColor: 'var(--color-border)' }}>
                        <div className="flex items-center gap-1.5 min-w-0 flex-1">
                          <span className="text-base shrink-0">{comm.icon || '📜'}</span>
                          <span className="text-xs font-black font-mono uppercase tracking-wide truncate" style={{ color: 'var(--color-text-primary)' }}>
                            Constitution
                          </span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-[#00ADA5]/10 text-[#00ADA5] dark:text-blue-400 text-[9px] font-mono font-bold uppercase border border-[#00ADA5]/20 shrink-0 truncate max-w-[100px]">
                          {comm.category || 'Guild'}
                        </span>
                      </div>

                      <div className="space-y-1.5 text-xs font-sans">
                        <div 
                          className="p-2 sm:p-2.5 rounded-xl border space-y-0.5"
                          style={{
                            backgroundColor: 'var(--color-surface-secondary)',
                            borderColor: 'var(--color-border)',
                          }}
                        >
                          <span className="text-[9px] font-mono font-bold text-[#00ADA5] dark:text-blue-400 uppercase flex items-center gap-1">
                            <span>🏛️ Governance Policy</span>
                          </span>
                          <p className="text-[11px] line-clamp-2 leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                            {comm.rules?.[0] || 'Steelman counter-arguments & back claims with empirical verification.'}
                          </p>
                        </div>

                        <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-mono px-0.5 pt-0.5 gap-1 min-w-0" style={{ color: 'var(--color-text-muted)' }}>
                          <span className="truncate">Captain: <span className="font-bold" style={{ color: 'var(--color-text-primary)' }}>@{comm.captainUsername || 'Sovereign'}</span></span>
                          <span className="text-[#00ADA5] dark:text-blue-400 font-bold shrink-0">+{comm.totalFpGenerated ? (comm.totalFpGenerated).toLocaleString() : '5,000'} FP</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t flex items-center justify-between gap-2" style={{ borderColor: 'var(--color-border)' }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectCommunity(comm.slug);
                        }}
                        className="flex-1 py-2 rounded-xl text-white text-xs font-bold uppercase font-mono tracking-wider transition-all text-center flex items-center justify-center gap-1 cursor-pointer shadow-sm shrink-0 truncate hover:opacity-95"
                        style={{
                          background: 'linear-gradient(135deg, #01C9BB, #057ED5)',
                        }}
                      >
                        <span>Enter Arena</span>
                        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleJoin(comm.id);
                        }}
                        className={`px-3 py-2 rounded-xl text-xs font-mono font-bold uppercase transition-all cursor-pointer border shrink-0 whitespace-nowrap shadow-sm ${
                          isJoined
                            ? 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] border-[var(--color-border)] hover:bg-rose-500/10 hover:text-rose-500 hover:border-rose-500/30'
                            : 'bg-[#00ADA5] hover:bg-[#028AC4] text-white border-[#00ADA5]'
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
