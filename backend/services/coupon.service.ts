import { pool } from '../db/mysql';
import { store } from '../db/store';
import { Coupon, UserRedemption, User } from '../types/index';

function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 9)}`;
}

export class CouponService {
  public static async getCoupons(userId?: string): Promise<Coupon[]> {
    try {
      const [rows] = await pool.query<any[]>(
        'SELECT * FROM coupons ORDER BY created_at DESC'
      );

      let userRedeemedCouponIds = new Set<string>();
      if (userId) {
        const [redemptions] = await pool.query<any[]>(
          'SELECT coupon_id FROM user_redemptions WHERE user_id = ?',
          [userId]
        );
        userRedeemedCouponIds = new Set(redemptions.map((r: any) => r.coupon_id));
      }

      return rows.map((r: any) => ({
        id: r.id,
        title: r.title,
        description: r.description || '',
        code: r.code,
        costFp: Number(r.cost_fp),
        discountValue: r.discount_value,
        category: r.category || 'DISCOUNT',
        icon: r.icon || '🎁',
        imageUrl: r.image_url || undefined,
        partnerName: r.partner_name || 'FeelFreak Partner',
        partnerLogo: r.partner_logo || '',
        totalQuantity: Number(r.total_quantity),
        claimedQuantity: Number(r.claimed_quantity),
        minLevel: Number(r.min_level || 1),
        expiresAt: r.expires_at ? new Date(r.expires_at).toISOString() : undefined,
        isActive: Boolean(r.is_active),
        createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
        isRedeemed: userRedeemedCouponIds.has(r.id),
      }));
    } catch (e: any) {
      console.error('Error fetching coupons:', e.message);
      return [];
    }
  }

  public static async getUserRedemptions(userId: string): Promise<UserRedemption[]> {
    try {
      const [rows] = await pool.query<any[]>(
        'SELECT * FROM user_redemptions WHERE user_id = ? ORDER BY redeemed_at DESC',
        [userId]
      );

      return rows.map((r: any) => ({
        id: r.id,
        userId: r.user_id,
        couponId: r.coupon_id,
        couponTitle: r.coupon_title,
        couponCode: r.coupon_code,
        costFp: Number(r.cost_fp),
        discountValue: r.discount_value,
        redeemedAt: r.redeemed_at ? new Date(r.redeemed_at).toISOString() : new Date().toISOString(),
      }));
    } catch (e: any) {
      console.error('Error fetching user redemptions:', e.message);
      return [];
    }
  }

  public static async redeemCoupon(userId: string, couponId: string): Promise<{ coupon: Coupon; redemption: UserRedemption; user: User; newFp: number }> {
    // Execute atomic claim, validation and deduction within a single MySQL transaction
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // 1. Lock coupon row first (Lock Order: coupons -> users)
      const [couponLockRows]: any = await connection.query(
        'SELECT * FROM coupons WHERE id = ? FOR UPDATE',
        [couponId]
      );

      if (!couponLockRows || couponLockRows.length === 0) {
        throw new Error('Coupon not found');
      }

      const lockedCoupon = couponLockRows[0];
      if (!lockedCoupon.is_active) {
        throw new Error('This coupon is currently inactive or expired.');
      }

      // Check explicit UTC expiry inside the locked transaction; reject malformed non-empty dates
      if (lockedCoupon.expires_at !== null && lockedCoupon.expires_at !== undefined && String(lockedCoupon.expires_at).trim() !== '') {
        const expiryTime = new Date(lockedCoupon.expires_at).getTime();
        if (Number.isNaN(expiryTime)) {
          throw new Error('This coupon has a malformed expiration date.');
        }
        if (expiryTime <= Date.now()) {
          throw new Error('This coupon has expired.');
        }
      }

      if (lockedCoupon.claimed_quantity >= lockedCoupon.total_quantity) {
        throw new Error('All available codes for this coupon have been claimed.');
      }

      // 2. Lock user row second (Consistent lock hierarchy)
      const [userLockRows]: any = await connection.query(
        'SELECT * FROM users WHERE id = ? FOR UPDATE',
        [userId]
      );

      if (!userLockRows || userLockRows.length === 0) {
        throw new Error('User not found in database');
      }

      const lockedUser = userLockRows[0];
      const userLevel = Number(lockedUser.level || 1);
      const userFp = Number(lockedUser.fp || 0);

      if (userLevel < Number(lockedCoupon.min_level)) {
        throw new Error(`Minimum Level ${lockedCoupon.min_level} required to redeem this coupon. Your current level is ${userLevel}.`);
      }

      if (userFp < Number(lockedCoupon.cost_fp)) {
        throw new Error(`Insufficient Freak Points! You have ${userFp} FP, but this coupon requires ${lockedCoupon.cost_fp} FP.`);
      }

      // 3. Check existing redemption inside transaction
      const [alreadyClaimed]: any = await connection.query(
        'SELECT id FROM user_redemptions WHERE user_id = ? AND coupon_id = ? FOR UPDATE',
        [userId, couponId]
      );
      if (alreadyClaimed && alreadyClaimed.length > 0) {
        throw new Error('You have already claimed this coupon!');
      }

      // 4. Atomic decrement/claim with inventory guard
      const [updateResult] = await connection.query<any>(
        'UPDATE coupons SET claimed_quantity = claimed_quantity + 1 WHERE id = ? AND claimed_quantity < total_quantity AND is_active = 1',
        [couponId]
      );

      if (!updateResult || updateResult.affectedRows === 0) {
        throw new Error('Coupon is no longer available or maximum capacity reached.');
      }

      // 5. Atomic user balance deduction
      const [userDeductResult] = await connection.query<any>(
        'UPDATE users SET fp = fp - ? WHERE id = ? AND fp >= ?',
        [lockedCoupon.cost_fp, userId, lockedCoupon.cost_fp]
      );

      if (!userDeductResult || userDeductResult.affectedRows === 0) {
        throw new Error(`Insufficient Freak Points balance to redeem this coupon.`);
      }

      // 6. Create redemption record (Protected by database UNIQUE constraint on (user_id, coupon_id))
      const redemptionId = generateId('red');
      const redemption: UserRedemption = {
        id: redemptionId,
        userId,
        couponId,
        couponTitle: lockedCoupon.title,
        couponCode: lockedCoupon.code,
        costFp: Number(lockedCoupon.cost_fp),
        discountValue: lockedCoupon.discount_value,
        redeemedAt: new Date().toISOString(),
      };

      await connection.query(
        'INSERT INTO user_redemptions (id, user_id, coupon_id, coupon_title, coupon_code, cost_fp, discount_value, redeemed_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [
          redemption.id,
          redemption.userId,
          redemption.couponId,
          redemption.couponTitle,
          redemption.couponCode,
          redemption.costFp,
          redemption.discountValue,
          new Date().toISOString().slice(0, 19).replace('T', ' '),
        ]
      );

      // 7. Log XP Deduction Transaction in immutable ledger with business idempotency key
      const txId = `fp_coupon_${redemptionId}`;
      await connection.query(
        'INSERT INTO xp_transactions (id, user_id, amount, reason, category, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        [
          txId,
          userId,
          -lockedCoupon.cost_fp,
          `Redeemed Coupon: ${lockedCoupon.title}`,
          'DAILY',
          new Date().toISOString().slice(0, 19).replace('T', ' '),
        ]
      );

      await connection.commit();

      const newBalance = userFp - Number(lockedCoupon.cost_fp);

      // Update in-memory user if present
      const inMemoryUser = store.users.get(userId);
      if (inMemoryUser) {
        inMemoryUser.fp = newBalance;
      }

      const updatedCoupon: Coupon = {
        ...lockedCoupon,
        id: lockedCoupon.id,
        costFp: Number(lockedCoupon.cost_fp),
        totalQuantity: Number(lockedCoupon.total_quantity),
        claimedQuantity: Number(lockedCoupon.claimed_quantity) + 1,
        minLevel: Number(lockedCoupon.min_level),
        isActive: Boolean(lockedCoupon.is_active),
        isRedeemed: true,
      };

      const userObject: User = inMemoryUser || {
        id: lockedUser.id,
        username: lockedUser.username,
        displayName: lockedUser.display_name || lockedUser.username,
        freakId: lockedUser.freak_id,
        email: lockedUser.email,
        avatar: lockedUser.avatar || '',
        bio: lockedUser.bio || '',
        role: lockedUser.role || 'FREAK',
        title: lockedUser.title || 'Rookie Freak',
        frame: lockedUser.frame || 'bronze',
        level: userLevel,
        fp: newBalance,
        totalFpEarned: Number(lockedUser.total_fp_earned || 0),
        reputation: Number(lockedUser.reputation || 100),
        globalRank: Number(lockedUser.global_rank || 0),
        rankDelta: Number(lockedUser.rank_delta || 0),
        streakDays: Number(lockedUser.streak_days || 0),
        lastActiveDate: lockedUser.last_active_date || new Date().toISOString(),
        joinedAt: lockedUser.joined_at || new Date().toISOString(),
        interests: {},
        stats: {
          debatesWon: 0,
          debatesParticipated: 0,
          questionsCreated: 0,
          hotTakesCreated: 0,
          predictionsCorrect: 0,
          predictionsTotal: 0,
          upvotesReceived: 0,
          commentsCount: 0,
        },
        achievements: [],
        followingUserIds: [],
        followingCommunityIds: [],
        bookmarkedIds: [],
      };

      return {
        coupon: updatedCoupon,
        redemption,
        user: userObject,
        newFp: newBalance,
      };
    } catch (err: any) {
      await connection.rollback();
      // Handle MySQL duplicate key race (ER_DUP_ENTRY)
      if (err.code === 'ER_DUP_ENTRY' || err.message?.includes('uq_user_coupon')) {
        throw new Error('You have already claimed this coupon!');
      }
      throw err;
    } finally {
      connection.release();
    }
  }

  public static async createCoupon(data: {
    title: string;
    description: string;
    code: string;
    costFp: number;
    discountValue: string;
    category?: string;
    icon?: string;
    imageUrl?: string;
    partnerName?: string;
    partnerLogo?: string;
    totalQuantity?: number;
    minLevel?: number;
    expiresAt?: string;
  }): Promise<Coupon> {
    const id = generateId('coup');
    const now = new Date().toISOString();
    const formattedExpiresAt = data.expiresAt ? new Date(data.expiresAt).toISOString().slice(0, 19).replace('T', ' ') : null;

    await pool.query(
      `INSERT INTO coupons 
       (id, title, description, code, cost_fp, discount_value, category, icon, image_url, partner_name, partner_logo, total_quantity, claimed_quantity, min_level, expires_at, is_active, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, 1, ?)`,
      [
        id,
        data.title,
        data.description || '',
        data.code.trim().toUpperCase(),
        data.costFp,
        data.discountValue,
        data.category || 'DISCOUNT',
        data.icon || '🎁',
        data.imageUrl || null,
        data.partnerName || 'FeelFreak Partner',
        data.partnerLogo || '',
        data.totalQuantity || 100,
        data.minLevel || 1,
        formattedExpiresAt,
        now.slice(0, 19).replace('T', ' '),
      ]
    );

    return {
      id,
      title: data.title,
      description: data.description || '',
      code: data.code.trim().toUpperCase(),
      costFp: data.costFp,
      discountValue: data.discountValue,
      category: data.category || 'DISCOUNT',
      icon: data.icon || '🎁',
      imageUrl: data.imageUrl,
      partnerName: data.partnerName || 'FeelFreak Partner',
      partnerLogo: data.partnerLogo || '',
      totalQuantity: data.totalQuantity || 100,
      claimedQuantity: 0,
      minLevel: data.minLevel || 1,
      expiresAt: data.expiresAt,
      isActive: true,
      createdAt: now,
      isRedeemed: false,
    };
  }

  public static async toggleCouponStatus(couponId: string, isActive: boolean): Promise<boolean> {
    await pool.query('UPDATE coupons SET is_active = ? WHERE id = ?', [isActive ? 1 : 0, couponId]);
    return true;
  }

  public static async deleteCoupon(couponId: string): Promise<boolean> {
    await pool.query('DELETE FROM coupons WHERE id = ?', [couponId]);
    return true;
  }
}
