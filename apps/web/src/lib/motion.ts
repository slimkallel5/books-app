import type { Transition, Variants } from 'motion/react';

/**
 * Motion vocabulary shared by the storefront and the admin dashboard. The
 * durations mirror the CSS custom properties in `@maktaba/ui-tokens/tokens.css`
 * so CSS and JS-driven transitions feel like one system.
 */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;
export const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;

export const springSnappy: Transition = { type: 'spring', stiffness: 420, damping: 32, mass: 0.7 };
export const springSoft: Transition = { type: 'spring', stiffness: 220, damping: 26, mass: 0.9 };

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE_OUT } },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.4, ease: EASE_OUT } },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.94, y: 10 },
  visible: { opacity: 1, scale: 1, y: 0, transition: springSoft },
  exit: { opacity: 0, scale: 0.96, y: 6, transition: { duration: 0.18, ease: EASE_IN_OUT } },
};

/** Parent variant that reveals its children in sequence. */
export const stagger = (delayChildren = 0, staggerChildren = 0.06): Variants => ({
  hidden: {},
  visible: { transition: { delayChildren, staggerChildren } },
});

/** Standard viewport trigger for sections that should reveal on scroll. */
export const revealOnScroll = {
  initial: 'hidden',
  whileInView: 'visible',
  viewport: { once: true, amount: 0.2 },
} as const;

export const listItem: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE_OUT } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.18, ease: EASE_IN_OUT } },
};

export const drawerPanel: Variants = {
  closed: { x: '105%' },
  open: { x: 0, transition: springSoft },
  exit: { x: '105%', transition: { duration: 0.24, ease: EASE_IN_OUT } },
};

export const overlay: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.16 } },
};
