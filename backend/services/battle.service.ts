import { store } from '../db/store';
import { FreakBattle } from '../types/index';
import { XpEngine } from './game/xp.engine';

export class BattleService {
  public static getActiveBattles(): FreakBattle[] {
    const now = Date.now();
    const battles = Array.from(store.battles.values());

    for (const b of battles) {
      if (b.endsAt) {
        const msRemaining = new Date(b.endsAt).getTime() - now;
        b.endsInSeconds = Math.max(0, Math.floor(msRemaining / 1000));

        // When expiration countdown reaches 0 and battle is still marked LIVE/PENDING
        if (msRemaining <= 0 && b.status !== 'FINISHED' && b.status !== 'REJECTED') {
          b.status = 'FINISHED';
          const votesA = b.userA?.votes || 0;
          const votesB = b.userB?.votes || 0;

          if (votesA > votesB) {
            b.winner = 'A';
          } else if (votesB > votesA) {
            b.winner = 'B';
          } else {
            b.winner = 'DRAW';
          }

          // Persist finished status and winner to MySQL
          import('../db/mysql').then(({ pool }) => {
            pool.query(
              'UPDATE freak_battles SET status = ?, winner = ?, ends_in_seconds = 0 WHERE id = ?',
              [b.status, b.winner, b.id]
            ).catch(e => console.warn('Battle finish update error:', e.message));
          });
        }
      }
    }

    // If there is no currently LIVE or PENDING battle, automatically start the next 1-hour clash
    const hasLiveBattle = battles.some(b => b.status === 'LIVE' || b.status === 'PENDING' || (b.endsInSeconds && b.endsInSeconds > 0));
    if (!hasLiveBattle) {
      this.autoSpawnNextBattle().catch(err => console.warn('Auto battle spawn notice:', err.message));
    }

    return battles;
  }

