import {
  User,
  Debate,
  Question,
  HotTake,
  Prediction,
  FreakBattle,
  Community,
  LeaderboardEntry,
  DailyMission,
  Notification,
  ChatMessage,
  DebateArgument,
} from '../types';

export const api = {
  async getMe(): Promise<{ user: User; missions: DailyMission[]; notifications: Notification[] }> {
    const res = await fetch('/api/auth/me');
    const json = await res.json();
    return json.data;
  },

  async updateProfile(data: Partial<User>): Promise<User> {
    const res = await fetch('/api/users/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    return json.data;
  },

  async streakCheckIn(): Promise<{ user: User; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } }> {
    const res = await fetch('/api/streaks/checkin', { method: 'POST' });
    const json = await res.json();
    return json.data;
  },

  async claimMission(missionId: string): Promise<{ mission: DailyMission; newFp: number }> {
    const res = await fetch(`/api/missions/${missionId}/claim`, { method: 'POST' });
    const json = await res.json();
    return json.data;
  },

  async getUserProfile(username: string): Promise<{ user: User; xpHistory: unknown[] }> {
    const res = await fetch(`/api/users/${username}`);
    const json = await res.json();
    return json.data;
  },

  // Debates
  async getDebates(category?: string, status?: string): Promise<Debate[]> {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (status) params.append('status', status);
    const res = await fetch(`/api/debates?${params.toString()}`);
    const json = await res.json();
    return json.data;
  },

  async getDebateById(id: string): Promise<{ debate: Debate; arguments: DebateArgument[] }> {
    const res = await fetch(`/api/debates/${id}`);
    const json = await res.json();
    return json.data;
  },

  async voteDebate(debateId: string, side: 'A' | 'B'): Promise<{ debate: Debate; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } }> {
    const res = await fetch(`/api/debates/${debateId}/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ side }),
    });
    const json = await res.json();
    return json.data;
  },

  async addArgument(debateId: string, side: 'PRO' | 'CON', content: string): Promise<{ argument: DebateArgument; debate: Debate; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } }> {
    const res = await fetch(`/api/debates/${debateId}/arguments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ side, content }),
    });
    const json = await res.json();
    return json.data;
  },

  async upvoteArgument(debateId: string, argId: string): Promise<{ argument: DebateArgument; xpAwarded: number }> {
    const res = await fetch(`/api/debates/${debateId}/arguments/${argId}/upvote`, { method: 'POST' });
    const json = await res.json();
    return json.data;
  },

  async createDebate(data: { title: string; description: string; communityId: string; sideA: string; sideB: string; category: string }): Promise<{ debate: Debate; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } }> {
    const res = await fetch('/api/debates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    return json.data;
  },

  // Questions
  async getQuestions(category?: string): Promise<{ questions: Question[]; daily?: Question }> {
    const res = await fetch(`/api/questions${category ? `?category=${category}` : ''}`);
    const json = await res.json();
    return json.data;
  },

  async voteQuestion(questionId: string, vote: 'YES' | 'NO'): Promise<{ question: Question; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } }> {
    const res = await fetch(`/api/questions/${questionId}/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ vote }),
    });
    const json = await res.json();
    return json.data;
  },

  async createQuestion(data: { title: string; description?: string; communityId: string; category: string; tags?: string[] }): Promise<{ question: Question; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } }> {
    const res = await fetch('/api/questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    return json.data;
  },

  // Hot Takes
  async getHotTakes(): Promise<HotTake[]> {
    const res = await fetch('/api/hot-takes');
    const json = await res.json();
    return json.data;
  },

  async reactHotTake(takeId: string, reaction: 'AGREE' | 'MAYBE' | 'DISAGREE'): Promise<{ hotTake: HotTake; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } }> {
    const res = await fetch(`/api/hot-takes/${takeId}/react`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reaction }),
    });
    const json = await res.json();
    return json.data;
  },

  async createHotTake(content: string, topic: string): Promise<{ hotTake: HotTake; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } }> {
    const res = await fetch('/api/hot-takes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content, topic }),
    });
    const json = await res.json();
    return json.data;
  },

  // Predictions
  async getPredictions(): Promise<Prediction[]> {
    const res = await fetch('/api/predictions');
    const json = await res.json();
    return json.data;
  },

  async enterPrediction(predictionId: string, optionId: string, amountFP: number): Promise<{ prediction: Prediction; newTotalFp: number }> {
    const res = await fetch(`/api/predictions/${predictionId}/enter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ optionId, amountFP }),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to enter prediction');
    return json.data;
  },

  async createPrediction(data: { title: string; description: string; category: string; resolutionDate: string; optionAText: string; optionBText: string }): Promise<Prediction> {
    const res = await fetch('/api/predictions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    return json.data;
  },

  // Battles
  async getBattles(): Promise<FreakBattle[]> {
    const res = await fetch('/api/battles');
    const json = await res.json();
    return json.data;
  },

  async voteBattle(battleId: string, side: 'A' | 'B'): Promise<{ battle: FreakBattle; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } }> {
    const res = await fetch(`/api/battles/${battleId}/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ side }),
    });
    const json = await res.json();
    return json.data;
  },

  async createBattle(data: { opponentId: string; topic: string; userStance: string; opponentStance: string }): Promise<FreakBattle> {
    const res = await fetch('/api/battles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    return json.data;
  },

  // Communities
  async getCommunities(): Promise<Community[]> {
    const res = await fetch('/api/communities');
    const json = await res.json();
    return json.data;
  },

  async getCommunityBySlug(slug: string): Promise<{ community: Community; debates: Debate[]; questions: Question[]; captain?: User }> {
    const res = await fetch(`/api/communities/${slug}`);
    const json = await res.json();
    return json.data;
  },

  async toggleJoinCommunity(communityId: string): Promise<{ community: Community; isJoined: boolean; newFp?: number }> {
    const res = await fetch(`/api/communities/${communityId}/join`, { method: 'POST' });
    const json = await res.json();
    return json.data;
  },

  async createCommunity(data: { name: string; tagline: string; description: string; icon: string; category: string; rules?: string[] }): Promise<{ community: Community; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } }> {
    const res = await fetch('/api/communities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    return json.data;
  },

  // Leaderboards
  async getLeaderboards(type: string): Promise<LeaderboardEntry[]> {
    const res = await fetch(`/api/leaderboards?type=${type}`);
    const json = await res.json();
    return json.data;
  },

  // Chat
  async getChat(roomType: string, roomId: string): Promise<ChatMessage[]> {
    const res = await fetch(`/api/chat/${roomType}/${roomId}`);
    const json = await res.json();
    return json.data;
  },

  async sendChat(roomType: string, roomId: string, content: string): Promise<ChatMessage> {
    const res = await fetch(`/api/chat/${roomType}/${roomId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    });
    const json = await res.json();
    return json.data;
  },

  // Admin & Moderation
  async getAdminDashboard(): Promise<{ analytics: Record<string, number>; reports: unknown[]; users: User[]; communities: Community[] }> {
    const res = await fetch('/api/admin/dashboard');
    const json = await res.json();
    return json.data;
  },

  async reportContent(targetType: string, targetId: string, reason: string): Promise<unknown> {
    const res = await fetch('/api/moderation/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetType, targetId, reason }),
    });
    const json = await res.json();
    return json.data;
  },

  async resolveReport(reportId: string, status: string): Promise<void> {
    await fetch(`/api/moderation/reports/${reportId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
  },

  async changeUserRole(userId: string, role: string): Promise<User> {
    const res = await fetch('/api/admin/users/role', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, role }),
    });
    const json = await res.json();
    return json.data;
  },
};
