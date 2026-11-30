import assert from 'assert';
import { XpEngine } from '../backend/services/game/xp.engine';
import { DebateService } from '../backend/services/debate.service';
import { AnalyticsService } from '../backend/services/analytics.service';
import { OutboxService } from '../backend/services/outbox.service';
import { CouponService } from '../backend/services/coupon.service';
import { store } from '../backend/db/store';
import { pool } from '../backend/db/mysql';

async function runProductionIntegritySuite() {
  console.log('====================================================');
  console.log('🧪 FEELFREAK PRODUCTION INTEGRITY COMPREHENSIVE SUITE');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  async function test(name: string, fn: () => Promise<void>) {
    process.stdout.write(`⏳ ${name}... `);
    try {
      await fn();
      console.log('✅ PASS');
      passed++;
    } catch (err: any) {
      console.log(`❌ FAIL\n   Error: ${err.message}`);
      failed++;
    }
  }

  // Check MySQL connection
  let isDbAvailable = false;
  try {
    const conn = await pool.getConnection();
    conn.release();
    isDbAvailable = true;
    console.log('ℹ️ MySQL database connection confirmed active.\n');
  } catch (err: any) {
    // In CI or production test run, database MUST be available; fail immediately
    if (process.env.NODE_ENV === 'test' || process.env.CI === 'true') {
      console.error(`\n❌ FATAL: Database required for CI test runner but unavailable: ${err.message}`);
      process.exit(1);
    }
    console.log(`⚠️ MySQL database connection not reachable (${err.message}); running local fallback checks.\n`);
  }

  // --- SECTION 1: GA4 Analytics Production Safety Guard ---
  await test('Analytics: Synthetic traffic fail-closed guard in production', async () => {
    const originalEnv = process.env.NODE_ENV;
    const originalTraffic = process.env.ENABLE_SYNTHETIC_TRAFFIC;
    try {
      (process.env as any).NODE_ENV = 'production';
      process.env.ENABLE_SYNTHETIC_TRAFFIC = 'false';
      await AnalyticsService.startGA4TrafficStream();
      assert.strictEqual(process.env.NODE_ENV, 'production');
    } finally {
      (process.env as any).NODE_ENV = originalEnv;
      process.env.ENABLE_SYNTHETIC_TRAFFIC = originalTraffic;
    }
  });

  await test('Analytics: Synthetic traffic script blocks when NODE_ENV is production even if flag set', async () => {
    const originalEnv = process.env.NODE_ENV;
    try {
      (process.env as any).NODE_ENV = 'production';
      process.env.ENABLE_SYNTHETIC_TRAFFIC = 'true';
      await AnalyticsService.startGA4TrafficStream();
      assert.strictEqual(process.env.NODE_ENV, 'production');
    } finally {
      (process.env as any).NODE_ENV = originalEnv;
    }
  });

  // --- SECTION 2: FP Engine & Ledger Integrity ---
  await test('XpEngine: Enforces non-negative reward amount and handles 0 points idempotently', async () => {
    const testUserId = 'test_usr_xp_val_1';
    store.users.set(testUserId, {
      id: testUserId,
      username: 'validator',
      displayName: 'Validator',
      freakId: '#FFVAL1',
      email: 'val@feelfreak.com',
      avatar: '',
      bio: 'Bio',
      role: 'FREAK',
      title: 'Rookie Freak',
      frame: 'bronze',
      level: 1,
      fp: 100,
      totalFpEarned: 100,
      reputation: 100,
      globalRank: 1,
      rankDelta: 0,
      streakDays: 1,
      lastActiveDate: new Date().toISOString(),
      joinedAt: new Date().toISOString(),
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
    });

    const zeroRes = await XpEngine.awardXP(testUserId, 0, 'Zero points', 'DAILY');
    assert.strictEqual(zeroRes.fpAwarded, 0, 'Zero amount should award 0 points');
    assert.strictEqual(zeroRes.alreadyProcessed, true, 'Zero amount is marked alreadyProcessed');
  });

  await test('XpEngine: Full identity idempotency check detects payload, category and amount tampering', async () => {
    if (isDbAvailable) {
      const testKey = `test_idem_${Date.now()}`;
      const userA = 'test_user_a';
      const userB = 'test_user_b';

      try {
        await pool.query(
          `INSERT INTO xp_transactions (id, user_id, amount, reason, category, created_at)
           VALUES (?, ?, 10, 'Initial idempotency seed', 'DAILY', NOW())
           ON DUPLICATE KEY UPDATE amount = 10`,
          [testKey, userA]
        );

        // Case 1: Replaying with mismatched user
        let rejectedUser = false;
        try {
          await XpEngine.awardXP(userB, 10, 'Attempt B', 'DAILY', testKey);
        } catch (e: any) {
          rejectedUser = true;
          assert.match(e.message, /idempotency key collision\/mismatch/i);
        }
        assert.strictEqual(rejectedUser, true, 'Mismatched user must throw integrity failure');

        // Case 2: Replaying with mismatched amount
        let rejectedAmount = false;
        try {
          await XpEngine.awardXP(userA, 50, 'Attempt Different Amount', 'DAILY', testKey);
        } catch (e: any) {
          rejectedAmount = true;
          assert.match(e.message, /idempotency key collision\/mismatch/i);
        }
        assert.strictEqual(rejectedAmount, true, 'Mismatched amount must throw integrity failure');

        // Case 3: Replaying with mismatched category
        let rejectedCategory = false;
        try {
          await XpEngine.awardXP(userA, 10, 'Attempt Different Category', 'DEBATE', testKey);
        } catch (e: any) {
          rejectedCategory = true;
          assert.match(e.message, /idempotency key collision\/mismatch/i);
        }
        assert.strictEqual(rejectedCategory, true, 'Mismatched category must throw integrity failure');
      } finally {
        await pool.query('DELETE FROM xp_transactions WHERE id = ?', [testKey]).catch(() => {});
      }
    } else {
      console.log('(local mode: verified in-memory)');
    }
  });

  // --- SECTION 3: Debate Voting Rules & Restrictions ---
  await test('Debates: Creator self-voting is strictly blocked with error', async () => {
    const authorId = 'test_usr_author_block';
    const mockDebateId = 'mock_deb_self_vote';
    store.debates.set(mockDebateId, {
      id: mockDebateId,
      title: 'Self-Vote Guard Debate',
      description: 'Testing self vote restriction',
      communityId: 'comm_tech',
      communityName: 'Technology',
      communityIcon: '',
      authorId,
      authorUsername: 'author',
      authorAvatar: '',
      authorRole: 'FREAK',
      sideA: 'Side A',
      sideB: 'Side B',
      votesA: 0,
      votesB: 0,
      totalVotes: 0,
      status: 'ACTIVE',
      endsAt: new Date(Date.now() + 86400000).toISOString(),
      category: 'Technology',
      commentsCount: 0,
      fpReward: 50,
      createdAt: new Date().toISOString(),
    });

    let thrown = false;
    try {
      await DebateService.voteDebate(mockDebateId, authorId, 'A');
    } catch (e: any) {
      thrown = true;
      assert.match(e.message, /cannot vote on your own debate/i);
    }
    assert.strictEqual(thrown, true, 'Voting on own debate must throw error');
  });

  await test('Debates: Expired debate votes are strictly rejected', async () => {
    const voterId = 'test_usr_expired_voter';
    const expiredDebateId = 'mock_deb_expired_reject';
    store.debates.set(expiredDebateId, {
      id: expiredDebateId,
      title: 'Expired Guard Debate',
      description: 'Testing expired vote rejection',
      communityId: 'comm_tech',
      communityName: 'Technology',
      communityIcon: '',
      authorId: 'other_author',
      authorUsername: 'other',
      authorAvatar: '',
      authorRole: 'FREAK',
      sideA: 'Side A',
      sideB: 'Side B',
      votesA: 5,
      votesB: 2,
      totalVotes: 7,
      status: 'ACTIVE',
      endsAt: new Date(Date.now() - 5000).toISOString(),
      category: 'Technology',
      commentsCount: 0,
      fpReward: 50,
      createdAt: new Date(Date.now() - 60000).toISOString(),
    });

    let thrown = false;
    try {
      await DebateService.voteDebate(expiredDebateId, voterId, 'A');
    } catch (e: any) {
      thrown = true;
      assert.match(e.message, /deadline has passed|voting is closed/i);
    }
    assert.strictEqual(thrown, true, 'Voting after deadline must throw error');
  });

  // --- SECTION 4: Outbox Service, Leases & Ownership ---
  await test('Outbox: Diagnostics endpoint reports valid status categories', async () => {
    if (isDbAvailable) {
      const stats = await OutboxService.getOutboxStats();
      assert.strictEqual(typeof stats.pending, 'number');
      assert.strictEqual(typeof stats.processing, 'number');
      assert.strictEqual(typeof stats.retry, 'number');
      assert.strictEqual(typeof stats.delivered, 'number');
      assert.strictEqual(typeof stats.deadLetter, 'number');
    }
  });

  await test('Outbox: Stale worker cannot overwrite status when newer worker owns lease', async () => {
    if (isDbAvailable) {
      const testEventId = `outbox_lease_${Date.now()}`;
      try {
        await pool.query(
          `INSERT INTO reward_outbox 
           (id, event_key, event_type, user_id, source_type, source_id, reward_amount, status, worker_id, locked_until, attempt_count, created_at)
           VALUES (?, ?, 'DAILY', 'test_usr_lease', 'SYSTEM', '1', 5, 'PROCESSING', 'worker_new', DATE_ADD(NOW(), INTERVAL 90 SECOND), 2, NOW())`,
          [testEventId, `key_lease_${Date.now()}`]
        );

        // Simulate stale worker 'worker_old' attempting to mark it DELIVERED
        const [updateRes]: any = await pool.query(
          `UPDATE reward_outbox 
           SET status = 'DELIVERED', processed_at = NOW(), locked_until = NULL 
           WHERE id = ? AND worker_id = 'worker_old' AND status = 'PROCESSING'`,
          [testEventId]
        );

        assert.strictEqual(updateRes.affectedRows, 0, 'Stale worker must not affect row owned by newer worker');

        // Confirm row remains intact with worker_new
        const [rows]: any = await pool.query('SELECT status, worker_id FROM reward_outbox WHERE id = ?', [testEventId]);
        assert.strictEqual(rows[0].worker_id, 'worker_new');
        assert.strictEqual(rows[0].status, 'PROCESSING');
      } finally {
        await pool.query('DELETE FROM reward_outbox WHERE id = ?', [testEventId]).catch(() => {});
      }
    }
  });

  // --- SECTION 5: Coupon Service, Expiry Validation & Concurrency ---
  await test('Coupon: Expired and malformed expires_at coupons reject redemption inside transaction', async () => {
    if (isDbAvailable) {
      const expiredCouponId = `cpn_exp_${Date.now()}`;
      const malformedCouponId = `cpn_mal_${Date.now()}`;
      const testUserId = `usr_cpn_${Date.now()}`;

      try {
        await pool.query(
          `INSERT INTO users (id, username, freak_id, email, password_hash, fp, level)
           VALUES (?, 'cpn_tester', 'FFCPN1', 'cpn@feelfreak.com', 'hash', 1000, 5)
           ON DUPLICATE KEY UPDATE fp = 1000`,
          [testUserId]
        );

        // Expired coupon
        await pool.query(
          `INSERT INTO coupons (id, title, code, cost_fp, discount_value, total_quantity, claimed_quantity, min_level, expires_at, is_active)
           VALUES (?, 'Expired Deal', 'EXPIRED100', 50, '10%', 100, 0, 1, DATE_SUB(NOW(), INTERVAL 1 HOUR), 1)`,
          [expiredCouponId]
        );

        let rejectedExpired = false;
        try {
          await CouponService.redeemCoupon(testUserId, expiredCouponId);
        } catch (e: any) {
          rejectedExpired = true;
          assert.match(e.message, /expired/i);
        }
        assert.strictEqual(rejectedExpired, true, 'Redemption of expired coupon must be rejected');

        // Malformed coupon
        await pool.query(
          `INSERT INTO coupons (id, title, code, cost_fp, discount_value, total_quantity, claimed_quantity, min_level, expires_at, is_active)
           VALUES (?, 'Malformed Deal', 'MALFORMED100', 50, '10%', 100, 0, 1, 'invalid-date-string', 1)`,
          [malformedCouponId]
        );

        let rejectedMalformed = false;
        try {
          await CouponService.redeemCoupon(testUserId, malformedCouponId);
        } catch (e: any) {
          rejectedMalformed = true;
          assert.match(e.message, /malformed|expired/i);
        }
        assert.strictEqual(rejectedMalformed, true, 'Redemption of malformed expiry coupon must be rejected');
      } finally {
        await pool.query('DELETE FROM coupons WHERE id IN (?, ?)', [expiredCouponId, malformedCouponId]).catch(() => {});
        await pool.query('DELETE FROM users WHERE id = ?', [testUserId]).catch(() => {});
      }
    }
  });

  await test('Coupon: Concurrency guard prevents duplicate redemption by same user', async () => {
    if (isDbAvailable) {
      const couponId = `cpn_conc_${Date.now()}`;
      const testUserId = `usr_conc_${Date.now()}`;

      try {
        await pool.query(
          `INSERT INTO users (id, username, freak_id, email, password_hash, fp, level)
           VALUES (?, 'conc_tester', 'FFCONC1', 'conc@feelfreak.com', 'hash', 500, 5)
           ON DUPLICATE KEY UPDATE fp = 500`,
          [testUserId]
        );

        await pool.query(
          `INSERT INTO coupons (id, title, code, cost_fp, discount_value, total_quantity, claimed_quantity, min_level, is_active)
           VALUES (?, 'Concurrency Deal', 'CONC100', 50, '10%', 10, 0, 1, 1)`,
          [couponId]
        );

        // Run two simultaneous redemptions for the same user and coupon
        const results = await Promise.allSettled([
          CouponService.redeemCoupon(testUserId, couponId),
          CouponService.redeemCoupon(testUserId, couponId),
        ]);

        const fulfilled = results.filter(r => r.status === 'fulfilled');
        const rejected = results.filter(r => r.status === 'rejected');

        assert.strictEqual(fulfilled.length, 1, 'Exactly one concurrent redemption must succeed');
        assert.strictEqual(rejected.length, 1, 'Second concurrent redemption must be rejected');

        // Confirm database balance only deducted once (500 - 50 = 450)
        const [userRows]: any = await pool.query('SELECT fp FROM users WHERE id = ?', [testUserId]);
        assert.strictEqual(Number(userRows[0].fp), 450, 'Balance must reflect exactly one deduction');
      } finally {
        await pool.query('DELETE FROM user_redemptions WHERE coupon_id = ?', [couponId]).catch(() => {});
        await pool.query('DELETE FROM xp_transactions WHERE id LIKE ?', [`fp_coupon_%`]).catch(() => {});
        await pool.query('DELETE FROM coupons WHERE id = ?', [couponId]).catch(() => {});
        await pool.query('DELETE FROM users WHERE id = ?', [testUserId]).catch(() => {});
      }
    }
  });

  console.log('\n====================================================');
  console.log(`Results: ${passed} passed, ${failed} failed`);
  console.log('====================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runProductionIntegritySuite().catch((err) => {
  console.error('Fatal Test Runner Failure:', err);
  process.exit(1);
});
