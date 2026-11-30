import { store } from '../db/store';
import { pool } from '../db/mysql';
import { Question } from '../types/index';
import { XpEngine } from './game/xp.engine';
import { ReputationEngine } from './game/reputation.engine';
import { slugify } from '../utils/slugify';

export class QuestionService {
  public static async getAllQuestions(category?: string): Promise<Question[]> {
    await store.ensureLoaded();
    
    // Fast in-memory resolution (sub-10ms response)
    let list = Array.from(store.questions.values());
    if (category && category !== 'All') {
      list = list.filter(q => q.category?.toLowerCase().includes(category.toLowerCase()));
    }

    if (list.length > 0) {
      return list.sort((a, b) => {
        const tA = new Date(a.createdAt).getTime() || 0;
        const tB = new Date(b.createdAt).getTime() || 0;
        return tB - tA;
      });
    }

    try {
      let query = 'SELECT * FROM questions ORDER BY created_timestamp DESC LIMIT 300';
      const params: any[] = [];
      if (category && category !== 'All') {
        query = 'SELECT * FROM questions WHERE category LIKE ? ORDER BY created_timestamp DESC LIMIT 300';
        params.push(`%${category}%`);
      }
      const [rows] = await pool.query<any[]>(query, params);
      
      list = rows.map(q => ({
        id: q.id,
        slug: q.slug || slugify(q.title, q.id),
        title: q.title,
        description: q.description,
        communityId: q.community_id,
        communityName: q.community_name,
        communityIcon: q.community_icon,
        authorId: q.author_id,
        authorUsername: q.author_username,
        authorAvatar: q.author_avatar,
        authorRole: q.author_role,
        category: q.category,
        votesYes: q.votes_yes || 0,
        votesNo: q.votes_no || 0,
        totalVotes: q.total_votes || 0,
        commentsCount: q.comments_count || 0,
        isDailyGlobal: Boolean(q.is_daily_global),
        isDailyCommunity: Boolean(q.is_daily_community),
        tags: typeof q.tags === 'string' ? JSON.parse(q.tags || '[]') : (q.tags || []),
        options: typeof q.options === 'string' ? JSON.parse(q.options || '[]') : (q.options || undefined),
        reactions: typeof q.reactions === 'string' ? JSON.parse(q.reactions || '{}') : (q.reactions || { LIKE: 0, LOVE: 0, FIRE: 0, MIND_BLOWN: 0, LAUGH: 0, INSIGHTFUL: 0 }),
        imageUrl: q.image_url || undefined,
        createdAt: q.created_at || (q.created_timestamp ? new Date(q.created_timestamp).toISOString() : new Date().toISOString()),
      }));

      // Update in-memory cache
      for (const q of list) {
        store.questions.set(q.id, q);
      }

      return list;
    } catch (e) {
      return list;
    }
  }

  public static async getAllQuestionsForUser(userId?: string, category?: string): Promise<Question[]> {
    let list = await this.getAllQuestions(category);
    if (!userId) {
      return list.map(q => ({ ...q, userVote: undefined, userOptionId: undefined, userReaction: undefined }));
    }

    // Retrieve user preferences and followed tribes
    const user = store.users.get(userId);
    const followingTribes = new Set<string>((user?.followingCommunityIds || []).map(id => id.toLowerCase()));
    const userInterests = Object.keys(user?.interests || {}).map(k => k.toLowerCase());

    // Prioritize user's followed tribes/interests while always keeping user's own questions visible
    if ((followingTribes.size > 0 || userInterests.length > 0) && (!category || category === 'All')) {
      const userTribeQuestions = list.filter(q => {
        // Always include questions authored by this user
        if (q.authorId === userId || q.authorUsername?.toLowerCase() === user?.username?.toLowerCase()) {
          return true;
        }
        const commId = (q.communityId || '').toLowerCase();
        const cat = (q.category || '').toLowerCase();
        return followingTribes.has(commId) || userInterests.some(interest => cat.includes(interest));
      });

      if (userTribeQuestions.length > 0) {
        list = userTribeQuestions;
      }
    }

    try {
      const [rows] = await pool.query<any[]>(
        'SELECT target_id, target_type, action_value FROM user_interactions WHERE user_id = ? AND target_type IN (?, ?)',
        [userId, 'QUESTION_VOTE', 'QUESTION_REACTION']
      );
      const voteMap = new Map<string, string>();
      const reactionMap = new Map<string, any>();
      for (const r of rows) {
        if (r.target_type === 'QUESTION_VOTE') {
          voteMap.set(r.target_id, r.action_value);
        } else if (r.target_type === 'QUESTION_REACTION') {
          reactionMap.set(r.target_id, r.action_value);
        }
      }

      return list.map(q => {
        const userVote = voteMap.get(q.id);
        return {
          ...q,
          userVote: userVote as any,
          userOptionId: userVote,
          userReaction: reactionMap.get(q.id),
        };
      });
    } catch (e) {
      return list;
    }
  }

