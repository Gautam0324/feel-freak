import { store } from '../db/store';
import { Prediction } from '../types/index';
import { XpEngine } from './game/xp.engine';
import { AchievementEngine } from './game/achievement.engine';

export class PredictionService {
  public static getAll(): Prediction[] {
    return Array.from(store.predictions.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  public static enterPrediction(
    predictionId: string,
    userId: string,
    optionId: string,
    amountFP: number
  ): { prediction: Prediction; newTotalFp: number } {
    const pred = store.predictions.get(predictionId);
    const user = store.users.get(userId);
    if (!pred || !user) throw new Error('Prediction or user not found');

    if (user.fp < amountFP) {
      throw new Error(`Insufficient Freak Points. You have ${user.fp} FP, but attempted to stake ${amountFP} FP.`);
    }

    const opt = pred.options.find(o => o.id === optionId);
    if (!opt) throw new Error('Invalid option selected');

    // Deduct staked FP
    user.fp -= amountFP;
    opt.totalStaked += amountFP;
    opt.votesCount++;
    pred.totalPoolFP += amountFP;

    pred.userEntry = {
      optionId,
      amountFP,
      placedAt: new Date().toISOString(),
      claimed: false,
    };

    user.stats.predictionsTotal++;

    // Invalidate cache
    store.clearCachePrefix('predictions');

    return { prediction: pred, newTotalFp: user.fp };
  }

  public static async resolvePrediction(
    predictionId: string,
    winningOptionId: string
  ): Promise<{ prediction: Prediction; totalPayoutFP: number }> {
    const pred = store.predictions.get(predictionId);
    if (!pred) throw new Error('Prediction not found');

    pred.status = 'RESOLVED';
    pred.winningOptionId = winningOptionId;

    let totalPayout = 0;
    // Check if demo user won
    if (pred.userEntry && pred.userEntry.optionId === winningOptionId && !pred.userEntry.claimed) {
      const winningOpt = pred.options.find(o => o.id === winningOptionId);
      const mult = winningOpt?.multiplier || 2.0;
      const payout = Math.round(pred.userEntry.amountFP * mult);
      totalPayout += payout;

      const user = store.users.get('u_gautam');
      if (user) {
        user.stats.predictionsCorrect++;
        await XpEngine.awardXP(
          user.id,
          payout,
          `Prediction Won: ${pred.title.slice(0, 30)}...`,
          'PREDICTION',
          `fp_pred_win_${pred.id}_${user.id}`
        );
        AchievementEngine.checkAndAward(user.id, 'PREDICTION_WIN');
      }
      pred.userEntry.claimed = true;
    }

    return { prediction: pred, totalPayoutFP: totalPayout };
  }

  public static create(userId: string, data: {
    title: string;
    description: string;
    category: string;
    resolutionDate: string;
    optionAText: string;
    optionBText: string;
  }): Prediction {
    const newPred: Prediction = {
      id: `pred_${Date.now()}`,
      title: data.title,
      description: data.description,
      category: data.category || 'General',
      closesAt: new Date(Date.now() + 30 * 86400000).toISOString(),
      resolutionDate: data.resolutionDate,
      options: [
        { id: 'opt_1', text: data.optionAText, totalStaked: 500, multiplier: 2.0, votesCount: 1 },
        { id: 'opt_2', text: data.optionBText, totalStaked: 500, multiplier: 2.0, votesCount: 1 },
      ],
      totalPoolFP: 1000,
      status: 'OPEN',
      createdAt: new Date().toISOString(),
    };

    store.predictions.set(newPred.id, newPred);
    return newPred;
  }
}
