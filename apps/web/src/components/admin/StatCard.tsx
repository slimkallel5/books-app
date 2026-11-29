import { useEffect, useState } from 'react';
import { motion, useMotionValueEvent, useSpring } from 'motion/react';
import type { LucideIcon } from 'lucide-react';
import { EASE_OUT } from '../../lib/motion';

/** Counts up to `value` with a spring, keeping the DOM text in sync. */
export function AnimatedNumber({
  value,
  format,
}: {
  value: number;
  format?: (value: number) => string;
}) {
  const spring = useSpring(0, { stiffness: 90, damping: 18, mass: 0.8 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  useMotionValueEvent(spring, 'change', (latest) => setDisplay(latest));

  return <>{format ? format(display) : Math.round(display).toLocaleString()}</>;
}

interface StatCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  tint: string;
  color: string;
  format?: (value: number) => string;
  hint?: string;
  delay?: number;
}

export function StatCard({
  label,
  value,
  icon: Icon,
  tint,
  color,
  format,
  hint,
  delay = 0,
}: StatCardProps) {
  return (
    <motion.div
      className="stat-card"
      style={{ ['--stat-tint' as string]: tint, ['--stat-color' as string]: color }}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE_OUT, delay }}
    >
      <span className="stat-icon" aria-hidden="true">
        <Icon size={18} />
      </span>
      <span className="stat-label">{label}</span>
      <b className="stat-value">
        <AnimatedNumber value={value} format={format} />
      </b>
      {hint && <span className="stat-hint">{hint}</span>}
    </motion.div>
  );
}