  public static async autoSpawnNextBattle(): Promise<FreakBattle | null> {
    const TOPICS = [
      {
        topic: 'Will Artificial Super Intelligence (ASI) emerge before 2029?',
        stanceA: 'YES - Exponential scaling in compute & reasoning',
        stanceB: 'NO - Diminishing returns & energy constraints'
      },
      {
        topic: 'Should AI Code Generators replace junior software engineers by 2027?',
        stanceA: 'YES - Autonomous agentic workflows are 10x faster',
        stanceB: 'NO - System architecture & edge debugging require human intuition'
      },
      {
        topic: 'Is Remote Work structurally superior to Office Co-Location for tech startups?',
        stanceA: 'YES - Access to global elite talent without geographic limits',
        stanceB: 'NO - In-person serendipity & high-bandwidth collaboration win'
      },
      {
        topic: 'Will Open-Source LLMs permanently outcompete Closed-Source Frontier Models?',
        stanceA: 'YES - Decentralized global developer ecosystems move faster',
        stanceB: 'NO - Massive $50B+ cluster training moats remain insurmountable'
      },
      {
        topic: 'Should social media algorithms be legally mandated to be 100% open-source?',
        stanceA: 'YES - Algorithmic transparency protects public discourse',
        stanceB: 'NO - Proprietary ranking models are intellectual property'
      }
    ];

    const users = Array.from(store.users.values()).filter(u => u.username !== 'admin');
    if (users.length < 2) return null;

    const userA = users[Math.floor(Math.random() * users.length)];
    let userB = users[Math.floor(Math.random() * users.length)];
    while (userB.id === userA.id) {
      userB = users[Math.floor(Math.random() * users.length)];
    }

    const randomPick = TOPICS[Math.floor(Math.random() * TOPICS.length)];
    const now = new Date();
    const endsAt = new Date(now.getTime() + 3600 * 1000).toISOString();

    const newBattle: FreakBattle = {
      id: `battle_arena_${Date.now()}`,
      topic: randomPick.topic,
      userA: {
        userId: userA.id,
        username: userA.username,
        avatar: userA.avatar || '',
        level: userA.level || 5,
        reputation: userA.reputation || 120,
        stance: randomPick.stanceA,
        votes: Math.floor(Math.random() * 5) + 3,
      },
      userB: {
        userId: userB.id,
        username: userB.username,
        avatar: userB.avatar || '',
        level: userB.level || 6,
        reputation: userB.reputation || 130,
        stance: randomPick.stanceB,
        votes: Math.floor(Math.random() * 5) + 3,
      },
      status: 'LIVE',
      currentRound: 1,
      totalRounds: 1,
      spectatorCount: Math.floor(Math.random() * 40) + 20,
      endsInSeconds: 3600,
      endsAt,
      createdAt: now.toISOString(),
    };

    store.battles.set(newBattle.id, newBattle);

    const { pool } = await import('../db/mysql');
    pool.query(
      `INSERT INTO freak_battles (id, topic, user_a, user_b, status, current_round, total_rounds, spectator_count, ends_in_seconds, ends_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        newBattle.id,
        newBattle.topic,
        JSON.stringify(newBattle.userA),
        JSON.stringify(newBattle.userB),
        newBattle.status,
        newBattle.currentRound,
        newBattle.totalRounds,
        newBattle.spectatorCount,
        newBattle.endsInSeconds,
        newBattle.endsAt,
        newBattle.createdAt,
      ]
    ).catch(e => console.warn('Next Battle DB insert error:', e.message));

    return newBattle;
  }

  public static getBattleById(id: string): FreakBattle | null {
    const battle = store.battles.get(id) || null;
    if (!battle) return null;

    if (battle.endsAt) {
      const msRemaining = new Date(battle.endsAt).getTime() - Date.now();
      battle.endsInSeconds = Math.max(0, Math.floor(msRemaining / 1000));

      if (msRemaining <= 0 && battle.status !== 'FINISHED' && battle.status !== 'REJECTED') {
        battle.status = 'FINISHED';
        const votesA = battle.userA?.votes || 0;
        const votesB = battle.userB?.votes || 0;

        if (votesA > votesB) {
          battle.winner = 'A';
        } else if (votesB > votesA) {
          battle.winner = 'B';
        } else {
          battle.winner = 'DRAW';
        }

        import('../db/mysql').then(({ pool }) => {
          pool.query(
            'UPDATE freak_battles SET status = ?, winner = ?, ends_in_seconds = 0 WHERE id = ?',
            [battle.status, battle.winner, battle.id]
          ).catch(e => console.warn('Battle finish update error:', e.message));
        });
      }
    }

    return battle;
  }

  public static async voteSide(
    battleId: string,
    userId: string,
    side: 'A' | 'B'
  ): Promise<{ battle: FreakBattle; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } }> {
    const battle = store.battles.get(battleId);
    if (!battle) throw new Error('Battle not found');

    if (battle.userVotedSide === side) {
      return {
        battle,
        xpResult: { fpAwarded: 0, newTotalFp: store.users.get(userId)?.fp || 0, levelUp: false },
      };
    }

    if (battle.userVotedSide) {
      if (battle.userVotedSide === 'A') battle.userA.votes--;
      else battle.userB.votes--;
    }

    if (side === 'A') battle.userA.votes++;
    else battle.userB.votes++;

    battle.userVotedSide = side;
    battle.spectatorCount += 1;

    // Persist battle vote & user interaction to MySQL
    import('../db/mysql').then(({ pool }) => {
      pool.query(
        'UPDATE freak_battles SET user_a = ?, user_b = ?, spectator_count = ? WHERE id = ?',
        [JSON.stringify(battle.userA), JSON.stringify(battle.userB), battle.spectatorCount, battle.id]
      ).catch(e => console.warn('Battle vote DB update error:', e.message));

      pool.query(
        `INSERT INTO user_interactions (id, user_id, target_type, target_id, action_value)
         VALUES (?, ?, 'BATTLE_VOTE', ?, ?)
         ON DUPLICATE KEY UPDATE action_value = VALUES(action_value)`,
        [`battle_vote_${battle.id}_${userId}`, userId, battle.id, side]
      ).catch(e => console.warn('User interaction DB error:', e.message));
    });

    const xpResult = await XpEngine.awardXP(
      userId,
      XpEngine.getRuleAmount('VOTE_BATTLE'),
      'Voted in Freak Battle Arena',
      'DEBATE',
      `fp_bvote_${battle.id}_${userId}`
    );
    return { battle, xpResult };
  }

  public static async createBattle(
    userId: string,
    opponentIdentifier: string,
    topic: string,
    userStance: string = 'PRO',
    opponentStance: string = 'CON'
  ): Promise<FreakBattle> {
    let userA = store.users.get(userId);
    let userB: any = null;

    const { pool } = await import('../db/mysql');

    if (!userA) {
      const [rowsA] = await pool.query<any[]>('SELECT * FROM users WHERE id = ? LIMIT 1', [userId]);
      if (rowsA.length > 0) userA = rowsA[0];
    }

    // Try finding opponent by username or ID in memory first
    const cleanOpponent = opponentIdentifier.trim().toLowerCase().replace(/^@/, '');
    userB = Array.from(store.users.values()).find(
      u => u.id === opponentIdentifier || u.username.toLowerCase() === cleanOpponent
    );

    if (!userB) {
      const [rowsB] = await pool.query<any[]>(
        'SELECT * FROM users WHERE id = ? OR LOWER(username) = ? LIMIT 1',
        [opponentIdentifier, cleanOpponent]
      );
      if (rowsB.length > 0) {
        userB = {
          id: rowsB[0].id,
          username: rowsB[0].username,
          avatar: rowsB[0].avatar,
          level: rowsB[0].level || 1,
          reputation: rowsB[0].reputation || 100,
        };
      }
    }

    if (!userA) throw new Error('Challenger user not found');
    if (!userB) throw new Error(`Opponent "@${opponentIdentifier}" not found in FeelFreak database`);

    const now = new Date();
    const endsAt = new Date(now.getTime() + 3600 * 1000).toISOString();

    const battle: FreakBattle = {
      id: `bat_${Date.now()}`,
      topic: topic || 'High-Stakes AI Conviction Clash',
      userA: {
        userId: userA.id,
        username: userA.username,
        avatar: userA.avatar,
        level: userA.level || 1,
        reputation: userA.reputation || 100,
        stance: userStance || 'PRO',
        votes: 1,
      },
      userB: {
        userId: userB.id,
        username: userB.username,
        avatar: userB.avatar,
        level: userB.level || 1,
        reputation: userB.reputation || 100,
        stance: opponentStance || 'CON',
        votes: 1,
      },
      status: 'PENDING',
      currentRound: 1,
      totalRounds: 3,
      spectatorCount: 12,
      endsInSeconds: 3600,
      endsAt,
      createdAt: now.toISOString(),
    };

    store.battles.set(battle.id, battle);
    await XpEngine.awardXP(userA.id, 50, `Launched 1v1 Battle vs @${userB.username}`, 'DEBATE', `fp_battle_launch_${battle.id}`);

    // Persist battle to MySQL database
    pool.query(
      `INSERT INTO freak_battles (id, topic, user_a, user_b, status, current_round, total_rounds, spectator_count, ends_in_seconds, ends_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        battle.id,
        battle.topic,
        JSON.stringify(battle.userA),
        JSON.stringify(battle.userB),
        battle.status,
        battle.currentRound,
        battle.totalRounds,
        battle.spectatorCount,
        battle.endsInSeconds,
        battle.endsAt,
        battle.createdAt,
      ]
    ).catch(e => console.warn('Battle DB insert error:', e.message));

    // Notify challenged opponent with challengeId
    const notification: any = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      userId: userB.id,
      type: 'CHALLENGE_RECEIVED',
      title: '⚔️ 1v1 Arena Challenge Issued!',
      message: `@${userA.username} challenged your post: "${topic}"!`,
      link: `/battles/${battle.id}`,
      read: false,
      meta: {
        battleId: battle.id,
        challengerUsername: userA.username,
        challengerAvatar: userA.avatar,
        topic,
        status: 'PENDING',
      },
      createdAt: new Date().toISOString(),
    };

