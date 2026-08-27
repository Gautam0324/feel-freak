import React from 'react';
import { useOnboarding } from './OnboardingContext';
import { Sparkles, ChevronRight, ChevronLeft, X, ShieldAlert, Award, Zap } from 'lucide-react';
import { Button } from '../common/Button';

interface TutorialTooltipProps {
  style?: React.CSSProperties;
  position?: 'top' | 'bottom' | 'left' | 'right' | 'center';
}

export const TutorialTooltip: React.FC<TutorialTooltipProps> = ({ style, position = 'bottom' }) => {
  const { currentStep, currentStepIndex, totalSteps, nextStep, prevStep, skipTutorial, isActionCompleted } =
    useOnboarding();

  if (!currentStep) return null;

  const progressPercent = Math.round(((currentStepIndex + 1) / totalSteps) * 100);
  const isFinalStep = currentStepIndex === totalSteps - 1;

  return (
    <div
      className="z-[9999] w-[92vw] max-w-md sm:max-w-lg rounded-2xl border p-5 sm:p-6 shadow-2xl backdrop-blur-xl animate-in fade-in zoom-in-95 duration-200 transition-all"
      style={{
        backgroundColor: 'var(--color-surface, #1e1e24)',
        borderColor: '#f97316',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6), 0 0 30px rgba(249, 115, 22, 0.25)',
        ...style,
      }}
    >
      {/* Top Bar: Quest Progress & Skip */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black font-mono uppercase tracking-widest bg-[#f97316]/20 text-[#f97316] border border-[#f97316]/40 flex items-center gap-1.5">
            <Zap className="w-3 h-3 text-[#f97316] animate-pulse" />
            QUEST {currentStep.questNumber} OF {currentStep.totalQuests}
          </span>
          {currentStep.rewardFp && (
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold font-mono text-amber-400 bg-amber-500/10 border border-amber-500/30 flex items-center gap-1">
              <Award className="w-3 h-3 text-amber-400" />
              +{currentStep.rewardFp} FP
            </span>
          )}
        </div>

        <button
          onClick={skipTutorial}
          title="Skip Tutorial"
          className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden mb-4 border border-white/5">
        <div
          className="h-full bg-gradient-to-r from-[#f97316] via-orange-500 to-amber-400 transition-all duration-500 rounded-full"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Step Header */}
      <div className="space-y-1 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl shrink-0">{currentStep.badgeIcon}</span>
          <h2 className="text-base sm:text-lg font-black tracking-tight leading-tight" style={{ color: 'var(--color-text-primary, #ffffff)' }}>
            {currentStep.title}
          </h2>
        </div>
        {currentStep.subtitle && (
          <p className="text-xs font-mono font-bold text-[#ea580c] dark:text-amber-400 pl-7">
            {currentStep.subtitle}
          </p>
        )}
      </div>

      {/* Description */}
      <p className="text-xs sm:text-sm leading-relaxed font-medium mb-3" style={{ color: 'var(--color-text-secondary, #d4d4d8)' }}>
        {currentStep.description}
      </p>

      {/* "Why It Matters" Callout */}
      <div
        className="p-3 rounded-xl border mb-4 space-y-1"
        style={{
          backgroundColor: 'var(--color-surface-secondary, #121218)',
          borderColor: 'var(--color-border, #2a2a35)',
        }}
      >
        <span className="text-[10px] font-mono font-black uppercase tracking-wider text-[#ea580c] dark:text-amber-400 flex items-center gap-1">
          <span>💡 Why This Matters</span>
        </span>
        <p className="text-[11px] leading-relaxed" style={{ color: 'var(--color-text-secondary, #d4d4d8)' }}>
          {currentStep.whyItMatters}
        </p>
      </div>

      {/* Action Instruction Box */}
      {currentStep.actionRequired && (
        <div className="p-2.5 rounded-xl border border-dashed border-[#f97316]/60 bg-[#f97316]/10 mb-4 flex items-center gap-2.5">
          <div className="w-2.5 h-2.5 rounded-full bg-[#f97316] animate-ping shrink-0" />
          <p className="text-xs font-black text-[#c2410c] dark:text-[#fb923c] font-mono leading-tight">
            {currentStep.actionPrompt}
          </p>
        </div>
      )}

      {/* Footer Navigation */}
      <div className="flex items-center justify-between gap-2 pt-3 border-t" style={{ borderColor: 'var(--color-border, rgba(255, 255, 255, 0.1))' }}>
        <div>
          {currentStepIndex > 0 ? (
            <Button
              variant="outline"
              size="xs"
              onClick={prevStep}
              leftIcon={<ChevronLeft className="w-3.5 h-3.5" />}
            >
              Back
            </Button>
          ) : (
            <button
              onClick={skipTutorial}
              className="text-[11px] font-mono hover:underline cursor-pointer"
              style={{ color: 'var(--color-text-muted, #a1a1aa)' }}
            >
              Skip Tour
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {currentStep.actionRequired && !isActionCompleted ? (
            <span className="text-[10px] font-mono text-[#ea580c] dark:text-amber-400 font-bold flex items-center gap-1">
              <span>🎯 Optional Quest</span>
            </span>
          ) : null}

          <Button
            variant="primary"
            size="sm"
            onClick={nextStep}
            rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
          >
            {isFinalStep ? 'Enter Arena 🎉' : currentStepIndex === 0 ? 'Begin Quest ⚔️' : 'Next Step'}
          </Button>
        </div>
      </div>
    </div>
  );
};
