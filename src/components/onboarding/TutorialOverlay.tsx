import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useOnboarding } from './OnboardingContext';
import { TutorialTooltip } from './TutorialTooltip';

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
  bottom: number;
  right: number;
}

export const TutorialOverlay: React.FC = () => {
  const { isActive, currentStep, completeAction } = useOnboarding();
  const [targetRect, setTargetRect] = useState<TargetRect | null>(null);
  const [tooltipPos, setTooltipPos] = useState<React.CSSProperties>({});
  const overlayRef = useRef<HTMLDivElement>(null);

  const updateTargetPosition = useCallback(() => {
    if (!isActive || !currentStep || !currentStep.targetSelector) {
      setTargetRect(null);
      // Center position if no target
      setTooltipPos({
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
      });
      return;
    }

    const el = document.querySelector(currentStep.targetSelector);
    if (!el) {
      // Element not found on current page, fallback to center
      setTargetRect(null);
      setTooltipPos({
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
      });
      return;
    }

    const rect = el.getBoundingClientRect();
    const padding = 6;
    const adjustedRect: TargetRect = {
      top: Math.max(0, rect.top - padding),
      left: Math.max(0, rect.left - padding),
      width: rect.width + padding * 2,
      height: rect.height + padding * 2,
      bottom: rect.bottom + padding,
      right: rect.right + padding,
    };

    setTargetRect(adjustedRect);

    // Calculate smart tooltip placement with viewport collision prevention
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const tooltipWidth = Math.min(480, viewportWidth * 0.92);
    const tooltipHeight = 340; // approx height

    const position = currentStep.position || 'bottom';
    let computedStyle: React.CSSProperties = { position: 'fixed' };

    if (position === 'center' || adjustedRect.width === 0) {
      computedStyle = {
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
      };
    } else if (position === 'bottom') {
      const top = adjustedRect.bottom + 12;
      // If overflowing bottom, flip to top
      if (top + tooltipHeight > viewportHeight && adjustedRect.top > tooltipHeight) {
        computedStyle.top = `${adjustedRect.top - tooltipHeight - 12}px`;
      } else {
        computedStyle.top = `${top}px`;
      }
      // Center horizontally relative to target, clamped to viewport
      const idealLeft = adjustedRect.left + adjustedRect.width / 2 - tooltipWidth / 2;
      computedStyle.left = `${Math.max(16, Math.min(idealLeft, viewportWidth - tooltipWidth - 16))}px`;
    } else if (position === 'top') {
      const top = adjustedRect.top - tooltipHeight - 12;
      if (top < 16) {
        computedStyle.top = `${adjustedRect.bottom + 12}px`;
      } else {
        computedStyle.top = `${top}px`;
      }
      const idealLeft = adjustedRect.left + adjustedRect.width / 2 - tooltipWidth / 2;
      computedStyle.left = `${Math.max(16, Math.min(idealLeft, viewportWidth - tooltipWidth - 16))}px`;
    } else if (position === 'right') {
      const left = adjustedRect.right + 16;
      if (left + tooltipWidth > viewportWidth) {
        // Fallback to bottom
        computedStyle.top = `${adjustedRect.bottom + 12}px`;
        computedStyle.left = `${Math.max(16, viewportWidth / 2 - tooltipWidth / 2)}px`;
      } else {
        computedStyle.left = `${left}px`;
        computedStyle.top = `${Math.max(16, Math.min(adjustedRect.top, viewportHeight - tooltipHeight - 16))}px`;
      }
    } else if (position === 'left') {
      const left = adjustedRect.left - tooltipWidth - 16;
      if (left < 16) {
        computedStyle.top = `${adjustedRect.bottom + 12}px`;
        computedStyle.left = `${Math.max(16, viewportWidth / 2 - tooltipWidth / 2)}px`;
      } else {
        computedStyle.left = `${left}px`;
        computedStyle.top = `${Math.max(16, Math.min(adjustedRect.top, viewportHeight - tooltipHeight - 16))}px`;
      }
    }

    setTooltipPos(computedStyle);
  }, [isActive, currentStep]);

  useEffect(() => {
    updateTargetPosition();
    window.addEventListener('resize', updateTargetPosition);
    window.addEventListener('scroll', updateTargetPosition, true);

    const interval = setInterval(updateTargetPosition, 400);

    return () => {
      window.removeEventListener('resize', updateTargetPosition);
      window.removeEventListener('scroll', updateTargetPosition, true);
      clearInterval(interval);
    };
  }, [updateTargetPosition]);

  // Hook into clicks on the highlighted target element
  useEffect(() => {
    if (!isActive || !currentStep || !currentStep.targetSelector || !currentStep.actionRequired) return;

    const el = document.querySelector(currentStep.targetSelector);
    if (!el) return;

    const handleTargetClick = () => {
      completeAction(currentStep.actionType);
    };

    el.addEventListener('click', handleTargetClick, { capture: true });

    return () => {
      el.removeEventListener('click', handleTargetClick, { capture: true });
    };
  }, [isActive, currentStep, completeAction]);

  if (!isActive || !currentStep) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[9990] select-none pointer-events-auto"
      aria-modal="true"
      role="dialog"
    >
      {/* SVG Backdrop with Cutout Spotlight */}
      <svg
        className="w-full h-full absolute inset-0 pointer-events-none transition-all duration-300"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <mask id="spotlight-mask">
            {/* White fills entire screen */}
            <rect width="100%" height="100%" fill="white" />
            {/* Black cutout makes target transparent */}
            {targetRect && (
              <rect
                x={targetRect.left}
                y={targetRect.top}
                width={targetRect.width}
                height={targetRect.height}
                rx="14"
                ry="14"
                fill="black"
              />
            )}
          </mask>
        </defs>

        {/* Semi-transparent dark overlay with mask */}
        <rect
          width="100%"
          height="100%"
          fill="rgba(0, 0, 0, 0.78)"
          mask="url(#spotlight-mask)"
        />
      </svg>

      {/* Target Highlight Pulsing Ring */}
      {targetRect && (
        <div
          style={{
            position: 'fixed',
            top: targetRect.top,
            left: targetRect.left,
            width: targetRect.width,
            height: targetRect.height,
            pointerEvents: 'none',
          }}
          className="rounded-2xl border-2 border-orange-500 shadow-[0_0_25px_rgba(249,115,22,0.7)] animate-pulse z-[9995]"
        />
      )}

      {/* Interactive Tooltip Card */}
      <TutorialTooltip style={tooltipPos} position={currentStep.position} />
    </div>
  );
};
