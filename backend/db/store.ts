import { pool } from './mysql';
import {
  User,
  Community,
  Question,
  Debate,
  HotTake,
  Prediction,
  FreakBattle,
  Achievement,
  XPTransaction,
  Notification,
  Comment,
  DailyMission,
  ChatMessage,
  ModerationReport,
  DebateArgument,
} from '../types/index';

class DataStore {
  // In-memory cache for fast runtime lookups, loaded dynamically from MySQL
  public users: Map<string, User> = new Map();
  public communities: Map<string, Community> = new Map();
  public questions: Map<string, Question> = new Map();
  public debates: Map<string, Debate> = new Map();
  public debateArguments: Map<string, DebateArgument[]> = new Map();
  public hotTakes: Map<string, HotTake> = new Map();
  public predictions: Map<string, Prediction> = new Map();
  public battles: Map<string, FreakBattle> = new Map();
  public achievements: Map<string, Achievement> = new Map();
  public xpTransactions: Map<string, XPTransaction[]> = new Map();
  public notifications: Map<string, Notification[]> = new Map();
  public comments: Map<string, Comment[]> = new Map();
  public dailyMissions: Map<string, DailyMission[]> = new Map();
  public chatMessages: Map<string, ChatMessage[]> = new Map();
  public reports: ModerationReport[] = [];

  public cache: Map<string, { value: unknown; expiry: number }> = new Map();
  private isLoaded = false;
  private loadPromise: Promise<void> | null = null;

  constructor() {
    this.loadPromise = this.initFromDb();
  }

  public async ensureLoaded(): Promise<void> {
    if (this.isLoaded) return;
    if (this.loadPromise) {
      await this.loadPromise;
    } else {
      this.loadPromise = this.initFromDb();
      await this.loadPromise;
    }
  }

