import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

export interface AnimatedNumberProps {
  value: number;
  formatter?: (val: number) => string;
  durationMs?: number;
  animateOnMount?: boolean;
  className?: string;
}

/**
 * Smoothly counts numbers using requestAnimationFrame.
 * Immediately renders the exact target value when prefers-reduced-motion is enabled.
 */
export function AnimatedNumber({
  value,
  formatter = (v) => String(Math.round(v)),
  durationMs = 420,
  animateOnMount = false,
  className = ''
}: AnimatedNumberProps) {
  const prefersReduced = usePrefersReducedMotion();
  const [displayValue, setDisplayValue] = useState<number>(() =>
    animateOnMount && !prefersReduced ? 0 : value
  );
  const previousRef = useRef<number>(animateOnMount && !prefersReduced ? 0 : value);

  useEffect(() => {
    if (prefersReduced || typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') {
      previousRef.current = value;
      setDisplayValue(value);
      return;
    }

    const startValue = previousRef.current;
    const delta = value - startValue;
    if (Math.abs(delta) < 0.001) {
      setDisplayValue(value);
      return;
    }

    let frameId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = startValue + delta * eased;
      setDisplayValue(next);
      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      } else {
        previousRef.current = value;
        setDisplayValue(value);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => {
      if (frameId) {
        window.cancelAnimationFrame(frameId);
      }
      previousRef.current = value;
    };
  }, [value, durationMs, prefersReduced]);

  return (
    <span className={className} aria-label={formatter(value)}>
      {formatter(displayValue)}
    </span>
  );
}
