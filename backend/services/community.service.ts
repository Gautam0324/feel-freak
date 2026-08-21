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

    let isNowJoined = false;
    let newFp: number | undefined;

    if (isJoined) {
      user.followingCommunityIds = user.followingCommunityIds.filter(id => id !== communityId);
      comm.memberCount = Math.max(1, comm.memberCount - 1);
      isNowJoined = false;
    } else {
      user.followingCommunityIds.push(communityId);
      comm.memberCount++;
      const xpRes = XpEngine.awardXP(userId, XpEngine.getRuleAmount('JOIN_COMMUNITY'), `Joined ${comm.name} Tribe`, 'COMMUNITY');
      isNowJoined = true;
      newFp = xpRes.newTotalFp;
    }

    // Persist to MySQL
    import('../db/mysql').then(({ pool }) => {
      pool.query(
        'UPDATE users SET following_community_ids = ?, fp = ? WHERE id = ?',
        [JSON.stringify(user.followingCommunityIds), user.fp, user.id]
      ).catch(e => console.warn('User following_community_ids DB update error:', e.message));

      pool.query(
        'UPDATE communities SET member_count = ? WHERE id = ?',
        [comm.memberCount, comm.id]
      ).catch(e => console.warn('Community member_count DB update error:', e.message));
    });

    return { community: comm, isJoined: isNowJoined, newFp };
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

    // Persist newly created tribe to MySQL
    import('../db/mysql').then(({ pool }) => {
      pool.query(
        `INSERT INTO communities (id, name, slug, tagline, description, icon, banner, category, member_count, captain_id, monitor_ids, active_debate_count, total_fp_generated, rules, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, '[]', 0, 0, ?, ?)`,
        [
          newComm.id,
          newComm.name,
          newComm.slug,
          newComm.tagline,
          newComm.description,
          newComm.icon,
          newComm.banner,
          newComm.category,
          newComm.captainId,
          JSON.stringify(newComm.rules),
          newComm.createdAt,
        ]
      ).catch(e => console.warn('Community MySQL insert error:', e.message));

      pool.query(
        'UPDATE users SET following_community_ids = ? WHERE id = ?',
        [JSON.stringify(user.followingCommunityIds), user.id]
      ).catch(e => console.warn('User following_community_ids update error:', e.message));
    });

    const xpResult = XpEngine.awardXP(userId, XpEngine.getRuleAmount('CREATE_COMMUNITY'), `Founded ${newComm.name} Tribe`, 'COMMUNITY');
    return { community: newComm, xpResult };
  }
}
