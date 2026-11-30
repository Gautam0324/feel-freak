import { Request, Response } from 'express';
import { DebateService } from '../services/debate.service';
import { QuestionService } from '../services/question.service';
import { HotTakeService } from '../services/hotTake.service';
import { PredictionService } from '../services/prediction.service';
import { BattleService } from '../services/battle.service';
import { CommunityService } from '../services/community.service';
import { LeaderboardService } from '../services/leaderboard.service';
import { UserService } from '../services/user.service';
import { AuthService } from '../services/auth.service';
import { OnboardingService } from '../services/onboarding.service';
import { ChatService } from '../services/chat.service';
import { ModerationService } from '../services/moderation.service';
import { store } from '../db/store';
import { pool } from '../db/mysql';
import { User } from '../types/index';

export class AppController {
  // Helper to resolve currently authenticated user from Bearer Token
  private static async getAuthUser(req: Request): Promise<User | null> {
    const authHeader = (req as any).authHeader || req.headers?.authorization || (req.headers as any)?.['authorization'];
    if (authHeader && typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const user = await AuthService.getUserFromToken(token);
      if (user) return user;
    }
    return null;
  }

  private static isAdmin(user: User | null): boolean {
    return Boolean(user && (user.role === 'ADMIN' || (user.role as any) === 'SUPER_ADMIN'));
  }

  private static canModerate(user: User | null): boolean {
    return Boolean(user && (AppController.isAdmin(user) || user.role === 'MODERATOR'));
  }

