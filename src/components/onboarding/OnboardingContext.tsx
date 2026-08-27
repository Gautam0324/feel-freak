import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { OnboardingContextValue, ActionType } from './types';
import { TUTORIAL_STEPS } from './tutorialSteps';

const STORAGE_COMPLETED_KEY = 'feelfreak_onboarding_completed';
const STORAGE_STEP_KEY = 'feelfreak_tutorial_step';

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export const OnboardingProvider: React.FC<{
  children: React.ReactNode;
  currentUser?: any;
  onAwardBonus?: (fp: number) => void;
  showToast?: (title: string, sub?: string) => void;
  setActiveTab?: (tab: string) => void;
}> = ({ children, currentUser, onAwardBonus, showToast, setActiveTab }) => {
  const [isActive, setIsActive] = useState<boolean>(false);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isActionCompleted, setIsActionCompleted] = useState<boolean>(false);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState<boolean>(true);

  // Initialize onboarding state from localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const completed = localStorage.getItem(STORAGE_COMPLETED_KEY) === 'true';
    setHasCompletedOnboarding(completed);

    // Auto-launch for new users if not completed
    if (!completed && currentUser) {
      const savedStep = parseInt(localStorage.getItem(STORAGE_STEP_KEY) || '0', 10);
      const validStep = Math.min(Math.max(0, savedStep), TUTORIAL_STEPS.length - 1);
      setCurrentStepIndex(validStep);
      setIsActive(true);
    }
  }, [currentUser]);

  const currentStep = isActive && TUTORIAL_STEPS[currentStepIndex] ? TUTORIAL_STEPS[currentStepIndex] : null;

  // Auto-scroll target element into view smoothly when step changes
  useEffect(() => {
    if (!isActive || !currentStep) return;
    setIsActionCompleted(!currentStep.actionRequired);

    const timer = setTimeout(() => {
      if (currentStep.targetSelector) {
        const el = document.querySelector(currentStep.targetSelector);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [isActive, currentStepIndex, currentStep]);

  const startTutorial = useCallback(() => {
    setCurrentStepIndex(0);
    setIsActionCompleted(false);
    setIsActive(true);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_STEP_KEY, '0');
    }
  }, []);

  const nextStep = useCallback(() => {
    if (currentStepIndex >= TUTORIAL_STEPS.length - 1) {
      // Completed all steps!
      setIsActive(false);
      setHasCompletedOnboarding(true);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_COMPLETED_KEY, 'true');
        localStorage.removeItem(STORAGE_STEP_KEY);
      }
      if (onAwardBonus) {
        onAwardBonus(100);
      }
      showToast?.('🎉 Initiation Completed!', '+100 FP Welcome Bonus credited to your vault');
      return;
    }

    const nextIdx = currentStepIndex + 1;
    setCurrentStepIndex(nextIdx);
    setIsActionCompleted(false);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_STEP_KEY, nextIdx.toString());
    }
  }, [currentStepIndex, onAwardBonus, showToast]);

  const prevStep = useCallback(() => {
    if (currentStepIndex > 0) {
      const prevIdx = currentStepIndex - 1;
      setCurrentStepIndex(prevIdx);
      setIsActionCompleted(true);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_STEP_KEY, prevIdx.toString());
      }
    }
  }, [currentStepIndex]);

  const completeAction = useCallback(
    (actionType?: ActionType) => {
      if (!isActive || !currentStep) return;
      if (currentStep.actionRequired && (!actionType || currentStep.actionType === actionType)) {
        setIsActionCompleted(true);
        if (currentStep.rewardFp && onAwardBonus) {
          onAwardBonus(currentStep.rewardFp);
        }
        showToast?.(`⚡ Quest Objective Complete!`, `+${currentStep.rewardFp || 10} FP Bonus earned`);
        // Automatically advance to next step after brief celebration delay
        setTimeout(() => {
          nextStep();
        }, 600);
      }
    },
    [isActive, currentStep, nextStep, onAwardBonus, showToast]
  );

  const skipTutorial = useCallback(() => {
    setIsActive(false);
    setHasCompletedOnboarding(true);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_COMPLETED_KEY, 'true');
      localStorage.removeItem(STORAGE_STEP_KEY);
    }
    showToast?.('Tutorial Skipped', 'You can restart the tour anytime from the sidebar or help menu.');
  }, [showToast]);

  const restartTutorial = useCallback(() => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_COMPLETED_KEY);
    }
    setHasCompletedOnboarding(false);
    if (setActiveTab) {
      setActiveTab('hq');
    }
    startTutorial();
  }, [startTutorial, setActiveTab]);

  return (
    <OnboardingContext.Provider
      value={{
        isActive,
        currentStepIndex,
        currentStep,
        totalSteps: TUTORIAL_STEPS.length,
        hasCompletedOnboarding,
        isActionCompleted,
        startTutorial,
        nextStep,
        prevStep,
        completeAction,
        skipTutorial,
        restartTutorial,
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
};

export const useOnboarding = (): OnboardingContextValue => {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error('useOnboarding must be used within an OnboardingProvider');
  }
  return context;
};
