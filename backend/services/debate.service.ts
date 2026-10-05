import { store } from '../db/store';
import { pool } from '../db/mysql';
import { Debate, DebateArgument, ArgumentReply } from '../types/index';
import { XpEngine } from './game/xp.engine';
import { ReputationEngine } from './game/reputation.engine';
import { AchievementEngine } from './game/achievement.engine';
import { slugify } from '../utils/slugify';

export class DebateService {
  public static async getAllDebates(category?: string, status?: string): Promise<Debate[]> {
    await store.ensureLoaded();

    // Fast in-memory resolution (sub-10ms response)
    let list = Array.from(store.debates.values());
    if (category && category !== 'All') {
      list = list.filter(d => d.category?.toLowerCase().includes(category.toLowerCase()));
    }
    if (status && status !== 'ALL') {
      list = list.filter(d => d.status === status);
    }

    if (list.length > 0) {
      return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    try {
      let query = 'SELECT * FROM debates';
      const conditions: string[] = [];
      const params: any[] = [];

      if (category && category !== 'All') {
        conditions.push('category LIKE ?');
        params.push(`%${category}%`);
      }
      if (status && status !== 'ALL') {
        conditions.push('status = ?');
        params.push(status);
      }

      if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
      }
      query += ' ORDER BY created_timestamp DESC LIMIT 100';

      const [rows] = await pool.query<any[]>(query, params);
      list = rows.map(d => ({
        id: d.id,
        slug: d.slug || slugify(d.title, d.id),
        title: d.title,
        description: d.description,
        communityId: d.community_id,
        communityName: d.community_name,
        communityIcon: d.community_icon,
        authorId: d.author_id,
        authorUsername: d.author_username,
        authorAvatar: d.author_avatar,
        authorRole: d.author_role,
        category: d.category,
        sideA: d.side_a,
        sideB: d.side_b,
        votesA: d.votes_a || 0,
        votesB: d.votes_b || 0,
        totalVotes: (d.votes_a || 0) + (d.votes_b || 0),
        commentsCount: d.comments_count || 0,
        fpReward: d.fp_reward || 50,
        status: d.status,
        endsAt: d.ends_at,
        isFeatured: Boolean(d.is_featured),
        tags: typeof d.tags === 'string' ? JSON.parse(d.tags || '[]') : (d.tags || []),
        reactions: typeof d.reactions === 'string' ? JSON.parse(d.reactions || '{}') : (d.reactions || { LIKE: 0, LOVE: 0, FIRE: 0, MIND_BLOWN: 0, LAUGH: 0, INSIGHTFUL: 0 }),
        createdAt: d.created_at || new Date().toISOString(),
      }));

      // Keep in-memory store in sync
      for (const deb of list) {
        store.debates.set(deb.id, deb);
      }

      return list;
    } catch (e) {
      return list;
    }
  }

  public static async getAllDebatesForUser(userId?: string, category?: string, status?: string): Promise<Debate[]> {
    let list = await this.getAllDebates(category, status);
    if (!userId) {
      return list.map(d => ({ ...d, userVote: undefined, userReaction: undefined }));
    }

    // Retrieve user preferences and followed tribes
    const user = store.users.get(userId);
    const followingTribes = new Set<string>((user?.followingCommunityIds || []).map(id => id.toLowerCase()));
    const userInterests = Object.keys(user?.interests || {}).map(k => k.toLowerCase());

    // If user has chosen specific tribes and no explicit category filter was queried,
    // filter to their chosen tribes/categories (with fallback to trending if empty)
    if ((followingTribes.size > 0 || userInterests.length > 0) && (!category || category === 'All')) {
      const userTribeDebates = list.filter(d => {
        const commId = (d.communityId || '').toLowerCase();
        const cat = (d.category || '').toLowerCase();
        return followingTribes.has(commId) || userInterests.some(interest => cat.includes(interest));
      });

      if (userTribeDebates.length > 0) {
        list = userTribeDebates;
      }
    }

    try {
      const [rows] = await pool.query<any[]>(
        'SELECT target_id, target_type, action_value FROM user_interactions WHERE user_id = ? AND target_type IN (?, ?)',
        [userId, 'DEBATE_VOTE', 'DEBATE_REACTION']
      );
      const voteMap = new Map<string, 'A' | 'B'>();
      const reactionMap = new Map<string, any>();
      for (const r of rows) {
        if (r.target_type === 'DEBATE_VOTE') {
          voteMap.set(r.target_id, r.action_value as 'A' | 'B');
        } else if (r.target_type === 'DEBATE_REACTION') {
          reactionMap.set(r.target_id, r.action_value);
        }
      }

      return list.map(d => ({
        ...d,
        userVote: voteMap.get(d.id),
        userReaction: reactionMap.get(d.id),
      }));
    } catch (e) {
      return list;
    }
  }

