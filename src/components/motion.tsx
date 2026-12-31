import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  MOTION_PROFILES,
  useInViewOnce,
  type MotionProfile,
} from '@/components/motion-hooks';
import { cn } from '@/lib/utils';

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export interface RevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  profile?: MotionProfile;
  className?: string;
  style?: CSSProperties;
}

export function Reveal({
  children,
  delay = 0,
  y,
  profile = 'calm',
  className,
  style,
}: RevealProps) {
  const reduceMotion = useReducedMotion();
  const { ref, inView } = useInViewOnce<HTMLDivElement>();
  const motionProfile = MOTION_PROFILES[profile];
  const travel = y ?? motionProfile.travel;

  return (
    <motion.div
      ref={ref}
      className={className}
      style={style}
      initial={reduceMotion ? false : { opacity: 0, y: travel }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: travel }}
      transition={{
        duration: motionProfile.duration,
        delay,
        ease: motionProfile.ease,
      }}
    >
      {children}
    </motion.div>
  );
}

export interface PageTransitionProps {
  children: ReactNode;
  /** Remount key — pass the route path so the enter animation replays. */
  routeKey: string;
}

export function PageTransition({ children, routeKey }: PageTransitionProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      key={routeKey}
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}

export interface CountUpProps {
  value: number;
  className?: string;
  duration?: number;
  locale?: string;
}

export function CountUp({
  value,
  className,
  duration = 1.1,
  locale = 'en-IN',
}: CountUpProps) {
  const reduceMotion = useReducedMotion();
  const { ref, inView } = useInViewOnce<HTMLSpanElement>(0.1);
  const [animated, setAnimated] = useState(0);

  useEffect(() => {
    if (!inView || reduceMotion) {
      return;
    }
    // One clock only: the frame timestamp is the baseline, because rAF's
    // timestamp and performance.now() need not share a time origin.
    let startedAt: number | null = null;
    let frame = 0;
    const step = (now: number) => {
      startedAt ??= now;
      const elapsed = Math.max(0, now - startedAt);
      const progress = Math.min(1, elapsed / (duration * 1000));
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimated((current) => {
        const next = Math.round(value * eased);
        return next === current ? current : next;
      });
      if (progress < 1) {
        frame = requestAnimationFrame(step);
      }
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduceMotion, value, duration]);

  const display = reduceMotion ? value : animated;

  return (
    <span ref={ref} className={className}>
      {display.toLocaleString(locale)}
    </span>
  );
}

export interface ParallaxProps {
  children: ReactNode;
  distance?: number;
  className?: string;
}

export function Parallax({
  children,
  distance = 36,
  className,
}: ParallaxProps) {
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 0.25], [distance, -distance]);

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div style={{ y }} className={className}>
      {children}
    </motion.div>
  );
}

export function ScrollProgress() {
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 40,
    mass: 0.4,
  });

  if (reduceMotion) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-signal"
    />
  );
}

export interface MarqueeProps {
  children: ReactNode;
  className?: string;
}

export function Marquee({ children, className }: MarqueeProps) {
  return (
    <div className={cn('group/marquee flex overflow-hidden', className)}>
      <div className="flex w-max animate-marquee items-center group-focus-within/marquee:[animation-play-state:paused] group-hover/marquee:[animation-play-state:paused] motion-reduce:animate-none">
        <div className="flex items-center">{children}</div>
        <div aria-hidden="true" className="flex items-center">
          {children}
        </div>
      </div>
    </div>
  );
}
