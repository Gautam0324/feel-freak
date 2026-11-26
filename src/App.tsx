'use client';

import React, { useState, useEffect } from 'react';
import {
  User,
  Debate,
  Question,
  HotTake,
  Prediction,
  FreakBattle,
  Community,
  DailyMission,
  Notification,
} from './types';
import { api } from './lib/api';
import { triggerRewardConfetti, triggerLevelUpConfetti } from './lib/confetti';
import { Zap, Swords } from 'lucide-react';
import { Navbar } from './components/common/Navbar';
import { SidebarLeft } from './components/common/SidebarLeft';
import { SidebarRight } from './components/common/SidebarRight';
import { BottomNav } from './components/common/BottomNav';
import { CreateModal } from './components/common/CreateModal';
import { ShareModal } from './components/common/ShareModal';
import { UserProfileModal } from './components/common/UserProfileModal';
import { Preloader } from './components/common/Preloader';
import { AuthModal } from './components/common/AuthModal';
import { FreakHQView } from './features/hq/FreakHQView';
import { DebatesView } from './features/debates/DebatesView';
import { DebateDetailView } from './features/debates/DebateDetailView';
import { HotTakesView } from './features/hotTakes/HotTakesView';
import { FreakBattlesView } from './features/battles/FreakBattlesView';
import { PredictionsView } from './features/predictions/PredictionsView';
import { CommunitiesView } from './features/communities/CommunitiesView';
import { CommunityDetailView } from './features/communities/CommunityDetailView';
import { QuestionsView } from './features/questions/QuestionsView';
import { LeaderboardsView } from './features/leaderboards/LeaderboardsView';
import { ProfileView } from './features/profile/ProfileView';
import { RedeemView } from './features/redeem/RedeemView';
import { AdminView } from './features/admin/AdminView';
import { ThemeProvider } from './context/ThemeContext';
import { OnboardingProvider } from './components/onboarding/OnboardingContext';
import { TutorialOverlay } from './components/onboarding/TutorialOverlay';
import { useGsapSmoothScroll } from './lib/useGsapSmoothScroll';

export interface AppProps {
  initialData?: {
    debates?: Debate[];
    questions?: Question[];
    dailyQuestion?: Question;
    hotTakes?: HotTake[];
    predictions?: Prediction[];
    battles?: FreakBattle[];
    communities?: Community[];
  };
  initialTab?: string;
  initialUsername?: string;
}

