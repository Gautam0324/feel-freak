import React, { useState } from 'react';
import { Community, User } from '../../types';
import { Users, Plus, Check } from 'lucide-react';

interface CommunitiesViewProps {
  communities: Community[];
  currentUser: User;
  onSelectCommunity: (slug: string) => void;
  onToggleJoin: (communityId: string) => void;
  onOpenCreate: () => void;
}

export const CommunitiesView: React.FC<CommunitiesViewProps> = ({
  communities,
  currentUser,
  onSelectCommunity,
  onToggleJoin,
  onOpenCreate,
}) => {
  const [search, setSearch] = useState('');

  const filtered = communities.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6 pb-16">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] uppercase tracking-[0.2em] text-amber-500 font-bold font-sans">
              Tribes & Collectives
            </span>
          </div>
          <h1 className="text-3xl font-black italic uppercase tracking-tighter text-white">
            Explore Communities
          </h1>
          <p className="text-xs text-neutral-400 mt-1 max-w-xl">
            Join opinion tribes aligned with your worldview, elect Captains, and govern debate policy.
          </p>
        </div>

        <button
          onClick={onOpenCreate}
          className="bg-white text-black hover:bg-amber-500 px-6 py-2 rounded-full font-black uppercase text-xs transition-colors cursor-pointer"
        >
          + Found Tribe (+100 FP)
        </button>
      </div>

      {/* Tribe Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((comm: any) => {
          const isJoined = Boolean(
            currentUser?.followingCommunityIds?.includes(comm.id) || comm.isJoined
          );
          return (
            <div
              key={comm.id}
              className="p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800 hover:border-neutral-700 transition-all space-y-4 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-neutral-950 border border-neutral-800 flex items-center justify-center text-2xl">
                    {comm.icon}
                  </div>
                  <button
                    onClick={() => onToggleJoin(comm.id)}
                    className={`px-3 py-1 rounded-full text-xs font-mono font-bold uppercase transition-colors cursor-pointer ${
                      isJoined
                        ? 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                        : 'bg-white text-black hover:bg-amber-500'
                    }`}
                  >
                    {isJoined ? 'Joined' : 'Join'}
                  </button>
                </div>

                <div
                  onClick={() => onSelectCommunity(comm.slug)}
                  className="cursor-pointer group mt-4"
                >
                  <h3 className="text-lg font-bold text-neutral-100 group-hover:text-amber-400 transition-colors">
                    {comm.name}
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1 line-clamp-2 leading-relaxed">
                    {comm.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-neutral-800/80 text-xs font-mono text-neutral-400">
                <span>{comm.memberCount.toLocaleString()} Freaks</span>
                <span>{comm.activeDebateCount ?? comm.activeDebatesCount ?? 0} Debates</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
