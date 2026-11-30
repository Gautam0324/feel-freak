import { store } from '../../db/store';
import { Achievement } from '../../types/index';
import { XpEngine } from './xp.engine';

export class AchievementEngine {
  public static checkAndAward(userId: string, triggerType: 'DEBATE_WIN' | 'PREDICTION_WIN' | 'STREAK' | 'UPVOTE' | 'HOT_TAKE'): Achievement[] {
    const user = store.users.get(userId);
    if (!user) return [];

    const newlyUnlocked: Achievement[] = [];

    const award = (achievementId: string) => {
      if (!user.achievements.includes(achievementId)) {
        const ach = store.achievements.get(achievementId);
        if (ach) {
          user.achievements.push(achievementId);
          newlyUnlocked.push(ach);

          // Award FP asynchronously with deterministic idempotency key
          XpEngine.awardXP(
            userId,
            ach.fpReward,
            `Achievement: ${ach.name}`,
            'ACHIEVEMENT',
            `fp_ach_${achievementId}_${userId}`
          ).catch(e => console.warn('[Achievement FP Warning]:', e.message));

          // Send notification
          const notifs = store.notifications.get(userId) || [];
          notifs.unshift({
            id: `notif_ach_${Date.now()}`,
            userId,
            type: 'ACHIEVEMENT_UNLOCKED',
            title: `🏆 Achievement Unlocked: ${ach.name}!`,
            message: `${ach.description} (+${ach.fpReward} FP)`,
            read: false,
            createdAt: new Date().toISOString(),
          });
          store.notifications.set(userId, notifs);
        }
      }
    };

    if (triggerType === 'DEBATE_WIN' && user.stats.debatesWon >= 5) {
      award('debate_beast');
    }
    if (triggerType === 'UPVOTE' && user.stats.upvotesReceived >= 100) {
      award('thought_leader');
    }
    if (triggerType === 'PREDICTION_WIN' && user.stats.predictionsCorrect >= 3) {
      award('prediction_master');
    }
    if (triggerType === 'STREAK' && user.streakDays >= 30) {
      award('streak_30');
    }
    if (triggerType === 'HOT_TAKE' && user.stats.hotTakesCreated >= 10) {
      award('hot_take_machine');
    }

    return newlyUnlocked;
  }
}
