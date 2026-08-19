import React from 'react';
import {
  User,
  DailyMission,
  FreakBattle,
} from '../../types';

interface SidebarRightProps {
  user: User;
  missions: DailyMission[];
  liveBattle?: FreakBattle;
  onClaimMission: (missionId: string) => void;
  setActiveTab: (tab: string) => void;
}

export const SidebarRight: React.FC<SidebarRightProps> = ({
  user,
  missions,
  liveBattle,
  onClaimMission,
  setActiveTab,
}) => {
  return (
    <aside className="w-72 shrink-0 hidden xl:flex flex-col sticky top-16 h-[calc(100vh-64px)] overflow-y-auto p-6 border-l border-neutral-800 bg-[#0A0A0A] gap-8">
      {/* Global Rank */}
      <div>
        <h3 className="text-[10px] uppercase font-bold tracking-[0.2em] text-neutral-500 mb-4 font-sans">
          Global Rank
        </h3>
        <div className="flex items-baseline gap-3 mb-2">
          <div className="text-4xl font-black italic text-white">
            #{user.globalRank.toLocaleString()}
          </div>
          <div className="text-green-500 text-sm font-bold">
            ↑ {user.rankDelta}
          </div>
        </div>
        <div className="text-[10px] text-neutral-600 uppercase font-bold tracking-wider">
          Weekly Movement
        </div>
      </div>

      {/* Daily Challenge / Missions */}
      <div>
        <h3 className="text-[10px] uppercase font-bold tracking-[0.2em] text-neutral-500 mb-4 font-sans">
          Daily Challenge
        </h3>
        <div className="space-y-3">
          {missions.map((m) => (
            <div
              key={m.id}
              className="p-4 border border-amber-900/30 bg-amber-900/10 rounded-xl space-y-2.5"
            >
              <p className="text-sm font-medium text-neutral-200 leading-snug">
                {m.title}
              </p>
              <div className="flex justify-between items-center text-[10px] font-bold text-amber-400 font-mono">
                <span>PROG: {m.progress}/{m.target}</span>
                {m.claimed ? (
                  <span className="text-neutral-500">CLAIMED</span>
                ) : m.isCompleted ? (
                  <button
                    onClick={() => onClaimMission(m.id)}
                    className="px-2.5 py-0.5 rounded-full bg-amber-500 text-black font-black uppercase text-[9px] hover:bg-amber-400 cursor-pointer"
                  >
                    CLAIM +{m.rewardFp} FP
                  </button>
                ) : (
                  <span>+{m.rewardFp} FP</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Rising Freaks */}
      <div>
        <h3 className="text-[10px] uppercase font-bold tracking-[0.2em] text-neutral-500 mb-4 font-sans">
          Rising Freaks
        </h3>
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-neutral-800 border border-neutral-700 overflow-hidden flex items-center justify-center font-bold text-xs text-white">
              R
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-white truncate">@StartupRon</div>
              <div className="text-[10px] text-neutral-500 font-mono">+420 FP Today</div>
            </div>
            <div className="text-[10px] font-bold text-amber-500 font-mono">Lvl 24</div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-neutral-800 border border-neutral-700 overflow-hidden flex items-center justify-center font-bold text-xs text-white">
              M
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-white truncate">@MovieMind</div>
              <div className="text-[10px] text-neutral-500 font-mono">+385 FP Today</div>
            </div>
            <div className="text-[10px] font-bold text-amber-500 font-mono">Lvl 19</div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-neutral-800 border border-neutral-700 overflow-hidden flex items-center justify-center font-bold text-xs text-white">
              T
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-white truncate">@TechSage</div>
              <div className="text-[10px] text-neutral-500 font-mono">+310 FP Today</div>
            </div>
            <div className="text-[10px] font-bold text-amber-500 font-mono">Lvl 19</div>
          </div>
        </div>
      </div>
    </aside>
  );
};
