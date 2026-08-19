import { store } from '../db/store';
import { Community } from '../types/index';
import { XpEngine } from './game/xp.engine';

export class CommunityService {
  public static getAll(): Community[] {
    return Array.from(store.communities.values()).sort((a, b) => b.memberCount - a.memberCount);
  }

  public static getBySlug(slug: string): Community | null {
    return Array.from(store.communities.values()).find(c => c.slug === slug) || null;
  }

  public static getById(id: string): Community | null {
    return store.communities.get(id) || null;
  }

  public static toggleJoin(
    communityId: string,
    userId: string
  ): { community: Community; isJoined: boolean; newFp?: number } {
    const comm = store.communities.get(communityId);
    const user = store.users.get(userId);
    if (!comm || !user) throw new Error('Community or user not found');

    const isJoined = user.followingCommunityIds.includes(communityId);

    if (isJoined) {
      user.followingCommunityIds = user.followingCommunityIds.filter(id => id !== communityId);
      comm.memberCount = Math.max(1, comm.memberCount - 1);
      return { community: comm, isJoined: false };
    } else {
      user.followingCommunityIds.push(communityId);
      comm.memberCount++;
      const xpRes = XpEngine.awardXP(userId, XpEngine.getRuleAmount('JOIN_COMMUNITY'), `Joined ${comm.name} Tribe`, 'COMMUNITY');
      return { community: comm, isJoined: true, newFp: xpRes.newTotalFp };
    }
  }

  public static create(userId: string, data: {
    name: string;
    tagline: string;
    description: string;
    icon: string;
    category: string;
    rules?: string[];
  }): { community: Community; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } } {
    const user = store.users.get(userId);
    if (!user) throw new Error('User not found');

    const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const newComm: Community = {
      id: `comm_${Date.now()}`,
      name: data.name,
      slug: `${slug}-${Math.floor(Math.random() * 1000)}`,
      tagline: data.tagline,
      description: data.description,
      icon: data.icon || '🔥',
      banner: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
      category: data.category || 'General',
      memberCount: 1,
      captainId: user.id,
      monitorIds: [],
      activeDebateCount: 0,
      totalFpGenerated: 0,
      rules: data.rules || ['Be respectful in debates', 'Cite your evidence'],
      createdAt: new Date().toISOString(),
    };

    store.communities.set(newComm.id, newComm);
    user.followingCommunityIds.push(newComm.id);

    const xpResult = XpEngine.awardXP(userId, XpEngine.getRuleAmount('CREATE_COMMUNITY'), `Founded ${newComm.name} Tribe`, 'COMMUNITY');
    return { community: newComm, xpResult };
  }
}