  public static async getDebateById(idOrSlug: string): Promise<{ debate: Debate; arguments: DebateArgument[] } | null> {
    let debate = store.debates.get(idOrSlug);
    if (!debate) {
      debate = Array.from(store.debates.values()).find(d => d.slug === idOrSlug || d.id === idOrSlug);
    }
    if (!debate) {
      try {
        const [rows] = await pool.query<any[]>(
          'SELECT * FROM debates WHERE id = ? OR slug = ? LIMIT 1',
          [idOrSlug, idOrSlug]
        );
        if (rows && rows.length > 0) {
          const d = rows[0];
          debate = {
            id: d.id,
            slug: d.slug || slugify(d.title, d.id),
            title: d.title,
            description: d.description,
            imageUrl: d.image_url,
            communityId: d.community_id,
            communityName: d.community_name,
            communityIcon: d.community_icon,
            authorId: d.author_id,
            authorUsername: d.author_username,
            authorAvatar: d.author_avatar,
            authorRole: d.author_role,
            category: d.category,
            sideA: d.side_a,
            sideB: d.side_b,
            votesA: d.votes_a || 0,
            votesB: d.votes_b || 0,
            totalVotes: (d.votes_a || 0) + (d.votes_b || 0),
            commentsCount: d.comments_count || 0,
            fpReward: d.fp_reward || 50,
            status: d.status,
            endsAt: d.ends_at,
            createdAt: d.created_at || new Date().toISOString(),
          };
          store.debates.set(debate.id, debate);
        }
      } catch (e) {}
    }
    if (!debate) return null;
    const args = store.debateArguments.get(debate.id) || [];
    return { debate, arguments: args };
  }

