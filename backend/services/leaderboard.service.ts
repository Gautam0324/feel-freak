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
  public static async getLeaderboard(type: 'GLOBAL' | 'WEEKLY' | 'MONTHLY' | 'RISING' | 'DEBATE' | 'PREDICTION' | 'CAPTAINS'): Promise<LeaderboardEntry[]> {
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

    if (type === 'GLOBAL') {
      sorted.sort((a, b) => b.fp - a.fp);
    } else if (type === 'WEEKLY' || type === 'RISING') {
      sorted.sort((a, b) => ((b.stats?.upvotesReceived || 0) * 2 + (b.stats?.debatesWon || 0) * 10) - ((a.stats?.upvotesReceived || 0) * 2 + (a.stats?.debatesWon || 0) * 10));
    } else if (type === 'MONTHLY') {
      sorted.sort((a, b) => (b.totalFpEarned || b.fp) - (a.totalFpEarned || a.fp));
    } else if (type === 'DEBATE') {
      sorted.sort((a, b) => (b.stats?.debatesWon || 0) - (a.stats?.debatesWon || 0));
    } else if (type === 'PREDICTION') {
      sorted.sort((a, b) => (b.stats?.predictionsCorrect || 0) - (a.stats?.predictionsCorrect || 0));
    } else if (type === 'CAPTAINS') {
      sorted = sorted.filter(u => u.role === 'CAPTAIN' || u.role === 'MODERATOR' || u.role === 'ADMIN');
      sorted.sort((a, b) => b.reputation - a.reputation);
    }

    const entries: LeaderboardEntry[] = sorted.map((user, index) => {
      let score = user.fp || 0;
      if (type === 'DEBATE') score = user.stats?.debatesWon || 0;
      if (type === 'PREDICTION') score = user.stats?.predictionsCorrect || 0;
      if (type === 'CAPTAINS') score = user.reputation || 0;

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
