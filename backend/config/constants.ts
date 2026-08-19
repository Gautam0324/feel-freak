import { Achievement, Role } from '../types/index';

export const XP_RULES = {
  CREATE_QUESTION: 20,
  VOTE_QUESTION: 5,
  VOTE_DEBATE: 15,
  CREATE_DEBATE: 40,
  POST_ARGUMENT: 25,
  UPVOTE_ARGUMENT: 2,
  TOP_ARGUMENT_BONUS: 100,
  WIN_DEBATE: 250,
  POST_HOT_TAKE: 15,
  REACT_HOT_TAKE: 2,
  CORRECT_PREDICTION: 300,
  DAILY_CHECKIN: 25,
  STREAK_7_DAY_BONUS: 150,
  STREAK_30_DAY_BONUS: 500,
  JOIN_COMMUNITY: 10,
  CREATE_COMMUNITY: 100,
  WIN_BATTLE: 350,
  VOTE_BATTLE: 10,
  SHARE_OPINION: 15,
};

export const ROLE_PERMISSIONS: Record<Role, {
  canVote: boolean;
  canComment: boolean;
  canCreateHotTake: boolean;
  canCreateQuestion: boolean;
  canCreateDebate: boolean;
  canCreatePrediction: boolean;
  canHostBattle: boolean;
  canModerateCommunity: boolean;
  canAccessAdmin: boolean;
  minLevel: number;
}> = {
  FREAK: {
    canVote: true,
    canComment: true,
    canCreateHotTake: true,
    canCreateQuestion: true,
    canCreateDebate: false,
    canCreatePrediction: false,
    canHostBattle: false,
    canModerateCommunity: false,
    canAccessAdmin: false,
    minLevel: 1,
  },
  MONITOR: {
    canVote: true,
    canComment: true,
    canCreateHotTake: true,
    canCreateQuestion: true,
    canCreateDebate: true,
    canCreatePrediction: false,
    canHostBattle: false,
    canModerateCommunity: true,
    canAccessAdmin: false,
    minLevel: 5,
  },
  CAPTAIN: {
    canVote: true,
    canComment: true,
    canCreateHotTake: true,
    canCreateQuestion: true,
    canCreateDebate: true,
    canCreatePrediction: true,
    canHostBattle: true,
    canModerateCommunity: true,
    canAccessAdmin: false,
    minLevel: 12,
  },
  MODERATOR: {
    canVote: true,
    canComment: true,
    canCreateHotTake: true,
    canCreateQuestion: true,
    canCreateDebate: true,
    canCreatePrediction: true,
    canHostBattle: true,
    canModerateCommunity: true,
    canAccessAdmin: true,
    minLevel: 20,
  },
  ADMIN: {
    canVote: true,
    canComment: true,
    canCreateHotTake: true,
    canCreateQuestion: true,
    canCreateDebate: true,
    canCreatePrediction: true,
    canHostBattle: true,
    canModerateCommunity: true,
    canAccessAdmin: true,
    minLevel: 1,
  },
};

export function calculateLevelFromFP(fp: number): {
  level: number;
  currentLevelFp: number;
  nextLevelFp: number;
  progressPercent: number;
  title: string;
} {
  // Level progression formula: Base 100 FP for Level 2, scaling progressively
  let level = 1;
  let accumulatedFp = 0;
  
  while (level < 100) {
    const costForNext = Math.floor(100 * Math.pow(level, 1.25));
    if (fp < accumulatedFp + costForNext) {
      const currentLevelFp = fp - accumulatedFp;
      const progressPercent = Math.min(100, Math.max(0, Math.floor((currentLevelFp / costForNext) * 100)));
      return {
        level,
        currentLevelFp,
        nextLevelFp: costForNext,
        progressPercent,
        title: getTitleForLevel(level),
      };
    }
    accumulatedFp += costForNext;
    level++;
  }

  return {
    level: 100,
    currentLevelFp: fp - accumulatedFp,
    nextLevelFp: 10000,
    progressPercent: 100,
    title: 'Supreme Oracle',
  };
}

export function getTitleForLevel(level: number): string {
  if (level >= 50) return 'Grand Inquisitor';
  if (level >= 35) return 'Debate Warlord';
  if (level >= 25) return 'Tribe Captain';
  if (level >= 18) return 'Thought Vanguard';
  if (level >= 12) return 'Tribe Scout';
  if (level >= 7) return 'Sharp Critic';
  if (level >= 4) return 'Opinionated Novice';
  return 'Rookie Freak';
}

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'early_freak',
    name: 'Early Freak',
    description: 'Joined the platform during Genesis beta testing.',
    icon: '🏆',
    rarity: 'COMMON',
    category: 'COMMUNITY',
    fpReward: 100,
    unlockCondition: 'Joined during Genesis phase',
  },
  {
    id: 'debate_beast',
    name: 'Debate Beast',
    description: 'Won 5 structured community debates with top arguments.',
    icon: '🔥',
    rarity: 'EPIC',
    category: 'DEBATE',
    fpReward: 400,
    unlockCondition: 'Win 5 debates',
  },
  {
    id: 'thought_leader',
    name: 'Thought Leader',
    description: 'Authored an argument that reached 100+ community upvotes.',
    icon: '🧠',
    rarity: 'RARE',
    category: 'REPUTATION',
    fpReward: 250,
    unlockCondition: 'Receive 100+ argument upvotes',
  },
  {
    id: 'prediction_master',
    name: 'Prediction Master',
    description: 'Accurately called 3 locked predictions in a row.',
    icon: '🎯',
    rarity: 'EPIC',
    category: 'PREDICTION',
    fpReward: 500,
    unlockCondition: 'Win 3 predictions in a row',
  },
  {
    id: 'streak_30',
    name: '30-Day Streak',
    description: 'Participated in opinions and daily questions for 30 consecutive days.',
    icon: '⚡',
    rarity: 'LEGENDARY',
    category: 'STREAK',
    fpReward: 1000,
    unlockCondition: 'Maintain a 30-day active streak',
  },
  {
    id: 'captain_status',
    name: 'Tribe Captain',
    description: 'Promoted to lead and curate a Freak tribe.',
    icon: '👑',
    rarity: 'LEGENDARY',
    category: 'COMMUNITY',
    fpReward: 750,
    unlockCondition: 'Achieve Level 12 and reach 750+ Reputation',
  },
  {
    id: 'hot_take_machine',
    name: 'Hot Take Machine',
    description: 'Posted 10 fiery hot takes that provoked intense debate.',
    icon: '💥',
    rarity: 'RARE',
    category: 'REPUTATION',
    fpReward: 200,
    unlockCondition: 'Post 10 Hot Takes',
  },
];
