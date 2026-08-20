import { store } from '../db/store';
import { FreakBattle } from '../types/index';
import { XpEngine } from './game/xp.engine';

export class BattleService {
  public static getActiveBattles(): FreakBattle[] {
    return Array.from(store.battles.values());
  }

  public static getBattleById(id: string): FreakBattle | null {
    return store.battles.get(id) || null;
  }

  public static voteSide(
    battleId: string,
    userId: string,
    side: 'A' | 'B'
  ): { battle: FreakBattle; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } } {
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

    const xpResult = XpEngine.awardXP(userId, XpEngine.getRuleAmount('VOTE_BATTLE'), 'Voted in Freak Battle Arena', 'DEBATE');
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
      status: 'LIVE',
      currentRound: 1,
      totalRounds: 3,
      spectatorCount: 12,
      endsInSeconds: 600,
      createdAt: new Date().toISOString(),
    };

    store.battles.set(battle.id, battle);
    XpEngine.awardXP(userA.id, 50, `Launched 1v1 Battle vs @${userB.username}`, 'DEBATE');

    return battle;
  }
}
