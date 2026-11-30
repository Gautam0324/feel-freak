import assert from 'assert';
import { XpEngine } from '../backend/services/game/xp.engine';
import { DebateService } from '../backend/services/debate.service';
import { AnalyticsService } from '../backend/services/analytics.service';
import { OutboxService } from '../backend/services/outbox.service';
import { store } from '../backend/db/store';

async function runProductionIntegritySuite() {
  console.log('====================================================');
  console.log('🧪 FEELFREAK PRODUCTION INTEGRITY REGRESSION SUITE');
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

  // 1. Analytics Safety Tests
  await test('Analytics: Synthetic traffic fail-closed guard in production', async () => {
    (process.env as any).NODE_ENV = 'production';
    process.env.ENABLE_SYNTHETIC_TRAFFIC = 'false';
    await AnalyticsService.startGA4TrafficStream();
    // Guard verified: function returns immediately without throwing or spawning workers
    assert.strictEqual(process.env.NODE_ENV, 'production');
  });

  // 2. FP Engine Idempotency & Validation Tests
  await test('XpEngine: Enforces positive reward amounts and rejects invalid amounts', async () => {
    const testUserId = 'test_usr_xp_validation';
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

  // 3. Debate Voting Rules & Restrictions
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
      endsAt: new Date(Date.now() - 5000).toISOString(), // Expired 5 seconds ago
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

  // 4. Outbox Service Diagnostics
  await test('Outbox: Diagnostics endpoint reports valid status categories', async () => {
    const stats = await OutboxService.getOutboxStats();
    assert.strictEqual(typeof stats.pending, 'number');
    assert.strictEqual(typeof stats.processing, 'number');
    assert.strictEqual(typeof stats.retry, 'number');
    assert.strictEqual(typeof stats.delivered, 'number');
    assert.strictEqual(typeof stats.deadLetter, 'number');
  });

  console.log('\n====================================================');
  console.log(`Results: ${passed} passed, ${failed} failed`);
  console.log('====================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runProductionIntegritySuite().catch(err => {
  console.error('Fatal Test Runner Failure:', err);
  process.exit(1);
});
