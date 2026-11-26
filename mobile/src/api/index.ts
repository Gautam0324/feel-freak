import {
  User,
  Debate,
  Question,
  HotTake,
  FreakBattle,
  Community,
  DailyMission,
  Notification,
  DebateArgument,
  Coupon,
  UserRedemption,
  ChatMessage,
} from '../types';

import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'feelfreak_user_token';
const USER_KEY = 'feelfreak_user_data';

// Auto-detect host IP in development or connect to live production server
const debuggerHost = Constants.expoConfig?.hostUri || (Constants as any).manifest?.debuggerHost || (Constants as any).manifest2?.extra?.expoGo?.debuggerHost;
const hostIp = debuggerHost ? debuggerHost.split(':')[0] : '10.10.0.199';

// Production Live Backend (https://www.feelfreak.com / 217.217.250.211)
// Note: Must use https://www.feelfreak.com directly so Nginx 301 redirects do not downgrade POST to GET!
export const PROD_API_URL = 'https://www.feelfreak.com';
export const DEV_API_URL = `http://${hostIp}:3000`;

const API_BASE = __DEV__ ? DEV_API_URL : PROD_API_URL;
console.log('[FeelFreak Mobile] API Environment:', __DEV__ ? 'DEVELOPMENT' : 'PRODUCTION');
console.log('[FeelFreak Mobile] Connecting to backend at:', API_BASE);

let currentToken = '';

