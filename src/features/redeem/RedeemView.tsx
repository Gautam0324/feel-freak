import React, { useState, useEffect } from 'react';
import { Coupon, UserRedemption, User } from '../../types';
import { api } from '../../lib/api';
import {
  Gift,
  Coins,
  Ticket,
  CheckCircle,
  Copy,
  Clock,
  Sparkles,
  Lock,
  ExternalLink,
  ShoppingBag,
  Zap,
  Tag,
  Flame,
  Check,
  Search,
  Filter,
  RotateCw,
  Info,
  AlertCircle,
  ChevronRight,
} from 'lucide-react';

interface RedeemViewProps {
  currentUser: User | null;
  onUpdateUser?: (updatedUser: Partial<User>) => void;
  showToast?: (title: string, sub?: string) => void;
  onRequireAuth?: () => void;
}

export const RedeemView: React.FC<RedeemViewProps> = ({
  currentUser,
  onUpdateUser,
  showToast,
  onRequireAuth,
}) => {
  const [activeTab, setActiveTab] = useState<'BROWSE' | 'MY_COUPONS'>('BROWSE');
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [redemptions, setRedemptions] = useState<UserRedemption[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  // Flip state for card IDs
  const [flippedCardIds, setFlippedCardIds] = useState<Set<string>>(new Set());
  const [redeemingId, setRedeemingId] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [justRedeemedCode, setJustRedeemedCode] = useState<{ code: string; title: string; discount: string } | null>(null);

  const toggleFlip = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setFlippedCardIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const loadCouponsAndRedemptions = async () => {
    try {
      setLoading(true);
      const [couponsData, redemptionsData] = await Promise.all([
        api.getCoupons(),
        api.getUserRedemptions(),
      ]);
      setCoupons(couponsData);
      setRedemptions(redemptionsData);
    } catch (e) {
      console.error('Error loading rewards:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCouponsAndRedemptions();
  }, []);

  const handleRedeem = async (coupon: Coupon) => {
    if (!currentUser) {
      if (onRequireAuth) {
        onRequireAuth();
      } else {
        showToast?.('Login Required', 'Please log in or sign up to redeem rewards.');
      }
      return;
    }

    const userFp = currentUser?.fp ?? 0;
    const userLevel = currentUser?.level ?? 1;

    if (userFp < coupon.costFp) {
      showToast?.('Insufficient FP!', `You need ${coupon.costFp - userFp} more FP to claim this coupon.`);
      return;
    }

    if (userLevel < coupon.minLevel) {
      showToast?.('Level Locked!', `Reach Level ${coupon.minLevel} to unlock this exclusive reward.`);
      return;
    }

    try {
      setRedeemingId(coupon.id);
      const res = await api.redeemCoupon(coupon.id);
      
      // Update local coupons
      setCoupons(prev => prev.map(c => c.id === coupon.id ? { ...c, isRedeemed: true, claimedQuantity: c.claimedQuantity + 1 } : c));
      setRedemptions(prev => [res.redemption, ...prev]);

      // Deduct FP in current user state
      if (onUpdateUser) {
        onUpdateUser({ fp: res.newFp });
      }

      setJustRedeemedCode({
        code: res.redemption.couponCode,
        title: res.redemption.couponTitle,
        discount: res.redemption.discountValue,
      });

      showToast?.(
        `🎉 Coupon Unlocked! (-${coupon.costFp} FP)`,
        `Code: ${res.redemption.couponCode} • Copy it anytime from 'My Coupons'`
      );
    } catch (err: any) {
      showToast?.('Redemption Failed', err.message || 'Could not claim coupon');
    } finally {
      setRedeemingId(null);
    }
  };

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    showToast?.('Code Copied!', `${code} copied to clipboard`);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  const filteredCoupons = coupons.filter(c => {
    const matchesCategory = categoryFilter === 'ALL' || c.category === categoryFilter;
    const matchesSearch = !search.trim() || 
      c.title.toLowerCase().includes(search.toLowerCase()) || 
      c.partnerName.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const CATEGORIES = [
    { id: 'ALL', label: 'All Rewards' },
    { id: 'MERCH', label: 'Merch' },
    { id: 'MEMBERSHIP', label: 'Membership' },
    { id: 'GIFT_CARD', label: 'Gift Cards' },
    { id: 'GAMING', label: 'Gaming' },
    { id: 'AI_PERK', label: 'AI Perks' },
    { id: 'DISCOUNT', label: 'Discounts' },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* 1. HERO HEADER WITH FP BALANCE & CLAIM BANNER */}
      <div 
        className="relative overflow-hidden rounded-3xl border p-6 sm:p-8 transition-all"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00ADA5]/10 border border-[#00ADA5]/20 text-[10px] font-mono font-bold tracking-widest text-[#00ADA5] dark:text-blue-400 uppercase">
                <Gift className="w-3 h-3 text-[#00ADA5] dark:text-blue-400" />
                Freak Marketplace
              </span>
              <span className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>•</span>
              <span className="text-xs font-mono" style={{ color: 'var(--color-text-secondary)' }}>
                {coupons.length} Active Rewards
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black uppercase tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
              Redeem FP Rewards
            </h1>

            <p className="text-xs sm:text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>
              Convert your debate conviction & battle streak points into real merchandise, subscriptions, and gaming gift cards.
            </p>
          </div>

          {/* User FP Balance Card */}
          <div 
            className="p-4 sm:p-5 rounded-2xl border flex items-center gap-4 shrink-0 shadow-sm"
            style={{
              backgroundColor: 'var(--color-surface-secondary)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div className="w-12 h-12 rounded-xl bg-[#00ADA5]/10 border border-[#00ADA5]/20 flex items-center justify-center text-[#00ADA5] dark:text-blue-400">
              <Coins className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider block" style={{ color: 'var(--color-text-muted)' }}>
                Available Balance
              </span>
              <div className="flex items-center gap-1.5">
                <span className="text-2xl font-black font-mono text-[#00ADA5] dark:text-blue-400">
                  {(currentUser?.fp ?? 0).toLocaleString()}
                </span>
                <span className="text-xs font-mono font-bold" style={{ color: 'var(--color-text-secondary)' }}>FP</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. TABS & SEARCH BAR */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Main Tab Toggle */}
        <div 
          className="flex p-1 rounded-2xl border w-fit"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
          }}
        >
          <button
            onClick={() => setActiveTab('BROWSE')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'BROWSE'
                ? 'bg-[#00ADA5] text-white shadow-sm'
                : 'hover:opacity-80'
            }`}
            style={{
              color: activeTab === 'BROWSE' ? '#ffffff' : 'var(--color-text-secondary)',
            }}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Browse Rewards ({coupons.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('MY_COUPONS')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'MY_COUPONS'
                ? 'bg-[#00ADA5] text-white shadow-sm'
                : 'hover:opacity-80'
            }`}
            style={{
              color: activeTab === 'MY_COUPONS' ? '#ffffff' : 'var(--color-text-secondary)',
            }}
          >
            <Ticket className="w-4 h-4" />
            <span>My Claimed ({redemptions.length})</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            placeholder="Search perks or partners..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#00ADA5]/20 transition-all"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-primary)',
            }}
          />
        </div>
      </div>

      {/* 3. BROWSE PERKS TAB */}
      {activeTab === 'BROWSE' && (
        <div className="space-y-6">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
            {CATEGORIES.map((cat) => {
              const isSelected = categoryFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all whitespace-nowrap cursor-pointer border ${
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
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Cards Grid */}
          {loading ? (
            <div className="text-center py-20 font-mono text-xs" style={{ color: 'var(--color-text-muted)' }}>
              Loading reward marketplace...
            </div>
          ) : filteredCoupons.length === 0 ? (
            <div 
              className="text-center py-16 px-4 rounded-3xl border border-dashed space-y-3"
              style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
            >
              <Ticket className="w-10 h-10 mx-auto" style={{ color: 'var(--color-text-muted)' }} />
              <h3 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>No Matching Rewards Found</h3>
              <p className="text-xs max-w-sm mx-auto" style={{ color: 'var(--color-text-muted)' }}>
                No active discount codes match your search criteria. Check back soon for new partner drops.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
              {filteredCoupons.map((coupon) => {
                const userFp = currentUser?.fp ?? 0;
                const userLevel = currentUser?.level ?? 1;
                const canAfford = !currentUser ? true : userFp >= coupon.costFp;
                const meetsLevel = !currentUser ? true : userLevel >= coupon.minLevel;
                const isOut = coupon.claimedQuantity >= coupon.totalQuantity;
                const isFlipped = flippedCardIds.has(coupon.id);

                return (
                  <div
                    key={coupon.id}
                    className="relative w-full min-h-[320px] [perspective:1200px]"
                  >
                    {/* 3D Flip Rotator Wrapper (Flips ONLY when clicking Details button) */}
                    <div
                      className={`relative w-full h-full transition-transform duration-500 [transform-style:preserve-3d] ease-out rounded-2xl ${
                        isFlipped ? '[transform:rotateY(180deg)]' : ''
                      }`}
                    >
                      {/* === FRONT FACE OF CARD === */}
                      <div
                        className="w-full h-full rounded-2xl border flex flex-col justify-between shadow-sm [backface-visibility:hidden] overflow-hidden transition-colors"
                        style={{
                          backgroundColor: 'var(--color-surface)',
                          borderColor: 'var(--color-border)',
                          boxShadow: 'var(--shadow-card)',
                        }}
                      >
                        {/* Top Accent Strip */}
                        <div className="h-1 bg-[#00ADA5]" />

                        <div className="p-4 sm:p-5 flex flex-col justify-between flex-1 space-y-3.5">
                          <div className="space-y-3">
                            {/* Image Banner if Present */}
                            {coupon.imageUrl ? (
                              <div 
                                className="w-full h-36 rounded-xl overflow-hidden border relative bg-neutral-900 shadow-inner"
                                style={{ borderColor: 'var(--color-border)' }}
                              >
                                <img 
                                  src={coupon.imageUrl} 
                                  alt={coupon.title} 
                                  className="w-full h-full object-cover" 
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent pointer-events-none" />
                                <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-lg bg-[#00ADA5] text-white font-bold text-[11px] shadow-md">
                                  {coupon.discountValue}
                                </span>
                              </div>
                            ) : null}

                            {/* Header: Partner + Category + Discount & Details Flip Button */}
                            <div className="flex items-start justify-between gap-2 min-w-0">
                              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                {!coupon.imageUrl && (
                                  <div 
                                    className="w-10 h-10 rounded-xl border flex items-center justify-center text-xl shadow-inner shrink-0 overflow-hidden"
                                    style={{
                                      backgroundColor: 'var(--color-surface-secondary)',
                                      borderColor: 'var(--color-border)',
                                    }}
                                  >
                                    {coupon.icon || '🎁'}
                                  </div>
                                )}
                                <div className="min-w-0 flex-1">
                                  <span className="text-xs block uppercase font-bold text-[#00ADA5] dark:text-blue-400 tracking-wider truncate">
                                    {coupon.partnerName || 'FeelFreak'}
                                  </span>
                                  <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                                    <span 
                                      className="text-[9px] font-mono font-semibold uppercase px-2 py-0.5 rounded-md border inline-block"
                                      style={{
                                        backgroundColor: 'var(--color-surface-secondary)',
                                        borderColor: 'var(--color-border)',
                                        color: 'var(--color-text-muted)',
                                      }}
                                    >
                                      {coupon.category}
                                    </span>
                                    {!coupon.imageUrl && coupon.discountValue && (
                                      <span className="px-1.5 py-0.5 rounded-md bg-[#00ADA5]/10 border border-[#00ADA5]/20 text-[#00ADA5] dark:text-blue-400 font-mono font-bold text-[9px] uppercase tracking-tight">
                                        {coupon.discountValue}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={(e) => toggleFlip(coupon.id, e)}
                                title="Click to view details & terms"
                                className="px-2.5 py-1 rounded-xl border transition-all hover:bg-[#00ADA5]/10 hover:border-[#00ADA5]/30 cursor-pointer flex items-center gap-1 text-[11px] font-semibold shrink-0 whitespace-nowrap"
                                style={{
                                  backgroundColor: 'var(--color-surface-secondary)',
                                  borderColor: 'var(--color-border)',
                                  color: 'var(--color-text-secondary)',
                                }}
                              >
                                <Info className="w-3.5 h-3.5 text-[#00ADA5] dark:text-blue-400 shrink-0" />
                                <span>Details 🔄</span>
                              </button>
                            </div>

                            {/* Title & Description */}
                            <div className="space-y-1 min-w-0">
                              <h3 className="text-sm font-bold leading-snug hover:text-[#00ADA5] dark:hover:text-blue-400 transition-colors line-clamp-2" style={{ color: 'var(--color-text-primary)' }}>
                                {coupon.title}
                              </h3>
                              <p className="text-xs line-clamp-2 leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                                {coupon.description}
                              </p>
                            </div>

                            {/* Requirements & Stock Stats */}
                            <div 
                              className="p-2.5 rounded-xl border space-y-1.5 text-xs font-mono"
                              style={{
                                backgroundColor: 'var(--color-surface-secondary)',
                                borderColor: 'var(--color-border)',
                              }}
                            >
                              <div className="flex items-center justify-between text-[11px] gap-2">
                                <span className="shrink-0" style={{ color: 'var(--color-text-muted)' }}>Level Req:</span>
                                <span className={`shrink-0 font-semibold ${meetsLevel ? 'text-emerald-500' : 'text-[#00ADA5] dark:text-blue-400'}`}>
                                  {meetsLevel ? `✓ Level ${coupon.minLevel}+` : `🔒 Level ${coupon.minLevel}`}
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-[11px] gap-2">
                                <span className="shrink-0" style={{ color: 'var(--color-text-muted)' }}>Remaining:</span>
                                <span className="font-semibold shrink-0" style={{ color: 'var(--color-text-primary)' }}>
                                  {isOut ? (
                                    <span className="text-rose-500 font-bold">SOLD OUT</span>
                                  ) : (
                                    `${coupon.totalQuantity - coupon.claimedQuantity} / ${coupon.totalQuantity} Vouchers`
                                  )}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Cost & Action Button */}
                          <div className="pt-3 border-t flex items-center justify-between gap-2" style={{ borderColor: 'var(--color-border)' }}>
                            <div className="flex flex-col shrink-0">
                              <span className="text-[10px] uppercase font-semibold tracking-wider" style={{ color: 'var(--color-text-muted)' }}>
                                Cost
                              </span>
                              <div className="flex items-center gap-1 font-bold text-base text-[#00ADA5] dark:text-blue-400 font-mono">
                                <span>{coupon.costFp.toLocaleString()}</span>
                                <span className="text-xs">FP</span>
                              </div>
                            </div>

                            {coupon.isRedeemed ? (
                              <button
                                onClick={() => setActiveTab('MY_COUPONS')}
                                className="px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1 text-emerald-600 bg-emerald-500/10 border-emerald-500/30 whitespace-nowrap shrink-0"
                              >
                                <Check className="w-3.5 h-3.5 shrink-0" />
                                <span>Claimed</span>
                              </button>
                            ) : isOut ? (
                              <button
                                disabled
                                className="px-3.5 py-1.5 rounded-xl text-xs font-bold border opacity-50 cursor-not-allowed shrink-0 whitespace-nowrap"
                                style={{
                                  backgroundColor: 'var(--color-surface-hover)',
                                  borderColor: 'var(--color-border)',
                                  color: 'var(--color-text-muted)',
                                }}
                              >
                                Sold Out
                              </button>
                            ) : !meetsLevel ? (
                              <button
                                disabled
                                className="px-3 py-1.5 rounded-xl text-xs font-bold border opacity-60 cursor-not-allowed flex items-center gap-1 shrink-0 whitespace-nowrap"
                                style={{
                                  backgroundColor: 'var(--color-surface-hover)',
                                  borderColor: 'var(--color-border)',
                                  color: 'var(--color-text-muted)',
                                }}
                              >
                                <Lock className="w-3.5 h-3.5 shrink-0" />
                                <span>Lvl {coupon.minLevel}+</span>
                              </button>
                            ) : !canAfford ? (
                              <button
                                disabled
                                className="px-3 py-1.5 rounded-xl text-xs font-bold border opacity-60 cursor-not-allowed shrink-0 whitespace-nowrap"
                                style={{
                                  backgroundColor: 'var(--color-surface-hover)',
                                  borderColor: 'var(--color-border)',
                                  color: 'var(--color-text-muted)',
                                }}
                              >
                                Need {coupon.costFp - (currentUser?.fp ?? 0)} FP
                              </button>
                            ) : (
                              <button
                                onClick={() => handleRedeem(coupon)}
                                disabled={redeemingId === coupon.id}
                                className="px-4 py-1.5 rounded-xl bg-[#00ADA5] hover:bg-[#028AC4] text-white font-black text-xs uppercase tracking-wider shadow-sm transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap"
                              >
                                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                                <span>{redeemingId === coupon.id ? 'Claiming...' : 'Redeem'}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* === BACK FACE OF CARD (FLIPPED 180 DEG) === */}
                      <div
                        className="absolute inset-0 w-full h-full rounded-2xl border flex flex-col justify-between shadow-xl backdrop-blur-xl [transform:rotateY(180deg)] [backface-visibility:hidden] overflow-hidden p-4 sm:p-5"
                        style={{
                          backgroundColor: 'var(--color-surface)',
                          borderColor: 'var(--color-border)',
                        }}
                      >
                        <div className="space-y-3">
                          {/* Back Header */}
                          <div className="flex items-center justify-between pb-2 border-b" style={{ borderColor: 'var(--color-border)' }}>
                            <div className="flex items-center gap-1.5">
                              <Info className="w-4 h-4 text-[#f97316]" />
                              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-primary)' }}>
                                Reward Details & Terms
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={(e) => toggleFlip(coupon.id, e)}
                              className="px-2.5 py-1 rounded-xl border text-xs font-semibold flex items-center gap-1.5 hover:bg-[#f97316]/10 hover:text-[#f97316] transition-colors cursor-pointer"
                              style={{
                                backgroundColor: 'var(--color-surface-secondary)',
                                borderColor: 'var(--color-border)',
                                color: 'var(--color-text-secondary)',
                              }}
                            >
                              <RotateCw className="w-3.5 h-3.5 text-[#f97316]" />
                              <span>Back</span>
                            </button>
                          </div>

                          {/* Full Description */}
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-muted)' }}>
                              PERK DESCRIPTION
                            </span>
                            <p className="text-xs leading-relaxed font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                              {coupon.description || 'No additional instructions provided for this discount coupon.'}
                            </p>
                          </div>

                          {/* Detailed Specs Grid */}
                          <div 
                            className="p-3 rounded-xl border space-y-1.5 text-xs"
                            style={{
                              backgroundColor: 'var(--color-surface-secondary)',
                              borderColor: 'var(--color-border)',
                            }}
                          >
                            <div className="flex items-center justify-between">
                              <span style={{ color: 'var(--color-text-muted)' }}>Partner Merchant:</span>
                              <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                                {coupon.partnerName}
                              </span>
                            </div>

                            <div className="flex items-center justify-between">
                              <span style={{ color: 'var(--color-text-muted)' }}>Category:</span>
                              <span className="font-semibold text-[#f97316]">
                                {coupon.category}
                              </span>
                            </div>

                            <div className="flex items-center justify-between">
                              <span style={{ color: 'var(--color-text-muted)' }}>Discount Value:</span>
                              <span className="font-semibold text-emerald-500">
                                {coupon.discountValue}
                              </span>
                            </div>

                            <div className="flex items-center justify-between">
                              <span style={{ color: 'var(--color-text-muted)' }}>Validity Expiry:</span>
                              <span style={{ color: 'var(--color-text-primary)' }}>
                                {coupon.expiresAt ? new Date(coupon.expiresAt).toLocaleDateString() : 'Lifetime / No Expiry'}
                              </span>
                            </div>

                            <div className="flex items-center justify-between">
                              <span style={{ color: 'var(--color-text-muted)' }}>Required Citizen Level:</span>
                              <span className="font-semibold text-[#f97316]">
                                Level {coupon.minLevel}
                              </span>
                            </div>
                          </div>

                          {/* How to Redeem Tip */}
                          <div 
                            className="p-2.5 rounded-xl border flex items-start gap-2 text-xs leading-relaxed"
                            style={{
                              backgroundColor: 'var(--color-surface-hover)',
                              borderColor: 'var(--color-border)',
                              color: 'var(--color-text-muted)',
                            }}
                          >
                            <span className="text-[#f97316] font-bold">💡 Tip:</span>
                            <span>Upon claiming with FP, your code unlocks immediately in the 'My Claimed' tab for 1-click clipboard copying.</span>
                          </div>
                        </div>

                        {/* Flip Back & Direct Claim Action */}
                        <div className="pt-3 border-t flex items-center justify-between gap-2" style={{ borderColor: 'var(--color-border)' }}>
                          <button
                            type="button"
                            onClick={(e) => toggleFlip(coupon.id, e)}
                            className="px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                            style={{
                              backgroundColor: 'var(--color-surface-secondary)',
                              borderColor: 'var(--color-border)',
                              color: 'var(--color-text-secondary)',
                            }}
                          >
                            <RotateCw className="w-3.5 h-3.5" />
                            <span>Front</span>
                          </button>

                          {canAfford && meetsLevel && !isOut ? (
                            <button
                              onClick={() => handleRedeem(coupon)}
                              disabled={redeemingId === coupon.id}
                              className="px-4 py-1.5 rounded-xl bg-[#00ADA5] hover:bg-[#028AC4] text-white font-bold text-xs uppercase cursor-pointer flex items-center gap-1.5 shadow-sm"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>{redeemingId === coupon.id ? 'Claiming...' : `Claim (${coupon.costFp.toLocaleString()} FP)`}</span>
                            </button>
                          ) : (
                            <span className="text-xs font-bold font-mono text-[#00ADA5]">
                              {coupon.costFp.toLocaleString()} FP
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 4. MY CLAIMED COUPONS TAB */}
      {activeTab === 'MY_COUPONS' && (
        <div>
          {redemptions.length === 0 ? (
            <div 
              className="text-center py-16 px-4 rounded-3xl border border-dashed space-y-3"
              style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
            >
              <Ticket className="w-10 h-10 mx-auto" style={{ color: 'var(--color-text-muted)' }} />
              <h3 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>No Rewards Claimed Yet</h3>
              <p className="text-xs max-w-sm mx-auto" style={{ color: 'var(--color-text-muted)' }}>
                Browse the marketplace and use your Freak Points to unlock digital codes and partner discounts.
              </p>
              <button
                onClick={() => setActiveTab('BROWSE')}
                className="mt-2 px-5 py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white font-bold text-xs uppercase tracking-wider cursor-pointer shadow-sm transition-all"
              >
                Browse Rewards
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {redemptions.map((red) => (
                <div
                  key={red.id}
                  className="p-5 sm:p-6 rounded-3xl border flex flex-col justify-between transition-all space-y-4 shadow-sm hover:shadow-md"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                          Active Voucher
                        </span>
                        <span className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
                          Claimed {new Date(red.redeemedAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h4 className="text-lg font-bold mt-2" style={{ color: 'var(--color-text-primary)' }}>
                        {red.couponTitle}
                      </h4>
                      <span className="text-xs font-semibold text-emerald-500">
                        {red.discountValue}
                      </span>
                    </div>

                    <div className="w-10 h-10 rounded-2xl bg-[#f97316]/10 border border-[#f97316]/20 flex items-center justify-center text-[#f97316] shrink-0">
                      <Ticket className="w-5 h-5" />
                    </div>
                  </div>

                  {/* Promo Code Box */}
                  <div 
                    className="p-3.5 rounded-2xl border flex items-center justify-between gap-3"
                    style={{
                      backgroundColor: 'var(--color-surface-secondary)',
                      borderColor: 'var(--color-border)',
                    }}
                  >
                    <div className="flex flex-col">
                      <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--color-text-muted)' }}>
                        VOUCHER PROMO CODE
                      </span>
                      <span className="text-base font-bold text-[#f97316] tracking-wider select-all">
                        {red.couponCode}
                      </span>
                    </div>

                    <button
                      onClick={() => copyToClipboard(red.couponCode)}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 hover:bg-[#f97316]/10 hover:border-[#f97316]/30 hover:text-[#f97316]"
                      style={{
                        backgroundColor: 'var(--color-surface)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text-primary)',
                      }}
                    >
                      {copiedCode === red.couponCode ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          <span className="text-emerald-500">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 5. SUCCESSFUL REDEMPTION CELEBRATION MODAL */}
      {justRedeemedCode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
          <div 
            className="w-full max-w-md p-6 sm:p-8 rounded-3xl border shadow-2xl space-y-5 text-center relative overflow-hidden"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div className="w-16 h-16 rounded-3xl bg-[#f97316]/10 border border-[#f97316]/30 flex items-center justify-center text-3xl mx-auto shadow-inner">
              🎉
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-mono uppercase font-bold text-[#f97316] tracking-wider">
                Reward Unlocked
              </span>
              <h3 className="text-xl font-black" style={{ color: 'var(--color-text-primary)' }}>
                {justRedeemedCode.title}
              </h3>
              <p className="text-xs font-mono text-emerald-500 font-bold">
                {justRedeemedCode.discount}
              </p>
            </div>

            <div 
              className="p-4 rounded-2xl border flex items-center justify-between gap-3"
              style={{
                backgroundColor: 'var(--color-surface-secondary)',
                borderColor: 'var(--color-border)',
              }}
            >
              <div className="text-left">
                <span className="text-[10px] font-mono block text-neutral-400">YOUR COUPON CODE</span>
                <span className="text-lg font-black font-mono text-[#f97316] tracking-wider select-all">
                  {justRedeemedCode.code}
                </span>
              </div>
              <button
                onClick={() => copyToClipboard(justRedeemedCode.code)}
                className="px-4 py-2 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white font-bold text-xs uppercase cursor-pointer flex items-center gap-1.5 shadow-sm"
              >
                {copiedCode === justRedeemedCode.code ? 'Copied!' : 'Copy Code'}
              </button>
            </div>

            <button
              onClick={() => setJustRedeemedCode(null)}
              className="w-full py-2.5 rounded-xl border font-bold text-xs uppercase transition-colors cursor-pointer hover:bg-[var(--color-surface-hover)]"
              style={{
                backgroundColor: 'var(--color-surface-secondary)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
