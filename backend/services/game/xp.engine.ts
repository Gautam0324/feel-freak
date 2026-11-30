import { store } from '../../db/store';
import { XP_RULES, calculateLevelFromFP } from '../../config/constants';
import { XPTransaction } from '../../types/index';
import { pool } from '../../db/mysql';

export interface AwardXPResult {
  fpAwarded: number;
  newTotalFp: number;
  levelUp: boolean;
  currentLevel: number;
  alreadyProcessed?: boolean;
}

export class XpEngine {
  /**
   * Database-first, transactionally isolated XP reward processor.
   * Enforces business idempotency keys and updates in-memory cache ONLY after DB commit.
   */
  public static async awardXP(
    userId: string,
    amount: number,
    reason: string,
    category: XPTransaction['category'],
    idempotencyKey?: string
  ): Promise<AwardXPResult> {
    if (amount <= 0) {
      const user = store.users.get(userId);
      return {
        fpAwarded: 0,
        newTotalFp: user?.fp || 0,
        levelUp: false,
        currentLevel: user?.level || 1,
        alreadyProcessed: true,
      };
    }

    const txId = idempotencyKey || `tx_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const createdAt = new Date().toISOString();

    let conn;
    try {
      conn = await pool.getConnection();
      await conn.beginTransaction();

      // 1. Check idempotency in database ledger first
      const [existingRows]: any = await conn.query(
        'SELECT id, user_id, amount, category, reason FROM xp_transactions WHERE id = ? FOR UPDATE',
        [txId]
      );

      if (existingRows && existingRows.length > 0) {
        const existingTx = existingRows[0];
        // Validate complete reward identity against payload tampering/collision
        const userMismatch = existingTx.user_id !== userId;
        const amountMismatch = Number(existingTx.amount) !== amount;
        const categoryMismatch = category && existingTx.category !== category;

        if (userMismatch || amountMismatch || categoryMismatch) {
          await conn.rollback();
          throw new Error(
            `Idempotency key collision/mismatch: key ${txId} exists with user=${existingTx.user_id}, amount=${existingTx.amount}, category=${existingTx.category}; requested user=${userId}, amount=${amount}, category=${category}`
          );
        }

        // Idempotent exit: transaction already committed with identical parameters
        await conn.rollback();
        const user = store.users.get(userId);
        return {
          fpAwarded: 0,
          newTotalFp: user?.fp || 0,
          levelUp: false,
          currentLevel: user?.level || 1,
          alreadyProcessed: true,
        };
      }

      // 2. Lock user row and fetch authoritative database balance
      const [userRows]: any = await conn.query(
        'SELECT id, fp, total_fp_earned, level, title FROM users WHERE id = ? FOR UPDATE',
        [userId]
      );

      if (!userRows || userRows.length === 0) {
        await conn.rollback();
        throw new Error(`User not found in database: ${userId}`);
      }

      const dbUser = userRows[0];
      const prevLevel = dbUser.level || 1;
      const newFp = (dbUser.fp || 0) + amount;
      const newTotalFp = (dbUser.total_fp_earned || 0) + amount;

      const levelInfo = calculateLevelFromFP(newTotalFp);
      const levelUp = levelInfo.level > prevLevel;

      // 3. Atomically update user balance and level
      await conn.query(
        'UPDATE users SET fp = ?, total_fp_earned = ?, level = ?, title = ? WHERE id = ?',
        [newFp, newTotalFp, levelInfo.level, levelInfo.title, userId]
      );

      // 4. Atomically insert into immutable ledger
      await conn.query(
        'INSERT INTO xp_transactions (id, user_id, amount, reason, category, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        [txId, userId, amount, reason, category, createdAt]
      );

      await conn.commit();

      // 5. Update in-memory state ONLY after successful database commit
      const user = store.users.get(userId);
      if (user) {
        user.fp = newFp;
        user.totalFpEarned = newTotalFp;
        user.level = levelInfo.level;
        user.title = levelInfo.title;

        const tx: XPTransaction = {
          id: txId,
          userId,
          amount,
          reason,
          category,
          createdAt,
        };

        const userTxs = store.xpTransactions.get(userId) || [];
        userTxs.unshift(tx);
        store.xpTransactions.set(userId, userTxs);

        if (levelUp) {
          const notifs = store.notifications.get(userId) || [];
          notifs.unshift({
            id: `notif_lvl_${Date.now()}`,
            userId,
            type: 'LEVEL_UP',
            title: `⚡ Level ${user.level} Unlocked!`,
            message: `You earned the title "${user.title}" and unlocked new tribe capabilities.`,
            read: false,
            createdAt,
          });
          store.notifications.set(userId, notifs);
        }
      }

      // Invalidate leaderboard cache
      store.clearCachePrefix('leaderboard:');

      return {
        fpAwarded: amount,
        newTotalFp: newFp,
        levelUp,
        currentLevel: levelInfo.level,
        alreadyProcessed: false,
      };
    } catch (err: any) {
      if (conn) await conn.rollback();
      console.error(`[XpEngine.awardXP Error] User ${userId}:`, err.message);
      throw err;
    } finally {
      if (conn) conn.release();
    }
  }

  // Alias for backward compatibility during migration
  public static async awardXPAsync(
    userId: string,
    amount: number,
    reason: string,
    category: XPTransaction['category'],
    idempotencyKey?: string
  ): Promise<AwardXPResult> {
    return this.awardXP(userId, amount, reason, category, idempotencyKey);
  }

  public static getRuleAmount(ruleKey: keyof typeof XP_RULES): number {
    return XP_RULES[ruleKey] || 0;
  }
}
