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
  public static getLeaderboard(type: 'GLOBAL' | 'WEEKLY' | 'MONTHLY' | 'RISING' | 'DEBATE' | 'PREDICTION' | 'CAPTAINS'): LeaderboardEntry[] {
    const cacheKey = `leaderboard:${type}`;
    const cached = store.getCache<LeaderboardEntry[]>(cacheKey);
    if (cached) return cached;

    const allUsers = Array.from(store.users.values());
    let sorted = [...allUsers];

    if (type === 'GLOBAL') {
      sorted.sort((a, b) => b.fp - a.fp);
    } else if (type === 'WEEKLY' || type === 'RISING') {
      sorted.sort((a, b) => (b.stats.upvotesReceived * 2 + b.stats.debatesWon * 10) - (a.stats.upvotesReceived * 2 + a.stats.debatesWon * 10));
    } else if (type === 'MONTHLY') {
      sorted.sort((a, b) => b.totalFpEarned - a.totalFpEarned);
    } else if (type === 'DEBATE') {
      sorted.sort((a, b) => b.stats.debatesWon - a.stats.debatesWon);
    } else if (type === 'PREDICTION') {
      sorted.sort((a, b) => b.stats.predictionsCorrect - a.stats.predictionsCorrect);
    } else if (type === 'CAPTAINS') {
      sorted = sorted.filter(u => u.role === 'CAPTAIN' || u.role === 'MODERATOR' || u.role === 'ADMIN');
      sorted.sort((a, b) => b.reputation - a.reputation);
    }

    const entries: LeaderboardEntry[] = sorted.map((user, index) => {
      let score = user.fp;
      if (type === 'DEBATE') score = user.stats.debatesWon;
      if (type === 'PREDICTION') score = user.stats.predictionsCorrect;
      if (type === 'CAPTAINS') score = user.reputation;

      return {
        rank: index + 1,
        user,
        score,
        rankDelta: user.rankDelta,
        highlightTag: index === 0 ? '👑 CHAMPION' : index < 3 ? '🔥 TOP 3' : undefined,
      };
    });

    store.setCache(cacheKey, entries, 30);
    return entries;
  }
}
