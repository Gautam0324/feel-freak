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
  currentUser: User;
  onUpdateUser?: (updatedUser: Partial<User>) => void;
  showToast?: (title: string, sub?: string) => void;
}

export const RedeemView: React.FC<RedeemViewProps> = ({
  currentUser,
  onUpdateUser,
  showToast,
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
    if (currentUser.fp < coupon.costFp) {
      showToast?.('Insufficient FP!', `You need ${coupon.costFp - currentUser.fp} more FP to claim this coupon.`);
      return;
    }

    if (currentUser.level < coupon.minLevel) {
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

  const categories = ['ALL', 'MERCH', 'MEMBERSHIP', 'GIFT_CARD', 'GAMING', 'AI_PERK', 'DISCOUNT'];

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
        {/* Subtle Ambient Mesh Glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-orange-500/5 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-600 border border-amber-500/25 flex items-center gap-1.5">
                <Gift className="w-3.5 h-3.5 text-amber-500" />
                <span>Rewards & Redemption Marketplace</span>
              </span>
              <span className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
                Powered by Freak Points
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
              Redeem Exclusive Rewards & Perks
            </h1>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
              Exchange the FP you have earned from debating, predictions, and hot takes for genuine partner discounts, store vouchers, gaming perks, and AI engine tokens.
            </p>
          </div>

          {/* User Available Balance Card */}
          <div 
            className="p-5 sm:p-6 rounded-2xl border flex flex-col items-center justify-center min-w-[230px] shrink-0 text-center relative overflow-hidden backdrop-blur-md"
            style={{
              backgroundColor: 'var(--color-surface-secondary)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-500 to-orange-500" />
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--color-text-muted)' }}>
              Available Balance
            </span>
            <div className="flex items-center gap-2 my-1.5">
              <Coins className="w-7 h-7 text-amber-500 fill-amber-500/20" />
              <span className="text-3xl sm:text-4xl font-bold text-amber-500">
                {currentUser.fp.toLocaleString()}
              </span>
              <span className="text-sm font-bold text-amber-500">FP</span>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                Level {currentUser.level} Citizen Status
              </span>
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
            className={`px-5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'BROWSE'
                ? 'bg-amber-500 text-black shadow-sm font-bold'
                : 'hover:opacity-80'
            }`}
            style={{
              color: activeTab === 'BROWSE' ? '#000000' : 'var(--color-text-secondary)',
            }}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Browse Rewards ({coupons.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('MY_COUPONS')}
            className={`px-5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'MY_COUPONS'
                ? 'bg-amber-500 text-black shadow-sm font-bold'
                : 'hover:opacity-80'
            }`}
            style={{
              color: activeTab === 'MY_COUPONS' ? '#000000' : 'var(--color-text-secondary)',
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
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all"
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
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => {
              const isSelected = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider border whitespace-nowrap transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-amber-500 text-black border-amber-500 shadow-sm font-bold'
                      : 'hover:border-amber-500/50'
                  }`}
                  style={{
                    backgroundColor: isSelected ? '#f59e0b' : 'var(--color-surface)',
                    borderColor: isSelected ? '#f59e0b' : 'var(--color-border)',
                    color: isSelected ? '#000000' : 'var(--color-text-secondary)',
                  }}
                >
                  {cat === 'ALL' ? 'All Rewards' : cat}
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCoupons.map((coupon) => {
                const canAfford = currentUser.fp >= coupon.costFp;
                const meetsLevel = currentUser.level >= coupon.minLevel;
                const isOut = coupon.claimedQuantity >= coupon.totalQuantity;
                const isFlipped = flippedCardIds.has(coupon.id);

                return (
                  <div
                    key={coupon.id}
                    className="relative [perspective:1000px] min-h-[440px]"
                  >
                    <div 
                      className={`w-full h-full transition-transform duration-500 [transform-style:preserve-3d] flex flex-col ${
                        isFlipped ? '[transform:rotateY(180deg)]' : ''
                      }`}
                    >
                      {/* === FRONT OF CARD === */}
                      <div
                        className="w-full h-full [backface-visibility:hidden] border rounded-3xl p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 group"
                        style={{
                          backgroundColor: 'var(--color-surface)',
                          borderColor: 'var(--color-border)',
                          boxShadow: 'var(--shadow-card)',
                        }}
                      >
                        {/* Top Accent Strip */}
                        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-amber-500 via-orange-500 to-purple-600" />

                        <div className="space-y-4">
                          {/* Optional Coupon Image Banner */}
                          {coupon.imageUrl && (
                            <div 
                              className="w-full h-44 rounded-2xl overflow-hidden border relative bg-neutral-900 shadow-inner group-hover:scale-[1.01] transition-transform duration-300"
                              style={{ borderColor: 'var(--color-border)' }}
                            >
                              <img 
                                src={coupon.imageUrl} 
                                alt={coupon.title} 
                                className="w-full h-full object-cover" 
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent pointer-events-none" />
                              <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-black/80 backdrop-blur-md text-amber-400 font-bold text-xs border border-amber-500/30">
                                {coupon.discountValue}
                              </span>
                            </div>
                          )}

                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              {!coupon.imageUrl && (
                                <div 
                                  className="w-12 h-12 rounded-2xl border flex items-center justify-center text-2xl shadow-inner shrink-0 overflow-hidden"
                                  style={{
                                    backgroundColor: 'var(--color-surface-secondary)',
                                    borderColor: 'var(--color-border)',
                                  }}
                                >
                                  {coupon.icon || '🎁'}
                                </div>
                              )}
                              <div>
                                <span className="text-xs block uppercase font-bold text-amber-500 tracking-wider">
                                  {coupon.partnerName}
                                </span>
                                <span 
                                  className="text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-full border inline-block mt-0.5"
                                  style={{
                                    backgroundColor: 'var(--color-surface-hover)',
                                    borderColor: 'var(--color-border)',
                                    color: 'var(--color-text-muted)',
                                  }}
                                >
                                  {coupon.category}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              {!coupon.imageUrl && (
                                <span className="px-3 py-1 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 font-bold text-xs uppercase tracking-tight shadow-sm shrink-0">
                                  {coupon.discountValue}
                                </span>
                              )}
                              {/* Flip to Back Button */}
                              <button
                                onClick={(e) => toggleFlip(coupon.id, e)}
                                title="Click to view details & terms"
                                className="px-2.5 py-1.5 rounded-xl border transition-all hover:bg-amber-500/10 hover:border-amber-500/30 hover:text-amber-500 cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
                                style={{
                                  backgroundColor: 'var(--color-surface-secondary)',
                                  borderColor: 'var(--color-border)',
                                  color: 'var(--color-text-secondary)',
                                }}
                              >
                                <Info className="w-3.5 h-3.5 text-amber-500" />
                                <span>Details</span>
                              </button>
                            </div>
                          </div>

                          {/* Title & Description */}
                          <div>
                            <h3 className="text-base font-bold leading-snug group-hover:text-amber-500 transition-colors" style={{ color: 'var(--color-text-primary)' }}>
                              {coupon.title}
                            </h3>
                            <p className="text-xs mt-1.5 line-clamp-2 leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                              {coupon.description}
                            </p>
                          </div>

                          {/* Requirements & Stock Stats */}
                          <div 
                            className="p-3.5 rounded-2xl border space-y-2 text-xs"
                            style={{
                              backgroundColor: 'var(--color-surface-secondary)',
                              borderColor: 'var(--color-border)',
                            }}
                          >
                            <div className="flex items-center justify-between">
                              <span style={{ color: 'var(--color-text-muted)' }}>Level Req:</span>
                              <span className={meetsLevel ? 'text-emerald-500 font-semibold' : 'text-amber-500 font-semibold'}>
                                {meetsLevel ? `✓ Level ${coupon.minLevel}+` : `🔒 Level ${coupon.minLevel}`}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span style={{ color: 'var(--color-text-muted)' }}>Remaining:</span>
                              <span className="font-medium" style={{ color: 'var(--color-text-primary)' }}>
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
                        <div className="pt-4 mt-4 border-t flex items-center justify-between gap-3" style={{ borderColor: 'var(--color-border)' }}>
                          <div className="flex flex-col">
                            <span className="text-[10px] uppercase font-semibold tracking-wider" style={{ color: 'var(--color-text-muted)' }}>
                              Cost
                            </span>
                            <div className="flex items-center gap-1 font-bold text-lg text-amber-500">
                              <span>{coupon.costFp.toLocaleString()}</span>
                              <span className="text-xs">FP</span>
                            </div>
                          </div>

                          {coupon.isRedeemed ? (
                            <button
                              onClick={() => setActiveTab('MY_COUPONS')}
                              className="px-4 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 text-emerald-500 bg-emerald-500/10 border-emerald-500/30"
                            >
                              <Check className="w-4 h-4" />
                              <span>Claimed (View Code)</span>
                            </button>
                          ) : isOut ? (
                            <button
                              disabled
                              className="px-4 py-2.5 rounded-xl text-xs font-bold border opacity-50 cursor-not-allowed"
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
                              className="px-4 py-2.5 rounded-xl text-xs font-bold border opacity-60 cursor-not-allowed flex items-center gap-1.5"
                              style={{
                                backgroundColor: 'var(--color-surface-hover)',
                                borderColor: 'var(--color-border)',
                                color: 'var(--color-text-muted)',
                              }}
                            >
                              <Lock className="w-4 h-4" />
                              <span>Lvl {coupon.minLevel} Required</span>
                            </button>
                          ) : !canAfford ? (
                            <button
                              disabled
                              className="px-4 py-2.5 rounded-xl text-xs font-bold border opacity-60 cursor-not-allowed"
                              style={{
                                backgroundColor: 'var(--color-surface-hover)',
                                borderColor: 'var(--color-border)',
                                color: 'var(--color-text-muted)',
                              }}
                            >
                              Need {coupon.costFp - currentUser.fp} FP
                            </button>
                          ) : (
                            <button
                              onClick={() => handleRedeem(coupon)}
                              disabled={redeemingId === coupon.id}
                              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-black font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-amber-500/20 transition-all cursor-pointer flex items-center gap-1.5 transform hover:-translate-y-0.5"
                            >
                              <Sparkles className="w-4 h-4" />
                              <span>{redeemingId === coupon.id ? 'Claiming...' : 'Redeem Now'}</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* === BACK OF CARD (FLIP SIDE) === */}
                      <div
                        className="w-full h-full absolute inset-0 [transform:rotateY(180deg)] [backface-visibility:hidden] border rounded-3xl p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden shadow-2xl transition-all duration-300"
                        style={{
                          backgroundColor: 'var(--color-surface)',
                          borderColor: 'var(--color-border)',
                          boxShadow: 'var(--shadow-card)',
                        }}
                      >
                        {/* Top Accent Strip */}
                        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-purple-500 via-amber-500 to-orange-500" />

                        <div className="space-y-4">
                          {/* Back Header with Return Button */}
                          <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
                            <div className="flex items-center gap-2">
                              <Info className="w-4 h-4 text-amber-500" />
                              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-primary)' }}>
                                Reward Terms & Details
                              </span>
                            </div>

                            <button
                              onClick={(e) => toggleFlip(coupon.id, e)}
                              className="px-2.5 py-1 rounded-xl border text-xs font-semibold flex items-center gap-1.5 hover:bg-amber-500/10 hover:text-amber-500 transition-colors cursor-pointer"
                              style={{
                                backgroundColor: 'var(--color-surface-secondary)',
                                borderColor: 'var(--color-border)',
                                color: 'var(--color-text-secondary)',
                              }}
                            >
                              <RotateCw className="w-3.5 h-3.5 text-amber-500" />
                              <span>Flip Back</span>
                            </button>
                          </div>

                          {/* Full Detailed Description */}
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
                            className="p-3.5 rounded-2xl border space-y-2 text-xs"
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
                              <span className="font-semibold text-amber-500">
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
                              <span className="font-semibold text-amber-500">
                                Level {coupon.minLevel}
                              </span>
                            </div>
                          </div>

                          {/* How to Redeem Tip */}
                          <div 
                            className="p-3 rounded-xl border flex items-start gap-2 text-xs leading-relaxed"
                            style={{
                              backgroundColor: 'var(--color-surface-hover)',
                              borderColor: 'var(--color-border)',
                              color: 'var(--color-text-muted)',
                            }}
                          >
                            <span className="text-amber-500 font-bold">💡 Tip:</span>
                            <span>Upon claiming with FP, your code unlocks immediately in the 'My Claimed' tab for 1-click clipboard copying.</span>
                          </div>
                        </div>

                        {/* Flip Back Quick Action */}
                        <div className="pt-3 border-t flex items-center justify-between" style={{ borderColor: 'var(--color-border)' }}>
                          <span className="text-sm font-bold text-amber-500">
                            {coupon.costFp.toLocaleString()} FP
                          </span>

                          <button
                            onClick={(e) => toggleFlip(coupon.id, e)}
                            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase cursor-pointer flex items-center gap-1.5 shadow-sm"
                          >
                            <RotateCw className="w-3.5 h-3.5" />
                            <span>Return to Front</span>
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
                className="mt-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-wider cursor-pointer shadow-sm transition-all"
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

                    <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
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
                      <span className="text-base font-bold text-amber-500 tracking-wider select-all">
                        {red.couponCode}
                      </span>
                    </div>

                    <button
                      onClick={() => copyToClipboard(red.couponCode)}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 hover:bg-amber-500/10 hover:border-amber-500/30 hover:text-amber-500"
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
            <div className="w-16 h-16 rounded-3xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-3xl mx-auto shadow-inner">
              🎉
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-mono uppercase font-bold text-amber-500 tracking-wider">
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
              className="p-4 rounded-2xl border space-y-1"
              style={{
                backgroundColor: 'var(--color-surface-secondary)',
                borderColor: 'var(--color-border)',
              }}
            >
              <span className="text-[10px] font-mono uppercase" style={{ color: 'var(--color-text-muted)' }}>
                Your Unique Voucher Code
              </span>
              <div className="text-2xl font-black font-mono tracking-widest text-amber-500 select-all py-1">
                {justRedeemedCode.code}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => copyToClipboard(justRedeemedCode.code)}
                className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-mono font-bold text-xs uppercase cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
              >
                <Copy className="w-4 h-4" />
                <span>{copiedCode === justRedeemedCode.code ? 'Copied!' : 'Copy Code'}</span>
              </button>
              <button
                onClick={() => setJustRedeemedCode(null)}
                className="px-5 py-3 rounded-xl border font-mono font-bold text-xs uppercase cursor-pointer hover:opacity-80"
                style={{
                  backgroundColor: 'var(--color-surface-hover)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
