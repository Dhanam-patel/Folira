import { useEffect, useRef } from 'react';
import { motion, useInView, useMotionValue, useSpring, useTransform } from 'framer-motion';

interface AnimatedCounterProps {
  value: number;
  direction?: 'up' | 'down';
  format?: (value: number) => string;
  delay?: number;
  className?: string;
}

export function AnimatedCounter({
  value,
  direction = 'up',
  format = (val) => Math.floor(val).toString(),
  delay = 0,
  className = '',
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  
  // Starting value based on direction
  const startingValue = direction === 'up' ? 0 : value + 100;
  const motionValue = useMotionValue(startingValue);
  
  // Custom spring config for precision
  const springValue = useSpring(motionValue, {
    damping: 60,
    stiffness: 100,
    mass: 1,
  });

  const formattedValue = useTransform(springValue, (latest) => format(latest));

  useEffect(() => {
    if (isInView) {
      setTimeout(() => {
        motionValue.set(value);
      }, delay * 1000);
    }
  }, [isInView, value, motionValue, delay]);

  return (
    <motion.span ref={ref} className={className}>
      {formattedValue}
    </motion.span>
  );
}
