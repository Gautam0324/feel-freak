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

  public static createBattle(userId: string, opponentId: string, topic: string, userStance: string, opponentStance: string): FreakBattle {
    const userA = store.users.get(userId);
    const userB = store.users.get(opponentId);
    if (!userA || !userB) throw new Error('Users not found');

    const battle: FreakBattle = {
      id: `bat_${Date.now()}`,
      topic,
      userA: {
        userId: userA.id,
        username: userA.username,
        avatar: userA.avatar,
        level: userA.level,
        reputation: userA.reputation,
        stance: userStance,
        votes: 1,
      },
      userB: {
        userId: userB.id,
        username: userB.username,
        avatar: userB.avatar,
        level: userB.level,
        reputation: userB.reputation,
        stance: opponentStance,
        votes: 1,
      },
      status: 'LIVE',
      currentRound: 1,
      totalRounds: 3,
      spectatorCount: 45,
      endsInSeconds: 600,
      createdAt: new Date().toISOString(),
    };

    store.battles.set(battle.id, battle);
    return battle;
  }
}