  public static getDailyGlobal(): Question | undefined {
    return Array.from(store.questions.values()).find(q => q.isDailyGlobal);
  }

  public static async voteQuestion(
    questionId: string,
    userId: string,
    vote: 'YES' | 'NO' | string
  ): Promise<{ question: Question; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } }> {
    let conn;
    try {
      conn = await pool.getConnection();
      await conn.beginTransaction();

      // 1. Lock question row for authoritative state & counters
      const [questionRows]: any = await conn.query(
        'SELECT * FROM questions WHERE id = ? FOR UPDATE',
        [questionId]
      );

      if (!questionRows || questionRows.length === 0) {
        await conn.rollback();
        throw new Error('Question not found');
      }

      const dbQuestion = questionRows[0];

      // Block creator self-voting
      if (dbQuestion.author_id === userId) {
        await conn.rollback();
        throw new Error('You cannot vote on your own question.');
      }

      // 2. Lock user interaction row
      const [existingVotes]: any = await conn.query(
        'SELECT action_value FROM user_interactions WHERE user_id = ? AND target_type = ? AND target_id = ? FOR UPDATE',
        [userId, 'QUESTION_VOTE', questionId]
      );

      const previousVote = existingVotes.length > 0 ? existingVotes[0].action_value : null;

      // Idempotent exit if voting identical option
      if (previousVote === vote) {
        await conn.rollback();
        const cached = store.questions.get(questionId);
        return {
          question: { ...(cached || dbQuestion), userVote: previousVote, userOptionId: previousVote },
          xpResult: { fpAwarded: 0, newTotalFp: store.users.get(userId)?.fp || 0, levelUp: false },
        };
      }

      const isFirstTimeVote = !previousVote;
      let totalVotes = Number(dbQuestion.total_votes || 0);
      let votesYes = Number(dbQuestion.votes_yes || 0);
      let votesNo = Number(dbQuestion.votes_no || 0);
      let options: any[] = typeof dbQuestion.options === 'string' ? JSON.parse(dbQuestion.options || '[]') : (dbQuestion.options || []);

      if (options && options.length > 0) {
        if (previousVote) {
          const prevOpt = options.find((o: any) => o.id === previousVote || o.text === previousVote);
          if (prevOpt && prevOpt.votes > 0) prevOpt.votes--;
        } else {
          totalVotes++;
        }

        const selectedOpt = options.find((o: any) => o.id === vote || o.text === vote);
        if (selectedOpt) {
          selectedOpt.votes = (selectedOpt.votes || 0) + 1;
        }
      } else {
        if (previousVote) {
          if (previousVote === 'YES' && votesYes > 0) votesYes--;
          else if (previousVote === 'NO' && votesNo > 0) votesNo--;
        } else {
          totalVotes++;
        }

        if (vote === 'YES') votesYes++;
        else if (vote === 'NO') votesNo++;
      }

      // 3. Atomically update questions table
      await conn.query(
        'UPDATE questions SET votes_yes = ?, votes_no = ?, total_votes = ?, options = ? WHERE id = ?',
        [votesYes, votesNo, totalVotes, JSON.stringify(options), questionId]
      );

      // 4. Atomically insert or update interaction
      await conn.query(
        `INSERT INTO user_interactions (id, user_id, target_type, target_id, action_value)
         VALUES (?, ?, 'QUESTION_VOTE', ?, ?)
         ON DUPLICATE KEY UPDATE action_value = VALUES(action_value)`,
        [`qvote_${questionId}_${userId}`, userId, questionId, vote]
      );

      // 5. If first-time vote, insert durable reward event in the SAME transaction
      if (isFirstTimeVote) {
        const { OutboxService } = await import('./outbox.service');
        const idempotencyKey = `fp_qvote_${questionId}_${userId}`;
        await OutboxService.insertRewardEvent(conn, {
          eventKey: idempotencyKey,
          eventType: 'VOTE_QUESTION',
          userId,
          sourceType: 'QUESTION',
          sourceId: questionId,
          rewardAmount: XpEngine.getRuleAmount('VOTE_QUESTION'),
          payload: { title: dbQuestion.title, vote },
        });
      }

      await conn.commit();

      // 6. Sync in-memory store
      const cached = store.questions.get(questionId);
      if (cached) {
        cached.votesYes = votesYes;
        cached.votesNo = votesNo;
        cached.totalVotes = totalVotes;
        cached.options = options;
        cached.userVote = vote as any;
        cached.userOptionId = vote;
      }

      let xpResult = { fpAwarded: 0, newTotalFp: store.users.get(userId)?.fp || 0, levelUp: false };

      // 7. Award initial voting FP with idempotency key
      if (isFirstTimeVote) {
        const idempotencyKey = `fp_qvote_${questionId}_${userId}`;
        try {
          xpResult = await XpEngine.awardXP(
            userId,
            XpEngine.getRuleAmount('VOTE_QUESTION'),
            `Voted on question: ${dbQuestion.title.slice(0, 30)}...`,
            'QUESTION',
            idempotencyKey
          );
        } catch (e: any) {
          console.warn('[Question Vote Outbox Immediate Sync]:', e.message);
        }

        ReputationEngine.adjustReputation(userId, 2);
      }

      const returnQuestion: Question = cached || {
        id: dbQuestion.id,
        title: dbQuestion.title,
        description: dbQuestion.description,
        communityId: dbQuestion.community_id,
        communityName: dbQuestion.community_name,
        communityIcon: dbQuestion.community_icon,
        authorId: dbQuestion.author_id,
        authorUsername: dbQuestion.author_username,
        authorAvatar: dbQuestion.author_avatar,
        authorRole: dbQuestion.author_role,
        category: dbQuestion.category,
        votesYes,
        votesNo,
        totalVotes,
        options,
        userVote: vote as any,
        userOptionId: vote,
        commentsCount: dbQuestion.comments_count || 0,
        createdAt: dbQuestion.created_at,
        tags: [],
      };

      return { question: returnQuestion, xpResult };
    } catch (err: any) {
      if (conn) await conn.rollback();
      throw err;
    } finally {
      if (conn) conn.release();
    }
  }

  public static async createQuestion(userId: string, data: {
    title: string;
    description?: string;
    communityId: string;
    category: string;
    tags?: string[];
    imageUrl?: string;
    options?: string[] | { id: string; text: string; votes: number }[];
  }): Promise<{ question: Question; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } }> {
    const user = store.users.get(userId);
    const comm = store.communities.get(data.communityId);
    if (!user || !comm) throw new Error('User or community not found');

    let parsedOptions: { id: string; text: string; votes: number }[] | undefined = undefined;
    if (data.options && Array.isArray(data.options) && data.options.length > 0) {
      parsedOptions = data.options
        .map((opt, idx) => {
          if (typeof opt === 'string') {
            const text = opt.trim();
            if (!text) return null;
            return { id: `opt_${idx + 1}`, text, votes: 0 };
          } else if (opt && typeof opt === 'object' && opt.text) {
            return { id: opt.id || `opt_${idx + 1}`, text: opt.text.trim(), votes: opt.votes || 0 };
          }
          return null;
        })
        .filter(Boolean) as { id: string; text: string; votes: number }[];
    }

    const newQ: Question = {
      id: `q_${Date.now()}`,
      title: data.title,
      slug: slugify(data.title, `q_${Date.now()}`),
      description: data.description,
      imageUrl: data.imageUrl,
      communityId: comm.id,
      communityName: comm.name,
      communityIcon: comm.icon,
      authorId: user.id,
      authorUsername: user.username,
      authorAvatar: user.avatar,
      authorRole: user.role,
      category: data.category || comm.category,
      votesYes: 0,
      votesNo: 0,
      totalVotes: 0,
      options: parsedOptions,
      commentsCount: 0,
      createdAt: new Date().toISOString(),
      tags: data.tags || [comm.category],
    };

    store.questions.set(newQ.id, newQ);
    user.stats.questionsCreated++;

    // Persist to MySQL
    import('../db/mysql').then(({ pool }) => {
      pool.query(
        `INSERT INTO questions (id, slug, title, description, image_url, community_id, community_name, community_icon, author_id, author_username, author_avatar, author_role, category, tags, options, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          newQ.id,
          newQ.slug,
          newQ.title,
          newQ.description || null,
          newQ.imageUrl || null,
          newQ.communityId,
          newQ.communityName,
          newQ.communityIcon,
          newQ.authorId,
          newQ.authorUsername,
          newQ.authorAvatar,
          newQ.authorRole,
          newQ.category,
          JSON.stringify(newQ.tags),
          JSON.stringify(newQ.options || []),
          newQ.createdAt,
        ]
      ).catch(err => console.warn('Question MySQL insert error:', err.message));
    });

    const xpResult = await XpEngine.awardXP(
      userId,
      XpEngine.getRuleAmount('CREATE_QUESTION'),
      `Asked question: ${data.title.slice(0, 30)}...`,
      'QUESTION',
      `fp_create_q_${newQ.id}_${userId}`
    );

    // Trigger instant real-time bot responses & debate threads on user's new question
    setTimeout(() => {
      import('./automater.service').then(({ AutomaterService }) => {
        AutomaterService.triggerBotEngagementOnUserQuestion(newQ.id).catch(err =>
          console.warn('[Automater Engagement Trigger Warning]', err.message)
        );
      }).catch(() => {});
    }, 2500);

    return { question: newQ, xpResult };
  }

  public static deleteQuestion(userId: string, questionId: string): boolean {
    const user = store.users.get(userId);
    const question = store.questions.get(questionId);
    if (!question) throw new Error('Question not found');
    if (question.authorId !== userId && user?.role !== 'ADMIN') {
      throw new Error('Unauthorized to delete this question');
    }

    store.questions.delete(questionId);

    // Persist delete to MySQL and cascade child interactions
    import('../db/mysql').then(({ pool }) => {
      pool.query('DELETE FROM comments WHERE target_id = ? OR question_id = ?', [questionId, questionId]).catch(err => console.warn('Question comments delete error:', err.message));
      pool.query('DELETE FROM user_interactions WHERE target_id = ?', [questionId]).catch(err => console.warn('Question interactions delete error:', err.message));
      pool.query('DELETE FROM questions WHERE id = ?', [questionId]).catch(err => console.warn('Question delete DB error:', err.message));
    });

    return true;
  }

  /**
   * Get all arguments / comments for a poll/question
   */
  public static async getComments(questionId: string): Promise<any[]> {
    try {
      const [rows] = await pool.query<any[]>(
        'SELECT * FROM comments WHERE target_id = ? AND target_type = ? ORDER BY created_timestamp ASC',
        [questionId, 'QUESTION']
      );
      return rows;
    } catch (e) {
      return [];
    }
  }

  /**
   * Add a top-level argument/comment to a poll/question
   */
  public static async addComment(questionId: string, userId: string, content: string): Promise<any> {
    const user = store.users.get(userId);
    const question = store.questions.get(questionId);
    if (!user || !question) throw new Error('User or Question not found');

    const commentId = `comm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const comment = {
      id: commentId,
      target_type: 'QUESTION',
      target_id: questionId,
      author_id: user.id,
      author_username: user.username,
      author_avatar: user.avatar,
      author_role: user.role,
      author_level: user.level || 1,
      content,
      upvotes: 0,
      downvotes: 0,
      reply_to_id: null,
      created_at: new Date().toISOString()
    };

    await pool.query(
      `INSERT INTO comments (id, target_type, target_id, author_id, author_username, author_avatar, author_role, author_level, content, upvotes, downvotes, reply_to_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        comment.id, comment.target_type, comment.target_id, comment.author_id,
        comment.author_username, comment.author_avatar, comment.author_role, comment.author_level,
        comment.content, comment.upvotes, comment.downvotes, comment.reply_to_id, comment.created_at
      ]
    );

    question.commentsCount = (question.commentsCount || 0) + 1;
    await pool.query('UPDATE questions SET comments_count = ? WHERE id = ?', [question.commentsCount, questionId]);

    const xpResult = await XpEngine.awardXP(
      userId,
      10,
      `Commented on poll: ${question.title.slice(0, 30)}...`,
      'QUESTION',
      `fp_comment_q_${comment.id}_${userId}`
    );
    return { comment, xpResult };
  }

  /**
   * Reply to an argument / comment on a poll
   */
  public static async replyToComment(questionId: string, parentCommentId: string, userId: string, content: string): Promise<any> {
    const user = store.users.get(userId);
    const question = store.questions.get(questionId);
    if (!user || !question) throw new Error('User or Question not found');

    const replyId = `rep_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const reply = {
      id: replyId,
      target_type: 'QUESTION',
      target_id: questionId,
      author_id: user.id,
      author_username: user.username,
      author_avatar: user.avatar,
      author_role: user.role,
      author_level: user.level || 1,
      content,
      upvotes: 0,
      downvotes: 0,
      reply_to_id: parentCommentId,
      created_at: new Date().toISOString()
    };

    await pool.query(
      `INSERT INTO comments (id, target_type, target_id, author_id, author_username, author_avatar, author_role, author_level, content, upvotes, downvotes, reply_to_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        reply.id, reply.target_type, reply.target_id, reply.author_id,
        reply.author_username, reply.author_avatar, reply.author_role, reply.author_level,
        reply.content, reply.upvotes, reply.downvotes, reply.reply_to_id, reply.created_at
      ]
    );

    question.commentsCount = (question.commentsCount || 0) + 1;
    await pool.query('UPDATE questions SET comments_count = ? WHERE id = ?', [question.commentsCount, questionId]);

    return { reply };
  }
}
