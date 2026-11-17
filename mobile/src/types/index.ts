export type Role = 'FREAK' | 'MONITOR' | 'CAPTAIN' | 'MODERATOR' | 'ADMIN';

export interface User {
  id: string;
  username: string;
  displayName: string;
  freakId: string;
  email: string;
  avatar: string;
  country?: string;
  location?: string;
  bio: string;
  stanceTag?: string;
  role: Role;
  title: string;
  frame: string;
  level: number;
  fp: number;
  totalFpEarned: number;
  reputation: number;
  globalRank: number;
  rankDelta: number;
  streakDays: number;
  lastActiveDate: string;
  joinedAt: string;
  interests: Record<string, number>;
  favoriteCommunityId?: string;
  stats: {
    debatesWon: number;
    debatesParticipated: number;
    questionsCreated: number;
    hotTakesCreated: number;
    predictionsCorrect: number;
    predictionsTotal: number;
    upvotesReceived: number;
    commentsCount: number;
  };
  achievements: string[];
  followingUserIds: string[];
  followerIds?: string[];
  followersCount?: number;
  followingCount?: number;
  followingCommunityIds: string[];
  bookmarkedIds: string[];
  usernameChangedAt?: string;
  themePreference?: 'light' | 'dark' | 'system';
}

export interface Community {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  icon: string;
  banner: string;
  category: string;
  memberCount: number;
  captainId: string;
  monitorIds: string[];
  todayQuestionId?: string;
  activeDebateCount: number;
  totalFpGenerated: number;
  rules: string[];
  createdAt: string;
  isVerified?: boolean;
}

export interface DebateArgument {
  id: string;
  authorId: string;
  authorUsername: string;
  authorAvatar: string;
  authorRole: Role;
  authorLevel: number;
  side: 'A' | 'B';
  content: string;
  evidenceLinks: string[];
  upvotes: number;
  downvotes: number;
  upvotedUserIds?: string[];
  createdAt: string;
}

export interface Debate {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  communityId: string;
  communityName: string;
  communityIcon: string;
  authorId: string;
  authorUsername: string;
  authorAvatar: string;
  authorRole: Role;
  sideA: string;
  sideB: string;
  votesA: number;
  votesB: number;
  totalVotes: number;
  userVote?: 'A' | 'B';
  argumentsA?: DebateArgument[];
  argumentsB?: DebateArgument[];
  status: 'ACTIVE' | 'RESOLVED' | 'LOCKED';
  commentsCount: number;
  createdAt: string;
  endsAt: string;
  fpReward: number;
  category: string;
}

export interface HotTake {
  id: string;
  authorId: string;
  authorUsername: string;
  authorAvatar: string;
  authorRole: Role;
  authorLevel: number;
  content: string;
  topic: string;
  imageUrl?: string;
  reactions: {
    agree: number;
    maybe: number;
    disagree: number;
  };
  userReaction?: 'AGREE' | 'MAYBE' | 'DISAGREE';
  fpEarned: number;
  createdAt: string;
}

export interface Question {
  id: string;
  title: string;
  description?: string;
  imageUrl?: string;
  communityId: string;
  communityName: string;
  communityIcon: string;
  authorId: string;
  authorUsername: string;
  authorAvatar: string;
  authorRole: Role;
  category: string;
  votesYes: number;
  votesNo: number;
  totalVotes: number;
  userVote?: 'YES' | 'NO';
  commentsCount: number;
  createdAt: string;
  tags: string[];
}

export interface FreakBattle {
  id: string;
  topic: string;
  userA: {
    userId: string;
    username: string;
    avatar: string;
    level: number;
    reputation: number;
    stance: string;
    votes: number;
  };
  userB: {
    userId: string;
    username: string;
    avatar: string;
    level: number;
    reputation: number;
    stance: string;
    votes: number;
  };
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'UPCOMING' | 'LIVE' | 'FINISHED';
  currentRound: number;
  totalRounds: number;
  spectatorCount: number;
  userVote?: 'A' | 'B';
  winner?: 'A' | 'B' | 'DRAW';
  endsInSeconds: number;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  link?: string;
  read: boolean;
  meta?: Record<string, any>;
  createdAt: string;
}

export interface DailyMission {
  id: string;
  title: string;
  description: string;
  rewardFp: number;
  progress: number;
  target: number;
  isCompleted: boolean;
  claimed: boolean;
  type: string;
}

export interface Coupon {
  id: string;
  title: string;
  description: string;
  code: string;
  costFp: number;
  discountValue: string;
  category: string;
  icon: string;
  imageUrl?: string;
  partnerName: string;
  partnerLogo?: string;
  totalQuantity: number;
  claimedQuantity: number;
  minLevel: number;
  expiresAt?: string;
  isActive: boolean;
  createdAt: string;
  isRedeemed?: boolean;
}

export interface UserRedemption {
  id: string;
  userId: string;
  couponId: string;
  couponTitle: string;
  couponCode: string;
  costFp: number;
  discountValue: string;
  redeemedAt: string;
}

export interface ChatMessage {
  id: string;
  roomType: 'BATTLE' | 'COMMUNITY' | 'GLOBAL';
  roomId: string;
  authorId: string;
  authorUsername: string;
  authorAvatar: string;
  authorRole: Role;
  authorLevel: number;
  content: string;
  createdAt: string;
}
