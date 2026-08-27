export type Role = 'FREAK' | 'MONITOR' | 'CAPTAIN' | 'MODERATOR' | 'ADMIN';

export interface User {
  id: string;
  username: string;
  displayName: string;
  freakId: string; // e.g. #FF82173
  email: string;
  avatar: string;
  country?: string;
  bio: string;
  stanceTag?: string;
  role: Role;
  title: string;
  frame: string;
  level: number;
  fp: number; // Freak Points (XP)
  totalFpEarned: number;
  reputation: number; // 0 - 1000 score
  globalRank: number;
  rankDelta: number; // +3, -1
  streakDays: number;
  lastActiveDate: string;
  joinedAt: string;
  interests: Record<string, number>; // { 'TECH': 92, 'BUSINESS': 81, ... }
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
  achievements: string[]; // achievement IDs
  followingUserIds: string[];
  followerIds?: string[];
  followersCount?: number;
  followingCount?: number;
  followingCommunityIds: string[];
  bookmarkedIds: string[];
  usernameChangedAt?: string;
  themePreference?: 'light' | 'dark' | 'system';
  isSuspended?: boolean;
  suspendedUntil?: string;
  isBanned?: boolean;
  banReason?: string;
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

export type PostReactionType = 'LIKE' | 'LOVE' | 'FIRE' | 'MIND_BLOWN' | 'LAUGH' | 'INSIGHTFUL';

export interface PostReactions {
  LIKE?: number;
  LOVE?: number;
  FIRE?: number;
  MIND_BLOWN?: number;
  LAUGH?: number;
  INSIGHTFUL?: number;
}

export interface PollOption {
  id: string;
  text: string;
  votes: number;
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
  userVote?: 'YES' | 'NO' | string;
  options?: PollOption[];
  userOptionId?: string;
  reactions?: PostReactions;
  userReaction?: PostReactionType;
  commentsCount: number;
  isDailyGlobal?: boolean;
  isDailyCommunity?: boolean;
  createdAt: string;
  tags: string[];
  slug?: string;
}

export interface DebateOption {
  id: string;
  title: string;
  votes: number;
  percentage: number;
}

export interface ArgumentReply {
  id: string;
  authorId: string;
  authorUsername: string;
  authorAvatar: string;
  text: string;
  createdAt: string;
}

export interface DebateArgument {
  id: string;
  debateId: string;
  authorId: string;
  authorUsername: string;
  authorAvatar: string;
  authorRole: Role;
  side: 'PRO' | 'CON' | 'OPTION_A' | 'OPTION_B';
  content: string;
  upvotes: number;
  downvotes: number;
  upvotedUserIds?: string[];
  isStrongest?: boolean;
  replies?: ArgumentReply[];
  createdAt: string;
}

export interface Debate {
  id: string;
  slug?: string;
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
  sideA: string; // e.g. "YES (Default Remote)"
  sideB: string; // e.g. "NO (Return to Office)"
  votesA: number;
  votesB: number;
  totalVotes: number;
  userVote?: 'A' | 'B';
  reactions?: PostReactions;
  userReaction?: PostReactionType;
  topArgumentA?: DebateArgument;
  topArgumentB?: DebateArgument;
  verdict?: {
    winner: 'A' | 'B' | 'TIED';
    summary: string;
    keyTakeaways: string[];
    convincedPercentage: number;
    mvpFreakUsername: string;
    resolvedAt: string;
  };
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
  imageUrl?: string;
  topic: string;
  reactions: {
    agree: number;
    maybe: number;
    disagree: number;
  };
  socialReactions?: PostReactions;
  userSocialReaction?: PostReactionType;
  userReaction?: 'AGREE' | 'MAYBE' | 'DISAGREE';
  commentsCount: number;
  fpEarned: number;
  createdAt: string;
}

export interface Prediction {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  category: string;
  closesAt: string;
  resolutionDate: string;
  options: {
    id: string;
    text: string;
    totalStaked: number;
    multiplier: number;
    votesCount: number;
  }[];
  totalPoolFP: number;
  status: 'OPEN' | 'LOCKED' | 'RESOLVED';
  winningOptionId?: string;
  userEntry?: {
    optionId: string;
    amountFP: number;
    placedAt: string;
    claimed?: boolean;
  };
  createdAt: string;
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
  userVotedSide?: 'A' | 'B';
  winner?: 'A' | 'B' | 'DRAW';
  endsInSeconds: number;
  endsAt?: string;
  createdAt: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';
  category: 'DEBATE' | 'COMMUNITY' | 'PREDICTION' | 'STREAK' | 'REPUTATION';
  fpReward: number;
  unlockCondition: string;
  isSecret?: boolean;
}

export interface XPTransaction {
  id: string;
  userId: string;
  amount: number;
  reason: string;
  category: 'DEBATE' | 'QUESTION' | 'HOT_TAKE' | 'PREDICTION' | 'DAILY' | 'ACHIEVEMENT' | 'COMMUNITY';
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'XP_EARNED' | 'LEVEL_UP' | 'ACHIEVEMENT_UNLOCKED' | 'CHALLENGE_RECEIVED' | 'DEBATE_REPLY' | 'BATTLE_START' | 'PREDICTION_WON';
  title: string;
  message: string;
  link?: string;
  read: boolean;
  meta?: Record<string, unknown>;
  createdAt: string;
}

export interface Comment {
  id: string;
  targetType: 'QUESTION' | 'DEBATE' | 'HOT_TAKE' | 'BATTLE';
  targetId: string;
  authorId: string;
  authorUsername: string;
  authorAvatar: string;
  authorRole: Role;
  authorLevel: number;
  content: string;
  upvotes: number;
  downvotes: number;
  userVote?: 'UP' | 'DOWN';
  replyToId?: string;
  replies?: Comment[];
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
  type: 'VOTE_DEBATE' | 'POST_HOT_TAKE' | 'MAKE_PREDICTION' | 'JOIN_TRIBE' | 'UPVOTE_COMMENTS';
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

export interface ModerationReport {
  id: string;
  targetType: 'COMMENT' | 'HOT_TAKE' | 'DEBATE' | 'USER';
  targetId: string;
  reporterUsername: string;
  reason: string;
  status: 'PENDING' | 'RESOLVED' | 'DISMISSED';
  createdAt: string;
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
