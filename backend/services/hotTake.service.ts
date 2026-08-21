import { store } from '../db/store';
import { HotTake } from '../types/index';
import { XpEngine } from './game/xp.engine';
import { AchievementEngine } from './game/achievement.engine';

export class HotTakeService {
  public static getAll(): HotTake[] {
    return Array.from(store.hotTakes.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  public static react(
    takeId: string,
    userId: string,
    reaction: 'AGREE' | 'MAYBE' | 'DISAGREE'
  ): { hotTake: HotTake; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } } {
    const take = store.hotTakes.get(takeId);
    if (!take) throw new Error('Hot take not found');

    // Creator / Author cannot react on their own hot take
    if (take.authorId === userId) {
      throw new Error('You cannot react to your own hot take.');
    }

    if (take.userReaction === reaction) {
      return {
        hotTake: take,
        xpResult: { fpAwarded: 0, newTotalFp: store.users.get(userId)?.fp || 0, levelUp: false },
      };
    }

    if (take.userReaction) {
      if (take.userReaction === 'AGREE') take.reactions.agree--;
      if (take.userReaction === 'MAYBE') take.reactions.maybe--;
      if (take.userReaction === 'DISAGREE') take.reactions.disagree--;
    }

    if (reaction === 'AGREE') take.reactions.agree++;
    if (reaction === 'MAYBE') take.reactions.maybe++;
    if (reaction === 'DISAGREE') take.reactions.disagree++;

    take.userReaction = reaction;

    // Persist hot take reactions & user interaction to MySQL
    import('../db/mysql').then(({ pool }) => {
      pool.query(
        'UPDATE hot_takes SET reactions_agree = ?, reactions_maybe = ?, reactions_disagree = ?, fp_earned = ? WHERE id = ?',
        [take.reactions.agree, take.reactions.maybe, take.reactions.disagree, take.fpEarned, take.id]
      ).catch(e => console.warn('Hot take reaction DB update error:', e.message));

      pool.query(
        `INSERT INTO user_interactions (id, user_id, target_type, target_id, action_value)
         VALUES (?, ?, 'HOT_TAKE_REACTION', ?, ?)
         ON DUPLICATE KEY UPDATE action_value = VALUES(action_value)`,
        [`ht_${take.id}_${userId}`, userId, take.id, reaction]
      ).catch(e => console.warn('User interaction DB error:', e.message));
    });

    // Reward author with FP on reaction
    XpEngine.awardXP(take.authorId, 1, 'Reaction received on Hot Take', 'HOT_TAKE');
    take.fpEarned += 1;

    // Reward reactor
    const xpResult = XpEngine.awardXP(userId, XpEngine.getRuleAmount('REACT_HOT_TAKE'), 'Reacted to Hot Take', 'HOT_TAKE');
    return { hotTake: take, xpResult };
  }

  public static create(
    userId: string,
    content: string,
    topic: string,
    imageUrl?: string
  ): { hotTake: HotTake; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } } {
    const user = store.users.get(userId);
    if (!user) throw new Error('User not found');

    const newTake: HotTake = {
      id: `take_${Date.now()}`,
      authorId: user.id,
      authorUsername: user.username,
      authorAvatar: user.avatar,
      authorRole: user.role,
      authorLevel: user.level,
      content,
      imageUrl,
      topic: topic || 'Unfiltered Opinion',
      reactions: { agree: 1, maybe: 0, disagree: 0 },
      commentsCount: 0,
      fpEarned: 15,
      createdAt: new Date().toISOString(),
    };

    store.hotTakes.set(newTake.id, newTake);
    user.stats.hotTakesCreated++;

    // Persist to MySQL
    import('../db/mysql').then(({ pool }) => {
      pool.query(
        `INSERT INTO hot_takes (id, author_id, author_username, author_avatar, author_role, author_level, content, image_url, topic, reactions_agree, fp_earned, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 15, ?)`,
        [
          newTake.id,
          newTake.authorId,
          newTake.authorUsername,
          newTake.authorAvatar,
          newTake.authorRole,
          newTake.authorLevel,
          newTake.content,
          newTake.imageUrl || null,
          newTake.topic,
          newTake.createdAt,
        ]
      ).catch(err => console.warn('HotTake MySQL insert error:', err.message));
    });

    // Check achievement
    AchievementEngine.checkAndAward(userId, 'HOT_TAKE');

    const xpResult = XpEngine.awardXP(userId, XpEngine.getRuleAmount('POST_HOT_TAKE'), 'Posted Hot Take', 'HOT_TAKE');
    return { hotTake: newTake, xpResult };
  }
}
