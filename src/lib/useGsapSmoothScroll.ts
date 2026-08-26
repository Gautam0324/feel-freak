import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollToPlugin);
}

/**
 * Custom hook that binds buttery smooth inertial scroll damping to a container using GSAP ticker.
 * Provides high-performance 60-120fps physics-interpolated scrolling with trackpad vs wheel detection.
 */
export function useGsapSmoothScroll<T extends HTMLElement = HTMLElement>(options?: {
  friction?: number;
  multiplier?: number;
}) {
  const containerRef = useRef<T | null>(null);
  const friction = options?.friction ?? 0.08; // 0.08 provides silk-smooth easing
  const multiplier = options?.multiplier ?? 1.0;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof window === 'undefined') return;

    let targetScrollY = el.scrollTop;
    let currentScrollY = el.scrollTop;
    let isTicking = false;

    const onWheel = (e: WheelEvent) => {
      // Allow default pinch-to-zoom or browser keyboard shortcuts
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const maxScroll = el.scrollHeight - el.clientHeight;
      if (maxScroll <= 0) return;

      let deltaY = e.deltaY;

      // Detect mouse wheel vs precision trackpad
      const isTrackpad = Math.abs(deltaY) < 40 && e.deltaMode === 0;

      if (e.deltaMode === 1) deltaY *= 33; // Line scrolling
      if (e.deltaMode === 2) deltaY *= 600; // Page scrolling

      if (isTrackpad) {
        // Trackpads have their own native momentum physics, use lighter multiplier
        targetScrollY += deltaY * 1.0;
      } else {
        // Stepped mouse wheels get smooth inertia boost
        targetScrollY += deltaY * (multiplier * 1.15);
      }

      targetScrollY = Math.max(0, Math.min(maxScroll, targetScrollY));

      if (!isTicking) {
        isTicking = true;
        gsap.ticker.add(updateScroll);
      }

      e.preventDefault();
    };

    const updateScroll = () => {
      const diff = targetScrollY - currentScrollY;

      // High precision threshold to stop ticker once settled
      if (Math.abs(diff) < 0.1) {
        currentScrollY = targetScrollY;
        el.scrollTop = currentScrollY;
        isTicking = false;
        gsap.ticker.remove(updateScroll);
        return;
      }

      currentScrollY += diff * friction;
      el.scrollTop = currentScrollY;
    };

    // Keep state in sync if user clicks scrollbar track or uses keyboard
    const onScroll = () => {
      if (!isTicking) {
        currentScrollY = el.scrollTop;
        targetScrollY = el.scrollTop;
      }
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('scroll', onScroll);
      gsap.ticker.remove(updateScroll);
    };
  }, [friction, multiplier]);

  return containerRef;
}

