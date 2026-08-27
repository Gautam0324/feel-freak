import { TutorialStep } from './types';

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'step-welcome',
    questNumber: 1,
    totalQuests: 6,
    targetSelector: '#nav-logo-btn',
    title: 'Welcome to FeelFreak ⚔️',
    subtitle: 'High-Conviction Debate & Ideological Arena Platform',
    description:
      'Step inside the digital colosseum where truth is forged through debate conviction, faction tribes, 1v1 battles, and market predictions.',
    whyItMatters:
      'Unlike passive social feeds, FeelFreak rewards intellectual rigor, sharp arguments, and consistent convictions with Freak Points (FP) and real store perks.',
    actionPrompt: 'Click "Begin Initiation Quest" to start your interactive orientation.',
    actionRequired: false,
    rewardFp: 10,
    badgeIcon: '🔥',
    position: 'bottom',
  },
  {
    id: 'step-streak',
    questNumber: 2,
    totalQuests: 6,
    targetSelector: '#streak-status-badge',
    title: 'Activate Daily Streak Multiplier ⚡',
    subtitle: 'Consistency is your greatest weapon',
    description:
      'Check in daily to build your active streak. Higher streaks boost your conviction voting weight and grant exclusive bonus multipliers.',
    whyItMatters:
      'Maintaining an unbroken daily streak increases your global leaderboard rank and multiplies weekly FP earnings by up to 3.5x.',
    actionPrompt: '👉 Click the Streak Badge to register today’s check-in!',
    actionRequired: true,
    actionType: 'CHECKIN',
    rewardFp: 25,
    badgeIcon: '⚡',
    position: 'bottom',
  },
  {
    id: 'step-create',
    questNumber: 3,
    totalQuests: 6,
    targetSelector: '#hq-ask-bar',
    title: 'The Creator Colosseum 🗣️',
    subtitle: 'Drop polarizing questions & high-conviction takes',
    description:
      'Spark lively intellectual clashes by posting debates, quick polls, or unfiltered hot takes to the global arena feed.',
    whyItMatters:
      'Every vote, comment, and reaction your post receives earns you reputation and FP vault dividends from the platform treasury.',
    actionPrompt: '👉 Click the Ask / Debate bar to open the Creator Colosseum!',
    actionRequired: true,
    actionType: 'CREATE',
    rewardFp: 30,
    badgeIcon: '🎙️',
    position: 'bottom',
  },
  {
    id: 'step-tribes',
    questNumber: 4,
    totalQuests: 6,
    targetSelector: '#nav-item-communities',
    title: 'Sovereign Faction Tribes 🏕️',
    subtitle: 'Join high-conviction ideological factions',
    description:
      'Tribes are autonomous opinion guilds. Align with collectives across AI, Finance, Philosophy, Politics, and Gaming.',
    whyItMatters:
      'Citizens of verified tribes vote on tribal governance, elect sovereign Captains, and share weekly reward pools of up to 5,000 FP.',
    actionPrompt: '👉 Click "Tribes" in the navigation sidebar to explore the factions!',
    actionRequired: true,
    actionType: 'NAVIGATE',
    expectedTab: 'communities',
    rewardFp: 20,
    badgeIcon: '🛡️',
    position: 'right',
  },
  {
    id: 'step-battles',
    questNumber: 5,
    totalQuests: 6,
    targetSelector: '#nav-item-battles',
    title: 'Live 1v1 Arena Battles 🤺',
    subtitle: 'Real-time intellectual showdowns',
    description:
      'Step into the ring for timed 1-hour live debates against rival Freaks. The audience casts live votes to crown the victor.',
    whyItMatters:
      'Winning 1v1 battles earns massive reputation points, elevates your citizen title, and qualifies you for Captaincy elections.',
    actionPrompt: '👉 Click "1v1 Battles" in the sidebar to view the live colosseum!',
    actionRequired: true,
    actionType: 'NAVIGATE',
    expectedTab: 'battles',
    rewardFp: 25,
    badgeIcon: '⚔️',
    position: 'right',
  },
  {
    id: 'step-complete',
    questNumber: 6,
    totalQuests: 6,
    targetSelector: '#user-fp-badge',
    title: 'Citizen Initiation Complete! 🎉',
    subtitle: 'Level 1 Citizen Status Verified',
    description:
      'Congratulations! You have mastered the core pillars of FeelFreak. Your welcome bonus of +100 FP has been minted directly into your vault.',
    whyItMatters:
      'You are now fully equipped to stake conviction, drop hot takes, and climb to the top of the global rankings. Go make your mark!',
    actionPrompt: 'Click "Enter the Arena" to claim your bonus and begin debating.',
    actionRequired: false,
    rewardFp: 100,
    badgeIcon: '🏆',
    position: 'bottom',
  },
];
