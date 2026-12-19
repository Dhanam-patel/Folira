import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Grid } from 'lucide-react';

const STATUS_MESSAGES = [
  "Building Your Career...",
  "Resume Intelligence Initializing...",
  "Preparing Portfolira Engine..."
];

export function PremiumLoader({ onComplete }: { onComplete: () => void }) {
  const [isVisible, setIsVisible] = useState(true);
  const [phase, setPhase] = useState(0);
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    // Only run once per session
    const hasSeenLoader = sessionStorage.getItem('hasSeenFoliraLoader');
    if (hasSeenLoader) {
      setIsVisible(false);
      onComplete();
      return;
    }

    sessionStorage.setItem('hasSeenFoliraLoader', 'true');

    // Sequence timing
    // Phase 1: 0-800ms (Assemble)
    const t1 = setTimeout(() => setPhase(1), 800);
    // Phase 2: 800-1600ms (Glow)
    const t2 = setTimeout(() => setPhase(2), 1600);
    // Phase 3 & 4: 1600-3000ms (Solidify & Text Cycle)
    const t3 = setTimeout(() => setPhase(3), 2400);
    
    // Cycle text
    const textInterval = setInterval(() => {
      setMessageIndex(prev => (prev + 1) % STATUS_MESSAGES.length);
    }, 600); // cycle every 600ms during phases

    // Phase 5: Dissolve
    const t4 = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onComplete, 1000); // Wait for dissolve animation to finish
    }, 3200);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearInterval(textInterval);
    };
  }, [onComplete]);

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black overflow-hidden pointer-events-none"
        >
          {/* Subtle Vignette & Radial Gradient */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03)_0%,transparent_100%)]"></div>
          <div className="absolute inset-0 shadow-[inset_0_0_150px_rgba(0,0,0,0.9)]"></div>

          {/* Pixel Field Background */}
          <AnimatePresence>
            {phase < 2 && (
              <motion.div 
                exit={{ opacity: 0, scale: 1.1 }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="absolute inset-0 flex flex-wrap opacity-20"
              >
                {/* We'd render tiny dots here, but for performance, we use a CSS pattern */}
                <div className="w-full h-full bg-[radial-gradient(rgba(255,51,102,0.2)_1px,transparent_1px)] [background-size:20px_20px]"></div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Logo Assembly Container */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0, filter: 'blur(10px)' }}
            animate={{ 
              scale: phase >= 2 ? [0.95, 1.02, 1] : 1, 
              opacity: 1, 
              filter: phase === 1 ? ['blur(0px)', 'blur(4px)', 'blur(0px)'] : 'blur(0px)'
            }}
            transition={{ 
              scale: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
              filter: { duration: 0.4, repeat: phase === 1 ? Infinity : 0, repeatType: "mirror" }
            }}
            className="relative z-10 w-16 h-16 bg-primary rounded-lg flex items-center justify-center shadow-[0_0_40px_rgba(255,51,102,0.4)] mb-8"
          >
            <Grid size={32} className="text-surface-lowest" />
          </motion.div>

          {/* Status Messages */}
          <div className="h-6 relative w-64 text-center overflow-hidden">
            <AnimatePresence mode="wait">
              {phase >= 1 && (
                <motion.div
                  key={messageIndex}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 text-xs font-semibold text-text-secondary tracking-widest uppercase"
                >
                  {STATUS_MESSAGES[messageIndex]}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
