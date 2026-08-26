import React, { useState, useEffect } from 'react';
import { User, Community, Role, ModerationReport } from '../../types';
import { api } from '../../lib/api';
import {
  ShieldCheck,
  AlertTriangle,
  Award,
  Settings,
  Users,
  UserX,
  UserCheck,
  PlusCircle,
  Sparkles,
  Ban,
  Clock,
  CheckCircle2,
  Lock,
  LayoutDashboard,
  Swords,
  Flame,
  Search,
  Filter,
  RefreshCw,
  Coins,
  Activity,
  CheckCircle,
  XCircle,
  HelpCircle,
  Globe,
  Sliders,
  ExternalLink,
  Trash2,
  Eye,
  TrendingUp,
  Gift,
  Ticket,
  Image as ImageIcon,
  Upload,
  X,
} from 'lucide-react';

interface AdminViewProps {
  currentUser: User;
}

type AdminSection = 'overview' | 'coupons' | 'tribes' | 'users' | 'moderation' | 'roles' | 'economy';

export const AdminView: React.FC<AdminViewProps> = ({ currentUser }) => {
  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const [dashboard, setDashboard] = useState<{
    analytics: Record<string, number>;
    reports: any[];
    users: User[];
    communities: Community[];
  } | null>(null);
  const [couponsList, setCouponsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Search & Filter queries
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [userFilterStatus, setUserFilterStatus] = useState<'ALL' | 'ACTIVE' | 'SUSPENDED' | 'BANNED'>('ALL');
  const [tribeSearchQuery, setTribeSearchQuery] = useState('');
  const [couponSearchQuery, setCouponSearchQuery] = useState('');

  // Coupon Creation State
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [newCouponTitle, setNewCouponTitle] = useState('');
  const [newCouponDesc, setNewCouponDesc] = useState('');
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponCostFp, setNewCouponCostFp] = useState(500);
  const [newCouponDiscount, setNewCouponDiscount] = useState('20% OFF');
  const [newCouponCategory, setNewCouponCategory] = useState('MERCH');
  const [newCouponIcon, setNewCouponIcon] = useState('🎁');
  const [newCouponImage, setNewCouponImage] = useState('');
  const [uploadingCouponImage, setUploadingCouponImage] = useState(false);
  const [newCouponPartner, setNewCouponPartner] = useState('FeelFreak Partner');
  const [newCouponQty, setNewCouponQty] = useState(100);
  const [newCouponMinLevel, setNewCouponMinLevel] = useState(1);
  const [newCouponExpiresAt, setNewCouponExpiresAt] = useState('');
  const [creatingCoupon, setCreatingCoupon] = useState(false);
  const [couponMsg, setCouponMsg] = useState('');

  // Role Promotion State
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<Role>('MODERATOR');
  const [roleUpdating, setRoleUpdating] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  // Tribe Creation State
  const [showTribeModal, setShowTribeModal] = useState(false);
  const [tribeName, setTribeName] = useState('');
  const [tribeDesc, setTribeDesc] = useState('');
  const [tribeCategory, setTribeCategory] = useState('Technology');
  const [tribeIcon, setTribeIcon] = useState('🚀');
  const [tribeRule, setTribeRule] = useState('');
  const [creatingTribe, setCreatingTribe] = useState(false);
  const [tribeMsg, setTribeMsg] = useState('');

  // User Sanctions State (Suspend / Ban)
  const [sanctionUser, setSanctionUser] = useState<string>('');
  const [sanctionAction, setSanctionAction] = useState<'SUSPEND' | 'BAN' | 'UNSUSPEND' | 'UNBAN'>('SUSPEND');
  const [sanctionReason, setSanctionReason] = useState('');
  const [suspendDays, setSuspendDays] = useState(7);
  const [sanctioning, setSanctioning] = useState(false);
  const [sanctionMsg, setSanctionMsg] = useState('');

  // Traffic Controller State
  const [trafficStatus, setTrafficStatus] = useState<{ isRunning: boolean; activePoolSize: number; allowedCountries: string[] } | null>(null);
  const [togglingTraffic, setTogglingTraffic] = useState(false);

  const loadData = async (isManualRefresh = false) => {
    try {
      if (isManualRefresh) setRefreshing(true);
      else setLoading(true);
      const [data, coupons, traffic] = await Promise.all([
        api.getAdminDashboard(),
        api.getCoupons(),
        api.getTrafficStatus().catch(() => null),
      ]);
      setDashboard(data);
      setCouponsList(coupons);
      if (traffic) setTrafficStatus(traffic);
      if (data?.users?.length) {
        if (!selectedUser) setSelectedUser(data.users[0].id);
        if (!sanctionUser) setSanctionUser(data.users[0].id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCouponImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCouponImage(true);
    setCouponMsg('');
    try {
      const res = await api.uploadImage(file, 'general');
      setNewCouponImage(res.url);
      setCouponMsg('✅ Coupon image uploaded from PC!');
    } catch (err: any) {
      setCouponMsg(`❌ Image upload failed: ${err.message}`);
    } finally {
      setUploadingCouponImage(false);
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponTitle.trim() || !newCouponCode.trim()) return;
    setCreatingCoupon(true);
    setCouponMsg('');
    try {
      await api.adminCreateCoupon({
        title: newCouponTitle,
        description: newCouponDesc,
        code: newCouponCode,
        costFp: Number(newCouponCostFp),
        discountValue: newCouponDiscount,
        category: newCouponCategory,
        icon: newCouponIcon,
        imageUrl: newCouponImage || undefined,
        partnerName: newCouponPartner,
        totalQuantity: Number(newCouponQty),
        minLevel: Number(newCouponMinLevel),
        expiresAt: newCouponExpiresAt ? new Date(newCouponExpiresAt).toISOString() : undefined,
      });

      setCouponMsg('✅ Coupon deployed to marketplace successfully!');
      setTimeout(() => {
        setShowCouponModal(false);
        setCouponMsg('');
        setNewCouponTitle('');
        setNewCouponDesc('');
        setNewCouponCode('');
        setNewCouponImage('');
      }, 1500);
      loadData(true);
    } catch (err: any) {
      setCouponMsg(`❌ Error: ${err.message}`);
    } finally {
      setCreatingCoupon(false);
    }
  };

  const handleToggleCoupon = async (couponId: string, currentActive: boolean) => {
    try {
      await api.adminToggleCoupon(couponId, !currentActive);
      setCouponsList(prev => prev.map(c => c.id === couponId ? { ...c, isActive: !currentActive } : c));
    } catch (err: any) {
      console.error('Toggle coupon error:', err);
    }
  };

  const handleDeleteCoupon = async (couponId: string) => {
    if (!window.confirm('Are you sure you want to permanently delete this coupon reward?')) return;
    try {
      await api.adminDeleteCoupon(couponId);
      setCouponsList(prev => prev.filter(c => c.id !== couponId));
    } catch (err: any) {
      console.error('Delete coupon error:', err);
    }
  };

  const handleResolveReport = async (reportId: string, status: string) => {
    try {
      await api.resolveReport(reportId, status);
      setDashboard((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          reports: prev.reports.map((r) => (r.id === reportId ? { ...r, status } : r)),
        };
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleChangeRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setRoleUpdating(true);
    try {
      await api.changeUserRole(selectedUser, selectedRole);
      setStatusMsg(`✅ Successfully updated user role to ${selectedRole}`);
      setTimeout(() => setStatusMsg(''), 3500);
      loadData(true);
    } catch (e: any) {
      setStatusMsg(`❌ Error: ${e.message}`);
    } finally {
      setRoleUpdating(false);
    }
  };

  const handleCreateTribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tribeName.trim() || !tribeDesc.trim()) return;
    setCreatingTribe(true);
    try {
      await api.adminCreateCommunity({
        name: tribeName.trim(),
        description: tribeDesc.trim(),
        category: tribeCategory,
        icon: tribeIcon,
        rules: tribeRule ? [tribeRule.trim()] : undefined,
      });
      setTribeMsg('✅ Sovereign Tribe founded and published globally to Arena!');
      setTribeName('');
      setTribeDesc('');
      setTribeRule('');
      setTimeout(() => {
        setTribeMsg('');
        setShowTribeModal(false);
      }, 2000);
      loadData(true);
    } catch (e: any) {
      setTribeMsg(`❌ Error: ${e.message}`);
    } finally {
      setCreatingTribe(false);
    }
  };

  const handleApplySanction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sanctionUser) return;
    setSanctioning(true);
    try {
      await api.changeUserStatus(
        sanctionUser,
        sanctionAction,
        sanctionReason.trim() || undefined,
        sanctionAction === 'SUSPEND' ? suspendDays : undefined
      );
      setSanctionMsg(`✅ Action ${sanctionAction} successfully executed.`);
      setSanctionReason('');
      setTimeout(() => setSanctionMsg(''), 3500);
      loadData(true);
    } catch (e: any) {
      setSanctionMsg(`❌ Error: ${e.message}`);
    } finally {
      setSanctioning(false);
    }
  };

  // Filtered Users List
  const filteredUsers = (dashboard?.users || []).filter((u) => {
    const matchesSearch =
      u.username.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
      (u.displayName && u.displayName.toLowerCase().includes(userSearchQuery.toLowerCase())) ||
      u.email.toLowerCase().includes(userSearchQuery.toLowerCase());

    if (!matchesSearch) return false;
    if (userFilterStatus === 'SUSPENDED') return u.isSuspended;
    if (userFilterStatus === 'BANNED') return u.isBanned;
    if (userFilterStatus === 'ACTIVE') return !u.isSuspended && !u.isBanned;
    return true;
  });

  // Filtered Tribes List
  const filteredTribes = (dashboard?.communities || []).filter((c) =>
    c.name.toLowerCase().includes(tribeSearchQuery.toLowerCase()) ||
    c.category.toLowerCase().includes(tribeSearchQuery.toLowerCase()) ||
    c.slug.toLowerCase().includes(tribeSearchQuery.toLowerCase())
  );

  // Filtered Coupons List
  const filteredCoupons = couponsList.filter((c) =>
    c.title.toLowerCase().includes(couponSearchQuery.toLowerCase()) ||
    c.code.toLowerCase().includes(couponSearchQuery.toLowerCase()) ||
    c.partnerName.toLowerCase().includes(couponSearchQuery.toLowerCase()) ||
    c.category.toLowerCase().includes(couponSearchQuery.toLowerCase())
  );

  const targetSanctionUser = dashboard?.users.find((u) => u.id === sanctionUser);

  const navMenuItems: { id: AdminSection; label: string; icon: any; badge?: number | string }[] = [
    { id: 'overview', label: 'System Overview', icon: LayoutDashboard },
    { id: 'coupons', label: 'Coupons & Rewards', icon: Gift, badge: `${couponsList.length}` },
    { id: 'tribes', label: 'Tribe Management', icon: Globe, badge: `${dashboard?.communities.length || 0}` },
    { id: 'users', label: 'User Sanctions & Bans', icon: Ban, badge: `${dashboard?.users.filter(u => u.isSuspended || u.isBanned).length || 0}` },
    { id: 'moderation', label: 'Flagged Content & Reports', icon: AlertTriangle, badge: dashboard?.reports.filter(r => r.status === 'PENDING').length ? `${dashboard.reports.filter(r => r.status === 'PENDING').length} PENDING` : undefined },
    { id: 'roles', label: 'Role Promotions', icon: Award },
    { id: 'economy', label: 'Game Economy & FP', icon: Coins },
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-6 w-full pb-16">
      {/* 1. Dedicated Admin Sidebar */}
      <aside 
        className="w-full lg:w-72 shrink-0 rounded-3xl border p-4 space-y-6 self-start sticky top-20 shadow-xl transition-colors duration-200"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        {/* Admin Badge Header */}
        <div 
          className="p-4 rounded-2xl border space-y-2"
          style={{
            backgroundColor: 'var(--color-surface-secondary)',
            borderColor: 'var(--color-border)',
          }}
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-amber-500" />
            <span className="font-mono text-xs font-black uppercase tracking-wider text-amber-500">
              Sovereign Console
            </span>
          </div>
          <div className="text-[11px] font-mono" style={{ color: 'var(--color-text-secondary)' }}>
            Admin: <span className="font-bold" style={{ color: 'var(--color-text-primary)' }}>@{currentUser.username}</span>
          </div>
          <div className="flex items-center gap-2 pt-1 text-[10px] font-mono text-emerald-500 font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>NODE ONLINE • v2.4.0</span>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="space-y-1.5">
          <p className="px-3 text-[10px] font-mono font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--color-text-muted)' }}>
            GOVERNANCE MODULES
          </p>
          {navMenuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-mono text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20 font-black'
                    : 'hover:opacity-80 border border-transparent'
                }`}
                style={{
                  backgroundColor: isActive ? '#f59e0b' : 'transparent',
                  color: isActive ? '#000000' : 'var(--color-text-secondary)',
                }}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" style={{ color: isActive ? '#000000' : 'var(--color-text-muted)' }} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[9px] px-2 py-0.5 rounded-md font-mono font-bold ${
                      isActive
                        ? 'bg-black/20 text-black'
                        : item.id === 'moderation' && typeof item.badge === 'string' && item.badge.includes('PENDING')
                        ? 'bg-rose-500/20 text-rose-500 border border-rose-500/30 animate-pulse'
                        : 'border'
                    }`}
                    style={{
                      backgroundColor: isActive ? 'rgba(0,0,0,0.2)' : 'var(--color-surface-secondary)',
                      borderColor: 'var(--color-border)',
                      color: isActive ? '#000000' : 'var(--color-text-muted)',
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Quick Action Button */}
        <div className="pt-2 border-t space-y-2" style={{ borderColor: 'var(--color-border)' }}>
          <button
            onClick={() => setShowTribeModal(true)}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-black font-black uppercase text-xs font-mono tracking-wider transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 text-black" />
            <span>+ Add New Tribe</span>
          </button>

          <button
            onClick={() => loadData(true)}
            disabled={refreshing}
            className="w-full py-2 rounded-xl border text-xs font-mono flex items-center justify-center gap-2 transition-all cursor-pointer"
            style={{
              backgroundColor: 'var(--color-surface-secondary)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-amber-500' : ''}`} />
            <span>{refreshing ? 'Refreshing Data...' : 'Refresh Telemetry'}</span>
          </button>
        </div>
      </aside>

      {/* 2. Main Admin Workspace */}
      <main className="flex-1 space-y-6 min-w-0">
        {/* SECTION 1: SYSTEM OVERVIEW */}
        {activeSection === 'overview' && (
          <div className="space-y-6">
            {/* Header banner */}
            <div 
              className="p-6 rounded-3xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden transition-colors"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
              }}
            >
              <div className="relative z-10 space-y-1">
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-500">
                  Global System HUD
                </span>
                <h2 className="text-2xl sm:text-3xl font-black  uppercase font-mono tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
                  Platform Telemetry
                </h2>
                <p className="text-xs max-w-xl" style={{ color: 'var(--color-text-secondary)' }}>
                  Real-time network stats, aggregate FP in circulation, verified citizen base, and active clash volume.
                </p>
              </div>

              <div className="relative z-10 flex items-center gap-2">
                <button
                  onClick={() => setShowTribeModal(true)}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-mono font-black text-xs uppercase flex items-center gap-2 shadow-md cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Found Tribe</span>
                </button>
              </div>
            </div>

            {/* Live Multi-Channel GA4 Traffic Controller Card */}
            <div 
              className="p-6 rounded-3xl border relative overflow-hidden transition-all shadow-md"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: trafficStatus?.isRunning ? '#10b981' : 'var(--color-border)',
              }}
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${trafficStatus?.isRunning ? 'bg-emerald-500 animate-ping' : 'bg-neutral-600'}`} />
                    <span className="text-[10px] font-mono font-black uppercase tracking-widest text-emerald-500">
                      High-Capacity Traffic Streamer
                    </span>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border ${
                      trafficStatus?.isRunning 
                        ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30' 
                        : 'bg-neutral-800 text-neutral-400 border-neutral-700'
                    }`}>
                      {trafficStatus?.isRunning ? '● STREAMING LIVE (1K - 3K CONCURRENTS)' : '○ PAUSED'}
                    </span>
                  </div>
                  <h3 className="text-xl font-black font-mono uppercase" style={{ color: 'var(--color-text-primary)' }}>
                    GA4 Real-Time Traffic Engine
                  </h3>
                  <p className="text-xs max-w-2xl leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                    Dispatches realistic continuous sessions across <strong>Organic Search</strong> (Google, Bing), <strong>Organic Social</strong> (Reddit, X, YouTube, LinkedIn), and <strong>Referral</strong> (Quora, Medium, ProductHunt) strictly targeting verified US & UK audiences.
                  </p>
                  <div className="flex items-center gap-3 pt-1 text-[11px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
                    <span>Active Pool: <strong className="text-amber-500">{trafficStatus?.activePoolSize || 6497} Users</strong></span>
                    <span>•</span>
                    <span>Target Regions: <strong className="text-cyan-500">United States & United Kingdom only</strong></span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    disabled={togglingTraffic || trafficStatus?.isRunning}
                    onClick={async () => {
                      try {
                        setTogglingTraffic(true);
                        const res = await api.toggleTrafficStream(true);
                        setTrafficStatus(res);
                      } catch (e: any) {
                        alert(e.message || 'Failed to start traffic');
                      } finally {
                        setTogglingTraffic(false);
                      }
                    }}
                    className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black font-mono text-xs uppercase transition-all shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span>▶ Start Traffic</span>
                  </button>

                  <button
                    disabled={togglingTraffic || !trafficStatus?.isRunning}
                    onClick={async () => {
                      try {
                        setTogglingTraffic(true);
                        const res = await api.toggleTrafficStream(false);
                        setTrafficStatus(res);
                      } catch (e: any) {
                        alert(e.message || 'Failed to stop traffic');
                      } finally {
                        setTogglingTraffic(false);
                      }
                    }}
                    className="px-5 py-2.5 rounded-xl bg-neutral-900 hover:bg-red-950 text-red-500 border border-neutral-700 hover:border-red-500/50 font-black font-mono text-xs uppercase transition-all shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span>⏹ Stop Traffic</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Metrics HUD 4-Grid */}
            {dashboard && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div 
                  className="p-5 rounded-2xl border space-y-1.5 shadow-sm transition-colors"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                  }}
                >
                  <div className="flex items-center justify-between" style={{ color: 'var(--color-text-muted)' }}>
                    <span className="text-[10px] font-mono uppercase tracking-wider">TOTAL CLASHES</span>
                    <Swords className="w-4 h-4 text-purple-500" />
                  </div>
                  <span className="text-2xl sm:text-3xl font-black font-mono block" style={{ color: 'var(--color-text-primary)' }}>
                    {dashboard.analytics.totalDebates + dashboard.analytics.totalHotTakes + (dashboard.analytics.totalPredictions || 0)}
                  </span>
                  <span className="text-[10px] font-mono text-purple-500 flex items-center gap-1 font-bold">
                    <TrendingUp className="w-3 h-3" /> Debates, Takes & Predictions
                  </span>
                </div>

                <div 
                  className="p-5 rounded-2xl border space-y-1.5 shadow-sm transition-colors"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                  }}
                >
                  <div className="flex items-center justify-between" style={{ color: 'var(--color-text-muted)' }}>
                    <span className="text-[10px] font-mono uppercase tracking-wider">VOTES RECORDED</span>
                    <Flame className="w-4 h-4 text-amber-500" />
                  </div>
                  <span className="text-2xl sm:text-3xl font-black font-mono block" style={{ color: 'var(--color-text-primary)' }}>
                    {dashboard.analytics.totalVotes.toLocaleString()}
                  </span>
                  <span className="text-[10px] font-mono text-amber-500 font-bold">
                    100% Immutable Consensus
                  </span>
                </div>

                <div 
                  className="p-5 rounded-2xl border space-y-1.5 shadow-sm transition-colors"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                  }}
                >
                  <div className="flex items-center justify-between" style={{ color: 'var(--color-text-muted)' }}>
                    <span className="text-[10px] font-mono uppercase tracking-wider">CIRCULATING FP</span>
                    <Coins className="w-4 h-4 text-amber-500" />
                  </div>
                  <span className="text-2xl sm:text-3xl font-black font-mono block text-amber-500">
                    {dashboard.analytics.totalFpInCirculation.toLocaleString()}
                  </span>
                  <span className="text-[10px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
                    Freak Points in Wallets
                  </span>
                </div>

                <div 
                  className="p-5 rounded-2xl border space-y-1.5 shadow-sm transition-colors"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                  }}
                >
                  <div className="flex items-center justify-between" style={{ color: 'var(--color-text-muted)' }}>
                    <span className="text-[10px] font-mono uppercase tracking-wider">ACTIVE TRIBES</span>
                    <Globe className="w-4 h-4 text-emerald-500" />
                  </div>
                  <span className="text-2xl sm:text-3xl font-black font-mono block text-emerald-500">
                    {dashboard.communities.length}
                  </span>
                  <span className="text-[10px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
                    Verified Sovereign Guilds
                  </span>
                </div>
              </div>
            )}

            {/* Quick Status Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Recent Pending Reports Quick Review */}
              <div 
                className="p-6 rounded-3xl border space-y-4 shadow-sm transition-colors"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-500" />
                    <h3 className="text-sm font-black uppercase font-mono" style={{ color: 'var(--color-text-primary)' }}>Pending Moderation Flags</h3>
                  </div>
                  <button
                    onClick={() => setActiveSection('moderation')}
                    className="text-xs font-mono text-amber-500 hover:underline cursor-pointer"
                  >
                    View All →
                  </button>
                </div>

                <div className="space-y-3">
                  {dashboard?.reports.filter(r => r.status === 'PENDING').length === 0 ? (
                    <div className="text-center py-8 font-mono text-xs" style={{ color: 'var(--color-text-muted)' }}>
                      All clean! No unresolved flags.
                    </div>
                  ) : (
                    dashboard?.reports.filter(r => r.status === 'PENDING').slice(0, 3).map(rep => (
                      <div 
                        key={rep.id} 
                        className="p-3.5 rounded-xl border flex items-center justify-between"
                        style={{
                          backgroundColor: 'var(--color-surface-secondary)',
                          borderColor: 'var(--color-border)',
                        }}
                      >
                        <div>
                          <div className="flex items-center gap-2 font-mono text-xs">
                            <span className="font-bold" style={{ color: 'var(--color-text-primary)' }}>#{rep.id}</span>
                            <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-500 font-bold">
                              {rep.reason}
                            </span>
                          </div>
                          <p className="text-[11px] font-mono mt-1" style={{ color: 'var(--color-text-secondary)' }}>
                            Target: {rep.targetType} ({rep.targetId})
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleResolveReport(rep.id, 'RESOLVED')}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-[11px] font-bold cursor-pointer"
                          >
                            Resolve
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Sanctioned Accounts Snapshot */}
              <div 
                className="p-6 rounded-3xl border space-y-4 shadow-sm transition-colors"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
                  <div className="flex items-center gap-2">
                    <Ban className="w-5 h-5 text-rose-500" />
                    <h3 className="text-sm font-black uppercase font-mono" style={{ color: 'var(--color-text-primary)' }}>Active Sanctions</h3>
                  </div>
                  <button
                    onClick={() => setActiveSection('users')}
                    className="text-xs font-mono text-rose-500 hover:underline cursor-pointer"
                  >
                    Manage Users →
                  </button>
                </div>

                <div className="space-y-3">
                  {dashboard?.users.filter(u => u.isSuspended || u.isBanned).length === 0 ? (
                    <div className="text-center py-8 font-mono text-xs" style={{ color: 'var(--color-text-muted)' }}>
                      No users are currently suspended or banned.
                    </div>
                  ) : (
                    dashboard?.users.filter(u => u.isSuspended || u.isBanned).slice(0, 3).map(u => (
                      <div 
                        key={u.id} 
                        className="p-3.5 rounded-xl border flex items-center justify-between"
                        style={{
                          backgroundColor: 'var(--color-surface-secondary)',
                          borderColor: 'var(--color-border)',
                        }}
                      >
                        <div className="flex items-center gap-2.5">
                          <img src={u.avatar} className="w-8 h-8 rounded-lg bg-neutral-200 dark:bg-neutral-800" alt={u.username} />
                          <div>
                            <span className="text-xs font-bold font-mono" style={{ color: 'var(--color-text-primary)' }}>@{u.username}</span>
                            <p className="text-[10px] font-mono" style={{ color: 'var(--color-text-secondary)' }}>
                              {u.isBanned ? `Banned: ${u.banReason || 'Policy Violation'}` : `Suspended until: ${u.suspendedUntil || 'Cooldown'}`}
                            </p>
                          </div>
                        </div>
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                          u.isBanned ? 'bg-rose-500/20 text-rose-500' : 'bg-amber-500/20 text-amber-500'
                        }`}>
                          {u.isBanned ? 'BANNED' : 'SUSPENDED'}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SECTION: COUPONS & REWARDS MANAGEMENT */}
        {activeSection === 'coupons' && (
          <div className="space-y-6">
            <div 
              className="p-6 rounded-3xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden transition-colors"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
              }}
            >
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-500">
                  Perks & Marketplace Control
                </span>
                <h2 className="text-2xl sm:text-3xl font-black  uppercase font-mono tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
                  Coupons & Rewards Governance
                </h2>
                <p className="text-xs max-w-xl" style={{ color: 'var(--color-text-secondary)' }}>
                  Add real-world merchant discounts, create exclusive gaming perks, set FP point costs, and toggle code availability in real time.
                </p>
              </div>

              <button
                onClick={() => setShowCouponModal(true)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-black font-mono font-black text-xs uppercase flex items-center gap-2 shadow-lg cursor-pointer shrink-0"
              >
                <Gift className="w-4 h-4" />
                <span>+ Create New Coupon</span>
              </button>
            </div>

            {/* Search Bar */}
            <div className="relative max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input
                type="text"
                placeholder="Search coupon name, code, partner, or category..."
                value={couponSearchQuery}
                onChange={(e) => setCouponSearchQuery(e.target.value)}
                className="w-full border rounded-2xl pl-10 pr-4 py-2.5 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              />
            </div>

            {/* Coupons Table / Grid */}
            <div 
              className="rounded-3xl border overflow-hidden shadow-sm"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
              }}
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="border-b" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}>
                    <tr>
                      <th className="p-4 uppercase" style={{ color: 'var(--color-text-muted)' }}>Reward / Partner</th>
                      <th className="p-4 uppercase" style={{ color: 'var(--color-text-muted)' }}>Promo Code</th>
                      <th className="p-4 uppercase" style={{ color: 'var(--color-text-muted)' }}>Discount Value</th>
                      <th className="p-4 uppercase" style={{ color: 'var(--color-text-muted)' }}>FP Price</th>
                      <th className="p-4 uppercase" style={{ color: 'var(--color-text-muted)' }}>Min Level</th>
                      <th className="p-4 uppercase" style={{ color: 'var(--color-text-muted)' }}>Stock / Claimed</th>
                      <th className="p-4 uppercase" style={{ color: 'var(--color-text-muted)' }}>Status</th>
                      <th className="p-4 uppercase text-right" style={{ color: 'var(--color-text-muted)' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                    {filteredCoupons.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="text-center py-10" style={{ color: 'var(--color-text-muted)' }}>
                          No coupons found matching your search.
                        </td>
                      </tr>
                    ) : (
                      filteredCoupons.map((coupon) => (
                        <tr key={coupon.id} className="hover:bg-neutral-500/5 transition-colors">
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl border flex items-center justify-center text-xl shrink-0 overflow-hidden relative" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}>
                                {coupon.imageUrl ? (
                                  <img src={coupon.imageUrl} alt={coupon.title} className="w-full h-full object-cover" />
                                ) : (
                                  <span>{coupon.icon || '🎁'}</span>
                                )}
                              </div>
                              <div>
                                <span className="font-bold text-sm block" style={{ color: 'var(--color-text-primary)' }}>{coupon.title}</span>
                                <span className="text-[10px] text-amber-500 font-semibold">{coupon.partnerName} • {coupon.category}</span>
                              </div>
                            </div>
                          </td>
                          <td className="p-4 font-black tracking-wider text-amber-500 select-all">
                            {coupon.code}
                          </td>
                          <td className="p-4 font-bold" style={{ color: 'var(--color-text-primary)' }}>
                            {coupon.discountValue}
                          </td>
                          <td className="p-4 font-black text-amber-500">
                            {coupon.costFp.toLocaleString()} FP
                          </td>
                          <td className="p-4 font-bold" style={{ color: 'var(--color-text-secondary)' }}>
                            LVL {coupon.minLevel}
                          </td>
                          <td className="p-4" style={{ color: 'var(--color-text-secondary)' }}>
                            {coupon.claimedQuantity} / {coupon.totalQuantity}
                          </td>
                          <td className="p-4">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${
                              coupon.isActive
                                ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                                : 'bg-neutral-500/10 text-neutral-400 border-neutral-500/20'
                            }`}>
                              {coupon.isActive ? 'Active' : 'Disabled'}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleToggleCoupon(coupon.id, coupon.isActive)}
                                className={`px-3 py-1 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer ${
                                  coupon.isActive
                                    ? 'bg-amber-500/10 text-amber-500 border-amber-500/30 hover:bg-amber-500 hover:text-black'
                                    : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30 hover:bg-emerald-500 hover:text-black'
                                }`}
                              >
                                {coupon.isActive ? 'Deactivate' : 'Activate'}
                              </button>
                              <button
                                onClick={() => handleDeleteCoupon(coupon.id)}
                                className="p-1.5 rounded-lg border hover:bg-rose-500/10 hover:text-rose-500 transition-colors cursor-pointer"
                                style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}
                                title="Delete Coupon"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 2: TRIBE MANAGEMENT */}
        {activeSection === 'tribes' && (
          <div className="space-y-6">
            <div 
              className="p-6 rounded-3xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
              }}
            >
              <div>
                <h2 className="text-2xl font-black uppercase font-mono" style={{ color: 'var(--color-text-primary)' }}>Sovereign Tribes & Guilds</h2>
                <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>
                  Manage and found verified arena tribes. Users can no longer found tribes without admin approval.
                </p>
              </div>
              <button
                onClick={() => setShowTribeModal(true)}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-black font-mono font-black text-xs uppercase flex items-center gap-2 shadow-md cursor-pointer"
              >
                <PlusCircle className="w-4 h-4 text-black" />
                <span>+ Found New Tribe</span>
              </button>
            </div>

            {/* Filter / Search Bar */}
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-muted)' }} />
                <input
                  type="text"
                  value={tribeSearchQuery}
                  onChange={(e) => setTribeSearchQuery(e.target.value)}
                  placeholder="Search tribes by name, category, or slug..."
                  className="w-full border rounded-xl pl-10 pr-4 py-2.5 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                />
              </div>
            </div>

            {/* Tribes Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTribes.map((tribe) => (
                <div
                  key={tribe.id}
                  className="p-5 rounded-2xl border space-y-3 relative group transition-all shadow-sm"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <span 
                        className="text-2xl p-2 rounded-xl border"
                        style={{
                          backgroundColor: 'var(--color-surface-secondary)',
                          borderColor: 'var(--color-border)',
                        }}
                      >
                        {tribe.icon || '🔥'}
                      </span>
                      <div>
                        <h3 className="text-sm font-bold font-mono" style={{ color: 'var(--color-text-primary)' }}>{tribe.name}</h3>
                        <span className="text-[10px] text-amber-500 font-mono font-bold">{tribe.category}</span>
                      </div>
                    </div>
                    {tribe.isVerified && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 font-bold">
                        VERIFIED
                      </span>
                    )}
                  </div>

                  <p className="text-xs line-clamp-2 leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                    {tribe.description}
                  </p>

                  <div className="pt-3 border-t flex items-center justify-between text-[11px] font-mono" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
                    <span>{(tribe.memberCount || 1).toLocaleString()} Citizens</span>
                    <span>Slug: /{tribe.slug}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 3: USER SANCTIONS & BANS */}
        {activeSection === 'users' && (
          <div className="space-y-6">
            <div 
              className="p-6 rounded-3xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
              }}
            >
              <div>
                <h2 className="text-2xl font-black uppercase font-mono" style={{ color: 'var(--color-text-primary)' }}>Account Sanctions & Moderation</h2>
                <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>
                  Suspend bad actors, issue temporary cooldowns, enforce permanent bans, or restore accounts.
                </p>
              </div>
            </div>

            {/* Sanction Execution Panel */}
            <div 
              className="p-6 rounded-3xl border space-y-4 shadow-sm transition-colors"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
              }}
            >
              <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex items-center gap-2">
                  <Ban className="w-5 h-5 text-rose-500" />
                  <h3 className="text-sm font-black uppercase font-mono" style={{ color: 'var(--color-text-primary)' }}>Execute User Sanction</h3>
                </div>
                {targetSanctionUser && (
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                    targetSanctionUser.isBanned
                      ? 'bg-rose-500/20 text-rose-500 border border-rose-500/30'
                      : targetSanctionUser.isSuspended
                      ? 'bg-amber-500/20 text-amber-500 border border-amber-500/30'
                      : 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30'
                  }`}>
                    {targetSanctionUser.isBanned ? 'STATUS: BANNED' : targetSanctionUser.isSuspended ? 'STATUS: SUSPENDED' : 'STATUS: ACTIVE'}
                  </span>
                )}
              </div>

              <form onSubmit={handleApplySanction} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono font-bold mb-1.5" style={{ color: 'var(--color-text-secondary)' }}>
                      TARGET CITIZEN
                    </label>
                    <select
                      value={sanctionUser}
                      onChange={(e) => setSanctionUser(e.target.value)}
                      className="w-full border rounded-xl px-3.5 py-2.5 text-xs font-mono"
                      style={{
                        backgroundColor: 'var(--color-surface-secondary)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text-primary)',
                      }}
                    >
                      {dashboard?.users.map((u) => (
                        <option key={u.id} value={u.id}>
                          @{u.username} ({u.role}) — {u.isBanned ? '[BANNED]' : u.isSuspended ? '[SUSPENDED]' : '[ACTIVE]'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-bold mb-1.5" style={{ color: 'var(--color-text-secondary)' }}>
                      SANCTION ACTION
                    </label>
                    <select
                      value={sanctionAction}
                      onChange={(e) => setSanctionAction(e.target.value as any)}
                      className="w-full border rounded-xl px-3.5 py-2.5 text-xs font-mono font-bold"
                      style={{
                        backgroundColor: 'var(--color-surface-secondary)',
                        borderColor: 'var(--color-border)',
                        color: sanctionAction === 'BAN' ? '#f43f5e' : sanctionAction === 'SUSPEND' ? '#f59e0b' : '#10b981'
                      }}
                    >
                      <option value="SUSPEND">⏳ Suspend Account (Temporary)</option>
                      <option value="BAN">🚫 Permanently Ban Account</option>
                      <option value="UNSUSPEND">🟢 Unsuspend Account</option>
                      <option value="UNBAN">🟢 Revoke Ban</option>
                    </select>
                  </div>
                </div>

                {sanctionAction === 'SUSPEND' && (
                  <div>
                    <label className="block text-xs font-mono font-bold mb-1.5" style={{ color: 'var(--color-text-secondary)' }}>
                      COOLDOWN DURATION (DAYS)
                    </label>
                    <select
                      value={suspendDays}
                      onChange={(e) => setSuspendDays(Number(e.target.value))}
                      className="w-full border rounded-xl px-3.5 py-2.5 text-xs font-mono"
                      style={{
                        backgroundColor: 'var(--color-surface-secondary)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text-primary)',
                      }}
                    >
                      <option value={1}>1 Day (Cooldown)</option>
                      <option value={3}>3 Days</option>
                      <option value={7}>7 Days (Standard)</option>
                      <option value={14}>14 Days</option>
                      <option value={30}>30 Days</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5" style={{ color: 'var(--color-text-secondary)' }}>
                    POLICY VIOLATION / AUDIT LOG REASON
                  </label>
                  <input
                    type="text"
                    value={sanctionReason}
                    onChange={(e) => setSanctionReason(e.target.value)}
                    placeholder="e.g. Hate speech in Arena debates, suspicious ballot manipulation..."
                    className="w-full border rounded-xl px-3.5 py-2.5 text-xs font-mono"
                    style={{
                      backgroundColor: 'var(--color-surface-secondary)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text-primary)',
                    }}
                  />
                </div>

                {sanctionMsg && (
                  <p className="text-xs font-mono font-bold text-amber-500">{sanctionMsg}</p>
                )}

                <button
                  type="submit"
                  disabled={sanctioning}
                  className={`w-full py-3 rounded-xl font-mono text-xs font-black uppercase transition-all shadow-md cursor-pointer ${
                    sanctionAction === 'BAN'
                      ? 'bg-rose-600 hover:bg-rose-500 text-white'
                      : sanctionAction === 'SUSPEND'
                      ? 'bg-amber-500 hover:bg-amber-400 text-black'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  }`}
                >
                  {sanctioning ? 'EXECUTING ACTION...' : `CONFIRM & EXECUTE ${sanctionAction}`}
                </button>
              </form>
            </div>

            {/* Users Directory Table with Filtering */}
            <div 
              className="p-6 rounded-3xl border space-y-4 shadow-sm transition-colors"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
              }}
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <h3 className="text-sm font-black uppercase font-mono" style={{ color: 'var(--color-text-primary)' }}>Registered Users Directory</h3>
                <div className="flex items-center gap-2">
                  {(['ALL', 'ACTIVE', 'SUSPENDED', 'BANNED'] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => setUserFilterStatus(st)}
                      className={`text-[10px] font-mono px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                        userFilterStatus === st
                          ? 'bg-amber-500 text-black border-amber-500 font-bold'
                          : 'hover:opacity-80'
                      }`}
                      style={{
                        backgroundColor: userFilterStatus === st ? '#f59e0b' : 'var(--color-surface-secondary)',
                        borderColor: userFilterStatus === st ? '#f59e0b' : 'var(--color-border)',
                        color: userFilterStatus === st ? '#000000' : 'var(--color-text-secondary)',
                      }}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-muted)' }} />
                <input
                  type="text"
                  value={userSearchQuery}
                  onChange={(e) => setUserSearchQuery(e.target.value)}
                  placeholder="Search by username or email..."
                  className="w-full border rounded-xl pl-10 pr-4 py-2 text-xs font-mono focus:outline-none"
                  style={{
                    backgroundColor: 'var(--color-surface-secondary)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b text-[10px] uppercase" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
                      <th className="pb-2">User</th>
                      <th className="pb-2">Role</th>
                      <th className="pb-2">FP Balance</th>
                      <th className="pb-2">Status</th>
                      <th className="pb-2 text-right">Quick Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:opacity-90">
                        <td className="py-2.5 flex items-center gap-2">
                          <img src={u.avatar} className="w-6 h-6 rounded-md bg-neutral-200 dark:bg-neutral-800" alt={u.username} />
                          <div>
                            <span className="font-bold block" style={{ color: 'var(--color-text-primary)' }}>@{u.username}</span>
                            <span className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>{u.email}</span>
                          </div>
                        </td>
                        <td className="py-2.5 font-bold" style={{ color: 'var(--color-text-secondary)' }}>{u.role}</td>
                        <td className="py-2.5 text-amber-500 font-bold">{u.fp} FP</td>
                        <td className="py-2.5">
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                            u.isBanned
                              ? 'bg-rose-500/20 text-rose-500 border border-rose-500/30'
                              : u.isSuspended
                              ? 'bg-amber-500/20 text-amber-500 border border-amber-500/30'
                              : 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30'
                          }`}>
                            {u.isBanned ? 'BANNED' : u.isSuspended ? 'SUSPENDED' : 'ACTIVE'}
                          </span>
                        </td>
                        <td className="py-2.5 text-right">
                          <button
                            onClick={() => {
                              setSanctionUser(u.id);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="text-[10px] text-amber-500 hover:underline cursor-pointer font-bold"
                          >
                            Select →
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 4: CONTENT MODERATION QUEUE */}
        {activeSection === 'moderation' && (
          <div className="space-y-6">
            <div 
              className="p-6 rounded-3xl border flex items-center justify-between transition-colors"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
              }}
            >
              <div>
                <h2 className="text-2xl font-black uppercase font-mono" style={{ color: 'var(--color-text-primary)' }}>Content Flag Review & Reports</h2>
                <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>
                  Review reported arguments, questions, and toxic debates flagged by citizens.
                </p>
              </div>
              <span className="text-xs font-mono font-bold px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/30">
                {dashboard?.reports.filter(r => r.status === 'PENDING').length || 0} Pending
              </span>
            </div>

            <div className="space-y-3">
              {dashboard?.reports && dashboard.reports.length === 0 ? (
                <div 
                  className="p-12 text-center rounded-3xl border font-mono text-xs"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-muted)',
                  }}
                >
                  All clear! Zero pending user reports in the moderation queue.
                </div>
              ) : (
                dashboard?.reports.map((report) => (
                  <div
                    key={report.id}
                    className="p-5 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm transition-colors"
                    style={{
                      backgroundColor: 'var(--color-surface)',
                      borderColor: 'var(--color-border)',
                    }}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 font-mono">
                        <span className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>Report #{report.id}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-500 font-bold">
                          {report.reason}
                        </span>
                        <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                          report.status === 'PENDING' ? 'bg-rose-500/20 text-rose-500' : 'bg-emerald-500/20 text-emerald-500'
                        }`}>
                          {report.status}
                        </span>
                      </div>
                      <p className="text-xs font-mono" style={{ color: 'var(--color-text-secondary)' }}>
                        Target Type: <strong style={{ color: 'var(--color-text-primary)' }}>{report.targetType}</strong> ({report.targetId}) • Reported by @{report.reporterUsername}
                      </p>
                    </div>

                    {report.status === 'PENDING' ? (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleResolveReport(report.id, 'RESOLVED')}
                          className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold cursor-pointer"
                        >
                          Resolve & Clear
                        </button>
                        <button
                          onClick={() => handleResolveReport(report.id, 'DISMISSED')}
                          className="px-3.5 py-1.5 rounded-xl border font-mono text-xs font-bold cursor-pointer"
                          style={{
                            backgroundColor: 'var(--color-surface-secondary)',
                            borderColor: 'var(--color-border)',
                            color: 'var(--color-text-secondary)',
                          }}
                        >
                          Dismiss
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>Archived</span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* SECTION 5: ROLE PROMOTIONS */}
        {activeSection === 'roles' && (
          <div className="space-y-6">
            <div 
              className="p-6 rounded-3xl border transition-colors"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
              }}
            >
              <h2 className="text-2xl font-black uppercase font-mono" style={{ color: 'var(--color-text-primary)' }}>Governance Roles & Hierarchy</h2>
              <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>
                Promote verified citizens to Captains, Moderators, or Platform Administrators.
              </p>
            </div>

            <div 
              className="p-6 rounded-3xl border space-y-4 shadow-sm transition-colors"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
              }}
            >
              <div className="flex items-center gap-2 pb-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
                <Award className="w-5 h-5 text-amber-500" />
                <h3 className="text-sm font-black uppercase font-mono" style={{ color: 'var(--color-text-primary)' }}>Assign Community Role</h3>
              </div>

              <form onSubmit={handleChangeRole} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono font-bold mb-1.5" style={{ color: 'var(--color-text-secondary)' }}>
                      SELECT CITIZEN
                    </label>
                    <select
                      value={selectedUser}
                      onChange={(e) => setSelectedUser(e.target.value)}
                      className="w-full border rounded-xl px-3.5 py-2.5 text-xs font-mono"
                      style={{
                        backgroundColor: 'var(--color-surface-secondary)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text-primary)',
                      }}
                    >
                      {dashboard?.users.map((u) => (
                        <option key={u.id} value={u.id}>
                          @{u.username} (Current: {u.role})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-bold mb-1.5" style={{ color: 'var(--color-text-secondary)' }}>
                      NEW GOVERNANCE ROLE
                    </label>
                    <select
                      value={selectedRole}
                      onChange={(e) => setSelectedRole(e.target.value as Role)}
                      className="w-full border rounded-xl px-3.5 py-2.5 text-xs font-mono font-bold text-amber-500"
                      style={{
                        backgroundColor: 'var(--color-surface-secondary)',
                        borderColor: 'var(--color-border)',
                      }}
                    >
                      <option value="ADMIN">👑 ADMIN (Platform Overseer)</option>
                      <option value="MODERATOR">🛡️ MODERATOR (Queue Reviewer)</option>
                      <option value="CAPTAIN">⚔️ CAPTAIN (Tribe Leader)</option>
                      <option value="MONITOR">👁️ MONITOR (Tribe Helper)</option>
                      <option value="FREAK">🔥 FREAK (Standard Citizen)</option>
                    </select>
                  </div>
                </div>

                {statusMsg && <p className="text-xs font-mono font-bold">{statusMsg}</p>}

                <button
                  type="submit"
                  disabled={roleUpdating}
                  className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-mono text-xs font-black uppercase shadow-md cursor-pointer transition-all"
                >
                  {roleUpdating ? 'UPDATING ROLE...' : 'CONFIRM ROLE PROMOTION'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* SECTION 6: GAME ECONOMY & FP CONSTANTS */}
        {activeSection === 'economy' && (
          <div className="space-y-6">
            <div 
              className="p-6 rounded-3xl border transition-colors"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
              }}
            >
              <h2 className="text-2xl font-black uppercase font-mono" style={{ color: 'var(--color-text-primary)' }}>FP Economy & Balance Constants</h2>
              <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>
                Core gameplay incentives and point multipliers governing FeelFreak.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { title: 'Debate Vote Cast', value: '+10 FP', desc: 'Rewarding participatory governance' },
                { title: 'Steeled Argument Posted', value: '+25 FP', desc: 'For structured pro/con arguments' },
                { title: '1v1 Arena Clash Victory', value: '+150 FP', desc: 'Awarded to winner of 1v1 battle' },
                { title: 'Daily Streak Check-in', value: '+20 FP', desc: 'Multiplier scales with 7+ day streak' },
                { title: 'Correct Prediction Settlement', value: '2x-5x FP', desc: 'Proportional payout based on pool' },
                { title: 'Founding Sovereign Tribe', value: '+100 FP', desc: 'Allocated to Captain treasury' },
              ].map((item, idx) => (
                <div 
                  key={idx} 
                  className="p-5 rounded-2xl border space-y-2 shadow-sm transition-colors"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                  }}
                >
                  <span className="text-xs font-mono" style={{ color: 'var(--color-text-secondary)' }}>{item.title}</span>
                  <div className="text-xl font-black font-mono text-amber-500">{item.value}</div>
                  <p className="text-[10px] font-mono" style={{ color: 'var(--color-text-muted)' }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Admin Tribe Creation Modal */}
      {showTribeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div 
            className="w-full max-w-lg rounded-3xl border p-6 space-y-5 shadow-2xl relative"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <h3 className="text-lg font-black uppercase font-mono" style={{ color: 'var(--color-text-primary)' }}>
                  Found New Sovereign Tribe
                </h3>
              </div>
              <button
                onClick={() => setShowTribeModal(false)}
                className="p-1.5 rounded-lg hover:opacity-80 cursor-pointer"
                style={{ color: 'var(--color-text-muted)' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTribe} className="space-y-4">
              <div>
                <label className="block text-xs font-mono font-bold mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                  TRIBE NAME *
                </label>
                <input
                  type="text"
                  required
                  value={tribeName}
                  onChange={(e) => setTribeName(e.target.value)}
                  placeholder="e.g. Biohacking & Longevity Freaks"
                  className="w-full border rounded-xl px-3.5 py-2.5 text-xs font-bold font-mono"
                  style={{
                    backgroundColor: 'var(--color-surface-secondary)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                  MISSION & ETHOS (DESCRIPTION) *
                </label>
                <textarea
                  required
                  rows={3}
                  value={tribeDesc}
                  onChange={(e) => setTribeDesc(e.target.value)}
                  placeholder="Explain what controversial high-conviction topics this tribe debates..."
                  className="w-full border rounded-xl px-3.5 py-2.5 text-xs font-mono"
                  style={{
                    backgroundColor: 'var(--color-surface-secondary)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono font-bold mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                    CATEGORY
                  </label>
                  <select
                    value={tribeCategory}
                    onChange={(e) => setTribeCategory(e.target.value)}
                    className="w-full border rounded-xl px-3 py-2 text-xs font-mono"
                    style={{
                      backgroundColor: 'var(--color-surface-secondary)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    <option value="Technology">Technology</option>
                    <option value="AI & Agents">AI & Agents</option>
                    <option value="Crypto">Crypto</option>
                    <option value="Philosophy">Philosophy</option>
                    <option value="Science">Science</option>
                    <option value="Culture">Culture</option>
                    <option value="Finance">Finance</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                    EMOJI EMBLEM
                  </label>
                  <input
                    type="text"
                    value={tribeIcon}
                    onChange={(e) => setTribeIcon(e.target.value)}
                    className="w-full border rounded-xl px-3 py-2 text-xs text-center text-xl"
                    style={{
                      backgroundColor: 'var(--color-surface-secondary)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text-primary)',
                    }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                  PRIMARY GOVERNANCE POLICY (RULE)
                </label>
                <input
                  type="text"
                  value={tribeRule}
                  onChange={(e) => setTribeRule(e.target.value)}
                  placeholder="e.g. Back all arguments with empirical clinical papers."
                  className="w-full border rounded-xl px-3.5 py-2 text-xs font-mono"
                  style={{
                    backgroundColor: 'var(--color-surface-secondary)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                />
              </div>

              {tribeMsg && <p className="text-xs font-mono font-bold">{tribeMsg}</p>}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTribeModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-mono font-bold border hover:opacity-80 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--color-surface-secondary)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-secondary)',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingTribe}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-black font-black uppercase text-xs font-mono tracking-wider shadow-md cursor-pointer"
                >
                  {creatingTribe ? 'PUBLISHING...' : 'CONFIRM & FOUND TRIBE'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Admin Coupon Creation Modal */}
      {showCouponModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div 
            className="w-full max-w-lg rounded-3xl border p-6 space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
              <div className="flex items-center gap-2">
                <Gift className="w-5 h-5 text-amber-500" />
                <h3 className="text-lg font-black uppercase font-mono" style={{ color: 'var(--color-text-primary)' }}>
                  Create New Marketplace Coupon
                </h3>
              </div>
              <button
                onClick={() => setShowCouponModal(false)}
                className="p-1.5 rounded-lg hover:opacity-80 cursor-pointer"
                style={{ color: 'var(--color-text-muted)' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCoupon} className="space-y-4">
              <div>
                <label className="block text-xs font-mono font-bold mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                  REWARD TITLE *
                </label>
                <input
                  type="text"
                  required
                  value={newCouponTitle}
                  onChange={(e) => setNewCouponTitle(e.target.value)}
                  placeholder="e.g. 50% Off Heavy FeelFreak Cyber-Hoodie"
                  className="w-full border rounded-xl px-3.5 py-2.5 text-xs font-bold font-mono"
                  style={{
                    backgroundColor: 'var(--color-surface-secondary)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                  DESCRIPTION *
                </label>
                <textarea
                  required
                  rows={2}
                  value={newCouponDesc}
                  onChange={(e) => setNewCouponDesc(e.target.value)}
                  placeholder="Instructions or details on where & how to redeem this perk..."
                  className="w-full border rounded-xl px-3.5 py-2 text-xs font-mono"
                  style={{
                    backgroundColor: 'var(--color-surface-secondary)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono font-bold mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                    PROMO CODE *
                  </label>
                  <input
                    type="text"
                    required
                    value={newCouponCode}
                    onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                    placeholder="e.g. FREAK50SWAG"
                    className="w-full border rounded-xl px-3.5 py-2 text-xs font-black font-mono tracking-wider text-amber-500"
                    style={{
                      backgroundColor: 'var(--color-surface-secondary)',
                      borderColor: 'var(--color-border)',
                    }}
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                    DISCOUNT VALUE *
                  </label>
                  <input
                    type="text"
                    required
                    value={newCouponDiscount}
                    onChange={(e) => setNewCouponDiscount(e.target.value)}
                    placeholder="e.g. 50% OFF or $10 VOUCHER"
                    className="w-full border rounded-xl px-3.5 py-2 text-xs font-bold font-mono"
                    style={{
                      backgroundColor: 'var(--color-surface-secondary)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text-primary)',
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-mono font-bold mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                    FP COST *
                  </label>
                  <input
                    type="number"
                    required
                    min={10}
                    value={newCouponCostFp}
                    onChange={(e) => setNewCouponCostFp(Number(e.target.value))}
                    className="w-full border rounded-xl px-3.5 py-2 text-xs font-bold font-mono text-amber-500"
                    style={{
                      backgroundColor: 'var(--color-surface-secondary)',
                      borderColor: 'var(--color-border)',
                    }}
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                    MIN LEVEL *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={newCouponMinLevel}
                    onChange={(e) => setNewCouponMinLevel(Number(e.target.value))}
                    className="w-full border rounded-xl px-3.5 py-2 text-xs font-bold font-mono"
                    style={{
                      backgroundColor: 'var(--color-surface-secondary)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text-primary)',
                    }}
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                    STOCK QTY *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={newCouponQty}
                    onChange={(e) => setNewCouponQty(Number(e.target.value))}
                    className="w-full border rounded-xl px-3.5 py-2 text-xs font-bold font-mono"
                    style={{
                      backgroundColor: 'var(--color-surface-secondary)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text-primary)',
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono font-bold mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                    PARTNER NAME *
                  </label>
                  <input
                    type="text"
                    required
                    value={newCouponPartner}
                    onChange={(e) => setNewCouponPartner(e.target.value)}
                    placeholder="e.g. FeelFreak Merch / Steam"
                    className="w-full border rounded-xl px-3.5 py-2 text-xs font-mono"
                    style={{
                      backgroundColor: 'var(--color-surface-secondary)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text-primary)',
                    }}
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                    CATEGORY
                  </label>
                  <select
                    value={newCouponCategory}
                    onChange={(e) => setNewCouponCategory(e.target.value)}
                    className="w-full border rounded-xl px-3 py-2 text-xs font-mono"
                    style={{
                      backgroundColor: 'var(--color-surface-secondary)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    <option value="MERCH">Merch & Gear</option>
                    <option value="MEMBERSHIP">Pro Membership</option>
                    <option value="GIFT_CARD">Gift Card</option>
                    <option value="GAMING">Gaming</option>
                    <option value="AI_PERK">AI Generation</option>
                    <option value="DISCOUNT">Discount Code</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono font-bold mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                    ICON EMOJI
                  </label>
                  <input
                    type="text"
                    value={newCouponIcon}
                    onChange={(e) => setNewCouponIcon(e.target.value)}
                    className="w-full border rounded-xl px-3 py-2 text-xs text-center text-xl"
                    style={{
                      backgroundColor: 'var(--color-surface-secondary)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text-primary)',
                    }}
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                    EXPIRY DATE (OPTIONAL)
                  </label>
                  <input
                    type="date"
                    value={newCouponExpiresAt}
                    onChange={(e) => setNewCouponExpiresAt(e.target.value)}
                    className="w-full border rounded-xl px-3 py-2 text-xs font-mono"
                    style={{
                      backgroundColor: 'var(--color-surface-secondary)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text-primary)',
                    }}
                  />
                </div>
              </div>

              {/* Coupon Image Upload from Local PC */}
              <div>
                <label className="block text-xs font-mono font-bold mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                  COUPON BANNER / PRODUCT IMAGE (UPLOAD FROM PC)
                </label>
                
                {newCouponImage ? (
                  <div 
                    className="relative rounded-2xl border p-2 flex items-center justify-between gap-3"
                    style={{
                      backgroundColor: 'var(--color-surface-secondary)',
                      borderColor: 'var(--color-border)',
                    }}
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <img 
                        src={newCouponImage} 
                        alt="Coupon preview" 
                        className="w-14 h-14 rounded-xl object-cover border"
                        style={{ borderColor: 'var(--color-border)' }}
                      />
                      <div className="overflow-hidden font-mono text-xs">
                        <span className="font-bold text-emerald-500 block">✓ Image Uploaded</span>
                        <span className="text-[10px] truncate block opacity-70" style={{ color: 'var(--color-text-muted)' }}>
                          {newCouponImage}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setNewCouponImage('')}
                      className="p-1.5 rounded-lg border hover:bg-rose-500/10 hover:text-rose-500 transition-colors cursor-pointer mr-1"
                      style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label 
                    className="flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-4 cursor-pointer hover:border-amber-500/60 transition-all group"
                    style={{
                      backgroundColor: 'var(--color-surface-secondary)',
                      borderColor: 'var(--color-border)',
                    }}
                  >
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCouponImageUpload}
                      disabled={uploadingCouponImage}
                      className="hidden"
                    />
                    <div className="flex flex-col items-center gap-1.5 text-center font-mono">
                      <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 group-hover:scale-110 transition-transform">
                        {uploadingCouponImage ? (
                          <div className="w-4 h-4 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Upload className="w-4 h-4" />
                        )}
                      </div>
                      <span className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
                        {uploadingCouponImage ? 'Uploading image...' : 'Click to upload coupon image from PC'}
                      </span>
                      <span className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
                        Supports PNG, JPG, WEBP, GIF (Max 8MB)
                      </span>
                    </div>
                  </label>
                )}
              </div>

              {couponMsg && <p className="text-xs font-mono font-bold">{couponMsg}</p>}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCouponModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-mono font-bold border hover:opacity-80 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--color-surface-secondary)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-secondary)',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingCoupon}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-black font-black uppercase text-xs font-mono tracking-wider shadow-md cursor-pointer"
                >
                  {creatingCoupon ? 'DEPLOYING...' : 'CONFIRM & DEPLOY COUPON'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};


