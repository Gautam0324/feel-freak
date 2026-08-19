import { store } from '../../db/store';

export class ReputationEngine {
  public static adjustReputation(userId: string, delta: number): number {
    const user = store.users.get(userId);
    if (!user) return 0;

    user.reputation = Math.max(0, Math.min(1000, user.reputation + delta));
    return user.reputation;
  }

  public static calculateReputationScore(userId: string): number {
    const user = store.users.get(userId);
    if (!user) return 0;

    // Weighting: debate win rate (40%), upvotes (30%), streak (15%), predictions (15%)
    const winRate = user.stats.debatesParticipated > 0 ? (user.stats.debatesWon / user.stats.debatesParticipated) : 0.5;
    const upvoteScore = Math.min(1, user.stats.upvotesReceived / 500);
    const streakScore = Math.min(1, user.streakDays / 30);
    const predScore = user.stats.predictionsTotal > 0 ? (user.stats.predictionsCorrect / user.stats.predictionsTotal) : 0.5;

    const calculated = Math.round((winRate * 400) + (upvoteScore * 300) + (streakScore * 150) + (predScore * 150));
    user.reputation = Math.max(100, Math.min(1000, calculated));
    return user.reputation;
  }
}