  // Auth endpoints
  public static async checkUsername(req: Request, res: Response) {
    try {
      const username = (req.query?.username as string) || (req.body?.username as string) || '';
      const result = await AuthService.checkUsername(username);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async register(req: Request, res: Response) {
    try {
      const result = await AuthService.register(req.body);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async login(req: Request, res: Response) {
    try {
      const result = await AuthService.login(req.body);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(401).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async forgotPassword(req: Request, res: Response) {
    try {
      const { email } = req.body as { email: string };
      const result = await AuthService.forgotPassword(email);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async resetPassword(req: Request, res: Response) {
    try {
      const { token, newPassword } = req.body as { token: string; newPassword: string };
      const result = await AuthService.resetPassword(token, newPassword);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }


  // Current user & Auth
  public static async getMe(req: Request, res: Response) {
    try {
      const user = await AppController.getAuthUser(req);
      if (!user) {
        return res.json({ success: true, data: { user: null, missions: [], notifications: [] } });
      }

      try {
        const [rankRows] = await pool.query<any[]>(
          'SELECT COUNT(*) as higherRankCount FROM users WHERE fp > ?',
          [user.fp || 0]
        );
        user.globalRank = (rankRows[0]?.higherRankCount || 0) + 1;
      } catch (e: any) {
        user.globalRank = 1;
      }

      // Calculate exact followers & following counts
      if (!user.followerIds) {
        user.followerIds = Array.from(store.users.values())
          .filter(u => u.followingUserIds?.includes(user.id))
          .map(u => u.id);
      }
      user.followersCount = user.followerIds.length;
      user.followingCount = user.followingUserIds?.length || 0;

      // Automatic daily streak check-in on first login/access of the day
      let streakAwarded: { fpAwarded: number; newStreakDays: number; message: string } | null = null;
      try {
        const now = new Date();
        const lastActive = user.lastActiveDate ? new Date(user.lastActiveDate) : null;
        let shouldAward = false;

        if (lastActive) {
          const diffMs = now.getTime() - lastActive.getTime();
          const diffHours = diffMs / (1000 * 60 * 60);
          if (diffHours >= 20) {
            shouldAward = true;
          }
        } else {
          shouldAward = true;
        }

        if (shouldAward) {
          const streakRes = await UserService.checkInStreak(user.id);
          streakAwarded = {
            fpAwarded: streakRes.xpResult.fpAwarded,
            newStreakDays: streakRes.user.streakDays,
            message: `Daily streak claimed! +${streakRes.xpResult.fpAwarded} FP • Streak: ${streakRes.user.streakDays} Days`,
          };
        }
      } catch (err) {
        // already claimed or handled
      }

      const missions = UserService.getMissions(user.id);
      const notifications = UserService.getNotifications(user.id);

      // Fetch user tutorial status from database
      const tutorialStatus = await OnboardingService.getTutorialStatus(user.id);
      (user as any).tutorial_required = tutorialStatus.tutorial_required;

      return res.json({ 
        success: true, 
        data: { 
          user, 
          missions, 
          notifications, 
          streakAwarded, 
          tutorial_required: tutorialStatus.tutorial_required 
        } 
      });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  // Onboarding / Tutorial Status
  public static async getOnboardingStatus(req: Request, res: Response) {
    try {
      const user = await AppController.getAuthUser(req);
      if (!user) {
        return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      }
      const status = await OnboardingService.getTutorialStatus(user.id);
      return res.json({ success: true, data: status });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async updateOnboardingStatus(req: Request, res: Response) {
    try {
      const user = await AppController.getAuthUser(req);
      if (!user) {
        return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      }
      const tutorialRequired = req.body?.tutorial_required !== undefined ? Number(req.body.tutorial_required) : 0;
      const status = await OnboardingService.updateTutorialStatus(user.id, tutorialRequired);
      return res.json({ success: true, data: status });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async updateProfile(req: Request, res: Response) {
    try {
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      const updated = await UserService.updateProfile(user.id, req.body);
      return res.json({ success: true, data: updated });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async streakCheckIn(req: Request, res: Response) {
    try {
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      const result = UserService.checkInStreak(user.id);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async claimMission(req: Request, res: Response) {
    try {
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      const { missionId } = req.params as any;
      const result = await UserService.claimMission(user.id, missionId);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async getUserProfile(req: Request, res: Response) {
    try {
      const { username } = req.params as any;
      const user = await UserService.getByUsername(username);
      if (!user) return res.status(404).json({ success: false, error: { message: 'User not found' } });
      
      // Calculate followers & following counts
      if (!user.followerIds) {
        user.followerIds = Array.from(store.users.values())
          .filter(u => u.followingUserIds?.includes(user.id))
          .map(u => u.id);
      }
      user.followersCount = user.followerIds.length;
      user.followingCount = user.followingUserIds?.length || 0;

      const xpHistory = UserService.getXpHistory(user.id);
      return res.json({ success: true, data: { user, xpHistory } });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async searchUsers(req: Request, res: Response) {
    try {
      const { q } = req.query as { q?: string };
      if (!q || !q.trim()) {
        return res.json({ success: true, data: [] });
      }
      const users = await UserService.searchUsers(q.trim());
      return res.json({ success: true, data: users });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async toggleFollowUser(req: Request, res: Response) {
    try {
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      const { targetUserId } = req.params as any;
      const result = UserService.toggleFollowUser(user.id, targetUserId);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  // Debates
  public static async getDebates(req: Request, res: Response) {
    try {
      const { category, status } = req.query as { category?: string; status?: string };
      const user = await AppController.getAuthUser(req);
      const debates = await DebateService.getAllDebatesForUser(user ? user.id : undefined, category, status);
      return res.json({ success: true, data: debates });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async getDebateById(req: Request, res: Response) {
    try {
      const { id } = req.params as any;
      const result = await DebateService.getDebateById(id);
      if (!result) return res.status(404).json({ success: false, error: { message: 'Debate not found' } });
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async voteDebate(req: Request, res: Response) {
    try {
      const { id } = req.params as any;
      const { side } = req.body;
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      const result = await DebateService.voteDebate(id, user.id, side);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async reactDebate(req: Request, res: Response) {
    try {
      const { id } = req.params as any;
      const { reaction } = req.body; // 'LIKE' | 'LOVE' | 'FIRE' | 'MIND_BLOWN' | 'LAUGH' | 'INSIGHTFUL'
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });

      let debate = store.debates.get(id);
      if (!debate) {
        debate = Array.from(store.debates.values()).find(d => d.slug === id || d.id === id);
      }
      if (!debate) return res.status(404).json({ success: false, error: { message: 'Debate not found' } });

      if (!debate.reactions) {
        debate.reactions = { LIKE: 0, LOVE: 0, FIRE: 0, MIND_BLOWN: 0, LAUGH: 0, INSIGHTFUL: 0 };
      }

      // Check user previous reaction from DB or memory
      let prevReaction = debate.userReaction;
      try {
        const [existing] = await pool.query<any[]>(
          'SELECT action_value FROM user_interactions WHERE user_id = ? AND target_type = ? AND target_id = ? LIMIT 1',
          [user.id, 'DEBATE_REACTION', debate.id]
        );
        if (existing && existing.length > 0) {
          prevReaction = existing[0].action_value as any;
        }
      } catch (err) {}

      let newReaction: string | null = reaction;

      if (prevReaction === reaction) {
        // Toggle OFF
        debate.reactions[reaction as keyof typeof debate.reactions] = Math.max(0, (debate.reactions[reaction as keyof typeof debate.reactions] || 1) - 1);
        debate.userReaction = undefined;
        newReaction = null;

        pool.query(
          'DELETE FROM user_interactions WHERE user_id = ? AND target_type = ? AND target_id = ?',
          [user.id, 'DEBATE_REACTION', debate.id]
        ).catch(console.warn);
      } else {
        // Switch or new reaction
        if (prevReaction && debate.reactions[prevReaction as keyof typeof debate.reactions]) {
          debate.reactions[prevReaction as keyof typeof debate.reactions] = Math.max(0, debate.reactions[prevReaction as keyof typeof debate.reactions] - 1);
        }
        debate.reactions[reaction as keyof typeof debate.reactions] = ((debate.reactions[reaction as keyof typeof debate.reactions] || 0) + 1);
        debate.userReaction = reaction;

        pool.query(
          `INSERT INTO user_interactions (id, user_id, target_type, target_id, action_value)
           VALUES (?, ?, 'DEBATE_REACTION', ?, ?)
           ON DUPLICATE KEY UPDATE action_value = VALUES(action_value)`,
          [`d_react_${debate.id}_${user.id}`, user.id, debate.id, reaction]
        ).catch(console.warn);
      }

      // Persist reactions JSON to MySQL
      pool.query('UPDATE debates SET reactions = ? WHERE id = ?', [JSON.stringify(debate.reactions), debate.id]).catch(console.warn);

      return res.json({ success: true, data: { debate, reaction: newReaction } });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async addArgument(req: Request, res: Response) {
    try {
      const { id } = req.params as any;
      const { side, content } = req.body;
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      const result = DebateService.addArgument(id, user.id, side, content);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async upvoteArgument(req: Request, res: Response) {
    try {
      const { id, argId } = req.params as any;
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      const result = DebateService.upvoteArgument(id, argId, user.id);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async replyArgument(req: Request, res: Response) {
    try {
      const { id, argId } = req.params as any;
      const { text } = req.body;
      if (!text || !text.trim()) {
        return res.status(400).json({ success: false, error: { message: 'Reply text is required' } });
      }
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      const result = await DebateService.replyToArgument(id, argId, user.id, text.trim());
      return res.status(201).json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async createDebate(req: Request, res: Response) {
    try {
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      const result = await DebateService.createDebate(user.id, req.body);
      return res.status(201).json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  // Questions
  public static async getQuestions(req: Request, res: Response) {
    try {
      const { category } = req.query as { category?: string };
      const user = await AppController.getAuthUser(req);
      const questions = await QuestionService.getAllQuestionsForUser(user ? user.id : undefined, category);
      const daily = QuestionService.getDailyGlobal();
      return res.json({ success: true, data: { questions, daily } });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async voteQuestion(req: Request, res: Response) {
    try {
      const { id } = req.params as any;
      const { vote } = req.body;
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      const result = await QuestionService.voteQuestion(id, user.id, vote);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async reactQuestion(req: Request, res: Response) {
    try {
      const { id } = req.params as any;
      const { reaction } = req.body;
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });

      let question = store.questions.get(id);
      if (!question) {
        question = Array.from(store.questions.values()).find(q => q.slug === id || q.id === id);
      }
      if (!question) return res.status(404).json({ success: false, error: { message: 'Question not found' } });

      if (!question.reactions) {
        question.reactions = { LIKE: 0, LOVE: 0, FIRE: 0, MIND_BLOWN: 0, LAUGH: 0, INSIGHTFUL: 0 };
      }

      // Check user previous reaction
      let prevReaction = question.userReaction;
      try {
        const [existing] = await pool.query<any[]>(
          'SELECT action_value FROM user_interactions WHERE user_id = ? AND target_type = ? AND target_id = ? LIMIT 1',
          [user.id, 'QUESTION_REACTION', question.id]
        );
        if (existing && existing.length > 0) {
          prevReaction = existing[0].action_value as any;
        }
      } catch (err) {}

      let newReaction: string | null = reaction;

      if (prevReaction === reaction) {
        // Toggle OFF
        question.reactions[reaction as keyof typeof question.reactions] = Math.max(0, (question.reactions[reaction as keyof typeof question.reactions] || 1) - 1);
        question.userReaction = undefined;
        newReaction = null;

        pool.query(
          'DELETE FROM user_interactions WHERE user_id = ? AND target_type = ? AND target_id = ?',
          [user.id, 'QUESTION_REACTION', question.id]
        ).catch(console.warn);
      } else {
        // Switch or new reaction
        if (prevReaction && question.reactions[prevReaction as keyof typeof question.reactions]) {
          question.reactions[prevReaction as keyof typeof question.reactions] = Math.max(0, question.reactions[prevReaction as keyof typeof question.reactions] - 1);
        }
        question.reactions[reaction as keyof typeof question.reactions] = ((question.reactions[reaction as keyof typeof question.reactions] || 0) + 1);
        question.userReaction = reaction;

        pool.query(
          `INSERT INTO user_interactions (id, user_id, target_type, target_id, action_value)
           VALUES (?, ?, 'QUESTION_REACTION', ?, ?)
           ON DUPLICATE KEY UPDATE action_value = VALUES(action_value)`,
          [`q_react_${question.id}_${user.id}`, user.id, question.id, reaction]
        ).catch(console.warn);
      }

      // Persist reactions JSON to MySQL
      pool.query('UPDATE questions SET reactions = ? WHERE id = ?', [JSON.stringify(question.reactions), question.id]).catch(console.warn);

      return res.json({ success: true, data: { question, reaction: newReaction } });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async createQuestion(req: Request, res: Response) {
    try {
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      const result = await QuestionService.createQuestion(user.id, req.body);
      return res.status(201).json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async getQuestionComments(req: Request, res: Response) {
    try {
      const { id } = req.params as any;
      const comments = await QuestionService.getComments(id);
      return res.json({ success: true, data: comments });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async addQuestionComment(req: Request, res: Response) {
    try {
      const { id } = req.params as any;
      const { content } = req.body;
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      const result = await QuestionService.addComment(id, user.id, content);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async replyQuestionComment(req: Request, res: Response) {
    try {
      const { id, commentId } = req.params as any;
      const { content } = req.body;
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      const result = await QuestionService.replyToComment(id, commentId, user.id, content);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  // Hot Takes
  public static getHotTakes(req: Request, res: Response) {
    try {
      const takes = HotTakeService.getAll();
      return res.json({ success: true, data: takes });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async reactHotTake(req: Request, res: Response) {
    try {
      const { id } = req.params as any;
      const { reaction } = req.body;
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      const result = HotTakeService.react(id, user.id, reaction);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async socialReactHotTake(req: Request, res: Response) {
    try {
      const { id } = req.params as any;
      const { reaction } = req.body;
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });

      const take = store.hotTakes.get(id);
      if (!take) return res.status(404).json({ success: false, error: { message: 'Hot Take not found' } });

      if (!take.socialReactions) {
        take.socialReactions = { LIKE: 0, LOVE: 0, FIRE: 0, MIND_BLOWN: 0, LAUGH: 0, INSIGHTFUL: 0 };
      }

      let prevReaction = take.userSocialReaction;
      try {
        const [existing] = await pool.query<any[]>(
          'SELECT action_value FROM user_interactions WHERE user_id = ? AND target_type = ? AND target_id = ? LIMIT 1',
          [user.id, 'HOT_TAKE_SOCIAL_REACTION', take.id]
        );
        if (existing && existing.length > 0) {
          prevReaction = existing[0].action_value as any;
        }
      } catch (err) {}

      let newReaction: string | null = reaction;

      if (prevReaction === reaction) {
        take.socialReactions[reaction as keyof typeof take.socialReactions] = Math.max(0, (take.socialReactions[reaction as keyof typeof take.socialReactions] || 1) - 1);
        take.userSocialReaction = undefined;
        newReaction = null;

        pool.query(
          'DELETE FROM user_interactions WHERE user_id = ? AND target_type = ? AND target_id = ?',
          [user.id, 'HOT_TAKE_SOCIAL_REACTION', take.id]
        ).catch(console.warn);
      } else {
        if (prevReaction && take.socialReactions[prevReaction as keyof typeof take.socialReactions]) {
          take.socialReactions[prevReaction as keyof typeof take.socialReactions] = Math.max(0, take.socialReactions[prevReaction as keyof typeof take.socialReactions] - 1);
        }
        take.socialReactions[reaction as keyof typeof take.socialReactions] = ((take.socialReactions[reaction as keyof typeof take.socialReactions] || 0) + 1);
        take.userSocialReaction = reaction;

        pool.query(
          `INSERT INTO user_interactions (id, user_id, target_type, target_id, action_value)
           VALUES (?, ?, 'HOT_TAKE_SOCIAL_REACTION', ?, ?)
           ON DUPLICATE KEY UPDATE action_value = VALUES(action_value)`,
          [`ht_sreact_${take.id}_${user.id}`, user.id, take.id, reaction]
        ).catch(console.warn);
      }

      pool.query('UPDATE hot_takes SET reactions = ? WHERE id = ?', [JSON.stringify(take.socialReactions), take.id]).catch(console.warn);

      return res.json({ success: true, data: { hotTake: take, reaction: newReaction } });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async createHotTake(req: Request, res: Response) {
    try {
      const user = await AppController.getAuthUser(req);
      const { content, topic } = req.body;
      const result = HotTakeService.create(user.id, content, topic);
      return res.status(201).json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async deleteDebate(req: Request, res: Response) {
    try {
      const { id } = req.params as any;
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      DebateService.deleteDebate(user.id, id);
      return res.json({ success: true, data: { id, deleted: true } });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async deleteQuestion(req: Request, res: Response) {
    try {
      const { id } = req.params as any;
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      QuestionService.deleteQuestion(user.id, id);
      return res.json({ success: true, data: { id, deleted: true } });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async deleteHotTake(req: Request, res: Response) {
    try {
      const { id } = req.params as any;
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      HotTakeService.delete(user.id, id);
      return res.json({ success: true, data: { id, deleted: true } });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  // Predictions
  public static getPredictions(req: Request, res: Response) {
    try {
      const predictions = PredictionService.getAll();
      return res.json({ success: true, data: predictions });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async enterPrediction(req: Request, res: Response) {
    try {
      const { id } = req.params as any;
      const { optionId, amountFP } = req.body;
      const user = await AppController.getAuthUser(req);
      const result = PredictionService.enterPrediction(id, user.id, optionId, Number(amountFP));
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async createPrediction(req: Request, res: Response) {
    try {
      const user = await AppController.getAuthUser(req);
      const result = PredictionService.create(user.id, req.body);
      return res.status(201).json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  // Battles
  public static getBattles(req: Request, res: Response) {
    try {
      const battles = BattleService.getActiveBattles();
      return res.json({ success: true, data: battles });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async voteBattle(req: Request, res: Response) {
    try {
      const { id } = req.params as any;
      const { side } = req.body;
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      const result = BattleService.voteSide(id, user.id, side);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async createBattle(req: Request, res: Response) {
    try {
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });

      const { opponentId, userBUsername, opponentUsername, topic, userStance, opponentStance } = req.body;
      const targetOpponent = userBUsername || opponentUsername || opponentId;
      if (!targetOpponent) {
        return res.status(400).json({ success: false, error: { message: 'Please specify an opponent username' } });
      }

      const battle = await BattleService.createBattle(user.id, targetOpponent, topic, userStance, opponentStance);
      return res.status(201).json({ success: true, data: battle });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async respondToBattleChallenge(req: Request, res: Response) {
    try {
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });

      const { id } = req.params as any;
      const { action } = req.body as { action: 'ACCEPT' | 'REJECT' };

      if (!action || (action !== 'ACCEPT' && action !== 'REJECT')) {
        return res.status(400).json({ success: false, error: { message: 'Invalid action. Must be ACCEPT or REJECT.' } });
      }

      const result = await BattleService.respondToChallenge(user.id, id, action);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  // Communities
  public static getCommunities(req: Request, res: Response) {
    try {
      const comms = CommunityService.getAll();
      return res.json({ success: true, data: comms });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async getCommunityBySlug(req: Request, res: Response) {
    try {
      const { slug } = req.params as any;
      const comm = CommunityService.getBySlug(slug);
      if (!comm) return res.status(404).json({ success: false, error: { message: 'Community not found' } });
      
      const debates = Array.from(store.debates.values()).filter(d => d.communityId === comm.id);
      const questions = Array.from(store.questions.values()).filter(q => q.communityId === comm.id);
      const captain = store.users.get(comm.captainId);

      // Fetch top 10 members of this tribe from MySQL / Memory
      let topUsers: User[] = [];
      try {
        const [rows] = await pool.query<any[]>(
          `SELECT id, username, display_name, freak_id, email, avatar, country, bio, role, title, frame, level, fp, total_fp_earned, reputation, global_rank, rank_delta, streak_days
           FROM users 
           WHERE favorite_community_id = ? 
              OR JSON_CONTAINS(following_community_ids, ?) 
              OR id = ?
           ORDER BY total_fp_earned DESC, fp DESC 
           LIMIT 10`,
          [comm.id, JSON.stringify(comm.id), comm.captainId || '']
        );
        if (rows && rows.length > 0) {
          topUsers = rows.map((u: any, idx: number) => ({
            id: u.id,
            username: u.username,
            displayName: u.display_name,
            freakId: u.freak_id,
            email: u.email,
            avatar: u.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${u.username}`,
            country: u.country || 'Global',
            bio: u.bio || '',
            role: u.id === comm.captainId ? 'CAPTAIN' : u.role || 'MEMBER',
            title: u.title || (idx === 0 ? 'Tribe Legend' : idx < 3 ? 'Elite Champion' : 'Veteran Freak'),
            frame: u.frame || (idx === 0 ? 'gold' : idx < 3 ? 'silver' : 'bronze'),
            level: u.level || 1,
            fp: u.fp || 0,
            totalFpEarned: u.total_fp_earned || u.fp || 0,
            reputation: u.reputation || 100,
            globalRank: u.global_rank || (idx + 1),
            rankDelta: u.rank_delta || 0,
            streakDays: u.streak_days || 1,
            followingCommunityIds: [comm.id],
            followingUserIds: [],
            bookmarkedIds: [],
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
            joinedAt: new Date().toISOString(),
            lastActiveDate: new Date().toISOString(),
          }));
        }
      } catch (err) {
        console.warn('Failed to query top community members from MySQL:', err);
      }

      // Fallback to top store users if fewer than 10
      if (topUsers.length < 10) {
        const existingIds = new Set(topUsers.map(u => u.id));
        const allStoreUsers = Array.from(store.users.values())
          .sort((a, b) => (b.totalFpEarned || b.fp || 0) - (a.totalFpEarned || a.fp || 0));
        
        for (const u of allStoreUsers) {
          if (!existingIds.has(u.id)) {
            topUsers.push(u);
            existingIds.add(u.id);
            if (topUsers.length >= 10) break;
          }
        }
      }

      return res.json({ 
        success: true, 
        data: { 
          community: comm, 
          debates, 
          questions, 
          captain, 
          topUsers: topUsers.slice(0, 10) 
        } 
      });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async toggleJoinCommunity(req: Request, res: Response) {
    try {
      const { id } = req.params as any;
      const user = await AppController.getAuthUser(req);
      const result = CommunityService.toggleJoin(id, user.id);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async createCommunity(req: Request, res: Response) {
    try {
      const user = await AppController.getAuthUser(req);
      const result = CommunityService.create(user.id, req.body);
      return res.status(201).json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  // Leaderboards
  public static async getLeaderboards(req: Request, res: Response) {
    try {
      const { type = 'GLOBAL', country } = req.query as { 
        type?: 'GLOBAL' | 'WEEKLY' | 'MONTHLY' | 'RISING' | 'DEBATE' | 'PREDICTION' | 'CAPTAINS' | 'REGIONAL';
        country?: string;
      };
      const entries = await LeaderboardService.getLeaderboard(type, country);
      return res.json({ success: true, data: entries });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  // Chat
  public static async getConversations(req: Request, res: Response) {
    try {
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      const convos = await ChatService.getUserConversations(user.id);
      return res.json({ success: true, data: convos });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async getChat(req: Request, res: Response) {
    try {
      const { roomType, roomId } = req.params as { roomType: 'BATTLE' | 'COMMUNITY' | 'GLOBAL'; roomId: string };
      const messages = await ChatService.getMessages(roomType, roomId);
      return res.json({ success: true, data: messages });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async sendChat(req: Request, res: Response) {
    try {
      const { roomType, roomId } = req.params as { roomType: 'BATTLE' | 'COMMUNITY' | 'GLOBAL'; roomId: string };
      const { content } = req.body;
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      const msg = await ChatService.sendMessage(roomType, roomId, user.id, content);
      return res.status(201).json({ success: true, data: msg });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  // Admin & Moderation
  public static async verifyAdminKey(req: Request, res: Response) {
    try {
      const { key } = req.body || {};
      const expectedKey = process.env.ADMIN_ACCESS_KEY || 'feelfreak_super_admin_key_2026';
      if (!key || key !== expectedKey) {
        return res.status(403).json({ success: false, error: { message: 'Invalid administrative access key' } });
      }
      return res.json({ success: true, data: { authorized: true } });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async adminLogin(req: Request, res: Response) {
    try {
      const { username, password, key } = req.body;
      const expectedKey = process.env.ADMIN_ACCESS_KEY || 'feelfreak_super_admin_key_2026';
      if (!key || key !== expectedKey) {
        return res.status(403).json({ success: false, error: { message: 'Unauthorized entry: Invalid admin access key' } });
      }

      if (!username || !password) {
        return res.status(400).json({ success: false, error: { message: 'Username and password are required' } });
      }

      // Check if credentials match master admin configured in .env
      const envAdminUser = process.env.ADMIN_USERNAME;
      const envAdminPass = process.env.ADMIN_PASSWORD;

      if (envAdminUser && envAdminPass && username === envAdminUser && password === envAdminPass) {
        const token = AuthService.signToken({
          userId: 'master-admin',
          username: envAdminUser,
          role: 'ADMIN',
        });
        const masterAdminUser: User = {
          id: 'master-admin',
          username: envAdminUser,
          displayName: 'System Administrator',
          freakId: '#FF00001',
          email: 'admin@feelfreak.com',
          avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${envAdminUser}`,
          bio: 'System Administrator & Sovereign Platform Operator',
          role: 'ADMIN',
          title: 'Master Administrator',
          frame: 'gold',
          level: 99,
          fp: 99999,
          totalFpEarned: 99999,
          reputation: 1000,
          globalRank: 1,
          rankDelta: 0,
          streakDays: 365,
          lastActiveDate: new Date().toISOString(),
          country: 'Global',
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
          followerIds: [],
          followingUserIds: [],
          followingCommunityIds: [],
          bookmarkedIds: [],
          joinedAt: new Date().toISOString(),
        };
        store.users.set(masterAdminUser.id, masterAdminUser);
        return res.json({ success: true, data: { user: masterAdminUser, token } });
      }

      // Fallback to database user authentication with ADMIN role
      const authRes = await AuthService.login({ login: username, password });
      if (authRes.user.role !== 'ADMIN' && (authRes.user.role as any) !== 'SUPER_ADMIN') {
        return res.status(403).json({ success: false, error: { message: 'Access denied. Account does not have Administrator privileges.' } });
      }

      return res.json({ success: true, data: authRes });
    } catch (e: unknown) {
      return res.status(401).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async getAdminDashboard(req: Request, res: Response) {
    try {
      const user = await AppController.getAuthUser(req);
      if (!AppController.isAdmin(user)) {
        return res.status(403).json({ success: false, error: { message: 'Admin access required' } });
      }
      const analytics = ModerationService.getAdminAnalytics();
      const reports = ModerationService.getReports();
      const users = Array.from(store.users.values());
      const communities = Array.from(store.communities.values());
      return res.json({ success: true, data: { analytics, reports, users, communities } });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async changeUserRole(req: Request, res: Response) {
    try {
      const authUser = await AppController.getAuthUser(req);
      if (!AppController.isAdmin(authUser)) {
        return res.status(403).json({ success: false, error: { message: 'Admin access required' } });
      }
      const { userId, role } = req.body;
      const user = UserService.setUserRole(userId, role);
      return res.json({ success: true, data: user });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async changeUserStatus(req: Request, res: Response) {
    try {
      const authUser = await AppController.getAuthUser(req);
      if (!AppController.isAdmin(authUser)) {
        return res.status(403).json({ success: false, error: { message: 'Admin access required' } });
      }
      const { userId, action, reason, durationDays } = req.body;
      const user = await UserService.updateUserStatus(userId, action, reason, durationDays);
      return res.json({ success: true, data: user });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async adminCreateCommunity(req: Request, res: Response) {
    try {
      const user = await AppController.getAuthUser(req);
      if (!AppController.isAdmin(user)) {
        return res.status(403).json({ success: false, error: { message: 'Admin access required' } });
      }
      const result = CommunityService.create(user.id, req.body);
      return res.status(201).json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async reportContent(req: Request, res: Response) {
    try {
      const { targetType, targetId, reason } = req.body;
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      const rep = ModerationService.reportContent(targetType, targetId, user.username, reason);
      return res.status(201).json({ success: true, data: rep });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async resolveReport(req: Request, res: Response) {
    try {
      const user = await AppController.getAuthUser(req);
      if (!AppController.canModerate(user)) {
        return res.status(403).json({ success: false, error: { message: 'Moderator access required' } });
      }
      const { id } = req.params as any;
      const { status } = req.body;
      const rep = ModerationService.resolveReport(id, status);
      return res.json({ success: true, data: rep });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  // --- COUPON & REDEMPTION APIS ---
  public static async getCoupons(req: Request, res: Response) {
    try {
      const { CouponService } = await import('../services/coupon.service');
      const user = await AppController.getAuthUser(req);
      const coupons = await CouponService.getCoupons(user?.id);
      return res.json({ success: true, data: coupons });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async getUserRedemptions(req: Request, res: Response) {
    try {
      const { CouponService } = await import('../services/coupon.service');
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      const redemptions = await CouponService.getUserRedemptions(user.id);
      return res.json({ success: true, data: redemptions });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async redeemCoupon(req: Request, res: Response) {
    try {
      const { CouponService } = await import('../services/coupon.service');
      const { id } = req.params as any;
      const user = await AppController.getAuthUser(req);
      if (!user) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
      const result = await CouponService.redeemCoupon(user.id, id);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async adminCreateCoupon(req: Request, res: Response) {
    try {
      const { CouponService } = await import('../services/coupon.service');
      const user = await AppController.getAuthUser(req);
      if (!AppController.canModerate(user)) {
        return res.status(403).json({ success: false, error: { message: 'Admin access required' } });
      }
      const result = await CouponService.createCoupon(req.body);
      return res.status(201).json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async adminToggleCoupon(req: Request, res: Response) {
    try {
      const { CouponService } = await import('../services/coupon.service');
      const { id } = req.params as any;
      const { isActive } = req.body;
      const user = await AppController.getAuthUser(req);
      if (!AppController.canModerate(user)) {
        return res.status(403).json({ success: false, error: { message: 'Admin access required' } });
      }
      await CouponService.toggleCouponStatus(id, Boolean(isActive));
      return res.json({ success: true, data: { success: true } });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static async adminDeleteCoupon(req: Request, res: Response) {
    try {
      const { CouponService } = await import('../services/coupon.service');
      const { id } = req.params as any;
      const user = await AppController.getAuthUser(req);
      if (!AppController.canModerate(user)) {
        return res.status(403).json({ success: false, error: { message: 'Admin access required' } });
      }
      await CouponService.deleteCoupon(id);
      return res.json({ success: true, data: { success: true } });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  // Automater trigger endpoint
  public static async triggerAutomater(req: Request, res: Response) {
    try {
      const { AutomaterService } = await import('../services/automater.service');
      await AutomaterService.executeAutomatedCycle();
      return res.json({ success: true, data: { message: 'Automated post & interaction cycle executed successfully!' } });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }
}
