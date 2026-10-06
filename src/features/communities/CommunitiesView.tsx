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
import { InFeedSponsorCard } from '../../components/common/InFeedSponsorCard';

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

export const CATEGORY_UNSPLASH_IMAGES: Record<string, string> = {
  Technology: 'https://media.istockphoto.com/id/1985248194/photo/businessman-using-laptop-computer-with-digital-padlock-on-internet-technology-networking.jpg?s=612x612&w=0&k=20&c=qjY19cxflDQ7iHk-yKcHRh2EGAnk9YPQEln_HpOcWvU=',
  Business: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=800&q=80',
  Finance: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&w=800&q=80',
  Reading: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80',
  'Food & Drinks': 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
  'Real Estate': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
  Automobile: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80',
  Pet: 'https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=800&q=80',
  Shoes: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=800&q=80',
  Art: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80',
  'Health & Wellness': 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
  Entertainment: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
  Sports: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80',
  Lifestyle: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80',
  AI: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=800&q=80',
  Life: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=800&q=80',
  General: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
};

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
      {/* HERO SECTION - Full-Width Panoramic Image Banner with Sleek Dark Gradient & Glassmorphic Details */}
      <div className="relative rounded-3xl overflow-hidden border shadow-2xl min-h-[220px] sm:min-h-[260px] flex flex-col justify-end p-6 sm:p-8 transition-all duration-500 group">
        {/* Full-width Panoramic Background Image */}
        <div className="absolute inset-0 z-0">
          <img
            src={
              activeCategory !== 'ALL' && CATEGORY_UNSPLASH_IMAGES[activeCategory]
                ? CATEGORY_UNSPLASH_IMAGES[activeCategory]
                : 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1600&q=80'
            }
            alt={activeCategory}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 brightness-[0.75]"
          />
          {/* Multi-stage High-Contrast Cinematic Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/75 to-black/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent" />
        </div>

        {/* Floating Top Category Pill */}
        <div className="relative z-10 flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-[#00ADA5]/40 text-[10px] font-mono font-bold tracking-widest text-[#00ADA5] uppercase shadow-lg">
              <Radio className="w-3 h-3 text-[#00ADA5] animate-pulse" />
              Autonomous Opinion Guilds
            </span>
            <span className="text-xs font-mono text-white/40">•</span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#00ADA5]/20 backdrop-blur-md text-white border border-[#00ADA5]/40 text-[10px] font-mono font-bold uppercase">
              {activeCategory !== 'ALL' ? `#${activeCategory}` : `${communities.length} Verified Tribes`}
            </span>
          </div>
        </div>

        {/* Content Title & Subtitle */}
        <div className="relative z-10 space-y-2 max-w-3xl">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white uppercase drop-shadow-md">
            {activeCategory !== 'ALL' ? `${activeCategory} Tribes` : 'Tribes & Collectives'}
          </h1>
          <p className="text-xs sm:text-sm leading-relaxed font-medium text-white/80 max-w-2xl drop-shadow-sm">
            {activeCategory !== 'ALL'
              ? `Explore high-stakes ideological clashes, back sovereign factions, and stake conviction in the ${activeCategory} arena.`
              : 'Join high-conviction ideological factions. Stake reputation in community arenas, elect sovereign Tribe Captains, and govern debate policy.'}
          </p>
        </div>

        {/* Glassmorphic Metrics Bar at Bottom */}
        <div className="relative z-10 flex flex-wrap items-center gap-2 sm:gap-4 pt-4 mt-4 border-t border-white/10 font-mono text-xs text-white">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/10">
            <Users className="w-4 h-4 text-[#00ADA5]" />
            <span className="text-white/70 text-[11px]">Citizens:</span>
            <span className="font-bold text-white text-xs">{totalMembers.toLocaleString()}</span>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/10">
            <Swords className="w-4 h-4 text-[#00ADA5]" />
            <span className="text-white/70 text-[11px]">Clashes:</span>
            <span className="font-bold text-white text-xs">{totalDebates.toLocaleString()}</span>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/10">
            <Crown className="w-4 h-4 text-amber-400" />
            <span className="text-white/70 text-[11px]">Captaincy:</span>
            <span className="font-bold text-amber-400 text-xs">+500 FP/wk</span>
          </div>

          {activeCategory !== 'ALL' && (
            <div className="ml-auto hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#00ADA5]/20 backdrop-blur-md border border-[#00ADA5]/40 text-[#00ADA5] font-bold text-[11px]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{filtered.length} Active Guilds</span>
            </div>
          )}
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
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${activeTab === 'EXPLORE'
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
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${activeTab === 'MY_TRIBES'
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
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold whitespace-nowrap transition-all cursor-pointer border ${isSelected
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
          {filtered.map((comm: any, idx: number) => {
            const isJoined = Boolean(
              currentUser?.followingCommunityIds?.includes(comm.id) || comm.isJoined
            );
            const debateCount = comm.activeDebateCount ?? (comm as any).activeDebatesCount ?? 0;
            const isTravelRelated = (comm.category || '').toLowerCase().includes('travel') || (comm.name || '').toLowerCase().includes('travel') || (comm.category || '').toLowerCase().includes('lifestyle');
            const isEduTechRelated = (comm.category || '').toLowerCase().includes('edu') || 
              (comm.category || '').toLowerCase().includes('tech') || 
              (comm.category || '').toLowerCase().includes('code') || 
              (comm.name || '').toLowerCase().includes('tech') || 
              (comm.name || '').toLowerCase().includes('code') || 
              (comm.name || '').toLowerCase().includes('learn') || 
              (comm.name || '').toLowerCase().includes('ai');

            return (
              <React.Fragment key={comm.id}>
                <div
                  className="group relative min-h-[310px] h-[310px] w-full [perspective:1200px] cursor-pointer"
                >
                  {/* 3D Rotator Wrapper */}
                  <div className="relative w-full h-full duration-700 [transform-style:preserve-3d] transition-transform ease-out group-hover:[transform:rotateY(180deg)]">
                    {/* FRONT FACE OF CARD */}
                    <div
                      className="absolute inset-0 w-full h-full rounded-2xl border group-hover:border-[#00ADA5]/60 transition-colors flex flex-col justify-between shadow-sm backdrop-blur-md [backface-visibility:hidden] overflow-hidden"
                      style={{
                        backgroundColor: 'var(--color-surface)',
                        borderColor: 'var(--color-border)',
                      }}
                    >
                      {/* Top Unsplash Banner Image - Full & Clear Display */}
                      <div className="relative h-32 w-full overflow-hidden shrink-0 bg-neutral-900 border-b" style={{ borderColor: 'var(--color-border)' }}>
                        <img
                          src={comm.banner || CATEGORY_UNSPLASH_IMAGES[comm.category] || CATEGORY_UNSPLASH_IMAGES[comm.name] || CATEGORY_UNSPLASH_IMAGES.General}
                          alt={comm.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                        />
                        {/* Crisp Top Overlay for Badges only */}
                        <div className="absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/70 to-transparent pointer-events-none" />

                        {/* Top Bar inside banner: Category badge + Join Button */}
                        <div className="absolute top-2.5 inset-x-3 flex items-center justify-between z-10">
                          <span
                            className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider backdrop-blur-md bg-black/70 text-[#00ADA5] border border-[#00ADA5]/40 shadow-md"
                          >
                            #{comm.category || 'General'}
                          </span>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleJoin(comm.id);
                            }}
                            className={`px-3 py-1 rounded-xl text-[11px] font-mono font-bold uppercase transition-all duration-200 cursor-pointer flex items-center gap-1 shadow-md shrink-0 whitespace-nowrap backdrop-blur-md ${isJoined
                                ? 'bg-black/80 text-white/90 border border-white/30 hover:bg-rose-500/30 hover:text-rose-400 hover:border-rose-500/50'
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

                        {/* Overlapping Guild Icon */}
                        <div
                          className="absolute -bottom-3 left-3.5 w-10 h-10 rounded-xl border-2 flex items-center justify-center text-xl shadow-lg z-10"
                          style={{
                            backgroundColor: 'var(--color-surface)',
                            borderColor: 'var(--color-border)',
                          }}
                        >
                          {comm.icon || '⚔️'}
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="px-3.5 pt-4 pb-2 space-y-1.5 min-w-0 flex-1 flex flex-col justify-between">
                        <div
                          onClick={() => onSelectCommunity(comm.slug)}
                          className="space-y-1 min-w-0"
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            <h3
                              className="text-sm sm:text-base font-black group-hover:text-[#00ADA5] dark:group-hover:text-blue-400 transition-colors flex items-center gap-1 truncate"
                              style={{ color: 'var(--color-text-primary)' }}
                            >
                              <span className="truncate">{comm.name}</span>
                              <ChevronRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-[#00ADA5] dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                            </h3>
                            <span className="text-[10px] font-mono shrink-0" style={{ color: 'var(--color-text-muted)' }}>
                              @{comm.captainUsername || 'sovereign'}
                            </span>
                          </div>
                          <p
                            className="text-xs line-clamp-2 leading-relaxed font-medium"
                            style={{ color: 'var(--color-text-secondary)' }}
                          >
                            {comm.description}
                          </p>
                        </div>

                        {/* Footer Bar with Telemetry */}
                        <div
                          className="pt-2 border-t flex items-center justify-between text-xs font-mono gap-1"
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
                          className={`px-3 py-2 rounded-xl text-xs font-mono font-bold uppercase transition-all cursor-pointer border shrink-0 whitespace-nowrap shadow-sm ${isJoined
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

                {/* Travel & Edu/Tech / Rotating Sponsor Banner on Communities Feed (Every 4 items) */}
                {(idx + 1) % 4 === 0 && (
                  <div className="col-span-1 sm:col-span-2">
                    <InFeedSponsorCard 
                      index={idx} 
                      isTravel={isTravelRelated} 
                      isEduTech={isEduTechRelated} 
                      category={comm.category} 
                    />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      )}
    </div>
  );
};
