import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import {
  Building2,
  Compass,
  Globe,
  Home,
  Info,
  LayoutGrid,
  Mail,
  Map,
  Moon,
  Shield,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { CAMPUS_IMAGES } from '../../data/sampleCampusData';
import { AppSection } from '../../types/campus';

interface NavItemConfig {
  id: AppSection;
  label: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

const NAV_ITEMS: NavItemConfig[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'map', label: 'Campus Map', icon: Map },
  { id: 'campus-3d', label: '3D Campus View', icon: Globe },
  { id: 'departments', label: 'Departments', icon: Building2 },
  { id: 'facilities', label: 'Facilities', icon: LayoutGrid },
  { id: 'about', label: 'About', icon: Info },
  { id: 'contact', label: 'Contact', icon: Mail },
];

export const Navbar: React.FC = () => {
  const {
    activeSection,
    setActiveSection,
    theme,
    toggleTheme,
    campusInfo,
    adminSession,
  } = useCampus();
  const [logoError, setLogoError] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hideMobileNav, setHideMobileNav] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const lastScrollYRef = useRef(0);
  const mobileScrollRef = useRef<HTMLDivElement | null>(null);
  const mobileItemRefs = useRef<Partial<Record<AppSection, HTMLButtonElement | null>>>({});
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const onScroll = () => {
      const currentY = Math.max(0, window.scrollY);
      setIsScrolled(currentY > 10);

      const delta = currentY - lastScrollYRef.current;
      if (currentY <= 60) {
        setHideMobileNav(false);
        lastScrollYRef.current = currentY;
      } else if (delta > 8) {
        setHideMobileNav(true);
        lastScrollYRef.current = currentY;
      } else if (delta < -6) {
        setHideMobileNav(false);
        lastScrollYRef.current = currentY;
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const container = mobileScrollRef.current;
    if (!container) return;

    const updateScrollHints = () => {
      const { scrollLeft, scrollWidth, clientWidth } = container;
      setCanScrollLeft(scrollLeft > 4);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 4);
    };

    updateScrollHints();
    container.addEventListener('scroll', updateScrollHints, { passive: true });
    window.addEventListener('resize', updateScrollHints, { passive: true });

    return () => {
      container.removeEventListener('scroll', updateScrollHints);
      window.removeEventListener('resize', updateScrollHints);
    };
  }, []);

  useEffect(() => {
    const container = mobileScrollRef.current;
    const activeBtn = mobileItemRefs.current[activeSection];
    if (!container || !activeBtn) return;

    const containerRect = container.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    const offsetWithinScroll = btnRect.left - containerRect.left + container.scrollLeft;
    const targetLeft = offsetWithinScroll - (container.clientWidth - btnRect.width) / 2;

    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, [activeSection]);

  const handleNav = (section: AppSection) => {
    setActiveSection(section);
    setHideMobileNav(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isAdminActive = activeSection === 'admin';

  return (
    <>
      <header
        className={`sticky top-0 z-[500] w-full max-w-full overflow-x-clip border-b border-slate-200/80 dark:border-[#304158]/80 navbar-glass transition-all duration-200 ${
          isScrolled ? 'navbar-glass-scrolled' : ''
        }`}
      >
      {/* Subtle top cyan-to-indigo accent hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-sky-500/45 to-transparent dark:via-[#38BDF8]/55"
      />
      {/* Scroll progress indicator hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-[#0284C7] via-[#38BDF8] to-[#6366F1] opacity-85"
      />

      <div className="mx-auto w-full max-w-[1440px] px-3 sm:px-6 lg:px-8">
        <div className="flex h-[58px] sm:h-[68px] items-center justify-between gap-2 sm:gap-4 min-w-0">
          {/* Left: AMC Engineering College Logo & Brand */}
          <motion.button
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => handleNav('home')}
            aria-label={`${campusInfo.collegeName} Home`}
            className="group flex min-w-0 items-center gap-2 sm:gap-2.5 text-left whitespace-nowrap sm:shrink-0 cursor-pointer rounded-xl py-1 pr-1.5 transition-transform duration-200 hover:translate-y-[-0.5px]"
          >
            <motion.span
              whileHover={{ rotate: [0, -6, 6, 0] }}
              transition={{ duration: 0.45 }}
              className="relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl shrink-0"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-0.5 rounded-xl bg-gradient-to-br from-sky-400/0 via-sky-400/0 to-indigo-400/0 group-hover:from-sky-400/35 group-hover:via-[#38BDF8]/25 group-hover:to-indigo-400/35 blur-[4px] transition-all duration-200"
              />
              {!logoError ? (
                <img
                  src={CAMPUS_IMAGES.logo}
                  alt={`${campusInfo.collegeName} Logo`}
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="relative h-9 w-9 sm:h-10 sm:w-10 rounded-xl object-contain bg-[#001a4d] p-0.5 border border-slate-300/90 dark:border-[#38BDF8]/30 shadow-sm group-hover:border-sky-500 dark:group-hover:border-[#38BDF8]/70 transition-colors duration-200"
                />
              ) : (
                <span className="relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0EA5E9] to-[#2563EB] text-white shadow-sm">
                  <Compass className="h-5 w-5" aria-hidden={true} />
                </span>
              )}
            </motion.span>

            <span className="truncate font-display text-[14px] sm:text-base 2xl:text-[17px] font-bold tracking-tight text-[#172554] dark:text-[#F1F5F9] group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8] transition-colors duration-200">
              {campusInfo.collegeName}
            </span>
          </motion.button>

          {/* Center: Desktop Futuristic Glass Navigation Rail (Unchanged) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden xl:flex items-center justify-center"
          >
            <div className="flex items-center gap-0.5 2xl:gap-1 rounded-full border border-slate-200/90 dark:border-[#304158]/90 bg-slate-100/75 dark:bg-[#1B2B40]/65 p-1 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6)] dark:shadow-[inset_0_1px_0_rgba(241,245,249,0.05)]">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`group relative inline-flex items-center gap-1.5 rounded-full px-2.5 2xl:px-3.5 py-1.5 text-[13px] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'text-white dark:text-[#07111F] font-semibold'
                        : 'text-[#1E293B] dark:text-slate-300 font-medium hover:text-[#0369A1] dark:hover:text-[#F1F5F9] hover:bg-white/85 dark:hover:bg-[#24364D]/80'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="desktop-nav-active-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-[#0284C7] via-[#0EA5E9] to-[#2563EB] dark:from-[#0EA5E9] dark:via-[#38BDF8] dark:to-[#6366F1] shadow-[0_4px_18px_-3px_rgba(14,165,233,0.55)] dark:shadow-[0_0_22px_-3px_rgba(56,189,248,0.55)]"
                      />
                    )}
                    <Icon
                      aria-hidden={true}
                      className={`relative z-10 h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                        isActive
                          ? 'text-white dark:text-[#07111F] scale-105'
                          : 'text-[#64748B] dark:text-slate-400 group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8] group-hover:scale-105'
                      }`}
                    />
                    <span className="relative z-10">{item.label}</span>

                    {/* Animated luminous active & hover underline indicator */}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute left-1/2 -bottom-[5px] h-[2px] w-7 -translate-x-1/2 rounded-full bg-gradient-to-r from-transparent via-[#0284C7] to-transparent dark:via-[#38BDF8] transition-all duration-200 ${
                        isActive
                          ? 'opacity-100 scale-x-100'
                          : 'opacity-0 scale-x-0 group-hover:opacity-80 group-hover:scale-x-100'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Right: Circular Theme Toggle & Cyan Gradient Admin Button */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="group relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-slate-300/90 dark:border-[#304158] bg-white/90 dark:bg-[#1B2B40]/85 text-[#172554] dark:text-slate-200 shadow-xs hover:border-sky-500/70 dark:hover:border-[#38BDF8]/65 hover:bg-sky-50/80 dark:hover:bg-[#24364D] hover:text-[#0284C7] dark:hover:text-[#38BDF8] hover:shadow-[0_0_16px_-4px_rgba(56,189,248,0.45)] transition-all duration-200 cursor-pointer shrink-0"
            >
              <AnimatePresence mode="wait" initial={false}>
                {theme === 'dark' ? (
                  <motion.span
                    key="sun"
                    initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="flex items-center justify-center"
                  >
                    <Sun
                      aria-hidden={true}
                      className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]"
                    />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon"
                    initial={{ opacity: 0, rotate: 90, scale: 0.6 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: -90, scale: 0.6 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="flex items-center justify-center"
                  >
                    <Moon
                      aria-hidden={true}
                      className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]"
                    />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <button
              type="button"
              onClick={() => handleNav('admin')}
              aria-current={isAdminActive ? 'page' : undefined}
              className={`btn-sheen group inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 sm:px-4 sm:py-2 text-xs font-semibold tracking-[0.01em] whitespace-nowrap shrink-0 cursor-pointer transition-all duration-200 ${
                isAdminActive
                  ? 'bg-gradient-to-r from-[#0369A1] via-[#0284C7] to-[#4338CA] dark:from-[#38BDF8] dark:via-[#60A5FA] dark:to-[#818CF8] text-white dark:text-[#07111F] ring-2 ring-sky-400/50 dark:ring-[#38BDF8]/55 shadow-[0_6px_22px_-4px_rgba(14,165,233,0.65)]'
                  : 'bg-gradient-to-r from-[#0284C7] via-[#0EA5E9] to-[#2563EB] dark:from-[#06B6D4] dark:via-[#38BDF8] dark:to-[#2563EB] text-white dark:text-[#07111F] shadow-[0_4px_18px_-4px_rgba(14,165,233,0.55)] hover:shadow-[0_8px_24px_-4px_rgba(56,189,248,0.68)] hover:-translate-y-[1px] active:translate-y-0'
              }`}
            >
              {adminSession ? (
                <ShieldCheck
                  aria-hidden={true}
                  className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 transition-transform duration-200 group-hover:scale-110"
                />
              ) : (
                <Shield
                  aria-hidden={true}
                  className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 transition-transform duration-200 group-hover:scale-110"
                />
              )}
              <span className="sm:hidden">{adminSession ? 'Console' : 'Admin'}</span>
              <span className="hidden sm:inline">
                {adminSession ? 'Admin Console' : 'Admin Login'}
              </span>
            </button>
          </div>
        </div>

      </div>
      </header>

      {/* Mobile & Tablet: Fixed Bottom Horizontally Scrollable Pill-Shaped Menu */}
      <nav
        aria-label="Mobile Navigation"
        aria-hidden={hideMobileNav}
        className={`pointer-events-none fixed inset-x-0 bottom-0 z-[500] xl:hidden px-3 pt-1 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-all duration-300 ease-out will-change-transform ${
          hideMobileNav ? 'translate-y-[calc(100%+1.5rem)] opacity-0' : 'translate-y-0 opacity-100'
        }`}
      >
        <div className="mx-auto flex w-full max-w-[1440px] justify-center">
          <div
            className={`relative w-fit max-w-full rounded-full border border-slate-200/90 dark:border-[#304158]/95 mobile-nav-pill-shell shadow-[0_12px_36px_-8px_rgba(15,23,42,0.28)] dark:shadow-[0_14px_40px_-6px_rgba(2,8,20,0.88)] overflow-hidden ${
              hideMobileNav ? 'pointer-events-none' : 'pointer-events-auto'
            }`}
          >
            {/* Subtle edge fade indicators when horizontally scrollable */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 left-0 z-10 w-6 rounded-l-full bg-gradient-to-r from-slate-100/95 via-slate-100/60 to-transparent dark:from-[#0E1A2B]/95 dark:via-[#0E1A2B]/65 transition-opacity duration-200 ${
                canScrollLeft ? 'opacity-100' : 'opacity-0'
              }`}
            />
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 right-0 z-10 w-6 rounded-r-full bg-gradient-to-l from-slate-100/95 via-slate-100/60 to-transparent dark:from-[#0E1A2B]/95 dark:via-[#0E1A2B]/65 transition-opacity duration-200 ${
                canScrollRight ? 'opacity-100' : 'opacity-0'
              }`}
            />

            <div
              ref={mobileScrollRef}
              className="nav-pill-scroll flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto px-1.5 py-1.5"
            >
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      mobileItemRefs.current[item.id] = el;
                    }}
                    type="button"
                    tabIndex={hideMobileNav ? -1 : 0}
                    onClick={() => handleNav(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`group relative inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] leading-none transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'text-white dark:text-[#07111F] font-semibold'
                        : 'text-[#1E293B] dark:text-slate-300 font-medium hover:text-[#0369A1] dark:hover:text-[#F1F5F9] hover:bg-white/85 dark:hover:bg-[#24364D]/80 active:scale-[0.97]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="mobile-nav-active-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-[#0284C7] via-[#0EA5E9] to-[#2563EB] dark:from-[#0EA5E9] dark:via-[#38BDF8] dark:to-[#6366F1] shadow-[0_4px_18px_-2px_rgba(14,165,233,0.62)] dark:shadow-[0_0_20px_-2px_rgba(56,189,248,0.65)]"
                      />
                    )}
                    <Icon
                      aria-hidden={true}
                      className={`relative z-10 h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                        isActive
                          ? 'text-white dark:text-[#07111F] scale-105'
                          : 'text-[#64748B] dark:text-slate-400 group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8]'
                      }`}
                    />
                    <span className="relative z-10 leading-none">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </nav>
    </>
  );
};