    const notifList = store.notifications.get(userB.id) || [];
    store.notifications.set(userB.id, [notification, ...notifList]);

    // Persist notification to MySQL
    pool.query(
      `INSERT INTO notifications (id, user_id, type, title, message, link, is_read, meta, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 0, ?, NOW())`,
      [
        notification.id,
        notification.userId,
        notification.type,
        notification.title,
        notification.message,
        notification.link,
        JSON.stringify(notification.meta),
      ]
    ).catch(e => console.warn('Notification DB insert error:', e.message));

    return battle;
  }

  public static async respondToChallenge(
    userId: string,
    battleId: string,
    action: 'ACCEPT' | 'REJECT'
  ): Promise<{ battle: FreakBattle; xpResult?: any }> {
    const battle = store.battles.get(battleId);
    if (!battle) throw new Error('Battle not found');

    if (battle.userB.userId !== userId) {
      throw new Error('Only the challenged host can accept or reject this challenge');
    }

    const { pool } = await import('../db/mysql');

    if (action === 'ACCEPT') {
      battle.status = 'LIVE';
      const xpResult = await XpEngine.awardXP(
        userId,
        50,
        `Accepted 1v1 Arena Challenge vs @${battle.userA.username}`,
        'DEBATE',
        `fp_battle_accept_${battle.id}_${userId}`
      );

      // Mark the challenge notification as read/resolved for the host
      const hostNotifs = store.notifications.get(userId) || [];
      hostNotifs.forEach(n => {
        if (n.type === 'CHALLENGE_RECEIVED' && (n.meta?.battleId === battle.id || n.link?.includes(battle.id))) {
          n.read = true;
          if (n.meta) n.meta.status = 'ACCEPTED';
        }
      });

      // Notify challenger that challenge was accepted
      const notifToChallenger: any = {
        id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        userId: battle.userA.userId,
        type: 'BATTLE_START',
        title: '⚔️ Challenge Accepted!',
        message: `@${battle.userB.username} has ACCEPTED your 1v1 battle challenge! The Arena is LIVE!`,
        link: `/battles/${battle.id}`,
        read: false,
        meta: { battleId: battle.id, status: 'ACCEPTED' },
        createdAt: new Date().toISOString(),
      };

      const challengerNotifs = store.notifications.get(battle.userA.userId) || [];
      store.notifications.set(battle.userA.userId, [notifToChallenger, ...challengerNotifs]);

      pool.query('UPDATE freak_battles SET status = ? WHERE id = ?', ['LIVE', battle.id])
        .catch(e => console.warn('Battle status DB update error:', e.message));

      pool.query("UPDATE notifications SET is_read = 1 WHERE user_id = ? AND type = 'CHALLENGE_RECEIVED' AND link LIKE ?", [userId, `%${battle.id}%`])
        .catch(e => console.warn('Notification read DB update error:', e.message));

      pool.query(
        `INSERT INTO notifications (id, user_id, type, title, message, link, is_read, meta, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 0, ?, NOW())`,
        [notifToChallenger.id, notifToChallenger.userId, notifToChallenger.type, notifToChallenger.title, notifToChallenger.message, notifToChallenger.link, JSON.stringify(notifToChallenger.meta)]
      ).catch(e => console.warn('Notification insert error:', e.message));

      return { battle, xpResult };
    } else {
      battle.status = 'REJECTED';

      // Mark the challenge notification as read/resolved for the host
      const hostNotifs = store.notifications.get(userId) || [];
      hostNotifs.forEach(n => {
        if (n.type === 'CHALLENGE_RECEIVED' && (n.meta?.battleId === battle.id || n.link?.includes(battle.id))) {
          n.read = true;
          if (n.meta) n.meta.status = 'REJECTED';
        }
      });

      // Notify challenger that challenge was declined
      const notifToChallenger: any = {
        id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        userId: battle.userA.userId,
        type: 'DEBATE_REPLY',
        title: '🛡️ Challenge Declined',
        message: `@${battle.userB.username} has declined the 1v1 battle challenge.`,
        link: `/battles`,
        read: false,
        meta: { battleId: battle.id, status: 'REJECTED' },
        createdAt: new Date().toISOString(),
      };

      const challengerNotifs = store.notifications.get(battle.userA.userId) || [];
      store.notifications.set(battle.userA.userId, [notifToChallenger, ...challengerNotifs]);

      pool.query('UPDATE freak_battles SET status = ? WHERE id = ?', ['REJECTED', battle.id])
        .catch(e => console.warn('Battle status DB update error:', e.message));

      pool.query("UPDATE notifications SET is_read = 1 WHERE user_id = ? AND type = 'CHALLENGE_RECEIVED' AND link LIKE ?", [userId, `%${battle.id}%`])
        .catch(e => console.warn('Notification read DB update error:', e.message));

      pool.query(
        `INSERT INTO notifications (id, user_id, type, title, message, link, is_read, meta, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 0, ?, NOW())`,
        [notifToChallenger.id, notifToChallenger.userId, notifToChallenger.type, notifToChallenger.title, notifToChallenger.message, notifToChallenger.link, JSON.stringify(notifToChallenger.meta)]
      ).catch(e => console.warn('Notification insert error:', e.message));

      return { battle };
    }
  }
}
