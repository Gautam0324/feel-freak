import { Router } from 'express';
import { AppController } from '../controllers/app.controller';

const router = Router();

// Current User & Profile
router.get('/auth/me', AppController.getMe);
router.patch('/users/me', AppController.updateProfile);
router.post('/streaks/checkin', AppController.streakCheckIn);
router.post('/missions/:missionId/claim', AppController.claimMission);
router.get('/users/:username', AppController.getUserProfile);
router.post('/users/:targetUserId/follow', AppController.toggleFollowUser);

// Debates
router.get('/debates', AppController.getDebates);
router.get('/debates/:id', AppController.getDebateById);
router.post('/debates', AppController.createDebate);
router.post('/debates/:id/vote', AppController.voteDebate);
router.post('/debates/:id/arguments', AppController.addArgument);
router.post('/debates/:id/arguments/:argId/upvote', AppController.upvoteArgument);

// Questions
router.get('/questions', AppController.getQuestions);
router.post('/questions', AppController.createQuestion);
router.post('/questions/:id/vote', AppController.voteQuestion);

// Hot Takes
router.get('/hot-takes', AppController.getHotTakes);
router.post('/hot-takes', AppController.createHotTake);
router.post('/hot-takes/:id/react', AppController.reactHotTake);

// Predictions
router.get('/predictions', AppController.getPredictions);
router.post('/predictions', AppController.createPrediction);
router.post('/predictions/:id/enter', AppController.enterPrediction);

// Freak Battles
router.get('/battles', AppController.getBattles);
router.post('/battles', AppController.createBattle);
router.post('/battles/:id/vote', AppController.voteBattle);
router.post('/battles/:id/respond', AppController.respondToBattleChallenge);

// Communities
router.get('/communities', AppController.getCommunities);
router.get('/communities/:slug', AppController.getCommunityBySlug);
router.post('/communities', AppController.createCommunity);
router.post('/communities/:id/join', AppController.toggleJoinCommunity);

// Leaderboards
router.get('/leaderboards', AppController.getLeaderboards);

// Chat & Lounge
router.get('/chat/:roomType/:roomId', AppController.getChat);
router.post('/chat/:roomType/:roomId', AppController.sendChat);

// Admin & Moderation
router.get('/admin/dashboard', AppController.getAdminDashboard);
router.post('/moderation/report', AppController.reportContent);
router.patch('/moderation/reports/:id', AppController.resolveReport);
router.post('/admin/users/role', AppController.changeUserRole);
router.get('/admin/traffic/status', AppController.getTrafficStatus);
router.post('/admin/traffic/toggle', AppController.toggleTrafficStream);

export default router;