export const api = {
  setToken(token: string) {
    currentToken = token;
  },

  getToken() {
    return currentToken;
  },

  async saveSession(user: User, token?: string) {
    try {
      if (token) {
        currentToken = token;
        await SecureStore.setItemAsync(TOKEN_KEY, token);
      }
      await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
    } catch (e) {
      console.warn('Failed to save session to SecureStore', e);
    }
  },

  async loadSavedSession(): Promise<{ user: User | null; token: string | null }> {
    try {
      const savedToken = await SecureStore.getItemAsync(TOKEN_KEY);
      const savedUserStr = await SecureStore.getItemAsync(USER_KEY);
      if (savedToken) {
        currentToken = savedToken;
      }
      const user = savedUserStr ? JSON.parse(savedUserStr) : null;
      return { user, token: savedToken };
    } catch (e) {
      console.warn('Failed to load session from SecureStore', e);
      return { user: null, token: null };
    }
  },

  async clearSession() {
    try {
      currentToken = '';
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      await SecureStore.deleteItemAsync(USER_KEY);
    } catch (e) {
      console.warn('Failed to clear session from SecureStore', e);
    }
  },

  async login(usernameOrEmail: string, password?: string): Promise<{ user: User; token?: string }> {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        login: usernameOrEmail,
        usernameOrEmail,
        username: usernameOrEmail,
        password: password || 'password123',
      }),
    });
    const text = await res.text();
    let json: any = {};
    try {
      json = JSON.parse(text);
    } catch {
      throw new Error(text || 'Server returned invalid response');
    }
    if (!json.success) throw new Error(json.error?.message || 'Login failed');
    if (json.data?.token) {
      currentToken = json.data.token;
    }
    if (json.data?.user) {
      await this.saveSession(json.data.user, json.data.token);
    }
    return json.data;
  },

  async register(data: { username: string; email: string; password?: string; displayName?: string }): Promise<{ user: User; token?: string }> {
    const res = await fetch(`${API_BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: data.username,
        email: data.email,
        displayName: data.displayName || data.username,
        password: data.password || 'password123',
      }),
    });
    const text = await res.text();
    let json: any = {};
    try {
      json = JSON.parse(text);
    } catch {
      throw new Error(text || 'Server returned invalid response');
    }
    if (!json.success) throw new Error(json.error?.message || 'Registration failed');
    if (json.data?.token) {
      currentToken = json.data.token;
    }
    if (json.data?.user) {
      await this.saveSession(json.data.user, json.data.token);
    }
    return json.data;
  },

  async getMe(): Promise<{ user: User; missions: DailyMission[]; notifications: Notification[] }> {
    const res = await fetch(`${API_BASE}/api/auth/me`, {
      headers: this.getAuthHeaders(),
    });
    const json = await res.json();
    return json.data;
  },

  getAuthHeaders(): Record<string, string> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (currentToken) {
      headers['Authorization'] = `Bearer ${currentToken}`;
    }
    return headers;
  },

  async uploadAvatar(base64Data: string, mimeType: string = 'image/jpeg'): Promise<{ url: string; filename: string }> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (currentToken) {
      headers['Authorization'] = `Bearer ${currentToken}`;
    }

    const res = await fetch(`${API_BASE}/api/upload`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        type: 'avatar',
        base64: base64Data,
        mimeType,
      }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || 'Failed to upload avatar image');
    }
    // Prefix host if returning relative URL
    let fullUrl = json.data.url;
    if (fullUrl && fullUrl.startsWith('/')) {
      fullUrl = `${API_BASE}${fullUrl}`;
    }
    return { ...json.data, url: fullUrl };
  },

  async updateProfile(data: Partial<User>): Promise<User> {
    const res = await fetch(`${API_BASE}/api/users/me`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to update profile');
    return json.data;
  },

  async deleteAccount(): Promise<boolean> {
    try {
      await fetch(`${API_BASE}/api/users/me`, {
        method: 'DELETE',
        headers: this.getAuthHeaders(),
      });
    } catch (e) {
      // Continue with local cleanup
    }
    await this.clearSession();
    return true;
  },

  async toggleFollowUser(targetUserId: string): Promise<{ currentUser: User; targetUser: User; isFollowing: boolean }> {
    const res = await fetch(`${API_BASE}/api/users/${targetUserId}/follow`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to update follow status');
    return json.data;
  },

  async streakCheckIn(): Promise<{ user: User; xpResult: any }> {
    const res = await fetch(`${API_BASE}/api/streaks/checkin`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
    });
    const json = await res.json();
    return json.data;
  },

  // Debates
  async createDebate(data: { title: string; description: string; sideA: string; sideB: string; category?: string }): Promise<Debate> {
    const res = await fetch(`${API_BASE}/api/debates`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to create debate');
    return json.data;
  },

  async getDebates(category?: string, status?: string): Promise<Debate[]> {
    const params = new URLSearchParams();
    if (category && category !== 'All') params.append('category', category);
    if (status) params.append('status', status);
    const res = await fetch(`${API_BASE}/api/debates?${params.toString()}`);
    const json = await res.json();
    return json.data || [];
  },

  async getDebateById(id: string): Promise<{ debate: Debate; related: Debate[] }> {
    const res = await fetch(`${API_BASE}/api/debates/${id}`);
    const json = await res.json();
    return json.data;
  },

  async voteDebate(debateId: string, side: 'A' | 'B'): Promise<{ debate: Debate; xpResult: any }> {
    const res = await fetch(`${API_BASE}/api/debates/${debateId}/vote`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ side }),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to vote on debate');
    return json.data;
  },

  async addArgument(debateId: string, content: string, side?: 'A' | 'B'): Promise<{ argument: DebateArgument; xpResult: any }> {
    const res = await fetch(`${API_BASE}/api/debates/${debateId}/arguments`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ content, side }),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to submit argument');
    return json.data;
  },

  async upvoteArgument(debateId: string, argumentId: string): Promise<{ argument: DebateArgument; xpAwarded: number }> {
    const res = await fetch(`${API_BASE}/api/debates/${debateId}/arguments/${argumentId}/upvote`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to upvote argument');
    return json.data;
  },

  // Questions / Polls
  async createQuestion(data: { title: string; category?: string }): Promise<Question> {
    const res = await fetch(`${API_BASE}/api/questions`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to create question');
    return json.data;
  },

  async getQuestions(): Promise<{ questions: Question[]; daily?: Question }> {
    const res = await fetch(`${API_BASE}/api/questions`);
    const json = await res.json();
    return json.data;
  },

  async voteQuestion(questionId: string, vote: 'YES' | 'NO'): Promise<{ question: Question; xpResult: any }> {
    const res = await fetch(`${API_BASE}/api/questions/${questionId}/vote`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ vote }),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to vote on question');
    return json.data;
  },

  // Hot Takes
  async getHotTakes(): Promise<HotTake[]> {
    const res = await fetch(`${API_BASE}/api/hot-takes`);
    const json = await res.json();
    return json.data || [];
  },

  async createHotTake(content: string, topic: string): Promise<{ hotTake: HotTake; xpResult: any }> {
    const res = await fetch(`${API_BASE}/api/hot-takes`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ content, topic }),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to create hot take');
    return json.data;
  },

  async reactHotTake(takeId: string, reaction: 'AGREE' | 'MAYBE' | 'DISAGREE'): Promise<{ hotTake: HotTake; xpResult: any }> {
    const res = await fetch(`${API_BASE}/api/hot-takes/${takeId}/react`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ reaction }),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to react');
    return json.data;
  },

  // 1v1 Battles
  async getBattles(): Promise<FreakBattle[]> {
    const res = await fetch(`${API_BASE}/api/battles`);
    const json = await res.json();
    return json.data || [];
  },

  async voteBattle(battleId: string, side: 'A' | 'B'): Promise<{ battle: FreakBattle; xpResult: any }> {
    const res = await fetch(`${API_BASE}/api/battles/${battleId}/vote`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ side }),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to vote on battle');
    return json.data;
  },

  async createBattle(data: { opponentUsername: string; topic: string; userStance?: string; opponentStance?: string }): Promise<FreakBattle> {
    const res = await fetch(`${API_BASE}/api/battles`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to challenge host');
    return json.data;
  },

  async respondToBattleChallenge(battleId: string, action: 'ACCEPT' | 'REJECT'): Promise<{ battle: FreakBattle; xpResult?: any }> {
    const res = await fetch(`${API_BASE}/api/battles/${battleId}/respond`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ action }),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to respond to challenge');
    return json.data;
  },

  // Communities
  async getCommunities(): Promise<Community[]> {
    const res = await fetch(`${API_BASE}/api/communities`);
    const json = await res.json();
    return json.data || [];
  },

  async toggleJoinCommunity(communityId: string): Promise<{ community: Community; isJoined: boolean }> {
    const res = await fetch(`${API_BASE}/api/communities/${communityId}/join`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to update community membership');
    return json.data;
  },

  // Rewards & Coupons
  async getCoupons(): Promise<Coupon[]> {
    const res = await fetch(`${API_BASE}/api/coupons`, {
      headers: this.getAuthHeaders(),
    });
    const json = await res.json();
    return json.data || [];
  },

  async getMyRedemptions(): Promise<UserRedemption[]> {
    const res = await fetch(`${API_BASE}/api/coupons/my-redemptions`, {
      headers: this.getAuthHeaders(),
    });
    const json = await res.json();
    return json.data || [];
  },

  async redeemCoupon(couponId: string): Promise<{ coupon: Coupon; redemption: UserRedemption; newFp: number }> {
    const res = await fetch(`${API_BASE}/api/coupons/${couponId}/redeem`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to redeem reward');
    return json.data;
  },

  // Chat API
  async getConversations(): Promise<any[]> {
    const res = await fetch(`${API_BASE}/api/chat/conversations`, {
      headers: this.getAuthHeaders(),
    });
    const json = await res.json();
    return json.data || [];
  },

  async getChatMessages(roomType: 'GLOBAL' | 'BATTLE' | 'COMMUNITY' = 'GLOBAL', roomId: string = 'global'): Promise<ChatMessage[]> {
    const res = await fetch(`${API_BASE}/api/chat/${roomType}/${roomId}`, {
      headers: this.getAuthHeaders(),
    });
    const json = await res.json();
    return json.data || [];
  },

  async sendChatMessage(content: string, roomType: 'GLOBAL' | 'BATTLE' | 'COMMUNITY' = 'GLOBAL', roomId: string = 'global'): Promise<ChatMessage> {
    const res = await fetch(`${API_BASE}/api/chat/${roomType}/${roomId}`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ content }),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to send message');
    return json.data;
  },

  async getUserProfile(username: string): Promise<{ user: User; xpHistory?: any[] }> {
    const res = await fetch(`${API_BASE}/api/users/${username}`, {
      headers: this.getAuthHeaders(),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'User not found');
    return json.data;
  },

  async searchUsers(query: string): Promise<User[]> {
    if (!query || !query.trim()) return [];
    const res = await fetch(`${API_BASE}/api/users/search?q=${encodeURIComponent(query.trim())}`, {
      headers: this.getAuthHeaders(),
    });
    const json = await res.json();
    if (!json.success) return [];
    return json.data || [];
  },
};
