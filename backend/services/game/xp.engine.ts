import { store } from '../../db/store';
import { XP_RULES, calculateLevelFromFP } from '../../config/constants';
import { XPTransaction } from '../../types/index';

export class XpEngine {
  public static awardXP(
    userId: string,
    amount: number,
    reason: string,
    category: XPTransaction['category']
  ): { fpAwarded: number; newTotalFp: number; levelUp: boolean; currentLevel: number } {
    const user = store.users.get(userId);
    if (!user) {
      throw new Error(`User not found: ${userId}`);
    }

    const previousLevel = user.level;
    user.fp += amount;
    user.totalFpEarned += amount;

    // Recalculate level based on Lifetime Total FP Earned
    const levelInfo = calculateLevelFromFP(user.totalFpEarned);
    const levelUp = levelInfo.level > previousLevel;
    user.level = levelInfo.level;
    user.title = levelInfo.title;

    // Record XP Transaction
    const tx: XPTransaction = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      userId,
      amount,
      reason,
      category,
      createdAt: new Date().toISOString(),
    };

    const userTxs = store.xpTransactions.get(userId) || [];
    userTxs.unshift(tx);
    store.xpTransactions.set(userId, userTxs);

    // If level-up, add notification
    if (levelUp) {
      const notifs = store.notifications.get(userId) || [];
      notifs.unshift({
        id: `notif_lvl_${Date.now()}`,
        userId,
        type: 'LEVEL_UP',
        title: `⚡ Level ${user.level} Unlocked!`,
        message: `You earned the title "${user.title}" and unlocked new tribe capabilities.`,
        read: false,
        createdAt: new Date().toISOString(),
      });
      store.notifications.set(userId, notifs);
    }

    // Invalidate leaderboard cache
    store.clearCachePrefix('leaderboard:');

    // Persist to MySQL asynchronously
    try {
      import('../../db/mysql').then(({ pool }) => {
        pool.query(
          'UPDATE users SET fp = ?, total_fp_earned = ?, level = ?, title = ? WHERE id = ?',
          [user.fp, user.totalFpEarned, user.level, user.title, userId]
        ).catch(e => console.warn('MySQL FP update error:', e.message));
      }).catch(e => console.warn('MySQL import error:', e.message));
    } catch (e) {
      console.warn('MySQL async persist error:', e);
    }

    return {
      fpAwarded: amount,
      newTotalFp: user.fp,
      levelUp,
      currentLevel: user.level,
    };
  }

  public static getRuleAmount(ruleKey: keyof typeof XP_RULES): number {
    return XP_RULES[ruleKey] || 0;
  }
}
