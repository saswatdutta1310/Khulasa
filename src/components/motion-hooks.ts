import { useEffect, useRef, useState } from 'react';

/** True once the element has entered the viewport; true from the start when
 *  the observer is unavailable (jsdom, very old browsers). */
export function useInViewOnce<T extends Element>(amount = 0.15) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(
    () => typeof IntersectionObserver === 'undefined',
  );

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && observer) {
            setInView(true);
            observer.disconnect();
          }
        }
      },
      { threshold: amount, rootMargin: '0px 0px -3% 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [amount]);

  return { ref, inView };
}

export function useScrolled(threshold = 24) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);

  return scrolled;
}

/** Named motion profiles. A component picks a profile; it never invents
 *  its own duration, easing, travel or stagger. */
export const MOTION_PROFILES = {
  /** Product and reading surfaces: long ease, small travel. */
  calm: { duration: 0.5, travel: 14, stagger: 0.05, ease: [0.16, 1, 0.3, 1] },
  /** Hero moments: more travel and a visible stagger. */
  energetic: {
    duration: 0.72,
    travel: 30,
    stagger: 0.09,
    ease: [0.16, 1, 0.3, 1],
  },
} as const;

export type MotionProfile = keyof typeof MOTION_PROFILES;
