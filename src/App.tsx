import React, { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { CampusProvider, useCampus } from './context/CampusContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HomeView } from './components/home/HomeView';
import { MapStudio } from './components/map/MapStudio';
import { Campus3DView } from './components/view3d/Campus3DView';
import { DepartmentsView } from './components/directories/DepartmentsView';
import { FacilitiesView } from './components/directories/FacilitiesView';
import { AboutView } from './components/info/AboutView';
import { ContactView } from './components/info/ContactView';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { CampusLoader } from './components/common/CampusLoader';
import { CursorEffect } from './components/common/CursorEffect';
import { installGlobalButtonRipple } from './utils/ripple';

const CampusShell: React.FC = () => {
  const { activeSection, toast, dismissToast, campusInfo } = useCampus();
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [showInitialLoader, setShowInitialLoader] = useState(true);

  useEffect(() => {
    const cleanupRipple = installGlobalButtonRipple();
    const timer = window.setTimeout(() => {
      setShowInitialLoader(false);
    }, 680);
    return () => {
      cleanupRipple();
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col campus-ambient-canvas text-[#334155] dark:text-[#F1F5F9] pb-[78px] xl:pb-0 transition-colors">
      <CampusLoader visible={showInitialLoader} collegeName={campusInfo.collegeName} />
      <CursorEffect />
      <AnimatePresence>
        {mapsQuotaExceeded && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="bg-amber-50 border-b border-amber-300 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-[600] shadow-sm"
          >
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <Navbar />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeSection === 'home' && <HomeView />}
            {activeSection === 'map' && <MapStudio />}
            {activeSection === 'campus-3d' && <Campus3DView />}
            {activeSection === 'departments' && <DepartmentsView />}
            {activeSection === 'facilities' && <FacilitiesView />}
            {activeSection === 'about' && <AboutView />}
            {activeSection === 'contact' && <ContactView />}
            {activeSection === 'admin' && <AdminDashboard />}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />

      {/* Polished Animated Global Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-20 xl:bottom-5 right-4 xl:right-5 z-[800] max-w-sm rounded-xl border border-slate-300 dark:border-[#304158] midnight-glass px-4 py-3.5 shadow-2xl flex items-start gap-3 text-sm text-[#1E293B] dark:text-[#F1F5F9]"
          >
            {toast.tone === 'success' && (
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
              </span>
            )}
            {toast.tone === 'error' && (
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rose-500/15 text-red-700 dark:text-rose-400">
                <AlertTriangle className="h-3.5 w-3.5" />
              </span>
            )}
            {toast.tone === 'info' && (
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-sky-500/15 text-blue-700 dark:text-[#38BDF8]">
                <Info className="h-3.5 w-3.5" />
              </span>
            )}
            <span className="flex-1 leading-snug pt-0.5 font-medium">{toast.text}</span>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="rounded-md p-1 text-[#64748B] hover:text-[#172554] dark:text-slate-400 dark:hover:text-[#F1F5F9] hover:bg-slate-100 dark:hover:bg-[#24364D] transition-colors cursor-pointer shrink-0"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <CampusProvider>
        <CampusShell />
      </CampusProvider>
    </MotionConfig>
  );
}
