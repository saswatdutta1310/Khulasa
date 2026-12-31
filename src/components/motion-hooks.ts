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