export default function App({ initialData, initialTab, initialUsername }: AppProps = {}) {
  // GSAP Smooth Scroll Hook for buttery 60-120fps interpolated scrolling
  const mainScrollRef = useGsapSmoothScroll<HTMLElement>({ friction: 0.12, multiplier: 1.05 });

  // Preloader & Auth Flow States
  const [showPreloader, setShowPreloader] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Global App States initialized with server-side rendered data (0ms instant display)
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [missions, setMissions] = useState<DailyMission[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [debates, setDebates] = useState<Debate[]>(initialData?.debates || []);
  const [questions, setQuestions] = useState<Question[]>(initialData?.questions || []);
  const [dailyQuestion, setDailyQuestion] = useState<Question | undefined>(initialData?.dailyQuestion);
  const [hotTakes, setHotTakes] = useState<HotTake[]>(initialData?.hotTakes || []);
  const [predictions, setPredictions] = useState<Prediction[]>(initialData?.predictions || []);
  const [battles, setBattles] = useState<FreakBattle[]>(initialData?.battles || []);
  const [communities, setCommunities] = useState<Community[]>(initialData?.communities || []);
  const [loading, setLoading] = useState(!initialData?.debates || initialData.debates.length === 0);

  // Navigation state (supports direct pathname URLs e.g. /debates, /tribes, /polls, /leaderboards, /profile, /admin or query params)
  const [activeTab, setActiveTab] = useState<string>(() => {
    if (initialTab) return initialTab;
    if (typeof window !== 'undefined') {
      const pathname = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
      const firstSegment = pathname.split('/')[0];
      const routeMap: Record<string, string> = {
        '': 'hq',
        'hq': 'hq',
        'debates': 'debates',
        'debate': 'debates',
        'takes': 'takes',
        'hottakes': 'takes',
        'hot-takes': 'takes',
        'battles': 'battles',
        'battle': 'battles',
        'tribes': 'communities',
        'tribe': 'communities',
        'communities': 'communities',
        'community': 'communities',
        'polls': 'questions',
        'poll': 'questions',
        'questions': 'questions',
        'leaderboards': 'leaderboards',
        'leaderboard': 'leaderboards',
        'profile': 'profile',
        'admin': 'admin',
        'rewards': 'rewards',
      };

      if (firstSegment && routeMap[firstSegment]) {
        return routeMap[firstSegment];
      }

      const decodedFirst = decodeURIComponent(firstSegment);
      if (decodedFirst.startsWith('@') || decodedFirst.startsWith('%40')) {
        return 'profile';
      }

      const hash = window.location.hash.replace('#', '').toLowerCase();
      if (['hq', 'debates', 'takes', 'battles', 'communities', 'questions', 'leaderboards', 'profile', 'admin'].includes(hash)) {
        return hash;
      }
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab')?.toLowerCase();
      if (tabParam && ['hq', 'debates', 'takes', 'battles', 'communities', 'questions', 'leaderboards', 'profile', 'admin'].includes(tabParam)) {
        return tabParam;
      }
    }
    return 'hq';
  });

  const navigateToTab = (tab: string, slugOrId?: string | null) => {
    setSelectedDebateId(tab === 'debates' && slugOrId ? slugOrId : null);
    setSelectedCommunitySlug(tab === 'communities' && slugOrId ? slugOrId : null);
    setInspectedUsername(tab === 'profile' && slugOrId ? slugOrId.replace(/^@/, '') : null);
    setActiveTab(tab);

    if (typeof window !== 'undefined') {
      let path = '/';
      if (tab === 'hq') path = '/';
      else if (tab === 'debates') path = slugOrId ? `/debates/${slugOrId}` : '/debates';
      else if (tab === 'takes') path = '/takes';
      else if (tab === 'battles') path = '/battles';
      else if (tab === 'communities') path = slugOrId ? `/tribes/${slugOrId}` : '/tribes';
      else if (tab === 'questions') path = slugOrId ? `/polls/${slugOrId}` : '/polls';
      else if (tab === 'leaderboards') path = '/leaderboards';
      else if (tab === 'profile') path = slugOrId ? `/@${slugOrId.replace(/^@/, '')}` : '/profile';
      else if (tab === 'admin') path = '/admin';
      
      window.history.pushState({ tab, slugOrId }, '', path);
    }
  };

  const handleSelectUserProfile = (username: string) => {
    const clean = (username || '').replace(/^@/, '');
    navigateToTab('profile', clean);
  };
  const [selectedDebateId, setSelectedDebateId] = useState<string | null>(null);
  const [selectedCommunitySlug, setSelectedCommunitySlug] = useState<string | null>(null);
  const [inspectedUsername, setInspectedUsername] = useState<string | null>(() => {
    if (initialUsername) return initialUsername.replace(/^@/, '');
    if (typeof window !== 'undefined') {
      const pathname = window.location.pathname.replace(/^\/+|\/+$/g, '');
      const segments = pathname.split('/');
      const firstSegment = decodeURIComponent(segments[0] || '').toLowerCase();
      if (firstSegment.startsWith('@')) {
        return firstSegment.replace(/^@/, '');
      }
      if ((firstSegment === 'user' || firstSegment === 'profile') && segments[1]) {
        return decodeURIComponent(segments[1]).replace(/^@/, '');
      }
      const params = new URLSearchParams(window.location.search);
      const userParam = params.get('user') || params.get('profile');
      if (userParam) return userParam.replace(/^@/, '');
    }
    return null;
  });

  // Modals state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createModalInitialTab, setCreateModalInitialTab] = useState<'QUESTION' | 'POLL' | 'DEBATE' | 'DISCUSSION' | 'HOT_TAKE'>('QUESTION');
  const [shareData, setShareData] = useState<{
    title: string;
    subtitle?: string;
    type: 'DEBATE' | 'VERDICT' | 'ACHIEVEMENT' | 'PROFILE';
    data: any;
  } | null>(null);

  const handleOpenCreate = (tab: 'QUESTION' | 'POLL' | 'DEBATE' | 'DISCUSSION' | 'HOT_TAKE' = 'QUESTION') => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    setCreateModalInitialTab(tab);
    setShowCreateModal(true);
  };

  // Floating XP Toast State
  const [toast, setToast] = useState<{ message: string; sub?: string } | null>(null);

  const showToast = (message: string, sub?: string) => {
    setToast({ message, sub });
    setTimeout(() => setToast(null), 3500);
  };

  // Progressive Data Fetch (Fast Critical First, Secondary in Background)
  const loadAppData = async () => {
    try {
      // 1. Critical first render: Load User Auth, Communities & HQ Debates
      const [meData, debatesData, communitiesData] = await Promise.all([
        api.getMe().catch(() => null),
        api.getDebates().catch(() => []),
        api.getCommunities().catch(() => []),
      ]);

      if (meData?.user) {
        setCurrentUser(meData.user);
        setMissions(meData.missions || []);
        setNotifications(meData.notifications || []);

        if (meData.streakAwarded && meData.streakAwarded.fpAwarded > 0) {
          triggerRewardConfetti();
          showToast(`Daily Streak Claimed! 🔥`, `+${meData.streakAwarded.fpAwarded} FP • Streak: ${meData.streakAwarded.newStreakDays} Days`);
        }
      } else {
        setCurrentUser(null);
      }

      setDebates(debatesData || []);
      setCommunities(communitiesData || []);
      setLoading(false); // Screen is now interactive immediately!

      // 2. Progressive background load for remaining tabs (Non-blocking)
      api.getQuestions().then(res => {
        setQuestions(res?.questions || []);
        setDailyQuestion(res?.daily);
      }).catch(console.warn);

      api.getHotTakes().then(res => setHotTakes(res || [])).catch(console.warn);
      api.getBattles().then(res => setBattles(res || [])).catch(console.warn);
      api.getPredictions().then(res => setPredictions(res || [])).catch(console.warn);
    } catch (e) {
      console.error('Failed loading FeelFreak data', e);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppData();

    // Check and open deep links from Pathname or Query parameters
    if (typeof window !== 'undefined') {
      const pathname = window.location.pathname.replace(/^\/+|\/+$/g, '');
      const segments = pathname.split('/');
      const firstSegment = decodeURIComponent(segments[0] || '').toLowerCase();
      const secondSegment = segments[1];

      if (firstSegment === 'debates' || firstSegment === 'debate') {
        setActiveTab('debates');
        if (secondSegment) setSelectedDebateId(secondSegment);
      } else if (firstSegment === 'tribes' || firstSegment === 'tribe' || firstSegment === 'communities' || firstSegment === 'community') {
        setActiveTab('communities');
        if (secondSegment) setSelectedCommunitySlug(secondSegment);
      } else if (firstSegment === 'polls' || firstSegment === 'poll' || firstSegment === 'questions') {
        setActiveTab('questions');
      } else if (firstSegment.startsWith('@')) {
        setActiveTab('profile');
        setInspectedUsername(firstSegment.replace(/^@/, ''));
      } else if (firstSegment === 'user' || firstSegment === 'profile') {
        setActiveTab('profile');
        if (secondSegment) setInspectedUsername(decodeURIComponent(secondSegment).replace(/^@/, ''));
        else if (!initialUsername) setInspectedUsername(null);
      }

      // Query params fallback
      const params = new URLSearchParams(window.location.search);
      const debateParam = params.get('debateId') || params.get('debate');
      const questionParam = params.get('questionId') || params.get('question');
      const userParam = params.get('user') || params.get('profile');
      const commParam = params.get('community') || params.get('tribe');

      if (debateParam) {
        setSelectedDebateId(debateParam);
        setActiveTab('debates');
      } else if (questionParam) {
        setActiveTab('questions');
      } else if (userParam) {
        setActiveTab('profile');
        setInspectedUsername(userParam.replace(/^@/, ''));
      } else if (commParam) {
        setSelectedCommunitySlug(commParam);
        setActiveTab('communities');
      }

      // Handle browser back/forward navigation
      window.onpopstate = () => {
        const curPath = window.location.pathname.replace(/^\/+|\/+$/g, '');
        const seg = curPath.split('/');
        const seg0 = decodeURIComponent(seg[0] || '').toLowerCase();
        const seg1 = seg[1];
        
        if (seg0 === 'debates') {
          setActiveTab('debates');
          setSelectedDebateId(seg1 || null);
          setInspectedUsername(null);
        } else if (seg0 === 'tribes' || seg0 === 'communities') {
          setActiveTab('communities');
          setSelectedCommunitySlug(seg1 || null);
          setInspectedUsername(null);
        } else if (seg0 === 'takes') {
          setActiveTab('takes');
          setInspectedUsername(null);
        } else if (seg0 === 'battles') {
          setActiveTab('battles');
          setInspectedUsername(null);
        } else if (seg0 === 'polls' || seg0 === 'questions') {
          setActiveTab('questions');
          setInspectedUsername(null);
        } else if (seg0 === 'leaderboards') {
          setActiveTab('leaderboards');
          setInspectedUsername(null);
        } else if (seg0.startsWith('@')) {
          setActiveTab('profile');
          setInspectedUsername(seg0.replace(/^@/, ''));
        } else if (seg0 === 'profile' || seg0 === 'user') {
          setActiveTab('profile');
          setInspectedUsername(seg1 ? decodeURIComponent(seg1).replace(/^@/, '') : null);
        } else if (seg0 === 'admin') {
          setActiveTab('admin');
          setInspectedUsername(null);
        } else {
          setActiveTab('hq');
          setSelectedDebateId(null);
          setSelectedCommunitySlug(null);
          setInspectedUsername(null);
        }
      };
    }

    // Real-Time Smooth Background Synchronization (30s Interval + on focus)
    // Non-disruptive: polls live state without re-rendering active inputs or resetting user focus
    const syncData = async () => {
      // Pause background sync when document is in background/tab not focused
      if (typeof document !== 'undefined' && document.hidden) return;

      // If user is actively typing in a text field or modal is open, pause heavy re-renders
      const activeEl = typeof document !== 'undefined' ? document.activeElement : null;
      const isUserTyping = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA');
      if (isUserTyping) return;

      try {
        const [meData, questionsData, debatesData, hotTakesData, battlesData] = await Promise.all([
          api.getMe().catch(() => null),
          api.getQuestions().catch(() => null),
          api.getDebates().catch(() => null),
          api.getHotTakes().catch(() => null),
          api.getBattles().catch(() => null),
        ]);

        if (meData?.user) {
          setCurrentUser(prev => {
            if (!prev) return meData.user;
            if (prev.fp !== meData.user.fp || prev.level !== meData.user.level || prev.streakDays !== meData.user.streakDays) {
              return { ...prev, ...meData.user };
            }
            return prev;
          });
          if (meData.notifications) setNotifications(meData.notifications);
          if (meData.missions) setMissions(meData.missions);
        }

        if (questionsData?.questions) {
          setQuestions(prev => {
            if (prev.length !== questionsData.questions.length || prev[0]?.id !== questionsData.questions[0]?.id || prev[0]?.commentsCount !== questionsData.questions[0]?.commentsCount) {
              return questionsData.questions;
            }
            return prev;
          });
          if (questionsData.daily) setDailyQuestion(questionsData.daily);
        }

        if (debatesData) {
          setDebates(prev => {
            if (prev.length !== debatesData.length || prev[0]?.id !== debatesData[0]?.id || prev[0]?.totalVotes !== debatesData[0]?.totalVotes) {
              return debatesData;
            }
            return prev;
          });
        }

        if (hotTakesData) {
          setHotTakes(prev => {
            if (prev.length !== hotTakesData.length || prev[0]?.id !== hotTakesData[0]?.id) {
              return hotTakesData;
            }
            return prev;
          });
        }

        if (battlesData) {
          setBattles(prev => {
            if (prev.length !== battlesData.length || prev[0]?.id !== battlesData[0]?.id) {
              return battlesData;
            }
            return prev;
          });
        }
      } catch (err) {
        // silent background sync
      }
    };

    const interval = setInterval(syncData, 30000);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncData();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const requireAuth = (callback: () => void) => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    callback();
  };

  // Gamification & Action Handlers
  const handleStreakCheckIn = async () => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    try {
      const res = await api.streakCheckIn();
      if (res && res.user) {
        setCurrentUser(res.user);
        triggerRewardConfetti();
        showToast(`Daily Streak Claimed!`, `+${res.xpResult?.fpAwarded || 10} FP • Streak: ${res.user.streakDays} Days`);
        if (res.xpResult?.levelUp) {
          triggerLevelUpConfetti();
          showToast(`LEVEL UP! LVL ${res.user.level}`, `You earned the title: ${res.user.title}`);
        }
      }
    } catch (e: any) {
      console.warn('Streak checkin notice:', e?.message || e);
      showToast('Daily Streak Notice', e?.message || 'Daily streak already checked in for today. Come back tomorrow!');
    }
  };

  const handleClaimMission = async (missionId: string) => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    try {
      const res = await api.claimMission(missionId);
      setMissions(prev => prev.map(m => m.id === missionId ? res.mission : m));
      if (currentUser) {
        setCurrentUser({ ...currentUser, fp: res.newFp });
      }
      triggerRewardConfetti();
      showToast('Daily Mission Completed!', `+${res.mission.rewardFp} FP claimed!`);
    } catch (e) {
      console.error(e);
    }
  };

  const handleVoteDebate = async (debateId: string, side: 'A' | 'B') => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    try {
      const res = await api.voteDebate(debateId, side);
      setDebates(prev => prev.map(d => d.id === debateId ? res.debate : d));
      if (currentUser) {
        setCurrentUser({
          ...currentUser,
          fp: res.xpResult.newTotalFp,
          level: res.xpResult.levelUp ? currentUser.level + 1 : currentUser.level,
        });
      }
      triggerRewardConfetti();
      showToast(`Vote Registered: ${side === 'A' ? res.debate.sideA : res.debate.sideB}`, `+${res.xpResult.fpAwarded} FP Awarded`);
      if (res.xpResult.levelUp) {
        triggerLevelUpConfetti();
        showToast(`LEVEL UP! LVL ${(currentUser?.level ?? 0) + 1}`, 'New governance perks unlocked!');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleVoteQuestion = async (questionId: string, vote: 'YES' | 'NO' | string) => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    try {
      const res = await api.voteQuestion(questionId, vote);
      setQuestions(prev => prev.map(q => q.id === questionId ? res.question : q));
      if (dailyQuestion && dailyQuestion.id === questionId) {
        setDailyQuestion(res.question);
      }
      if (currentUser) {
        setCurrentUser({
          ...currentUser,
          fp: res.xpResult.newTotalFp,
          level: res.xpResult.levelUp ? currentUser.level + 1 : currentUser.level,
        });
      }
      if (res.xpResult.fpAwarded > 0) {
        triggerRewardConfetti();
        showToast(`Opinion Recorded: ${vote}`, `+${res.xpResult.fpAwarded} FP Awarded`);
      } else {
        showToast(`Vote Updated: ${vote}`, 'Your opinion on this poll has been changed');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleReactHotTake = async (takeId: string, reaction: 'AGREE' | 'MAYBE' | 'DISAGREE') => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    try {
      const res = await api.reactHotTake(takeId, reaction);
      setHotTakes(prev => prev.map(h => h.id === takeId ? res.hotTake : h));
      if (currentUser) {
        setCurrentUser({
          ...currentUser,
          fp: res.xpResult.newTotalFp,
          level: res.xpResult.levelUp ? currentUser.level + 1 : currentUser.level,
        });
      }
      if (res.xpResult.fpAwarded > 0) {
        triggerRewardConfetti();
        showToast(`Reacted: ${reaction}`, `+${res.xpResult.fpAwarded} FP`);
      } else {
        showToast(`Opinion Updated: ${reaction}`, 'Your stance has been changed');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleReactDebate = async (debateId: string, reaction: any) => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    setDebates(prev => prev.map(d => {
      if (d.id !== debateId) return d;
      const current = d.userReaction;
      const rx = { ...(d.reactions || { LIKE: 0, LOVE: 0, FIRE: 0, MIND_BLOWN: 0, LAUGH: 0, INSIGHTFUL: 0 }) };
      if (current === reaction) {
        rx[reaction] = Math.max(0, (rx[reaction] || 1) - 1);
        return { ...d, userReaction: undefined, reactions: rx };
      } else {
        if (current && rx[current]) rx[current] = Math.max(0, rx[current] - 1);
        rx[reaction] = (rx[reaction] || 0) + 1;
        return { ...d, userReaction: reaction, reactions: rx };
      }
    }));
    try {
      await api.reactDebate(debateId, reaction);
    } catch (e) {
      console.error(e);
    }
  };

  const handleReactQuestion = async (questionId: string, reaction: any) => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    setQuestions(prev => prev.map(q => {
      if (q.id !== questionId) return q;
      const current = q.userReaction;
      const rx = { ...(q.reactions || { LIKE: 0, LOVE: 0, FIRE: 0, MIND_BLOWN: 0, LAUGH: 0, INSIGHTFUL: 0 }) };
      if (current === reaction) {
        rx[reaction] = Math.max(0, (rx[reaction] || 1) - 1);
        return { ...q, userReaction: undefined, reactions: rx };
      } else {
        if (current && rx[current]) rx[current] = Math.max(0, rx[current] - 1);
        rx[reaction] = (rx[reaction] || 0) + 1;
        return { ...q, userReaction: reaction, reactions: rx };
      }
    }));
    try {
      await api.reactQuestion(questionId, reaction);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSocialReactHotTake = async (takeId: string, reaction: any) => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    setHotTakes(prev => prev.map(t => {
      if (t.id !== takeId) return t;
      const current = t.userSocialReaction;
      const rx = { ...(t.socialReactions || { LIKE: 0, LOVE: 0, FIRE: 0, MIND_BLOWN: 0, LAUGH: 0, INSIGHTFUL: 0 }) };
      if (current === reaction) {
        rx[reaction] = Math.max(0, (rx[reaction] || 1) - 1);
        return { ...t, userSocialReaction: undefined, socialReactions: rx };
      } else {
        if (current && rx[current]) rx[current] = Math.max(0, rx[current] - 1);
        rx[reaction] = (rx[reaction] || 0) + 1;
        return { ...t, userSocialReaction: reaction, socialReactions: rx };
      }
    }));
    try {
      await api.socialReactHotTake(takeId, reaction);
    } catch (e) {
      console.error(e);
    }
  };

  const handleVoteBattle = async (battleId: string, side: 'A' | 'B') => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    try {
      const res = await api.voteBattle(battleId, side);
      setBattles(prev => prev.map(b => b.id === battleId ? res.battle : b));
      if (currentUser) {
        setCurrentUser({
          ...currentUser,
          fp: res.xpResult.newTotalFp,
        });
      }
      triggerRewardConfetti();
      showToast(`Battle Vote Cast!`, `+${res.xpResult.fpAwarded} FP Arena Reward`);
    } catch (e) {
      console.error(e);
    }
  };

  const handleRespondChallenge = async (battleId: string, action: 'ACCEPT' | 'REJECT') => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    try {
      const res = await api.respondToBattleChallenge(battleId, action);
      setBattles(prev => prev.map(b => b.id === battleId ? res.battle : b));
      if (action === 'ACCEPT') {
        triggerRewardConfetti();
        showToast('⚔️ 1v1 Battle Accepted!', '+50 FP Arena Combatant Reward');
        setActiveTab('battles');
      } else {
        showToast('Challenge Declined', 'The 1v1 challenge has been dismissed');
      }
    } catch (e: any) {
      showToast('Action Failed', e.message || 'Error');
    }
  };

  const handleEnterPrediction = async (predictionId: string, optionId: string, amountFP: number) => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    const res = await api.enterPrediction(predictionId, optionId, amountFP);
    setPredictions(prev => prev.map(p => p.id === predictionId ? res.prediction : p));
    if (currentUser) {
      setCurrentUser({ ...currentUser, fp: res.newTotalFp });
    }
    triggerRewardConfetti();
    showToast(`Prediction Locked: ${amountFP} FP`, 'Good luck! Pool odds updated.');
  };

  const handleToggleJoinCommunity = async (communityId: string) => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    try {
      const res = await api.toggleJoinCommunity(communityId);
      setCommunities(prev => prev.map(c => c.id === communityId ? res.community : c));
      if (currentUser) {
        const nextFollowing = res.isJoined
          ? [...(currentUser.followingCommunityIds || []).filter(id => id !== communityId), communityId]
          : (currentUser.followingCommunityIds || []).filter(id => id !== communityId);

        setCurrentUser({
          ...currentUser,
          followingCommunityIds: nextFollowing,
          fp: res.newFp ?? currentUser.fp,
        });

        if (res.isJoined) {
          triggerRewardConfetti();
          showToast(`Joined ${res.community.name}!`, '+15 FP Welcome Bonus');
        } else {
          showToast(`Left ${res.community.name}`, 'You left the tribe');
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Create Submissions Handlers
  const handleSubmitDebate = async (data: any) => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    const res = await api.createDebate(data);
    setDebates(prev => [res.debate, ...prev]);
    if (currentUser) setCurrentUser({ ...currentUser, fp: res.xpResult.newTotalFp });
    triggerRewardConfetti();
    showToast('Debate Created!', `+${res.xpResult.fpAwarded} FP Awarded`);
  };

  const handleSubmitQuestion = async (data: any) => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    const res = await api.createQuestion(data);
    setQuestions(prev => [res.question, ...prev]);
    if (currentUser) setCurrentUser({ ...currentUser, fp: res.xpResult.newTotalFp });
    triggerRewardConfetti();
    showToast('Question Published!', `+${res.xpResult.fpAwarded} FP Awarded`);
  };

  const handleSubmitHotTake = async (content: string, topic: string) => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    const res = await api.createHotTake(content, topic);
    setHotTakes(prev => [res.hotTake, ...prev]);
    if (currentUser) setCurrentUser({ ...currentUser, fp: res.xpResult.newTotalFp });
    triggerRewardConfetti();
    showToast('Hot Take Dropped!', `+${res.xpResult.fpAwarded} FP Awarded`);
  };

  const handleSubmitPrediction = async (data: any) => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    const res = await api.createPrediction(data);
    setPredictions(prev => [res, ...prev]);
    triggerRewardConfetti();
    showToast('Prediction Market Launched!', '+50 FP Awarded');
  };

  const handleSubmitCommunity = async (data: any) => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    const res = await api.createCommunity(data);
    setCommunities(prev => [res.community, ...prev]);
    if (currentUser) setCurrentUser({ ...currentUser, fp: res.xpResult.newTotalFp });
    triggerRewardConfetti();
    showToast(`Tribe ${res.community.name} Founded!`, `+${res.xpResult.fpAwarded} FP Awarded`);
  };

  const handleUpdateProfile = async (data: Partial<User>) => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    const updated = await api.updateProfile(data);
    setCurrentUser(updated);
    showToast('Freak Profile Updated!');
  };

  const handleDeletePost = async (postId: string, postType: 'DEBATE' | 'HOT_TAKE' | 'QUESTION') => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    try {
      if (postType === 'DEBATE') {
        await api.deleteDebate(postId);
        setDebates(prev => prev.filter(d => d.id !== postId));
        showToast('Debate Deleted', 'Removed from arena');
      } else if (postType === 'QUESTION') {
        await api.deleteQuestion(postId);
        setQuestions(prev => prev.filter(q => q.id !== postId));
        showToast('Question Deleted', 'Removed from feed');
      } else if (postType === 'HOT_TAKE') {
        await api.deleteHotTake(postId);
        setHotTakes(prev => prev.filter(h => h.id !== postId));
        showToast('Hot Take Deleted', 'Removed from feed');
      }
    } catch (err: any) {
      showToast('Delete Failed', err.message || 'Error deleting post');
    }
  };

  const handleLogout = () => {
    api.logout();
    setCurrentUser(null);
    setShowAuthModal(true);
    showToast('Signed Out', 'See you back in the arena soon!');
  };

  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
    setShowAuthModal(false);
    showToast(`Welcome @${user.username}!`, `Level ${user.level} • ${user.fp} FP`);
    loadAppData();
  };

  if (showPreloader) {
    return (
      <ThemeProvider userThemePreference={currentUser?.themePreference}>
        <Preloader onComplete={() => setShowPreloader(false)} />
      </ThemeProvider>
    );
  }

  const liveBattle = battles.find(b => b.status === 'LIVE') || battles[0];
  const pendingChallenge = notifications.find(n => n.type === 'CHALLENGE_RECEIVED' && !n.read);

  return (
    <ThemeProvider userThemePreference={currentUser?.themePreference}>
      <OnboardingProvider
        currentUser={currentUser}
        onAwardBonus={(fp) => {
          if (currentUser) {
            setCurrentUser(prev => prev ? { ...prev, fp: prev.fp + fp } : prev);
          }
        }}
        showToast={showToast}
        setActiveTab={navigateToTab}
      >
        <div
          className="h-screen w-screen overflow-hidden flex flex-col font-sans antialiased selection:bg-[#00ADA5] selection:text-white transition-colors duration-200"
          style={{
            backgroundColor: 'var(--color-bg-primary)',
            color: 'var(--color-text-primary)',
          }}
        >
        {/* Vivo-Style OriginOS Floating Notification Badge / Dynamic Island Pill */}
      {pendingChallenge && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="p-3.5 rounded-2xl bg-neutral-900/95 backdrop-blur-xl border border-red-500/40 shadow-2xl shadow-red-950/40 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-red-600 to-amber-500 p-0.5 flex items-center justify-center shadow-lg shadow-red-500/20">
                  <div className="w-full h-full bg-neutral-950 rounded-full flex items-center justify-center">
                    <Swords className="w-5 h-5 text-red-400 animate-pulse" />
                  </div>
                </div>
                <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-red-500 rounded-full border-2 border-neutral-950 animate-ping" />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="text-[9px] font-mono font-black uppercase bg-red-500 text-black px-1.5 py-0.2 rounded-full">
                    1v1 Challenge
                  </span>
                  <span className="text-[10px] font-mono text-neutral-400">Incoming Callout</span>
                </div>
                <p className="text-xs font-bold text-white truncate">
                  {pendingChallenge.message}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={async () => {
                  const battleId = (pendingChallenge.meta?.battleId as string) || pendingChallenge.link?.replace('/battles/', '');
                  pendingChallenge.read = true;
                  setNotifications(prev => prev.map(n => n.id === pendingChallenge.id ? { ...n, read: true } : n));
                  if (battleId) {
                    await handleRespondChallenge(battleId, 'ACCEPT');
                  }
                  setActiveTab('battles');
                }}
                className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs font-mono uppercase rounded-xl transition-all cursor-pointer shadow-md hover:scale-105"
              >
                Accept
              </button>
              <button
                type="button"
                onClick={async () => {
                  const battleId = (pendingChallenge.meta?.battleId as string) || pendingChallenge.link?.replace('/battles/', '');
                  pendingChallenge.read = true;
                  setNotifications(prev => prev.map(n => n.id === pendingChallenge.id ? { ...n, read: true } : n));
                  if (battleId) {
                    await handleRespondChallenge(battleId, 'REJECT');
                  }
                }}
                className="p-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white rounded-xl transition-all cursor-pointer"
                title="Dismiss"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Floating XP Toast */}
      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-neutral-900 border border-neutral-800 shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="w-5 h-5 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400">
            <Zap className="w-3 h-3 fill-amber-400" />
          </div>
          <div>
            <p className="text-xs font-bold text-white font-mono leading-none">{toast.message}</p>
            {toast.sub && <p className="text-[10px] text-neutral-400 font-mono mt-0.5">{toast.sub}</p>}
          </div>
        </div>
      )}

      {/* Main Global Navigation (Fixed Header) */}
      <Navbar
        user={currentUser}
        notifications={notifications}
        activeTab={activeTab}
        setActiveTab={(tab) => navigateToTab(tab)}
        onOpenCreate={() => setShowCreateModal(true)}
        onStreakCheckIn={handleStreakCheckIn}
        onLogout={handleLogout}
        onOpenAuth={() => setShowAuthModal(true)}
        onRespondChallenge={handleRespondChallenge}
        onSelectUser={handleSelectUserProfile}
        onSelectDebate={(id) => navigateToTab('debates', id)}
        onSelectCommunity={(slug) => navigateToTab('communities', slug)}
        allDebates={debates}
        allCommunities={communities}
      />

      {/* Primary Layout Container (3-Column Layout with Centered Feed like Quora / Facebook) */}
      <div className="w-full max-w-full 2xl:max-w-7xl mx-auto flex-1 flex min-h-0 overflow-hidden justify-center">
        {/* Left Navigation Sidebar (Locked in place on desktop) */}
        <SidebarLeft
          activeTab={activeTab}
          currentUser={currentUser}
          userRole={currentUser?.role || 'FREAK'}
          setActiveTab={(tab) => navigateToTab(tab)}
        />

        {/* Main Center Content Area (Centered Feed with 60% max-width for laptop displays) */}
        <main ref={mainScrollRef} className="flex-1 min-w-0 w-full lg:max-w-[60%] h-full overflow-y-auto custom-scrollbar p-3 sm:p-4 lg:p-6 pb-20 lg:pb-8 mx-auto">
          {/* Sub-view: Debate Detail */}
          {selectedDebateId ? (
            <DebateDetailView
              debateId={selectedDebateId}
              currentUser={currentUser}
              onBack={() => navigateToTab('debates')}
              onVoteDebate={handleVoteDebate}
              onOpenShare={(title, subtitle, type, data) => setShareData({ title, subtitle, type, data })}
              onRequireAuth={() => setShowAuthModal(true)}
            />
          ) : selectedCommunitySlug ? (
            <CommunityDetailView
              slug={selectedCommunitySlug}
              currentUser={currentUser}
              onBack={() => navigateToTab('communities')}
              onSelectDebate={(id) => navigateToTab('debates', id)}
              onToggleJoin={handleToggleJoinCommunity}
            />
          ) : activeTab === 'hq' ? (
            <FreakHQView
              user={currentUser}
              loading={loading}
              debates={debates}
              questions={questions}
              hotTakes={hotTakes}
              communities={communities}
              predictions={predictions}
              dailyQuestion={dailyQuestion}
              liveBattle={liveBattle}
              missions={missions}
              onVoteDebate={handleVoteDebate}
              onVoteQuestion={handleVoteQuestion}
              onReactHotTake={handleReactHotTake}
              onReactDebate={handleReactDebate}
              onReactQuestion={handleReactQuestion}
              onToggleJoinCommunity={handleToggleJoinCommunity}
              onChallengeHost={async (opponentUsername, topic) => {
                if (!currentUser) {
                  setShowAuthModal(true);
                  return;
                }
                try {
                  const b = await api.createBattle({
                    opponentUsername,
                    topic,
                    userStance: 'CON',
                    opponentStance: 'PRO',
                  });
                  setBattles(prev => [b, ...prev]);
                  showToast(`⚔️ Challenge issued to @${opponentUsername}!`, '1v1 Battle Arena is Live');
                  navigateToTab('battles');
                } catch (err: any) {
                  showToast('Failed to issue challenge', err.message || 'Error');
                }
              }}
              onSelectDebate={(id) => navigateToTab('debates', id)}
              onClaimMission={handleClaimMission}
              onOpenCreate={(initialTab) => handleOpenCreate(initialTab || 'QUESTION')}
              onOpenShare={(title, subtitle, type, data) => setShareData({ title, subtitle, type, data })}
              setActiveTab={(tab) => navigateToTab(tab)}
              onSelectUser={handleSelectUserProfile}
              onDeletePost={handleDeletePost}
            />
          ) : activeTab === 'debates' ? (
            <DebatesView
              debates={debates}
              communities={communities}
              currentUser={currentUser}
              onSelectDebate={(id) => navigateToTab('debates', id)}
              onVoteDebate={handleVoteDebate}
              onReactDebate={handleReactDebate}
              onOpenCreate={(initialTab) => handleOpenCreate(initialTab || 'DEBATE')}
              onOpenShare={(title, subtitle, type, data) => setShareData({ title, subtitle, type, data })}
              onSelectUser={handleSelectUserProfile}
            />
          ) : activeTab === 'hot-takes' || activeTab === 'takes' ? (
            <HotTakesView
              hotTakes={hotTakes}
              communities={communities}
              currentUser={currentUser}
              onReact={handleReactHotTake}
              onSocialReact={handleSocialReactHotTake}
              onCreateTake={handleSubmitHotTake}
              onChallengeHost={async (opponentUsername, topic) => {
                if (!currentUser) {
                  setShowAuthModal(true);
                  return;
                }
                try {
                  const b = await api.createBattle({
                    opponentUsername,
                    topic,
                    userStance: 'CON',
                    opponentStance: 'PRO',
                  });
                  setBattles(prev => [b, ...prev]);
                  showToast(`⚔️ Challenge issued to @${opponentUsername}!`, '1v1 Battle Arena is Live');
                  navigateToTab('battles');
                } catch (err: any) {
                  showToast('Failed to issue challenge', err.message || 'Error');
                }
              }}
              onOpenShare={(title, subtitle, type, data) => setShareData({ title, subtitle, type, data })}
              onSelectUser={handleSelectUserProfile}
            />
          ) : activeTab === 'battles' ? (
            <FreakBattlesView
              battles={battles}
              currentUser={currentUser}
              onVoteBattle={handleVoteBattle}
              onRespondChallenge={handleRespondChallenge}
              onRequireAuth={() => setShowAuthModal(true)}
              onCreateBattle={async (data) => {
                if (!currentUser) {
                  setShowAuthModal(true);
                  return;
                }
                const b = await api.createBattle(data);
                setBattles(prev => [b, ...prev]);
                showToast('1v1 Battle Arena Scheduled!', '+50 FP');
              }}
            />
          ) : activeTab === 'predictions' ? (
            <PredictionsView
              predictions={predictions}
              currentUser={currentUser}
              onEnterPrediction={handleEnterPrediction}
              onOpenCreate={() => handleOpenCreate('POLL')}
            />
          ) : activeTab === 'communities' ? (
            <CommunitiesView
              communities={communities}
              currentUser={currentUser}
              onSelectCommunity={(slug) => navigateToTab('communities', slug)}
              onToggleJoin={handleToggleJoinCommunity}
              onOpenCreate={() => handleOpenCreate('DEBATE')}
            />
          ) : activeTab === 'questions' ? (
            <QuestionsView
              questions={questions}
              communities={communities}
              dailyQuestion={dailyQuestion}
              currentUser={currentUser}
              onVoteQuestion={handleVoteQuestion}
              onReactQuestion={handleReactQuestion}
              onOpenCreate={(initialTab) => handleOpenCreate(initialTab || 'POLL')}
              onOpenShare={(title, subtitle, type, data) => setShareData({ title, subtitle, type, data })}
              onSelectUser={handleSelectUserProfile}
            />
          ) : activeTab === 'leaderboards' ? (
            <LeaderboardsView 
              currentUser={currentUser} 
              onSelectUser={handleSelectUserProfile}
            />
          ) : activeTab === 'redeem' || activeTab === 'rewards' ? (
            <RedeemView
              currentUser={currentUser}
              onUpdateUser={(updated) => setCurrentUser(prev => prev ? { ...prev, ...updated } : prev)}
              showToast={(msg, sub) => showToast(msg, sub)}
              onRequireAuth={() => setShowAuthModal(true)}
            />
          ) : activeTab === 'profile' ? (
            <ProfileView
              user={currentUser}
              targetUsername={inspectedUsername}
              currentUser={currentUser}
              debates={debates}
              hotTakes={hotTakes}
              questions={questions}
              onBack={() => {
                if (typeof window !== 'undefined' && window.history.length > 1) {
                  window.history.back();
                } else {
                  navigateToTab('hq');
                }
              }}
              onSelectDebate={(id) => navigateToTab('debates', id)}
              onReactHotTake={handleReactHotTake}
              onUpdateProfile={handleUpdateProfile}
              onOpenShare={(title, subtitle, type, data) => setShareData({ title, subtitle, type, data })}
              onDeletePost={handleDeletePost}
              onRequireAuth={() => setShowAuthModal(true)}
              onChallengeUser={async (opponentUsername, topic) => {
                if (!currentUser) {
                  setShowAuthModal(true);
                  return;
                }
                try {
                  const b = await api.createBattle({
                    opponentUsername,
                    topic,
                    userStance: 'CON',
                    opponentStance: 'PRO',
                  });
                  setBattles(prev => [b, ...prev]);
                  showToast(`⚔️ Challenge issued to @${opponentUsername}!`, '1v1 Battle Arena is Live');
                  navigateToTab('battles');
                } catch (err: any) {
                  showToast('Failed to issue challenge', err.message || 'Error');
                }
              }}
              onFollowToggle={(targetUserId, isNowFollowing) => {
                if (!currentUser) {
                  setShowAuthModal(true);
                  return;
                }
                const nextFollowing = isNowFollowing
                  ? [...(currentUser.followingUserIds || []).filter(id => id !== targetUserId), targetUserId]
                  : (currentUser.followingUserIds || []).filter(id => id !== targetUserId);
                setCurrentUser({ ...currentUser, followingUserIds: nextFollowing });
                showToast(isNowFollowing ? `Following freak` : `Unfollowed freak`);
              }}
            />
          ) : activeTab === 'admin' ? (
            <AdminView currentUser={currentUser} />
          ) : null}
        </main>

        {/* Right HUD Sidebar */}
        <SidebarRight
          user={currentUser}
          missions={missions}
          liveBattle={liveBattle}
          onClaimMission={handleClaimMission}
          setActiveTab={(tab) => navigateToTab(tab)}
        />
      </div>

      {/* Mobile Bottom Navigation */}
      <BottomNav
        activeTab={activeTab}
        setActiveTab={(tab) => navigateToTab(tab)}
      />

      {/* Create Modal */}
      {showCreateModal && (
        <CreateModal
          communities={communities}
          initialTab={createModalInitialTab}
          onClose={() => setShowCreateModal(false)}
          onSubmitDebate={handleSubmitDebate}
          onSubmitQuestion={handleSubmitQuestion}
          onSubmitHotTake={handleSubmitHotTake}
          onSubmitPrediction={handleSubmitPrediction}
          onSubmitCommunity={handleSubmitCommunity}
        />
      )}

      {/* Share Modal */}
      {shareData && (
        <ShareModal
          title={shareData.title}
          subtitle={shareData.subtitle}
          type={shareData.type}
          data={shareData.data}
          onClose={() => setShareData(null)}
        />
      )}



      {/* Auth Modal (when opened manually) */}
      {showAuthModal && (
        <AuthModal
          onSuccess={handleAuthSuccess}
          canClose={true}
          onClose={() => setShowAuthModal(false)}
        />
      )}

      {/* Interactive Game-Like Onboarding Tutorial Overlay */}
      <TutorialOverlay />
      </div>
      </OnboardingProvider>
    </ThemeProvider>
  );
}
