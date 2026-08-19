import React, { useState, useEffect } from 'react';
import { User, Community, Role } from '../../types';
import { api } from '../../lib/api';
import {
  ShieldCheck,
  AlertTriangle,
  Award,
  Settings,
} from 'lucide-react';

interface AdminViewProps {
  currentUser: User;
}

export const AdminView: React.FC<AdminViewProps> = ({ currentUser }) => {
  const [dashboard, setDashboard] = useState<{
    analytics: Record<string, number>;
    reports: any[];
    users: User[];
    communities: Community[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<string>('usr_2');
  const [selectedRole, setSelectedRole] = useState<Role>('MODERATOR');
  const [roleUpdating, setRoleUpdating] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await api.getAdminDashboard();
      setDashboard(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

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
      setStatusMsg(`Role updated to ${selectedRole} successfully!`);
      setTimeout(() => setStatusMsg(''), 3000);
      loadData();
    } catch (e) {
      console.error(e);
    } finally {
      setRoleUpdating(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-16">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] uppercase tracking-[0.2em] text-amber-500 font-bold font-sans">
              Governance & Admin
            </span>
          </div>
          <h1 className="text-3xl font-black italic uppercase tracking-tighter text-white">
            System Telemetry & Queue
          </h1>
          <p className="text-xs text-neutral-400 mt-1 max-w-xl">
            Real-time platform metrics, content flag review, role promotions, and game economy balance.
          </p>
        </div>

        <div className="px-4 py-2 rounded-xl bg-neutral-950 border border-neutral-800 font-mono text-xs">
          <span className="text-neutral-500">Operator: </span>
          <span className="text-amber-400 font-bold">@{currentUser.username} ({currentUser.role})</span>
        </div>
      </div>

      {/* Analytics HUD */}
      {dashboard && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-1">
            <span className="text-[10px] font-mono uppercase text-neutral-500">TOTAL DEBATES & TAKES</span>
            <span className="text-2xl font-black text-white font-mono block">
              {dashboard.analytics.totalDebates + dashboard.analytics.totalHotTakes}
            </span>
          </div>
          <div className="p-5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-1">
            <span className="text-[10px] font-mono uppercase text-neutral-400">TOTAL VOTES CAST</span>
            <span className="text-2xl font-black text-white font-mono block">
              {dashboard.analytics.totalVotes.toLocaleString()}
            </span>
          </div>
          <div className="p-5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-1">
            <span className="text-[10px] font-mono uppercase text-amber-500">FP IN CIRCULATION</span>
            <span className="text-2xl font-black text-amber-400 font-mono block">
              {dashboard.analytics.totalFpInCirculation.toLocaleString()}
            </span>
          </div>
          <div className="p-5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-1">
            <span className="text-[10px] font-mono uppercase text-emerald-400">ACTIVE FREAKS (DAU)</span>
            <span className="text-2xl font-black text-white font-mono block">
              {dashboard.analytics.dau.toLocaleString()}
            </span>
          </div>
        </div>
      )}

      {/* Moderation Queue */}
      <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <h3 className="text-base font-bold text-white font-mono uppercase">FLAGGED CONTENT & REPORTS</h3>
          </div>
          <span className="text-xs font-mono text-neutral-400">
            {dashboard?.reports.length || 0} Reports Pending
          </span>
        </div>

        <div className="space-y-3">
          {dashboard?.reports && dashboard.reports.length === 0 ? (
            <div className="text-center py-8 text-neutral-500 text-xs font-mono">
              All clear! No pending reports in the queue.
            </div>
          ) : (
            dashboard?.reports.map((report) => (
              <div
                key={report.id}
                className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-mono">
                    <span className="text-xs font-bold text-white">Report #{report.id}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-neutral-900 text-amber-400 border border-neutral-800">
                      {report.reason}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400">
                    Target: {report.targetType} ({report.targetId}) • By @{report.reporterUsername}
                  </p>
                </div>

                {report.status === 'PENDING' && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleResolveReport(report.id, 'RESOLVED')}
                      className="px-3 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-mono"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleResolveReport(report.id, 'DISMISSED')}
                      className="px-3 py-1 rounded-lg bg-red-950 text-red-400 border border-red-800 text-xs font-mono"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Role Management */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <h3 className="text-sm font-bold text-white font-mono uppercase">PROMOTE COMMUNITY ROLE</h3>
          </div>

          <form onSubmit={handleChangeRole} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-neutral-400 mb-1 font-mono">SELECT USER</label>
              <select
                value={selectedUser}
                onChange={(e) => setSelectedUser(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white"
              >
                {dashboard?.users.map((u) => (
                  <option key={u.id} value={u.id}>
                    @{u.username} (Current: {u.role})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-400 mb-1 font-mono">ROLE</label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as Role)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                <option value="ADMIN">ADMIN</option>
                <option value="MODERATOR">MODERATOR</option>
                <option value="COMMUNITY_CAPTAIN">COMMUNITY_CAPTAIN</option>
                <option value="COMMUNITY_MEMBER">COMMUNITY_MEMBER</option>
                <option value="GUEST">GUEST</option>
              </select>
            </div>

            {statusMsg && <p className="text-xs text-emerald-400 font-mono">{statusMsg}</p>}

            <button
              type="submit"
              disabled={roleUpdating}
              className="w-full py-2.5 rounded-full bg-white text-black hover:bg-amber-500 text-xs font-black uppercase font-mono transition-colors"
            >
              {roleUpdating ? 'UPDATING...' : 'APPLY ROLE CHANGE'}
            </button>
          </form>
        </div>

        {/* Economy Viewer */}
        <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-3">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-amber-400" />
            <h3 className="text-sm font-bold text-white font-mono uppercase">XP ECONOMY CONSTANTS</h3>
          </div>

          <div className="space-y-2 text-xs font-mono">
            <div className="flex justify-between p-2 rounded-lg bg-neutral-950">
              <span className="text-neutral-400">Vote on Debate:</span>
              <span className="text-amber-400 font-bold">+10 FP</span>
            </div>
            <div className="flex justify-between p-2 rounded-lg bg-neutral-950">
              <span className="text-neutral-400">Post Steeled Argument:</span>
              <span className="text-amber-400 font-bold">+25 FP</span>
            </div>
            <div className="flex justify-between p-2 rounded-lg bg-neutral-950">
              <span className="text-neutral-400">Win 1v1 Battle:</span>
              <span className="text-amber-400 font-bold">+150 FP</span>
            </div>
            <div className="flex justify-between p-2 rounded-lg bg-neutral-950">
              <span className="text-neutral-400">Daily Streak Check-in:</span>
              <span className="text-amber-400 font-bold">+20 FP</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
