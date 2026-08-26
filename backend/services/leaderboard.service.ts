import { pool } from '../db/mysql';
import { store } from '../db/store';
import { User } from '../types/index';

export interface LeaderboardEntry {
  rank: number;
  user: User;
  score: number;
  rankDelta: number;
  highlightTag?: string;
}

export class LeaderboardService {
  // In-memory 30-second cache for lightning-fast sub-millisecond responses
  private static cache: Map<string, { data: LeaderboardEntry[]; expiry: number }> = new Map();

  public static async getLeaderboard(
    type: 'GLOBAL' | 'WEEKLY' | 'MONTHLY' | 'RISING' | 'DEBATE' | 'PREDICTION' | 'CAPTAINS' | 'REGIONAL' = 'GLOBAL',
    country?: string
  ): Promise<LeaderboardEntry[]> {
    const cacheKey = `${type}_${country || 'ALL'}`;
    const cached = this.cache.get(cacheKey);
    const now = Date.now();

    if (cached && cached.expiry > now) {
      return cached.data;
    }

    let orderByClause = 'ORDER BY fp DESC';
    let whereClause = 'WHERE 1=1';
    const params: any[] = [];

    if (country && country !== 'ALL' && country !== 'Global') {
      whereClause += ' AND LOWER(country) = LOWER(?)';
      params.push(country);
    }

    if (type === 'CAPTAINS') {
      whereClause += " AND role IN ('CAPTAIN', 'MODERATOR', 'ADMIN')";
      orderByClause = 'ORDER BY fp DESC';
    } else if (type === 'RISING') {
      orderByClause = 'ORDER BY rank_delta DESC';
    } else {
      orderByClause = 'ORDER BY fp DESC';
    }

    try {
      const [rows] = await pool.query<any[]>(
        `SELECT id, username, display_name, freak_id, email, avatar, country, bio, role, title, frame, level, fp, total_fp_earned, reputation, global_rank, rank_delta, streak_days, last_active_date, joined_at, stats, achievements
         FROM users 
         ${whereClause} 
         ${orderByClause} 
         LIMIT 10`,
        params
      );

      const entries: LeaderboardEntry[] = (rows || []).slice(0, 10).map((u: any, index: number) => {
        const stats = typeof u.stats === 'string' ? JSON.parse(u.stats || '{}') : (u.stats || {});
        const userObj: User = {
          id: u.id,
          username: u.username,
          displayName: u.display_name || u.username,
          freakId: u.freak_id,
          email: u.email,
          avatar: u.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${u.username}`,
          country: u.country || 'Global',
          bio: u.bio || '',
          role: u.role || 'FREAK',
          title: u.title || 'Rookie Freak',
          frame: u.frame || 'bronze',
          level: u.level || 1,
          fp: u.fp || 0,
          totalFpEarned: u.total_fp_earned || 0,
          reputation: u.reputation || 100,
          globalRank: index + 1,
          rankDelta: u.rank_delta || 0,
          streakDays: u.streak_days || 1,
          lastActiveDate: u.last_active_date || new Date().toISOString(),
          joinedAt: u.joined_at || new Date().toISOString(),
          interests: {},
          stats,
          achievements: typeof u.achievements === 'string' ? JSON.parse(u.achievements || '[]') : [],
          followingUserIds: [],
          followingCommunityIds: [],
          bookmarkedIds: [],
        };

        const score = type === 'DEBATE' 
          ? stats.debatesWon || 0 
          : type === 'PREDICTION' 
          ? stats.predictionsCorrect || 0 
          : userObj.fp || 0;

        return {
          rank: index + 1,
          user: userObj,
          score,
          rankDelta: userObj.rankDelta || 0,
          highlightTag: index === 0 ? '👑 CHAMPION' : index === 1 ? '🥈 RUNNER-UP' : index === 2 ? '🥉 CONTENDER' : undefined
        };
      });

      this.cache.set(cacheKey, { data: entries, expiry: now + 30000 });
      return entries;
    } catch (e: any) {
      console.warn('MySQL leaderboard fetch error:', e.message);
      return [];
    }
  }
}
