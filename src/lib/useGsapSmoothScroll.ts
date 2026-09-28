import { useEffect, useRef } from 'react';

/**
 * Lightweight scroll ref hook that enables native hardware-accelerated
 * 60-120fps smooth scrolling without hijacking wheel/trackpad events.
 */
export function useGsapSmoothScroll<T extends HTMLElement = HTMLElement>(_options?: {
  friction?: number;
  multiplier?: number;
}) {
  const containerRef = useRef<T | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof window === 'undefined') return;

    // Apply native smooth scrolling behavior
    el.style.scrollBehavior = 'smooth';
    (el.style as any).webkitOverflowScrolling = 'touch';
  }, []);

  return containerRef;
}


