import React, { useState } from 'react';
import { Notification } from '../../types';
import { api } from '../../lib/api';
import { Swords, Zap, Trophy, Flame, Bell, Shield, CheckCircle2 } from 'lucide-react';

interface NotificationDropdownProps {
  notifications: Notification[];
  onClose: () => void;
  onSelectNotification: (link?: string) => void;
  onRespondChallenge?: (battleId: string, action: 'ACCEPT' | 'REJECT') => Promise<void>;
}

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  notifications,
  onClose,
  onSelectNotification,
  onRespondChallenge,
}) => {
  const [actingId, setActingId] = useState<string | null>(null);
  const [selectedLevelNotif, setSelectedLevelNotif] = useState<Notification | null>(null);

  return (
    <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-neutral-900 border border-neutral-800 shadow-2xl z-50 overflow-hidden text-left">
      <div className="p-4 border-b border-neutral-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-3.5 h-3.5 text-amber-400" />
          <h3 className="text-xs font-bold text-white font-mono uppercase tracking-wider">
            NOTIFICATIONS & ALERTS
          </h3>
        </div>
        <span className="text-[10px] text-amber-400 font-mono font-bold bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
          {notifications.length} Total
        </span>
      </div>

      <div className="max-h-96 overflow-y-auto divide-y divide-neutral-800/80">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-xs text-neutral-500 font-mono">
            No unread notifications or active challenges.
          </div>
        ) : (
          notifications.map((notif) => {
            const isChallenge = notif.type === 'CHALLENGE_RECEIVED';

            return (
              <div
                key={notif.id}
                onClick={() => onSelectNotification(notif.link)}
                className={`p-4 transition-all cursor-pointer flex gap-3.5 ${
                  isChallenge
                    ? 'bg-gradient-to-r from-red-950/40 to-neutral-900/80 hover:from-red-950/70 hover:to-neutral-900 border-l-2 border-red-500'
                    : notif.read
                    ? 'bg-neutral-900/40 hover:bg-neutral-900/80'
                    : 'bg-neutral-950/90 hover:bg-neutral-900'
                }`}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                  isChallenge
                    ? 'bg-red-500/20 border-red-500/40 text-red-400 shadow-md shadow-red-500/10'
                    : notif.type === 'LEVEL_UP'
                    ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                    : notif.type === 'ACHIEVEMENT_UNLOCKED'
                    ? 'bg-purple-500/20 border-purple-500/40 text-purple-400'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-300'
                }`}>
                  {isChallenge ? (
                    <Swords className="w-4 h-4 text-red-400 animate-pulse" />
                  ) : notif.type === 'LEVEL_UP' ? (
                    <Zap className="w-4 h-4 text-amber-400" />
                  ) : notif.type === 'ACHIEVEMENT_UNLOCKED' ? (
                    <Trophy className="w-4 h-4 text-purple-400" />
                  ) : (
                    <Flame className="w-4 h-4 text-amber-400" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5 gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <h4 className={`text-xs font-bold truncate ${isChallenge ? 'text-red-400' : 'text-white'}`}>
                        {notif.title}
                      </h4>
                      {isChallenge && (
                        <span className="text-[9px] font-black font-mono uppercase bg-red-500 text-black px-1.5 py-0.2 rounded-full shrink-0">
                          1v1
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-neutral-500 font-mono shrink-0">
                      {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-300 leading-snug">
                    {notif.message}
                  </p>
                  {isChallenge && (
                    <div className="mt-2.5 flex items-center gap-2">
                      <button
                        type="button"
                        disabled={actingId === notif.meta?.battleId}
                        onClick={async (e) => {
                          e.stopPropagation();
                          const battleId = (notif.meta?.battleId as string) || notif.link?.replace('/battles/', '');
                          if (!battleId) return;
                          try {
                            setActingId(battleId);
                            if (onRespondChallenge) {
                              await onRespondChallenge(battleId, 'ACCEPT');
                            } else {
                              await api.respondToBattleChallenge(battleId, 'ACCEPT');
                            }
                            onSelectNotification(notif.link);
                          } catch (err) {
                            console.error(err);
                          } finally {
                            setActingId(null);
                          }
                        }}
                        className="px-3 py-1 bg-emerald-500 hover:bg-emerald-400 text-black font-black text-[10px] font-mono uppercase rounded-lg transition-colors cursor-pointer shadow disabled:opacity-50"
                      >
                        ✓ Accept
                      </button>
                      <button
                        type="button"
                        disabled={actingId === notif.meta?.battleId}
                        onClick={async (e) => {
                          e.stopPropagation();
                          const battleId = (notif.meta?.battleId as string) || notif.link?.replace('/battles/', '');
                          if (!battleId) return;
                          try {
                            setActingId(battleId);
                            if (onRespondChallenge) {
                              await onRespondChallenge(battleId, 'REJECT');
                            } else {
                              await api.respondToBattleChallenge(battleId, 'REJECT');
                            }
                            notif.read = true;
                          } catch (err) {
                            console.error(err);
                          } finally {
                            setActingId(null);
                          }
                        }}
                        className="px-2.5 py-1 bg-neutral-900 hover:bg-red-950/60 text-red-400 border border-neutral-800 hover:border-red-500/50 font-bold text-[10px] font-mono uppercase rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                      >
                        ✕ Decline
                      </button>
                    </div>
                  )}

                  {notif.type === 'LEVEL_UP' && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedLevelNotif(notif);
                      }}
                      className="mt-2 text-[10px] font-mono font-bold text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <span>⚡ View Unlocked Tribe Capabilities</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {selectedLevelNotif && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-amber-500/40 rounded-3xl w-full max-w-md p-6 space-y-5 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-500 via-orange-500 to-purple-600" />

            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-500" />
                <h3 className="text-sm font-bold text-white font-mono uppercase">
                  TRIBE CAPABILITIES UNLOCKED
                </h3>
              </div>
              <button
                onClick={() => setSelectedLevelNotif(null)}
                className="text-neutral-400 hover:text-white p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="text-center space-y-2 py-2">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center mx-auto shadow-lg shadow-amber-500/10">
                <Shield className="w-7 h-7" />
              </div>
              <h4 className="text-lg font-black text-white uppercase tracking-tight">
                Level 3 Citizen Status
              </h4>
              <p className="text-xs text-neutral-400 max-w-xs mx-auto">
                {selectedLevelNotif.message || 'You have reached Citizen Tier 3 and unlocked official community authority powers.'}
              </p>
            </div>

            {/* Unlocked Capabilities List */}
            <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2.5 text-xs">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white block">Tribe Co-Captain & Moderation</span>
                  <span className="text-neutral-400 text-[11px]">Pin high-conviction debates and enforce topic rules.</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white block">Host 1v1 Battle Arena</span>
                  <span className="text-neutral-400 text-[11px]">Directly issue challenges to other debaters in the colosseum.</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white block">Exclusive Tier 3 Coupons</span>
                  <span className="text-neutral-400 text-[11px]">Unlock higher-value merchant vouchers in the Redeem Marketplace.</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                setSelectedLevelNotif(null);
                onSelectNotification('/tribes');
              }}
              className="w-full py-2.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-black font-bold text-xs font-mono uppercase tracking-wider cursor-pointer shadow-md transition-all"
            >
              Explore Tribe Capabilities
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