  public static async voteDebate(
    debateId: string,
    userId: string,
    side: 'A' | 'B'
  ): Promise<{ debate: Debate; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } }> {
    const debate = store.debates.get(debateId);
    if (!debate) throw new Error('Debate not found');

    // Creator / Author cannot vote on their own debate
    if (debate.authorId === userId) {
      throw new Error('You cannot vote on your own debate.');
    }

    // Check if user has already voted on this debate in the database
    const [existingVotes] = await pool.query<any[]>(
      'SELECT action_value FROM user_interactions WHERE user_id = ? AND target_type = ? AND target_id = ?',
      [userId, 'DEBATE_VOTE', debateId]
    );

    const previousVote = existingVotes.length > 0 ? (existingVotes[0].action_value as 'A' | 'B') : null;

    if (previousVote === side) {
      return {
        debate: { ...debate, userVote: previousVote },
        xpResult: { fpAwarded: 0, newTotalFp: store.users.get(userId)?.fp || 0, levelUp: false },
      };
    }

    const isFirstTimeVote = !previousVote;

    // Retract previous side vote if switching opinion
    if (previousVote) {
      if (previousVote === 'A' && debate.votesA > 0) debate.votesA--;
      else if (previousVote === 'B' && debate.votesB > 0) debate.votesB--;
    } else {
      debate.totalVotes++;
    }

    if (side === 'A') debate.votesA++;
    else debate.votesB++;
    debate.userVote = side;

    let xpResult = { fpAwarded: 0, newTotalFp: store.users.get(userId)?.fp || 0, levelUp: false };

    // Persist debate vote count & user_interaction directly to MySQL
    try {
      await pool.query(
        'UPDATE debates SET votes_a = ?, votes_b = ?, total_votes = ? WHERE id = ?',
        [debate.votesA, debate.votesB, debate.totalVotes, debate.id]
      );

      await pool.query(
        `INSERT INTO user_interactions (id, user_id, target_type, target_id, action_value)
         VALUES (?, ?, 'DEBATE_VOTE', ?, ?)
         ON DUPLICATE KEY UPDATE action_value = VALUES(action_value)`,
        [`vote_${debate.id}_${userId}`, userId, debate.id, side]
      );
    } catch (e: any) {
      console.error('[DB Error] Failed to persist debate vote:', e.message);
    }

    // Award FP only on the first vote (changing vote updates the DB without re-awarding free FP)
    if (isFirstTimeVote) {
      xpResult = XpEngine.awardXP(userId, XpEngine.getRuleAmount('VOTE_DEBATE'), `Voted on debate: ${debate.title.slice(0, 30)}...`, 'DEBATE');
      ReputationEngine.adjustReputation(userId, 5);

      // Update mission progress
      const missions = store.dailyMissions.get(userId) || [];
      const voteMission = missions.find(m => m.type === 'VOTE_DEBATE');
      if (voteMission && !voteMission.isCompleted) {
        voteMission.progress = Math.min(voteMission.target, voteMission.progress + 1);
        if (voteMission.progress >= voteMission.target) {
          voteMission.isCompleted = true;
        }
      }
    }

    return { debate, xpResult };
  }

  public static addArgument(
    debateId: string,
    userId: string,
    side: 'PRO' | 'CON',
    content: string,
    bypassVoteCheck: boolean = false
  ): { argument: DebateArgument; debate: Debate; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } } {
    const debate = store.debates.get(debateId);
    const user = store.users.get(userId);
    if (!debate || !user) throw new Error('Debate or user not found');

    const isAuthor = debate.authorId === user.id || debate.authorUsername === user.username;

    if (!isAuthor && !bypassVoteCheck) {
      if (!debate.userVote) {
        throw new Error('You must vote on this debate before submitting an argument');
      }

      const expectedSide = debate.userVote === 'A' ? 'PRO' : 'CON';
      if (side !== expectedSide) {
        throw new Error(`You can only submit arguments for your voted side (${expectedSide === 'PRO' ? debate.sideA : debate.sideB})`);
      }
    }

    const newArg: DebateArgument = {
      id: `arg_${Date.now()}`,
      debateId,
      authorId: user.id,
      authorUsername: user.username,
      authorAvatar: user.avatar,
      authorRole: user.role,
      side,
      content,
      upvotes: 1,
      downvotes: 0,
      createdAt: new Date().toISOString(),
    };

    const currentArgs = store.debateArguments.get(debateId) || [];
    currentArgs.unshift(newArg);
    store.debateArguments.set(debateId, currentArgs);

    debate.commentsCount++;
    user.stats.debatesParticipated++;

    if (side === 'PRO' && !debate.topArgumentA) {
      debate.topArgumentA = newArg;
    } else if (side === 'CON' && !debate.topArgumentB) {
      debate.topArgumentB = newArg;
    }

    // Persist argument and update debate comments count in MySQL
    import('../db/mysql').then(({ pool }) => {
      pool.query(
        `INSERT INTO debate_arguments (id, debate_id, author_id, author_username, author_avatar, author_role, side, content, upvotes, downvotes, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          newArg.id,
          newArg.debateId,
          newArg.authorId,
          newArg.authorUsername,
          newArg.authorAvatar,
          newArg.authorRole,
          newArg.side,
          newArg.content,
          newArg.upvotes,
          newArg.downvotes,
          newArg.createdAt,
        ]
      ).catch(e => console.warn('Debate argument DB insert error:', e.message));

      pool.query(
        'UPDATE debates SET comments_count = ? WHERE id = ?',
        [debate.commentsCount, debate.id]
      ).catch(e => console.warn('Debate comments_count DB update error:', e.message));
    });

    const xpResult = XpEngine.awardXP(userId, XpEngine.getRuleAmount('POST_ARGUMENT'), `Posted argument in ${debate.title.slice(0, 30)}...`, 'DEBATE');
    ReputationEngine.adjustReputation(userId, 15);

    return { argument: newArg, debate, xpResult };
  }

  public static upvoteArgument(
    debateId: string,
    argumentId: string,
    voterUserId: string
  ): { argument: DebateArgument; xpAwarded: number } {
    const args = store.debateArguments.get(debateId) || [];
    const target = args.find(a => a.id === argumentId);
    if (!target) throw new Error('Argument not found');

    if (!target.upvotedUserIds) {
      target.upvotedUserIds = [];
    }

    const hasUpvoted = target.upvotedUserIds.includes(voterUserId);

    if (hasUpvoted) {
      // Toggle unlike (remove upvote, 0 extra XP)
      target.upvotedUserIds = target.upvotedUserIds.filter(id => id !== voterUserId);
      target.upvotes = Math.max(0, target.upvotes - 1);

      import('../db/mysql').then(({ pool }) => {
        pool.query('UPDATE debate_arguments SET upvotes = ? WHERE id = ?', [target.upvotes, target.id])
          .catch(e => console.warn('Argument upvote decrement DB error:', e.message));
        pool.query("DELETE FROM user_interactions WHERE user_id = ? AND target_type = 'ARGUMENT_VOTE' AND target_id = ?", [voterUserId, target.id])
          .catch(e => console.warn('User interaction delete DB error:', e.message));
      });

      return { argument: target, xpAwarded: 0 };
    }

    // First time upvote by this user
    target.upvotedUserIds.push(voterUserId);
    target.upvotes++;

    import('../db/mysql').then(({ pool }) => {
      pool.query('UPDATE debate_arguments SET upvotes = ? WHERE id = ?', [target.upvotes, target.id])
        .catch(e => console.warn('Argument upvote increment DB error:', e.message));
      pool.query(
        `INSERT INTO user_interactions (id, user_id, target_type, target_id, action_value)
         VALUES (?, ?, 'ARGUMENT_VOTE', ?, 'UP')
         ON DUPLICATE KEY UPDATE action_value = 'UP'`,
        [`arg_upvote_${target.id}_${voterUserId}`, voterUserId, target.id]
      ).catch(e => console.warn('User interaction DB error:', e.message));
    });

    // Reward the author (+2 FP)
    XpEngine.awardXP(target.authorId, XpEngine.getRuleAmount('UPVOTE_ARGUMENT'), 'Received argument upvote', 'DEBATE');
    const author = store.users.get(target.authorId);
    if (author) {
      author.stats.upvotesReceived++;
      AchievementEngine.checkAndAward(target.authorId, 'UPVOTE');
    }

    return { argument: target, xpAwarded: 2 };
  }

  public static async replyToArgument(
    debateId: string,
    argumentId: string,
    userId: string,
    text: string
  ): Promise<{ reply: ArgumentReply; argument: DebateArgument; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } }> {
    const args = store.debateArguments.get(debateId) || [];
    const target = args.find(a => a.id === argumentId);
    const user = store.users.get(userId);
    if (!target || !user) throw new Error('Argument or user not found');

    const newReply: ArgumentReply = {
      id: `rep_${Date.now()}`,
      authorId: user.id,
      authorUsername: user.username,
      authorAvatar: user.avatar,
      text,
      createdAt: new Date().toISOString(),
    };

    if (!target.replies) {
      target.replies = [];
    }
    target.replies.push(newReply);

    // Persist to MySQL debate_arguments.replies JSON column and comments table
    try {
      await pool.query(
        'UPDATE debate_arguments SET replies = ? WHERE id = ?',
        [JSON.stringify(target.replies), target.id]
      );

      await pool.query(
        `INSERT INTO comments (id, target_type, target_id, author_id, author_username, author_avatar, author_role, author_level, content, reply_to_id, created_at)
         VALUES (?, 'DEBATE', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          newReply.id,
          debateId,
          user.id,
          user.username,
          user.avatar,
          user.role,
          user.level,
          text,
          argumentId,
          newReply.createdAt,
        ]
      );
    } catch (e: any) {
      console.error('[DB Error] Failed to persist debate argument reply:', e.message);
    }

    const xpResult = XpEngine.awardXP(userId, 5, `Replied to debate argument`, 'DEBATE');
    ReputationEngine.adjustReputation(userId, 2);

    return { reply: newReply, argument: target, xpResult };
  }

  public static createDebate(userId: string, data: {
    title: string;
    description: string;
    communityId: string;
    sideA: string;
    sideB: string;
    category: string;
    imageUrl?: string;
  }): { debate: Debate; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } } {
    const user = store.users.get(userId);
    const comm = store.communities.get(data.communityId);
    if (!user || !comm) throw new Error('User or community not found');

    const newDebate: Debate = {
      id: `deb_${Date.now()}`,
      slug: slugify(data.title, `deb_${Date.now()}`),
      title: data.title,
      description: data.description,
      imageUrl: data.imageUrl,
      communityId: comm.id,
      communityName: comm.name,
      communityIcon: comm.icon,
      authorId: user.id,
      authorUsername: user.username,
      authorAvatar: user.avatar,
      authorRole: user.role,
      sideA: data.sideA,
      sideB: data.sideB,
      votesA: 0,
      votesB: 0,
      totalVotes: 0,
      status: 'ACTIVE',
      commentsCount: 0,
      createdAt: new Date().toISOString(),
      endsAt: new Date(Date.now() + 14 * 86400000).toISOString(),
      fpReward: 150,
      category: data.category || comm.category,
    };

    store.debates.set(newDebate.id, newDebate);
    comm.activeDebateCount++;

    // Persist to MySQL
    import('../db/mysql').then(({ pool }) => {
      pool.query(
        `INSERT INTO debates (id, slug, title, description, image_url, community_id, community_name, community_icon, author_id, author_username, author_avatar, author_role, side_a, side_b, category, created_at, ends_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          newDebate.id,
          newDebate.slug,
          newDebate.title,
          newDebate.description,
          newDebate.imageUrl || null,
          newDebate.communityId,
          newDebate.communityName,
          newDebate.communityIcon,
          newDebate.authorId,
          newDebate.authorUsername,
          newDebate.authorAvatar,
          newDebate.authorRole,
          newDebate.sideA,
          newDebate.sideB,
          newDebate.category,
          newDebate.createdAt,
          newDebate.endsAt,
        ]
      ).catch(err => console.warn('Debate MySQL insert error:', err.message));
    });

    const xpResult = XpEngine.awardXP(userId, XpEngine.getRuleAmount('CREATE_DEBATE'), `Hosted debate: ${data.title.slice(0, 30)}...`, 'DEBATE');

    // Trigger instant real-time bot responses & debate threads on user's new debate
    setTimeout(() => {
      import('./automater.service').then(({ AutomaterService }) => {
        AutomaterService.triggerBotEngagementOnUserDebate(newDebate.id).catch(err =>
          console.warn('[Automater Debate Engagement Warning]', err.message)
        );
      }).catch(() => {});
    }, 2500);

    return { debate: newDebate, xpResult };
  }

  public static deleteDebate(userId: string, debateId: string): boolean {
    const user = store.users.get(userId);
    const debate = store.debates.get(debateId);
    if (!debate) throw new Error('Debate not found');
    if (debate.authorId !== userId && user?.role !== 'ADMIN') {
      throw new Error('Unauthorized to delete this debate');
    }

    store.debates.delete(debateId);

    // Persist delete to MySQL
    import('../db/mysql').then(({ pool }) => {
      pool.query('DELETE FROM debates WHERE id = ?', [debateId]).catch(err => console.warn('Debate delete DB error:', err.message));
      pool.query('DELETE FROM debate_arguments WHERE debate_id = ?', [debateId]).catch(err => console.warn('Debate arguments delete DB error:', err.message));
    });

    return true;
  }
}
