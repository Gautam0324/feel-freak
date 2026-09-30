import React, { useState, useEffect } from 'react';
import { FreakBattle, User } from '../../types';
import { api } from '../../lib/api';
import { Swords, Plus, Send, Clock, Flame } from 'lucide-react';

interface FreakBattlesViewProps {
  battles: FreakBattle[];
  currentUser: User | null;
  onVoteBattle: (battleId: string, side: 'A' | 'B') => void;
  onCreateBattle: (data: any) => Promise<void>;
  onRespondChallenge?: (battleId: string, action: 'ACCEPT' | 'REJECT') => Promise<void>;
  onRequireAuth?: () => void;
}

export const FreakBattlesView: React.FC<FreakBattlesViewProps> = ({
  battles,
  currentUser,
  onVoteBattle,
  onCreateBattle,
  onRespondChallenge,
  onRequireAuth,
}) => {
  const [selectedBattleId, setSelectedBattleId] = useState<string>(battles[0]?.id || '');
  const [chatMsg, setChatMsg] = useState('');
  const [respondingId, setRespondingId] = useState<string | null>(null);

  const activeBattle: any = battles.find(b => b.id === selectedBattleId) || battles[0];

  // Persistent 1-Hour Live Countdown Timer synchronized with Database endsAt / endsInSeconds
  const [mounted, setMounted] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(() => activeBattle?.endsInSeconds ?? 3600);

  useEffect(() => {
    setMounted(true);
    if (activeBattle?.endsAt) {
      const remaining = Math.floor((new Date(activeBattle.endsAt).getTime() - Date.now()) / 1000);
      setSecondsRemaining(Math.max(0, remaining));
    } else if (typeof activeBattle?.endsInSeconds === 'number') {
      setSecondsRemaining(Math.max(0, activeBattle.endsInSeconds));
    }
  }, [activeBattle?.id, activeBattle?.endsAt, activeBattle?.endsInSeconds]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  const [chatMessages, setChatMessages] = useState<Array<{ id: string; user: string; text: string; side?: string }>>([
    { id: '1', user: 'LunaFreak', text: 'Spontaneous brainstorming is ruined over Zoom. There is no natural cadence.', side: 'A' },
    { id: '2', user: 'TechSage', text: 'Asynchronous documentation produces deeper insights than loud extroverts in open offices.', side: 'B' },
    { id: '3', user: 'QuantumPhilosopher', text: 'Hybrid is the compromise nobody actually wanted.', side: 'A' },
  ]);

  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [topic, setTopic] = useState('');
  const [description, setDescription] = useState('');
  const [opponentUsername, setOpponentUsername] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const totalVotes = ((activeBattle?.userA?.votes ?? activeBattle?.votesA) || 0) + ((activeBattle?.userB?.votes ?? activeBattle?.votesB) || 0) || 1;
  const votesA = (activeBattle?.userA?.votes ?? activeBattle?.votesA) || 0;
  const votesB = (activeBattle?.userB?.votes ?? activeBattle?.votesB) || 0;
  const pctA = Math.round((votesA / totalVotes) * 100);
  const pctB = Math.round((votesB / totalVotes) * 100);

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireAuth?.();
      return;
    }
    if (!chatMsg.trim()) return;
    setChatMessages(prev => [
      ...prev,
      { id: Date.now().toString(), user: currentUser?.username || 'Freak', text: chatMsg, side: activeBattle?.userVote === 'A' ? 'A' : 'B' },
    ]);
    setChatMsg('');
  };

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireAuth?.();
      return;
    }
    setSubmitting(true);
    try {
      await onCreateBattle({
        topic,
        description: description.trim() || undefined,
        opponentUsername: opponentUsername || 'TechSage',
      });
      setShowScheduleModal(false);
      setTopic('');
      setDescription('');
      setOpponentUsername('');
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 pb-12">
      {/* Header */}
      <div
        className="p-6 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div>
          <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tighter" style={{ color: 'var(--color-text-primary)' }}>
            1v1 Freak Battle Arena
          </h1>
          <p className="text-sm mt-1 font-mono" style={{ color: 'var(--color-text-secondary)' }}>
            High-stakes head-to-head clashes. Watch debaters argue live in real time and crown the winner.
          </p>
        </div>

        <button
          onClick={() => {
            if (!currentUser) {
              onRequireAuth?.();
              return;
            }
            setShowScheduleModal(true);
          }}
          className="text-white px-5 py-2.5 rounded-xl font-black uppercase text-xs transition-all shadow-sm cursor-pointer hover:opacity-95"
          style={{
            background: 'linear-gradient(135deg, #01C9BB, #057ED5)',
          }}
        >
          + Challenge Debater
        </button>
      </div>

      {!activeBattle && (
        <div
          className="p-12 rounded-2xl border border-dashed text-center space-y-4"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
          }}
        >
          <div className="w-12 h-12 rounded-full bg-[#00ADA5]/10 text-[#00ADA5] dark:text-teal-400 flex items-center justify-center mx-auto">
            <Swords className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>No Live Battles Right Now</h3>
            <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>Be the first to step into the digital colosseum and challenge a rival.</p>
          </div>
          <button
            onClick={() => setShowScheduleModal(true)}
            className="px-6 py-2.5 rounded-xl text-white font-mono font-bold text-xs uppercase cursor-pointer shadow-md transition-all hover:opacity-95"
            style={{
              background: 'linear-gradient(135deg, #01C9BB, #057ED5)',
            }}
          >
            Launch 1v1 Battle (+50 FP)
          </button>
        </div>
      )}

      {/* Battle Tabs if multiple */}
      {battles.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto border-b pb-2" style={{ borderColor: 'var(--color-border)' }}>
          {battles.map((b) => (
            <button
              key={b.id}
              onClick={() => setSelectedBattleId(b.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer border ${
                (selectedBattleId === b.id || (!selectedBattleId && activeBattle?.id === b.id))
                  ? 'text-white shadow-sm'
                  : 'hover:bg-[var(--color-surface-hover)]'
              }`}
              style={(selectedBattleId === b.id || (!selectedBattleId && activeBattle?.id === b.id)) ? {
                background: 'linear-gradient(135deg, #01C9BB, #057ED5)',
                borderColor: 'transparent',
              } : {
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-secondary)',
              }}
            >
              @{b.userA?.username || 'Debater A'} vs @{b.userB?.username || 'Debater B'}
            </button>
          ))}
        </div>
      )}

      {/* Main Active 1v1 Battle Arena */}
      {activeBattle && (
        <div
          className="p-6 sm:p-8 rounded-2xl border space-y-6 shadow-sm transition-all"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
          }}
        >
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-mono font-bold uppercase tracking-widest flex items-center gap-2">
              {secondsRemaining <= 0 || activeBattle.status === 'FINISHED' ? (
                <span className="text-[#00ADA5] dark:text-blue-400 font-black flex items-center gap-1.5">
                  🏆 Battle Concluded • Verdict Final
                </span>
              ) : (
                <span className="text-[#00ADA5] dark:text-blue-400 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#00ADA5] animate-ping" />
                  Live Arena • 1v1 Direct Clash
                </span>
              )}
            </span>
            <div className="flex items-center gap-2.5">
              {/* Live Countdown Timer Badge */}
              <span className={`text-xs font-mono font-bold px-3 py-1 rounded-full border flex items-center gap-1.5 shadow-sm bg-[#00ADA5]/10 text-[#00ADA5] dark:text-blue-400 border-[#00ADA5]/20`} suppressHydrationWarning>
                <Clock className="w-3.5 h-3.5 text-current" />
                <span>{!mounted ? 'ENDS IN: --:--' : (secondsRemaining <= 0 || activeBattle.status === 'FINISHED' ? 'TIME EXPIRED' : `ENDS IN: ${formatTimer(secondsRemaining)}`)}</span>
              </span>
              <span className="text-xs font-mono text-[#00ADA5] dark:text-blue-400 font-bold bg-[#00ADA5]/10 px-3 py-1 rounded-full border border-[#00ADA5]/20">
                Pool: {(activeBattle.stakesFp || 100) * 2} FP Prize
              </span>
            </div>
          </div>

          {/* Winner Crowning Announcement Banner when battle time expires */}
          {(secondsRemaining <= 0 || activeBattle.status === 'FINISHED') && (
            <div className="p-4 sm:p-5 rounded-2xl bg-[#00ADA5]/10 border-2 border-[#00ADA5]/40 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
              <div className="flex items-center gap-3 text-center sm:text-left">
                <div className="w-12 h-12 rounded-2xl bg-[#00ADA5]/20 border border-[#00ADA5]/30 flex items-center justify-center text-2xl shrink-0">
                  👑
                </div>
                <div>
                  <span className="text-[10px] font-mono font-black uppercase text-[#00ADA5] dark:text-blue-400 tracking-wider">
                    Official Match Winner
                  </span>
                  <h3 className="text-lg sm:text-xl font-black font-mono flex items-center gap-2 justify-center sm:justify-start" style={{ color: 'var(--color-text-primary)' }}>
                    <span>
                      {votesA > votesB
                        ? `@${activeBattle.userA?.username} WON!`
                        : votesB > votesA
                        ? `@${activeBattle.userB?.username} WON!`
                        : 'HONORABLE DRAW!'}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[#00ADA5]/20 text-[#00ADA5] dark:text-blue-400 border border-[#00ADA5]/30 font-bold">
                      {votesA > votesB
                        ? `${votesA} vs ${votesB} Votes (${pctA}%)`
                        : votesB > votesA
                        ? `${votesB} vs ${votesA} Votes (${pctB}%)`
                        : `${votesA} vs ${votesB} Tied`}
                    </span>
                  </h3>
                  <p className="text-xs mt-0.5 font-mono" style={{ color: 'var(--color-text-secondary)' }}>
                    Time completed. Most votes captured the arena and claimed +{(activeBattle.stakesFp || 100) * 2} FP Prize Pool.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Matchup Challenge Announcement Banner */}
          <div
            className="p-4 rounded-xl border flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#00ADA5]/10 border border-[#00ADA5]/30 flex items-center justify-center text-[#00ADA5] shrink-0">
                <Swords className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-black text-[#00ADA5] dark:text-blue-400 font-mono">@{activeBattle.userA?.username || 'Challenger'}</span>
                  <span className="text-[11px] font-mono text-[#00ADA5] dark:text-blue-400 uppercase font-black px-2 py-0.5 bg-[#00ADA5]/10 rounded-md border border-[#00ADA5]/20">
                    CHALLENGED
                  </span>
                  <span className="text-sm font-black font-mono" style={{ color: 'var(--color-text-primary)' }}>
                    @{activeBattle.userB?.username || 'Host'}
                  </span>
                </div>
                <p className="text-[11px] font-mono mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
                  Direct confrontation spawned from a live community Hot Take / Debate.
                </p>
              </div>
            </div>

            {activeBattle.userB?.userId === currentUser?.id || activeBattle.userB?.username === currentUser?.username ? (
              <div className="flex items-center gap-2 flex-wrap shrink-0">
                {activeBattle.status === 'PENDING' ? (
                  <>
                    <button
                      disabled={respondingId === activeBattle.id}
                      onClick={async () => {
                        try {
                          setRespondingId(activeBattle.id);
                          if (onRespondChallenge) {
                            await onRespondChallenge(activeBattle.id, 'ACCEPT');
                          } else {
                            await api.respondToBattleChallenge(activeBattle.id, 'ACCEPT');
                          }
                          activeBattle.status = 'LIVE';
                        } catch (e) {
                          console.error(e);
                        } finally {
                          setRespondingId(null);
                        }
                      }}
                      className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs font-mono uppercase rounded-lg transition-colors cursor-pointer shadow flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <span>✓ Accept Challenge</span>
                    </button>
                    <button
                      disabled={respondingId === activeBattle.id}
                      onClick={async () => {
                        try {
                          setRespondingId(activeBattle.id);
                          if (onRespondChallenge) {
                            await onRespondChallenge(activeBattle.id, 'REJECT');
                          } else {
                            await api.respondToBattleChallenge(activeBattle.id, 'REJECT');
                          }
                          activeBattle.status = 'REJECTED';
                        } catch (e) {
                          console.error(e);
                        } finally {
                          setRespondingId(null);
                        }
                      }}
                      className="px-3.5 py-1.5 bg-neutral-100 dark:bg-neutral-900 hover:bg-red-50 dark:hover:bg-red-950/60 text-red-500 border border-neutral-300 dark:border-neutral-800 hover:border-red-500/50 font-bold text-xs font-mono uppercase rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <span>✕ Decline</span>
                    </button>
                  </>
                ) : activeBattle.status === 'LIVE' ? (
                  <span className="text-xs font-mono font-black text-emerald-500 bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/30 uppercase">
                    ⚔️ Challenge Accepted
                  </span>
                ) : activeBattle.status === 'REJECTED' ? (
                  <span className="text-xs font-mono font-black text-neutral-500 bg-neutral-100 dark:bg-neutral-900 px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-800 uppercase">
                    🛡️ Challenge Declined
                  </span>
                ) : null}
              </div>
            ) : activeBattle.userA?.userId === currentUser?.id || activeBattle.userA?.username === currentUser?.username ? (
              <span className="text-xs font-mono font-black text-amber-500 bg-amber-500/10 px-3 py-1.5 rounded-lg border border-amber-500/30 uppercase shrink-0">
                🎯 {activeBattle.status === 'PENDING' ? '⏳ Awaiting Opponent Response' : activeBattle.status === 'REJECTED' ? '🛡️ Challenge Declined' : '⚔️ Challenge Active'}
              </span>
            ) : (
              activeBattle.status === 'PENDING' ? (
                <span className="text-[11px] font-mono text-neutral-500 bg-neutral-100 dark:bg-neutral-900 px-2.5 py-1 rounded-md border border-neutral-300 dark:border-neutral-800 shrink-0">
                  ⏳ Pending Acceptance
                </span>
              ) : activeBattle.status === 'REJECTED' ? (
                <span className="text-[11px] font-mono text-neutral-400 bg-neutral-100 dark:bg-neutral-900 px-2.5 py-1 rounded-md border border-neutral-300 dark:border-neutral-800 shrink-0">
                  🛡️ Declined
                </span>
              ) : null
            )}
          </div>

        <div className="space-y-1.5 text-center">
          <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
            "{activeBattle.topic}"
          </h2>
          {activeBattle.description && (
            <p className="text-xs max-w-xl mx-auto leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
              {activeBattle.description}
            </p>
          )}
        </div>

        {/* Live Total Votes Victory Bar (Simple & Direct: Most votes wins) */}
        <div
          className="p-4 rounded-2xl border space-y-3"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold font-mono text-[#00ADA5] dark:text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                <Swords className="w-3.5 h-3.5" />
                Live Spectator Vote Standings
              </span>
              <span className="text-[10px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
                (Debater with the most votes wins the match & FP prize pool)
              </span>
            </div>
            <div className="text-xs font-mono font-bold" style={{ color: 'var(--color-text-primary)' }}>
              {totalVotes.toLocaleString()} Total Votes
            </div>
          </div>

          {/* Live Victory Progress Bar */}
          <div className="w-full h-2.5 rounded-full overflow-hidden flex border p-0.5" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}>
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#00ADA5] to-[#028AC4] transition-all duration-500"
              style={{ width: `${pctA}%` }}
              title={`@${activeBattle.userA?.username}: ${votesA} votes (${pctA}%)`}
            />
            <div
              className="h-full rounded-full bg-neutral-300 dark:bg-neutral-700 transition-all duration-500"
              style={{ width: `${pctB}%` }}
              title={`@${activeBattle.userB?.username}: ${votesB} votes (${pctB}%)`}
            />
          </div>

          <div className="flex items-center justify-between text-xs font-mono font-bold">
            <span className="text-[#00ADA5] dark:text-blue-400 flex items-center gap-1">
              @{activeBattle.userA?.username}: {votesA.toLocaleString()} Votes ({pctA}%)
              {votesA > votesB && <span className="text-[10px] px-1.5 py-0.2 bg-[#00ADA5]/10 text-[#00ADA5] dark:text-blue-400 border border-[#00ADA5]/20 rounded font-bold">👑 LEADING</span>}
            </span>
            <span className="flex items-center gap-1" style={{ color: 'var(--color-text-secondary)' }}>
              {votesB > votesA && <span className="text-[10px] px-1.5 py-0.2 bg-[#00ADA5]/10 text-[#00ADA5] dark:text-blue-400 border border-[#00ADA5]/20 rounded font-bold">👑 LEADING</span>}
              @{activeBattle.userB?.username}: {votesB.toLocaleString()} Votes ({pctB}%)
            </span>
          </div>
        </div>

        {/* 1v1 Combatants Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 pt-2">
          {/* Side A */}
          <div
            className={`p-4 sm:p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-4 shadow-sm ${
              activeBattle.userVote === 'A' ? 'border-[#00ADA5] shadow-lg ring-1 ring-[#00ADA5]/50' : ''
            }`}
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: activeBattle.userVote === 'A' ? '#00ADA5' : 'var(--color-border)',
            }}
          >
            <div className="space-y-3.5">
              {/* Header: Avatar, Name & Follow */}
              <div className="flex items-center justify-between gap-2.5 min-w-0">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  {activeBattle.userA?.avatar ? (
                    <img
                      src={activeBattle.userA.avatar}
                      alt={activeBattle.userA?.username || 'Side A'}
                      className="w-11 h-11 rounded-xl object-cover border-2 border-[#00ADA5] shadow-sm shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-xl bg-[#00ADA5]/10 border-2 border-[#00ADA5] shadow-sm shrink-0 flex items-center justify-center text-[#00ADA5] font-mono font-bold text-base">
                      {(activeBattle.userA?.username || 'A')[0].toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <h3 className="text-sm sm:text-base font-black truncate max-w-[140px] sm:max-w-none" style={{ color: 'var(--color-text-primary)' }}>
                        @{activeBattle.userA?.username || 'Side A'}
                      </h3>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-black bg-[#00ADA5]/10 text-[#00ADA5] dark:text-blue-400 border border-[#00ADA5]/20 shrink-0">
                        L{activeBattle.userA?.level || 1}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono truncate block mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                      {activeBattle.userA?.title || 'Contender'}
                    </span>
                  </div>
                </div>

                {currentUser && activeBattle.userA?.userId && activeBattle.userA?.userId !== currentUser.id && (
                  <button
                    onClick={async (e) => {
                      e.stopPropagation();
                      try {
                        const res = await api.toggleFollowUser(activeBattle.userA.userId);
                        if (res.isFollowing) {
                          currentUser.followingUserIds = [...(currentUser.followingUserIds || []), activeBattle.userA.userId];
                        } else {
                          currentUser.followingUserIds = (currentUser.followingUserIds || []).filter(id => id !== activeBattle.userA.userId);
                        }
                        setSelectedBattleId(activeBattle.id);
                      } catch (err) {
                        console.error('Failed to toggle follow', err);
                      }
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-all cursor-pointer shrink-0 ${
                      currentUser.followingUserIds?.includes(activeBattle.userA?.userId)
                        ? 'border text-neutral-600'
                        : 'bg-[#00ADA5] hover:bg-[#028AC4] text-white shadow-sm'
                    }`}
                    style={currentUser.followingUserIds?.includes(activeBattle.userA?.userId) ? {
                      backgroundColor: 'var(--color-surface-secondary)',
                      borderColor: 'var(--color-border)',
                    } : {}}
                  >
                    {currentUser.followingUserIds?.includes(activeBattle.userA?.userId) ? '✓ Following' : '+ Follow'}
                  </button>
                )}
              </div>

              {/* Stance Pill Banner */}
              <div className="px-3.5 py-2.5 rounded-xl bg-[#00ADA5]/10 border border-[#00ADA5]/20 space-y-0.5">
                <span className="text-[9px] uppercase font-mono font-black tracking-wider text-[#00ADA5] dark:text-blue-400 block">
                  SIDE A STANCE
                </span>
                <p className="text-xs font-bold text-[#00ADA5] dark:text-blue-400 leading-snug">
                  {activeBattle.userA?.stance || 'PRO'}
                </p>
              </div>

              {/* Opening Statement */}
              <p
                className="text-xs leading-relaxed p-3.5 rounded-xl border italic"
                style={{
                  backgroundColor: 'var(--color-surface-secondary)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                "{activeBattle.userA?.openingStatement || 'Ready to defend this stance with facts and conviction.'}"
              </p>
            </div>

            {/* Footer Vote Action & Stats */}
            <div className="pt-3 border-t space-y-2.5" style={{ borderColor: 'var(--color-border)' }}>
              <div className="flex items-center justify-between text-xs font-mono font-bold">
                <span className="text-[#00ADA5] dark:text-blue-400">{pctA}% Captured</span>
                <span style={{ color: 'var(--color-text-muted)' }}>{votesA} Spectator Votes</span>
              </div>
              
              {activeBattle.userA?.userId === currentUser?.id || activeBattle.userA?.username === currentUser?.username ? (
                <div className="w-full py-2 px-3 rounded-xl text-center text-xs font-mono font-bold border" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
                  ⚔️ Your Corner
                </div>
              ) : activeBattle.userB?.userId === currentUser?.id || activeBattle.userB?.username === currentUser?.username ? (
                <div className="w-full py-2 px-3 rounded-xl text-center text-xs font-mono font-bold border" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
                  🛡️ Opponent Corner
                </div>
              ) : (
                <button
                  onClick={() => onVoteBattle(activeBattle.id, 'A')}
                  className="w-full py-2.5 px-3 rounded-xl text-xs font-mono font-black uppercase cursor-pointer transition-all flex items-center justify-center gap-1.5 shadow-sm text-white hover:opacity-95"
                  style={{
                    background: 'linear-gradient(135deg, #01C9BB, #057ED5)',
                  }}
                >
                  <span className="truncate">Back @{activeBattle.userA?.username || 'Side A'}</span>
                  <span className="text-[10px] opacity-90 shrink-0">(+10 FP)</span>
                </button>
              )}
            </div>
          </div>

          {/* Side B */}
          <div
            className={`p-4 sm:p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-4 shadow-sm ${
              activeBattle.userVote === 'B' ? 'border-[#00ADA5] shadow-lg ring-1 ring-[#00ADA5]/50' : ''
            }`}
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: activeBattle.userVote === 'B' ? '#00ADA5' : 'var(--color-border)',
            }}
          >
            <div className="space-y-3.5">
              {/* Header: Avatar, Name & Follow */}
              <div className="flex items-center justify-between gap-2.5 min-w-0">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  {activeBattle.userB?.avatar ? (
                    <img
                      src={activeBattle.userB.avatar}
                      alt={activeBattle.userB?.username || 'Side B'}
                      className="w-11 h-11 rounded-xl object-cover border-2 border-[#00ADA5] shadow-sm shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-xl bg-[#00ADA5]/10 border-2 border-[#00ADA5] shadow-sm shrink-0 flex items-center justify-center text-[#00ADA5] font-mono font-bold text-base">
                      {(activeBattle.userB?.username || 'B')[0].toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <h3 className="text-sm sm:text-base font-black truncate max-w-[140px] sm:max-w-none" style={{ color: 'var(--color-text-primary)' }}>
                        @{activeBattle.userB?.username || 'Side B'}
                      </h3>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-black bg-[#00ADA5]/10 text-[#00ADA5] dark:text-teal-400 border border-[#00ADA5]/20 shrink-0">
                        L{activeBattle.userB?.level || 1}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono truncate block mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                      {activeBattle.userB?.title || 'Contender'}
                    </span>
                  </div>
                </div>

                {currentUser && activeBattle.userB?.userId && activeBattle.userB?.userId !== currentUser.id && (
                  <button
                    onClick={async (e) => {
                      e.stopPropagation();
                      try {
                        const res = await api.toggleFollowUser(activeBattle.userB.userId);
                        if (res.isFollowing) {
                          currentUser.followingUserIds = [...(currentUser.followingUserIds || []), activeBattle.userB.userId];
                        } else {
                          currentUser.followingUserIds = (currentUser.followingUserIds || []).filter(id => id !== activeBattle.userB.userId);
                        }
                        setSelectedBattleId(activeBattle.id);
                      } catch (err) {
                        console.error('Failed to toggle follow', err);
                      }
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-all cursor-pointer shrink-0 ${
                      currentUser.followingUserIds?.includes(activeBattle.userB?.userId)
                        ? 'border text-neutral-600'
                        : 'text-white shadow-sm'
                    }`}
                    style={currentUser.followingUserIds?.includes(activeBattle.userB?.userId) ? {
                      backgroundColor: 'var(--color-surface-secondary)',
                      borderColor: 'var(--color-border)',
                    } : {
                      background: 'linear-gradient(135deg, #00ADA5, #028AC4)',
                    }}
                  >
                    {currentUser.followingUserIds?.includes(activeBattle.userB?.userId) ? '✓ Following' : '+ Follow'}
                  </button>
                )}
              </div>

              {/* Stance Pill Banner */}
              <div className="px-3.5 py-2.5 rounded-xl bg-[#00ADA5]/10 border border-[#00ADA5]/20 space-y-0.5">
                <span className="text-[9px] uppercase font-mono font-black tracking-wider text-[#00ADA5] dark:text-teal-400 block">
                  SIDE B STANCE
                </span>
                <p className="text-xs font-bold text-[#00ADA5] dark:text-teal-400 leading-snug">
                  {activeBattle.userB?.stance || 'CON'}
                </p>
              </div>

              {/* Opening Statement */}
              <p
                className="text-xs leading-relaxed p-3.5 rounded-xl border italic"
                style={{
                  backgroundColor: 'var(--color-surface-secondary)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                "{activeBattle.userB?.openingStatement || 'Ready to debate the opposing side with facts and counter-evidence.'}"
              </p>
            </div>

            {/* Footer Vote Action & Stats */}
            <div className="pt-3 border-t space-y-2.5" style={{ borderColor: 'var(--color-border)' }}>
              <div className="flex items-center justify-between text-xs font-mono font-bold">
                <span className="text-[#00ADA5] dark:text-teal-400">{pctB}% Captured</span>
                <span style={{ color: 'var(--color-text-muted)' }}>{votesB} Spectator Votes</span>
              </div>
              
              {activeBattle.userB?.userId === currentUser?.id || activeBattle.userB?.username === currentUser?.username ? (
                <div className="w-full py-2 px-3 rounded-xl text-center text-xs font-mono font-bold border" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
                  ⚔️ Your Corner
                </div>
              ) : activeBattle.userA?.userId === currentUser?.id || activeBattle.userA?.username === currentUser?.username ? (
                <div className="w-full py-2 px-3 rounded-xl text-center text-xs font-mono font-bold border" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
                  🛡️ Opponent Corner
                </div>
              ) : (
                <button
                  onClick={() => onVoteBattle(activeBattle.id, 'B')}
                  className="w-full py-2.5 px-3 rounded-xl text-xs font-mono font-black uppercase cursor-pointer transition-all flex items-center justify-center gap-1.5 shadow-sm text-white hover:opacity-95"
                  style={{
                    background: 'linear-gradient(135deg, #01C9BB, #057ED5)',
                  }}
                >
                  <span className="truncate">Back @{activeBattle.userB?.username || 'Side B'}</span>
                  <span className="text-[10px] opacity-90 shrink-0">(+10 FP)</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Live Spectator Reaction & Argument Feed */}
        <div
          className="p-5 rounded-2xl border space-y-3 shadow-sm transition-all"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
          }}
        >
          <span className="text-[10px] font-mono uppercase font-bold tracking-widest block" style={{ color: 'var(--color-text-muted)' }}>
            Spectator Ringside Feed
          </span>

          <div className="space-y-2 max-h-48 overflow-y-auto pr-2 text-xs font-mono">
            {chatMessages.map((m) => (
              <div
                key={m.id}
                className="p-2.5 rounded-xl border flex items-start gap-2"
                style={{
                  backgroundColor: 'var(--color-surface-secondary)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <span className="font-bold text-[#00ADA5] dark:text-teal-400">@{m.user}:</span>
                <span className="flex-1" style={{ color: 'var(--color-text-secondary)' }}>{m.text}</span>
              </div>
            ))}
          </div>

          <form onSubmit={handleSendChat} className="flex gap-2 pt-1">
            <input
              type="text"
              placeholder="Send ringside debate rebuttal..."
              value={chatMsg}
              onChange={(e) => setChatMsg(e.target.value)}
              className="flex-1 border rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#00ADA5]"
              style={{
                backgroundColor: 'var(--color-surface-secondary)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            />
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-white text-xs font-black uppercase tracking-wider transition-colors cursor-pointer shadow-sm hover:opacity-95"
              style={{
                background: 'linear-gradient(135deg, #01C9BB, #057ED5)',
              }}
            >
              Send
            </button>
          </form>
        </div>
      </div>
      )}

      {/* Schedule Battle Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div className="flex items-center gap-2">
                <Swords className="w-5 h-5 text-amber-500" />
                <h3 className="text-sm font-bold text-white font-mono uppercase">
                  CHALLENGE FREAK TO 1v1 BATTLE
                </h3>
              </div>
              <button onClick={() => setShowScheduleModal(false)} className="text-neutral-400 hover:text-white p-1">✕</button>
            </div>

            <form onSubmit={handleScheduleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1 font-mono">
                  BATTLE MOTION / TOPIC *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Remote work vs In-Office productivity"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1 font-mono">
                  CHALLENGE REASONING & TERMS (OPTIONAL)
                </label>
                <textarea
                  rows={2}
                  placeholder="Provide context on why this debate matters and any specific parameters..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-amber-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1 font-mono">
                  OPPONENT USERNAME *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 font-mono text-xs">@</span>
                  <input
                    type="text"
                    required
                    placeholder="e.g. elena_vasquez or marcus_keller"
                    value={opponentUsername}
                    onChange={(e) => setOpponentUsername(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-8 pr-3 py-2.5 text-xs text-white placeholder-neutral-600 font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
                <p className="text-[10px] text-neutral-500 mt-1 font-mono">
                  Challenge any registered freak from the leaderboards.
                </p>
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-xs font-black uppercase font-mono shadow-md cursor-pointer disabled:opacity-50 transition-all"
                >
                  {submitting ? 'SENDING CHALLENGE...' : 'LAUNCH 1v1 BATTLE (+50 FP)'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
