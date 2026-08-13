/**
 * motion.jsx — Framer Motion Primitives Library
 * ===============================================
 * Reusable, calm, purposeful animation components for MumHealth.
 * Every animation uses soft easing and moderate durations — never flashy.
 * Designed for a maternal health product: reassuring, unhurried motion.
 */
import React, { useRef } from 'react';
import {
  motion,
  AnimatePresence,
  useInView,
  useMotionValue,
  useTransform,
  useSpring,
  useScroll,
} from 'framer-motion';

// ── Easing Tokens ─────────────────────────────────────────────────────────────
export const easeOutSoft = [0.25, 0.1, 0.25, 1];
export const easeOutExpo = [0.16, 1, 0.3, 1];

// ═══════════════════════════════════════════════════════════════════════════════
// PageTransition — wraps page content with fade + slight vertical slide + scale
// Usage: <PageTransition key={routeKey}>...</PageTransition>
// ═══════════════════════════════════════════════════════════════════════════════
export const pageTransitionVariants = {
  initial: { opacity: 0, y: 12, scale: 0.99 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -8, scale: 0.99 },
};

export const pageTransitionConfig = {
  duration: 0.3,
  ease: easeOutSoft,
};

export const PageTransition = ({ children, className = '' }) => (
  <motion.div
    variants={pageTransitionVariants}
    initial="initial"
    animate="animate"
    exit="exit"
    transition={pageTransitionConfig}
    className={className}
  >
    {children}
  </motion.div>
);

// ═══════════════════════════════════════════════════════════════════════════════
// StaggerContainer + StaggerItem — staggered entrance for lists/grids
// Usage:
//   <StaggerContainer> <StaggerItem>card</StaggerItem> ... </StaggerContainer>
// ═══════════════════════════════════════════════════════════════════════════════
const staggerContainerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

const staggerItemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: easeOutSoft },
  },
};

export const StaggerContainer = ({
  children,
  className = '',
  staggerDelay = 0.1,
  as = 'div',
  ...props
}) => {
  const Component = motion[as] || motion.div;
  return (
    <Component
      variants={{
        ...staggerContainerVariants,
        show: {
          ...staggerContainerVariants.show,
          transition: {
            staggerChildren: staggerDelay,
            delayChildren: 0.05,
          },
        },
      }}
      initial="hidden"
      animate="show"
      className={className}
      {...props}
    >
      {children}
    </Component>
  );
};

export const StaggerItem = ({ children, className = '', ...props }) => (
  <motion.div variants={staggerItemVariants} className={className} {...props}>
    {children}
  </motion.div>
);

// ═══════════════════════════════════════════════════════════════════════════════
// AnimatedProgress — bar that smoothly animates to its value on mount/update
// Usage: <AnimatedProgress value={75} color="from-purple-400 to-purple-600" />
// ═══════════════════════════════════════════════════════════════════════════════
export const AnimatedProgress = ({
  value = 0,
  max = 100,
  color = 'from-rose-400 to-rose-600',
  bgColor = 'bg-rose-100',
  height = 'h-2',
  className = '',
}) => {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className={`${height} w-full ${bgColor} rounded-full overflow-hidden ${className}`}>
      <motion.div
        className={`h-full bg-gradient-to-r ${color} rounded-full`}
        initial={{ width: 0 }}
        animate={{ width: `${percentage}%` }}
        transition={{ duration: 0.8, ease: easeOutExpo, delay: 0.2 }}
      />
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// AnimatedRing — SVG circular progress ring that animates strokeDashoffset
// Usage: <AnimatedRing value={82} size={80} strokeWidth={6} />
// ═══════════════════════════════════════════════════════════════════════════════
export const AnimatedRing = ({
  value = 0,
  max = 100,
  size = 80,
  strokeWidth = 6,
  trackColor = '#fce7f3',
  color = '#f43f5e',
  children,
  className = '',
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1, ease: easeOutExpo, delay: 0.3 }}
        />
      </svg>
      {children && (
        <div className="absolute inset-0 flex items-center justify-center">
          {children}
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// AnimatedCounter — number that counts up smoothly from 0 to value
// Usage: <AnimatedCounter value={88} suffix="%" />
// ═══════════════════════════════════════════════════════════════════════════════
export const AnimatedCounter = ({ value = 0, suffix = '', prefix = '', className = '', duration = 1 }) => {
  const spring = useSpring(0, { duration: duration * 1000, bounce: 0 });
  const display = useTransform(spring, (v) => `${prefix}${Math.round(v)}${suffix}`);

  React.useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  return <motion.span className={className}>{display}</motion.span>;
};

// ═══════════════════════════════════════════════════════════════════════════════
// ScrollReveal — fades/slides children in when they enter viewport
// Usage: <ScrollReveal><Card /></ScrollReveal>
// ═══════════════════════════════════════════════════════════════════════════════
export const ScrollReveal = ({
  children,
  className = '',
  direction = 'up',
  delay = 0,
  once = true,
  ...props
}) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once, margin: '-60px 0px' });

  const offsets = {
    up: { y: 24, x: 0 },
    down: { y: -24, x: 0 },
    left: { y: 0, x: -24 },
    right: { y: 0, x: 24 },
  };

  const offset = offsets[direction] || offsets.up;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, ...offset }}
      animate={isInView ? { opacity: 1, y: 0, x: 0 } : { opacity: 0, ...offset }}
      transition={{ duration: 0.5, ease: easeOutSoft, delay }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// HoverCard — subtle hover scale + lift, gentle tap feedback
// Usage: <HoverCard><CardContent /></HoverCard>
// ═══════════════════════════════════════════════════════════════════════════════
export const HoverCard = ({ children, className = '', scale = 1.015, ...props }) => (
  <motion.div
    whileHover={{ scale, y: -2, transition: { duration: 0.25, ease: easeOutSoft } }}
    whileTap={{ scale: 0.98, transition: { duration: 0.15 } }}
    className={className}
    {...props}
  >
    {children}
  </motion.div>
);

// ═══════════════════════════════════════════════════════════════════════════════
// FadeIn — simple opacity fade-in on mount
// Usage: <FadeIn delay={0.2}><Content /></FadeIn>
// ═══════════════════════════════════════════════════════════════════════════════
export const FadeIn = ({ children, delay = 0, duration = 0.4, className = '', ...props }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ duration, delay, ease: easeOutSoft }}
    className={className}
    {...props}
  >
    {children}
  </motion.div>
);

// ═══════════════════════════════════════════════════════════════════════════════
// SkeletonTransition — wraps loading/content swap with smooth crossfade
// Usage: <SkeletonTransition loading={isLoading} skeleton={<Skel />}>{content}</SkeletonTransition>
// ═══════════════════════════════════════════════════════════════════════════════
export const SkeletonTransition = ({ loading, skeleton, children }) => (
  <AnimatePresence mode="wait">
    {loading ? (
      <motion.div
        key="skeleton"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        {skeleton}
      </motion.div>
    ) : (
      <motion.div
        key="content"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3, delay: 0.05 }}
      >
        {children}
      </motion.div>
    )}
  </AnimatePresence>
);

// Re-export commonly used Framer Motion hooks for convenience
export { useScroll, useTransform, useInView, useMotionValue, useSpring, AnimatePresence };
