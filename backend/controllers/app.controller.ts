import { Request, Response } from 'express';
import { DebateService } from '../services/debate.service';
import { QuestionService } from '../services/question.service';
import { HotTakeService } from '../services/hotTake.service';
import { PredictionService } from '../services/prediction.service';
import { BattleService } from '../services/battle.service';
import { CommunityService } from '../services/community.service';
import { LeaderboardService } from '../services/leaderboard.service';
import { UserService } from '../services/user.service';
import { ChatService } from '../services/chat.service';
import { ModerationService } from '../services/moderation.service';
import { store } from '../db/store';

export class AppController {
  // Current user & Auth
  public static getMe(req: Request, res: Response) {
    try {
      const user = UserService.getCurrentUser();
      const missions = UserService.getMissions(user.id);
      const notifications = UserService.getNotifications(user.id);
      return res.json({ success: true, data: { user, missions, notifications } });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static updateProfile(req: Request, res: Response) {
    try {
      const user = UserService.getCurrentUser();
      const updated = UserService.updateProfile(user.id, req.body);
      return res.json({ success: true, data: updated });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static streakCheckIn(req: Request, res: Response) {
    try {
      const user = UserService.getCurrentUser();
      const result = UserService.checkInStreak(user.id);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static claimMission(req: Request, res: Response) {
    try {
      const user = UserService.getCurrentUser();
      const { missionId } = req.params as any;
      const result = UserService.claimMission(user.id, missionId);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static getUserProfile(req: Request, res: Response) {
    try {
      const { username } = req.params as any;
      const user = UserService.getByUsername(username);
      if (!user) return res.status(404).json({ success: false, error: { message: 'User not found' } });
      const xpHistory = UserService.getXpHistory(user.id);
      return res.json({ success: true, data: { user, xpHistory } });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  // Debates
  public static getDebates(req: Request, res: Response) {
    try {
      const { category, status } = req.query as { category?: string; status?: string };
      const debates = DebateService.getAllDebates(category, status);
      return res.json({ success: true, data: debates });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static getDebateById(req: Request, res: Response) {
    try {
      const { id } = req.params as any;
      const result = DebateService.getDebateById(id);
      if (!result) return res.status(404).json({ success: false, error: { message: 'Debate not found' } });
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static voteDebate(req: Request, res: Response) {
    try {
      const { id } = req.params as any;
      const { side } = req.body;
      const user = UserService.getCurrentUser();
      const result = DebateService.voteDebate(id, user.id, side);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static addArgument(req: Request, res: Response) {
    try {
      const { id } = req.params as any;
      const { side, content } = req.body;
      const user = UserService.getCurrentUser();
      const result = DebateService.addArgument(id, user.id, side, content);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static upvoteArgument(req: Request, res: Response) {
    try {
      const { id, argId } = req.params as any;
      const user = UserService.getCurrentUser();
      const result = DebateService.upvoteArgument(id, argId, user.id);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static createDebate(req: Request, res: Response) {
    try {
      const user = UserService.getCurrentUser();
      const result = DebateService.createDebate(user.id, req.body);
      return res.status(201).json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  // Questions
  public static getQuestions(req: Request, res: Response) {
    try {
      const { category } = req.query as { category?: string };
      const questions = QuestionService.getAllQuestions(category);
      const daily = QuestionService.getDailyGlobal();
      return res.json({ success: true, data: { questions, daily } });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static voteQuestion(req: Request, res: Response) {
    try {
      const { id } = req.params as any;
      const { vote } = req.body;
      const user = UserService.getCurrentUser();
      const result = QuestionService.voteQuestion(id, user.id, vote);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static createQuestion(req: Request, res: Response) {
    try {
      const user = UserService.getCurrentUser();
      const result = QuestionService.createQuestion(user.id, req.body);
      return res.status(201).json({ success: true, data: result });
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

  public static reactHotTake(req: Request, res: Response) {
    try {
      const { id } = req.params as any;
      const { reaction } = req.body;
      const user = UserService.getCurrentUser();
      const result = HotTakeService.react(id, user.id, reaction);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static createHotTake(req: Request, res: Response) {
    try {
      const user = UserService.getCurrentUser();
      const { content, topic } = req.body;
      const result = HotTakeService.create(user.id, content, topic);
      return res.status(201).json({ success: true, data: result });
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

  public static enterPrediction(req: Request, res: Response) {
    try {
      const { id } = req.params as any;
      const { optionId, amountFP } = req.body;
      const user = UserService.getCurrentUser();
      const result = PredictionService.enterPrediction(id, user.id, optionId, Number(amountFP));
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static createPrediction(req: Request, res: Response) {
    try {
      const user = UserService.getCurrentUser();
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

  public static voteBattle(req: Request, res: Response) {
    try {
      const { id } = req.params as any;
      const { side } = req.body;
      const user = UserService.getCurrentUser();
      const result = BattleService.voteSide(id, user.id, side);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static createBattle(req: Request, res: Response) {
    try {
      const user = UserService.getCurrentUser();
      const { opponentId, topic, userStance, opponentStance } = req.body;
      const battle = BattleService.createBattle(user.id, opponentId, topic, userStance, opponentStance);
      return res.status(201).json({ success: true, data: battle });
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

  public static getCommunityBySlug(req: Request, res: Response) {
    try {
      const { slug } = req.params as any;
      const comm = CommunityService.getBySlug(slug);
      if (!comm) return res.status(404).json({ success: false, error: { message: 'Community not found' } });
      
      const debates = Array.from(store.debates.values()).filter(d => d.communityId === comm.id);
      const questions = Array.from(store.questions.values()).filter(q => q.communityId === comm.id);
      const captain = store.users.get(comm.captainId);
      
      return res.json({ success: true, data: { community: comm, debates, questions, captain } });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static toggleJoinCommunity(req: Request, res: Response) {
    try {
      const { id } = req.params as any;
      const user = UserService.getCurrentUser();
      const result = CommunityService.toggleJoin(id, user.id);
      return res.json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static createCommunity(req: Request, res: Response) {
    try {
      const user = UserService.getCurrentUser();
      const result = CommunityService.create(user.id, req.body);
      return res.status(201).json({ success: true, data: result });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  // Leaderboards
  public static getLeaderboards(req: Request, res: Response) {
    try {
      const { type = 'GLOBAL' } = req.query as { type?: 'GLOBAL' | 'WEEKLY' | 'MONTHLY' | 'RISING' | 'DEBATE' | 'PREDICTION' | 'CAPTAINS' };
      const entries = LeaderboardService.getLeaderboard(type);
      return res.json({ success: true, data: entries });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  // Chat
  public static getChat(req: Request, res: Response) {
    try {
      const { roomType, roomId } = req.params as { roomType: 'BATTLE' | 'COMMUNITY' | 'GLOBAL'; roomId: string };
      const messages = ChatService.getMessages(roomType, roomId);
      return res.json({ success: true, data: messages });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static sendChat(req: Request, res: Response) {
    try {
      const { roomType, roomId } = req.params as { roomType: 'BATTLE' | 'COMMUNITY' | 'GLOBAL'; roomId: string };
      const { content } = req.body;
      const user = UserService.getCurrentUser();
      const msg = ChatService.sendMessage(roomType, roomId, user.id, content);
      return res.status(201).json({ success: true, data: msg });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  // Admin & Moderation
  public static getAdminDashboard(req: Request, res: Response) {
    try {
      const analytics = ModerationService.getAdminAnalytics();
      const reports = ModerationService.getReports();
      const users = Array.from(store.users.values());
      const communities = Array.from(store.communities.values());
      return res.json({ success: true, data: { analytics, reports, users, communities } });
    } catch (e: unknown) {
      return res.status(500).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static reportContent(req: Request, res: Response) {
    try {
      const { targetType, targetId, reason } = req.body;
      const user = UserService.getCurrentUser();
      const rep = ModerationService.reportContent(targetType, targetId, user.username, reason);
      return res.status(201).json({ success: true, data: rep });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static resolveReport(req: Request, res: Response) {
    try {
      const { id } = req.params as any;
      const { status } = req.body;
      ModerationService.resolveReport(id, status);
      return res.json({ success: true, message: 'Report resolved' });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }

  public static changeUserRole(req: Request, res: Response) {
    try {
      const { userId, role } = req.body;
      const updated = UserService.setUserRole(userId, role);
      return res.json({ success: true, data: updated });
    } catch (e: unknown) {
      return res.status(400).json({ success: false, error: { message: (e as Error).message } });
    }
  }
}
