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
  ArgumentReply,
  Coupon,
  UserRedemption,
} from '../types';

// Token storage helpers
const TOKEN_KEY = 'feelfreak_jwt_token';

export const authStorage = {
  getToken: (): string | null => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(TOKEN_KEY);
  },
  setToken: (token: string) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(TOKEN_KEY, token);
    }
  },
  clearToken: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(TOKEN_KEY);
    }
  },
};

const getAuthHeaders = (): Record<string, string> => {
  const token = authStorage.getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const api = {
  async uploadImage(file: File, type: 'avatar' | 'post' | 'general' = 'post'): Promise<{ url: string; filename: string }> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);

    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: { ...getAuthHeaders() },
      body: formData,
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || 'Failed to upload image');
    }
    return json.data;
  },

  async checkUsername(username: string): Promise<{ available: boolean; message?: string }> {
    const clean = (username || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (!clean || clean.length < 3) {
      return { available: false, message: 'Username must be at least 3 characters' };
    }

    try {
      const res = await fetch(`/api/auth/check-username?username=${encodeURIComponent(clean)}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        return { available: false, message: json.error?.message || 'Username taken' };
      }
      return json.data;
    } catch {
      return { available: true, message: 'Available' };
    }
  },

  async register(data: {
    username: string;
    email: string;
    password: string;
    displayName?: string;
    country?: string;
    stanceTag?: string;
    bio?: string;
    selectedCommunityIds?: string[];
    interests?: Record<string, number>;
  }): Promise<{ user: User; token: string }> {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || 'Registration failed');
    }
    authStorage.setToken(json.data.token);
    return json.data;
  },

  async login(credentials: { login: string; password: string }): Promise<{ user: User; token: string }> {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || 'Login failed');
    }
    authStorage.setToken(json.data.token);
    return json.data;
  },

  logout(): void {
    authStorage.clearToken();
  },

  async forgotPassword(email: string): Promise<{ token: string; message: string }> {
    const res = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || 'Failed to send reset code');
    }
    return json.data;
  },

  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    const res = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, newPassword }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || 'Failed to reset password');
    }
    return json.data;
  },


  async getMe(): Promise<{ 
    user: User; 
    missions: DailyMission[]; 
    notifications: Notification[]; 
    streakAwarded?: { fpAwarded: number; newStreakDays: number; message: string };
    tutorial_required?: number;
  }> {
    const res = await fetch('/api/auth/me', {
      headers: { ...getAuthHeaders() },
    });
    const json = await res.json();
    return json.data;
  },

  async getOnboardingStatus(): Promise<{ tutorial_required: number }> {
    const res = await fetch('/api/onboarding/status', {
      headers: { ...getAuthHeaders() },
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      return { tutorial_required: 0 };
    }
    return json.data;
  },

  async updateOnboardingStatus(tutorialRequired: number): Promise<{ tutorial_required: number }> {
    const res = await fetch('/api/onboarding/status', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ tutorial_required: tutorialRequired }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || 'Failed to update tutorial status');
    }
    return json.data;
  },

  async updateProfile(data: Partial<User>): Promise<User> {
    const res = await fetch('/api/users/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    return json.data;
  },

  async streakCheckIn(): Promise<{ user: User; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } }> {
    const res = await fetch('/api/streaks/checkin', {
      method: 'POST',
      headers: { ...getAuthHeaders() },
    });
    const json = await res.json();
    if (!res.ok || !json.success || !json.data) {
      throw new Error(json.error?.message || 'Failed to check in daily streak');
    }
    return json.data;
  },

  async claimMission(missionId: string): Promise<{ mission: DailyMission; newFp: number }> {
    const res = await fetch(`/api/missions/${missionId}/claim`, {
      method: 'POST',
      headers: { ...getAuthHeaders() },
    });
    const json = await res.json();
    return json.data;
  },

  async getUserProfile(username: string): Promise<{ user: User; xpHistory: unknown[] }> {
    const res = await fetch(`/api/users/${username}`, {
      headers: { ...getAuthHeaders() },
    });
    const json = await res.json();
    return json.data;
  },

  async searchUsers(query: string): Promise<User[]> {
    const res = await fetch(`/api/users/search?q=${encodeURIComponent(query)}`, {
      headers: { ...getAuthHeaders() },
    });
    const json = await res.json();
    return json.data || [];
  },

  async toggleFollowUser(targetUserId: string): Promise<{ currentUser: User; targetUser: User; isFollowing: boolean }> {
    const res = await fetch(`/api/users/${targetUserId}/follow`, {
      method: 'POST',
      headers: { ...getAuthHeaders() },
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to update follow status');
    return json.data;
  },

  // Debates
  async getDebates(category?: string, status?: string): Promise<Debate[]> {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (status) params.append('status', status);
    const res = await fetch(`/api/debates?${params.toString()}`, {
      headers: { ...getAuthHeaders() },
    });
    const json = await res.json();
    return json.data;
  },

  async getDebateById(id: string): Promise<{ debate: Debate; arguments: DebateArgument[] }> {
    const res = await fetch(`/api/debates/${encodeURIComponent(id)}`, {
      headers: { ...getAuthHeaders() },
    });
    const json = await res.json();
    return json.data;
  },

  async voteDebate(debateId: string, side: 'A' | 'B'): Promise<{ debate: Debate; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } }> {
    const res = await fetch(`/api/debates/${debateId}/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ side }),
    });
    const json = await res.json();
    return json.data;
  },

  async reactDebate(debateId: string, reaction: string): Promise<{ debate: Debate; reaction: string }> {
    const res = await fetch(`/api/debates/${debateId}/react`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ reaction }),
    });
    const json = await res.json();
    return json.data;
  },

  async addArgument(debateId: string, side: 'PRO' | 'CON', content: string): Promise<{ argument: DebateArgument; debate: Debate; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } }> {
    const res = await fetch(`/api/debates/${debateId}/arguments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ side, content }),
    });
    const json = await res.json();
    return json.data;
  },

  async upvoteArgument(debateId: string, argId: string): Promise<{ argument: DebateArgument; xpAwarded: number }> {
    const res = await fetch(`/api/debates/${debateId}/arguments/${argId}/upvote`, {
      method: 'POST',
      headers: { ...getAuthHeaders() },
    });
    const json = await res.json();
    return json.data;
  },

  async replyToArgument(debateId: string, argId: string, text: string): Promise<{ reply: ArgumentReply; argument: DebateArgument; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } }> {
    const res = await fetch(`/api/debates/${debateId}/arguments/${argId}/reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ text }),
    });
    const json = await res.json();
    return json.data;
  },

  async createDebate(data: { title: string; description: string; communityId: string; sideA: string; sideB: string; category: string }): Promise<{ debate: Debate; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } }> {
    const res = await fetch('/api/debates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    return json.data;
  },

  async deleteDebate(debateId: string): Promise<{ id: string; deleted: boolean }> {
    const res = await fetch(`/api/debates/${debateId}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() },
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to delete debate');
    return json.data;
  },

  // Questions
  async getQuestions(category?: string): Promise<{ questions: Question[]; daily?: Question }> {
    const res = await fetch(`/api/questions${category ? `?category=${category}` : ''}`, {
      headers: { ...getAuthHeaders() },
    });
    const json = await res.json();
    return json.data;
  },

  async voteQuestion(questionId: string, vote: 'YES' | 'NO' | string): Promise<{ question: Question; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } }> {
    const res = await fetch(`/api/questions/${questionId}/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ vote }),
    });
    const json = await res.json();
    return json.data;
  },

  async reactQuestion(questionId: string, reaction: string): Promise<{ question: Question; reaction: string }> {
    const res = await fetch(`/api/questions/${questionId}/react`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ reaction }),
    });
    const json = await res.json();
    return json.data;
  },

  async getQuestionComments(questionId: string): Promise<any[]> {
    const res = await fetch(`/api/questions/${questionId}/comments`, {
      headers: { ...getAuthHeaders() },
    });
    const json = await res.json();
    return json.data || [];
  },

  async addQuestionComment(questionId: string, content: string): Promise<{ comment: any; xpResult: any }> {
    const res = await fetch(`/api/questions/${questionId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ content }),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to post argument');
    return json.data;
  },

  async replyQuestionComment(questionId: string, commentId: string, content: string): Promise<{ reply: any }> {
    const res = await fetch(`/api/questions/${questionId}/comments/${commentId}/reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ content }),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to post reply');
    return json.data;
  },

  async createQuestion(data: { title: string; description?: string; communityId: string; category: string; tags?: string[] }): Promise<{ question: Question; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } }> {
    const res = await fetch('/api/questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    return json.data;
  },

  async deleteQuestion(questionId: string): Promise<{ id: string; deleted: boolean }> {
    const res = await fetch(`/api/questions/${questionId}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() },
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to delete question');
    return json.data;
  },

  // Hot Takes
  async getHotTakes(): Promise<HotTake[]> {
    const res = await fetch('/api/hot-takes', {
      headers: { ...getAuthHeaders() },
    });
    const json = await res.json();
    return json.data;
  },

  async reactHotTake(takeId: string, reaction: 'AGREE' | 'MAYBE' | 'DISAGREE'): Promise<{ hotTake: HotTake; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } }> {
    const res = await fetch(`/api/hot-takes/${takeId}/react`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ reaction }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      let errMsg = 'Failed to react to hot take';
      try {
        const errJson = JSON.parse(errText);
        errMsg = errJson.error?.message || errJson.message || errMsg;
      } catch {}
      throw new Error(errMsg);
    }
    const json = await res.json();
    return json.data;
  },

  async socialReactHotTake(takeId: string, reaction: string): Promise<{ hotTake: HotTake; reaction: string }> {
    const res = await fetch(`/api/hot-takes/${takeId}/social-react`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ reaction }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      let errMsg = 'Failed to react to hot take';
      try {
        const errJson = JSON.parse(errText);
        errMsg = errJson.error?.message || errJson.message || errMsg;
      } catch {}
      throw new Error(errMsg);
    }
    const json = await res.json();
    return json.data;
  },

  async createHotTake(content: string, topic: string): Promise<{ hotTake: HotTake; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } }> {
    const res = await fetch('/api/hot-takes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ content, topic }),
    });
    const json = await res.json();
    return json.data;
  },

  async deleteHotTake(takeId: string): Promise<{ id: string; deleted: boolean }> {
    const res = await fetch(`/api/hot-takes/${takeId}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() },
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to delete hot take');
    return json.data;
  },

  // Predictions
  async getPredictions(): Promise<Prediction[]> {
    const res = await fetch('/api/predictions', {
      headers: { ...getAuthHeaders() },
    });
    const json = await res.json();
    return json.data;
  },

  async enterPrediction(predictionId: string, optionId: string, amountFP: number): Promise<{ prediction: Prediction; newTotalFp: number }> {
    const res = await fetch(`/api/predictions/${predictionId}/enter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ optionId, amountFP }),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to enter prediction');
    return json.data;
  },

  async createPrediction(data: { title: string; description: string; category: string; resolutionDate: string; optionAText: string; optionBText: string }): Promise<Prediction> {
    const res = await fetch('/api/predictions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    return json.data;
  },

  // Battles
  async getBattles(): Promise<FreakBattle[]> {
    const res = await fetch('/api/battles', {
      headers: { ...getAuthHeaders() },
    });
    const json = await res.json();
    return json.data;
  },

  async voteBattle(battleId: string, side: 'A' | 'B'): Promise<{ battle: FreakBattle; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } }> {
    const res = await fetch(`/api/battles/${battleId}/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ side }),
    });
    const json = await res.json();
    return json.data;
  },

  async createBattle(data: { opponentId?: string; opponentUsername?: string; topic: string; userStance: string; opponentStance: string }): Promise<FreakBattle> {
    const res = await fetch('/api/battles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to create battle');
    return json.data;
  },

  async respondToBattleChallenge(battleId: string, action: 'ACCEPT' | 'REJECT'): Promise<{ battle: FreakBattle; xpResult?: any }> {
    const res = await fetch(`/api/battles/${battleId}/respond`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ action }),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to respond to challenge');
    return json.data;
  },

  // Communities
  async getCommunities(): Promise<Community[]> {
    const res = await fetch('/api/communities', {
      headers: { ...getAuthHeaders() },
    });
    const json = await res.json();
    return json.data;
  },

  async getCommunityBySlug(slug: string): Promise<{ community: Community; debates: Debate[]; questions: Question[]; captain?: User; topUsers?: User[] }> {
    const res = await fetch(`/api/communities/${slug}`, {
      headers: { ...getAuthHeaders() },
    });
    const json = await res.json();
    return json.data;
  },

  async toggleJoinCommunity(communityId: string): Promise<{ community: Community; isJoined: boolean; newFp?: number }> {
    const res = await fetch(`/api/communities/${communityId}/join`, {
      method: 'POST',
      headers: { ...getAuthHeaders() },
    });
    const json = await res.json();
    return json.data;
  },

  async createCommunity(data: { name: string; tagline: string; description: string; icon: string; category: string; rules?: string[] }): Promise<{ community: Community; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } }> {
    const res = await fetch('/api/communities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    return json.data;
  },

  // Leaderboards
  async getLeaderboards(type: string, country?: string): Promise<LeaderboardEntry[]> {
    const params = new URLSearchParams({ type });
    if (country && country !== 'ALL') {
      params.append('country', country);
    }
    const res = await fetch(`/api/leaderboards?${params.toString()}`);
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
  async verifyAdminKey(key: string): Promise<{ authorized: boolean }> {
    const res = await fetch('/api/admin/verify-key', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key }),
    });
    const json = await res.json();
    if (!json.success && json.error) throw new Error(json.error.message);
    return json.data;
  },

  async adminLogin(username: string, password: string, key?: string): Promise<{ user: User; token: string }> {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, key }),
    });
    const json = await res.json();
    if (!json.success && json.error) throw new Error(json.error.message);
    if (json.data?.token) {
      localStorage.setItem('feelfreak_token', json.data.token);
    }
    return json.data;
  },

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

  async changeUserStatus(
    userId: string, 
    action: 'SUSPEND' | 'BAN' | 'UNSUSPEND' | 'UNBAN', 
    reason?: string, 
    durationDays?: number
  ): Promise<User> {
    const res = await fetch('/api/admin/users/status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, action, reason, durationDays }),
    });
    const json = await res.json();
    if (!json.success && json.error) throw new Error(json.error.message);
    return json.data;
  },

  async adminCreateCommunity(data: {
    name: string;
    description: string;
    category?: string;
    icon?: string;
    rules?: string[];
  }): Promise<Community> {
    const res = await fetch('/api/admin/communities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!json.success && json.error) throw new Error(json.error.message);
    return json.data;
  },

  // Coupons & Redemptions
  async getCoupons(): Promise<Coupon[]> {
    const res = await fetch('/api/coupons', {
      headers: { ...getAuthHeaders() },
    });
    const json = await res.json();
    return json.data || [];
  },

  async getUserRedemptions(): Promise<UserRedemption[]> {
    const res = await fetch('/api/coupons/my-redemptions', {
      headers: { ...getAuthHeaders() },
    });
    const json = await res.json();
    return json.data || [];
  },

  async redeemCoupon(couponId: string): Promise<{ coupon: Coupon; redemption: UserRedemption; user: User; newFp: number }> {
    const res = await fetch(`/api/coupons/${couponId}/redeem`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    });
    const json = await res.json();
    if (!json.success && json.error) throw new Error(json.error.message);
    return json.data;
  },

  async adminCreateCoupon(data: {
    title: string;
    description: string;
    code: string;
    costFp: number;
    discountValue: string;
    category?: string;
    icon?: string;
    imageUrl?: string;
    partnerName?: string;
    partnerLogo?: string;
    totalQuantity?: number;
    minLevel?: number;
    expiresAt?: string;
  }): Promise<Coupon> {
    const res = await fetch('/api/admin/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!json.success && json.error) throw new Error(json.error.message);
    return json.data;
  },

  async adminToggleCoupon(couponId: string, isActive: boolean): Promise<void> {
    const res = await fetch(`/api/admin/coupons/${couponId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ isActive }),
    });
    const json = await res.json();
    if (!json.success && json.error) throw new Error(json.error.message);
  },

  async adminDeleteCoupon(couponId: string): Promise<void> {
    const res = await fetch(`/api/admin/coupons/${couponId}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() },
    });
    const json = await res.json();
    if (!json.success && json.error) throw new Error(json.error.message);
  },
};

