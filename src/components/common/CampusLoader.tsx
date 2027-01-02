import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Compass } from 'lucide-react';
import { CAMPUS_IMAGES } from '../../data/sampleCampusData';

interface CampusLoaderProps {
  visible: boolean;
  collegeName: string;
}

export const CampusLoader: React.FC<CampusLoaderProps> = ({ visible, collegeName }) => {
  const [logoError, setLogoError] = useState(false);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="amc-campus-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[1000] flex flex-col items-center justify-center bg-[#0D1829] px-6 text-[#F1F5F9]"
          role="status"
          aria-live="polite"
          aria-label={`Loading ${collegeName} Smart Campus Navigator`}
        >
          {/* Ambient radial glow backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(56,189,248,0.18),rgba(99,102,241,0.08)_38%,transparent_68%)]"
          />

          <div className="relative flex flex-col items-center text-center">
            {/* Animated concentric pulse rings around AMC logo */}
            <div className="relative flex h-28 w-28 items-center justify-center">
              <motion.span
                aria-hidden="true"
                initial={{ opacity: 0.6, scale: 0.78 }}
                animate={{ opacity: [0.6, 0.12, 0], scale: [0.78, 1.32, 1.5] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                className="absolute inset-0 rounded-full border border-[#38BDF8]/55"
              />
              <motion.span
                aria-hidden="true"
                initial={{ opacity: 0.45, scale: 0.84 }}
                animate={{ opacity: [0.45, 0.1, 0], scale: [0.84, 1.24, 1.38] }}
                transition={{ duration: 1.8, delay: 0.45, repeat: Infinity, ease: 'easeOut' }}
                className="absolute inset-0 rounded-full border border-[#818CF8]/45"
              />

              <motion.div
                initial={{ opacity: 0, scale: 0.82, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-[#38BDF8]/40 bg-[#001a4d] p-1.5 shadow-[0_0_36px_-6px_rgba(56,189,248,0.55)]"
              >
                {!logoError ? (
                  <img
                    src={CAMPUS_IMAGES.logo}
                    alt={`${collegeName} Logo`}
                    referrerPolicy="no-referrer"
                    onError={() => setLogoError(true)}
                    className="h-full w-full rounded-xl object-contain"
                  />
                ) : (
                  <Compass className="h-10 w-10 text-[#38BDF8]" aria-hidden={true} />
                )}
              </motion.div>
            </div>

            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 font-display text-xl sm:text-2xl font-bold tracking-tight text-white"
            >
              {collegeName}
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mt-1 text-xs sm:text-sm font-medium text-sky-300/90"
            >
              Smart Campus Navigator
            </motion.p>

            {/* Sleek animated progress bar */}
            <div className="mt-6 h-1 w-44 overflow-hidden rounded-full bg-slate-800/90">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ duration: 0.95, repeat: Infinity, ease: 'easeInOut' }}
                className="h-full w-2/3 rounded-full bg-gradient-to-r from-[#0284C7] via-[#38BDF8] to-[#818CF8]"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
