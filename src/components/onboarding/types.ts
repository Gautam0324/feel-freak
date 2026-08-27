export type ActionType = 'CLICK' | 'CHECKIN' | 'NAVIGATE' | 'CREATE' | 'VOTE';

export interface TutorialStep {
  id: string;
  questNumber: number;
  totalQuests: number;
  targetSelector: string; // CSS selector for element to highlight (e.g. '#streak-status-badge')
  title: string;
  subtitle?: string;
  description: string;
  whyItMatters: string;
  actionPrompt: string;
  actionRequired: boolean; // Force the user to interact with the target
  actionType?: ActionType;
  expectedTab?: string;
  rewardFp?: number; // Gamified XP/FP bonus
  badgeIcon: string;
  position?: 'top' | 'bottom' | 'left' | 'right' | 'center';
}

export interface OnboardingContextValue {
  isActive: boolean;
  currentStepIndex: number;
  currentStep: TutorialStep | null;
  totalSteps: number;
  hasCompletedOnboarding: boolean;
  isActionCompleted: boolean;
  startTutorial: () => void;
  nextStep: () => void;
  prevStep: () => void;
  completeAction: (actionType?: ActionType) => void;
  skipTutorial: () => void;
  restartTutorial: () => void;
}