  public async initFromDb(): Promise<void> {
    try {
      // 1. Load users from MySQL
      const [userRows] = await pool.query<any[]>('SELECT * FROM users');
      this.users.clear();
      for (const u of userRows) {
        const parsed: User = {
          id: u.id,
          username: u.username,
          displayName: u.display_name,
          freakId: u.freak_id,
          email: u.email,
          avatar: u.avatar,
          country: u.country || 'Global',
          bio: u.bio || '',
          role: u.role,
          title: u.title || 'Rookie Freak',
          frame: u.frame || 'bronze',
          level: u.level || 1,
          fp: u.fp || 0,
          totalFpEarned: u.total_fp_earned || 0,
          reputation: u.reputation || 100,
          globalRank: u.global_rank || 1,
          rankDelta: u.rank_delta || 0,
          streakDays: u.streak_days || 1,
          lastActiveDate: u.last_active_date || new Date().toISOString(),
          joinedAt: u.joined_at || new Date().toISOString(),
          interests: typeof u.interests === 'string' ? JSON.parse(u.interests || '{}') : (u.interests || {}),
          favoriteCommunityId: u.favorite_community_id,
          stats: typeof u.stats === 'string' ? JSON.parse(u.stats || '{}') : (u.stats || {
            debatesWon: 0,
            debatesParticipated: 0,
            questionsCreated: 0,
            hotTakesCreated: 0,
            predictionsCorrect: 0,
            predictionsTotal: 0,
            upvotesReceived: 0,
            commentsCount: 0,
          }),
          achievements: typeof u.achievements === 'string' ? JSON.parse(u.achievements || '[]') : (u.achievements || []),
          followingUserIds: typeof u.following_user_ids === 'string' ? JSON.parse(u.following_user_ids || '[]') : (u.following_user_ids || []),
          followingCommunityIds: typeof u.following_community_ids === 'string' ? JSON.parse(u.following_community_ids || '[]') : (u.following_community_ids || []),
          bookmarkedIds: typeof u.bookmarked_ids === 'string' ? JSON.parse(u.bookmarked_ids || '[]') : (u.bookmarked_ids || []),
          usernameChangedAt: u.username_changed_at || undefined,
        };
        this.users.set(parsed.id, parsed);
      }

      // 2. Load communities from MySQL
      const [commRows] = await pool.query<any[]>('SELECT * FROM communities');
      this.communities.clear();
      for (const c of commRows) {
        const parsedComm: Community = {
          id: c.id,
          name: c.name,
          slug: c.slug,
          tagline: c.tagline || '',
          description: c.description || '',
          icon: c.icon || '🔥',
          banner: c.banner || '',
          category: c.category || 'General',
          memberCount: c.member_count || 0,
          captainId: c.captain_id || '',
          monitorIds: typeof c.monitor_ids === 'string' ? JSON.parse(c.monitor_ids || '[]') : (c.monitor_ids || []),
          todayQuestionId: c.today_question_id,
          activeDebateCount: c.active_debate_count || 0,
          totalFpGenerated: c.total_fp_generated || 0,
          rules: typeof c.rules === 'string' ? JSON.parse(c.rules || '[]') : (c.rules || []),
          isVerified: Boolean(c.is_verified),
          createdAt: c.created_at || new Date().toISOString(),
        };
        this.communities.set(parsedComm.id, parsedComm);
      }

      // 3. Load debates from MySQL
      const [debRows] = await pool.query<any[]>('SELECT * FROM debates ORDER BY created_timestamp DESC');
      this.debates.clear();
      for (const d of debRows) {
        const parsedDebate: Debate = {
          id: d.id,
          title: d.title,
          description: d.description,
          communityId: d.community_id,
          communityName: d.community_name,
          communityIcon: d.community_icon,
          authorId: d.author_id,
          authorUsername: d.author_username,
          authorAvatar: d.author_avatar,
          authorRole: d.author_role,
          sideA: d.side_a,
          sideB: d.side_b,
          votesA: d.votes_a || 0,
          votesB: d.votes_b || 0,
          totalVotes: d.total_votes || 0,
          verdict: typeof d.verdict === 'string' ? JSON.parse(d.verdict) : d.verdict,
          status: d.status || 'ACTIVE',
          commentsCount: d.comments_count || 0,
          category: d.category,
          fpReward: d.fp_reward || 100,
          endsAt: d.ends_at,
          createdAt: d.created_at || new Date().toISOString(),
        };
        this.debates.set(parsedDebate.id, parsedDebate);
      }

      // 4. Load questions from MySQL
      const [qRows] = await pool.query<any[]>('SELECT * FROM questions ORDER BY created_timestamp DESC');
      this.questions.clear();
      for (const q of qRows) {
        const parsedQ: Question = {
          id: q.id,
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
          imageUrl: q.image_url || undefined,
          createdAt: q.created_at || new Date().toISOString(),
        };
        this.questions.set(parsedQ.id, parsedQ);
      }

      // 5. Load hot takes from MySQL
      const [htRows] = await pool.query<any[]>('SELECT * FROM hot_takes ORDER BY created_timestamp DESC');
      this.hotTakes.clear();
      for (const ht of htRows) {
        const parsedHT: HotTake = {
          id: ht.id,
          authorId: ht.author_id,
          authorUsername: ht.author_username,
          authorAvatar: ht.author_avatar,
          authorRole: ht.author_role,
          authorLevel: ht.author_level || 1,
          content: ht.content,
          topic: ht.topic,
          reactions: {
            agree: ht.reactions_agree || 0,
            maybe: ht.reactions_maybe || 0,
            disagree: ht.reactions_disagree || 0,
          },
          commentsCount: ht.comments_count || 0,
          fpEarned: ht.fp_earned || 0,
          createdAt: ht.created_at || new Date().toISOString(),
        };
        this.hotTakes.set(parsedHT.id, parsedHT);
      }

      // 6. Load predictions from MySQL
      const [pRows] = await pool.query<any[]>('SELECT * FROM predictions ORDER BY created_timestamp DESC');
      this.predictions.clear();
      for (const p of pRows) {
        const parsedP: Prediction = {
          id: p.id,
          title: p.title,
          description: p.description,
          category: p.category,
          closesAt: p.closes_at,
          resolutionDate: p.resolution_date,
          options: typeof p.options === 'string' ? JSON.parse(p.options || '[]') : (p.options || []),
          totalPoolFP: p.total_pool_fp || 0,
          status: p.status || 'OPEN',
          winningOptionId: p.winning_option_id,
          createdAt: p.created_at || new Date().toISOString(),
        };
        this.predictions.set(parsedP.id, parsedP);
      }

      // 7. Load achievements from MySQL
      const [achRows] = await pool.query<any[]>('SELECT * FROM achievements');
      this.achievements.clear();
      for (const a of achRows) {
        const parsedAch: Achievement = {
          id: a.id,
          name: a.name,
          description: a.description,
          icon: a.icon,
          rarity: a.rarity,
          category: a.category,
          fpReward: a.fp_reward || 0,
          unlockCondition: a.unlock_condition,
          isSecret: Boolean(a.is_secret),
        };
        this.achievements.set(parsedAch.id, parsedAch);
      }

      // 8. Load debate arguments from MySQL
      const [argRows] = await pool.query<any[]>('SELECT * FROM debate_arguments ORDER BY created_timestamp DESC');
      this.debateArguments.clear();
      for (const arg of argRows) {
        const parsedArg: DebateArgument = {
          id: arg.id,
          debateId: arg.debate_id,
          authorId: arg.author_id,
          authorUsername: arg.author_username,
          authorAvatar: arg.author_avatar,
          authorRole: arg.author_role,
          side: arg.side,
          content: arg.content,
          upvotes: arg.upvotes || 0,
          downvotes: arg.downvotes || 0,
          isStrongest: Boolean(arg.is_strongest),
          replies: typeof arg.replies === 'string' ? JSON.parse(arg.replies || '[]') : (arg.replies || []),
          createdAt: arg.created_at || new Date().toISOString(),
          upvotedUserIds: [],
        };
        const list = this.debateArguments.get(parsedArg.debateId) || [];
        list.push(parsedArg);
        this.debateArguments.set(parsedArg.debateId, list);
      }

      // 10. Load recent chat messages from MySQL
      const [chatRows] = await pool.query<any[]>('SELECT * FROM chat_messages ORDER BY created_timestamp ASC');
      this.chatMessages.clear();
      for (const msg of chatRows) {
        const key = `${msg.room_type}_${msg.room_id}`;
        const parsedMsg: ChatMessage = {
          id: msg.id,
          roomType: msg.room_type,
          roomId: msg.room_id,
          authorId: msg.author_id,
          authorUsername: msg.author_username,
          authorAvatar: msg.author_avatar,
          authorRole: msg.author_role,
          authorLevel: msg.author_level || 1,
          content: msg.content,
          createdAt: msg.created_at || new Date().toISOString(),
        };
        const list = this.chatMessages.get(key) || [];
        list.push(parsedMsg);
        if (list.length > 100) list.shift();
        this.chatMessages.set(key, list);
      }

      this.isLoaded = true;
    } catch (e: any) {
      console.warn('MySQL Store dynamic loading note:', e.message);
    }
  }

  public getCache<T>(key: string): T | null {
    const item = this.cache.get(key);
    if (!item) return null;
    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }
    return item.value as T;
  }

  public setCache(key: string, value: unknown, ttlSeconds = 60): void {
    this.cache.set(key, {
      value,
      expiry: Date.now() + ttlSeconds * 1000,
    });
  }

  public clearCachePrefix(prefix: string): void {
    for (const key of this.cache.keys()) {
      if (key.startsWith(prefix)) {
        this.cache.delete(key);
      }
    }
  }
}

export const store = new DataStore();
