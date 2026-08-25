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
  public static async getLeaderboard(
    type: 'GLOBAL' | 'WEEKLY' | 'MONTHLY' | 'RISING' | 'DEBATE' | 'PREDICTION' | 'CAPTAINS' | 'REGIONAL' = 'GLOBAL',
    country?: string
  ): Promise<LeaderboardEntry[]> {
    let allUsers: User[] = Array.from(store.users.values());

    // Query MySQL directly to guarantee freshness
    try {
      const [rows] = await pool.query<any[]>('SELECT * FROM users');
      if (rows.length > 0) {
        allUsers = rows.map((u: any) => ({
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
        }));
      }
    } catch (e: any) {
      console.warn('MySQL leaderboard fetch fallback:', e.message);
    }

    let sorted = [...allUsers];

    // Filter by specific country if provided
    if (country && country !== 'ALL' && country !== 'Global') {
      sorted = sorted.filter(u => u.country?.toLowerCase() === country.toLowerCase());
    }

    if (type === 'CAPTAINS') {
      sorted = sorted.filter(u => u.role === 'CAPTAIN' || u.role === 'MODERATOR' || u.role === 'ADMIN');
    } else if (type === 'DEBATE') {
      sorted.sort((a, b) => (b.stats?.debatesWon || 0) - (a.stats?.debatesWon || 0));
    } else if (type === 'PREDICTION') {
      sorted.sort((a, b) => (b.stats?.predictionsCorrect || 0) - (a.stats?.predictionsCorrect || 0));
    } else if (type === 'RISING') {
      sorted.sort((a, b) => (b.rankDelta || 0) - (a.rankDelta || 0));
    }

    // Default sort strictly by CURRENT FP (b.fp - a.fp)
    if (type !== 'DEBATE' && type !== 'PREDICTION' && type !== 'RISING') {
      sorted.sort((a, b) => (b.fp || 0) - (a.fp || 0));
    }

    // Limit strictly to Top 25 Freaks for rich regional view
    const topList = sorted.slice(0, 25);

    const entries: LeaderboardEntry[] = topList.map((user, index) => {
      const score = type === 'DEBATE' 
        ? user.stats?.debatesWon || 0 
        : type === 'PREDICTION' 
        ? user.stats?.predictionsCorrect || 0 
        : user.fp || 0;

      return {
        rank: index + 1,
        user,
        score,
        rankDelta: user.rankDelta || 0,
        highlightTag: index === 0 ? '👑 CHAMPION' : index < 3 ? '🔥 TOP 3' : undefined,
      };
    });

    return entries;
  }
}
