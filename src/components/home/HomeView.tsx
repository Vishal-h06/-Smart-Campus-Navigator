import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import {
  Accessibility,
  ArrowRight,
  BedDouble,
  BookOpen,
  Building2,
  Car,
  Clock,
  FlaskConical,
  History,
  Landmark,
  MapPin,
  Navigation,
  PhoneCall,
  Search,
  ShieldAlert,
  Theater,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { CAMPUS_IMAGES } from '../../data/sampleCampusData';
import { CampusLocation, SearchHit } from '../../types/campus';
import { CATEGORY_META } from '../../utils/categoryMeta';
import { LocationAvatar } from '../common/LocationAvatar';
import { LocationDetailModal } from '../common/LocationDetailModal';

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

const AnimatedCounter: React.FC<{ value: number; suffix?: string }> = ({ value, suffix = '' }) => {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      return;
    }
    let rafId = 0;
    const duration = 750;
    const startTime = performance.now();
    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    setDisplay(0);
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [value]);

  return (
    <>
      {display}
      {suffix}
    </>
  );
};

export const HomeView: React.FC = () => {
  const {
    campusInfo,
    locations,
    departments,
    facilities,
    recentSearches,
    frequentlyVisited,
    searchCampus,
    recordSearch,
    clearRecentSearches,
    openOnMap,
    openCategoryOnMap,
    setActiveSection,
  } = useCampus();

  const [query, setQuery] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [inspectedModal, setInspectedModal] = useState<{
    location: CampusLocation;
    room?: string;
    floor?: string;
  } | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  });
  const heroParallaxY = useTransform(heroScrollProgress, [0, 1], ['0%', '8%']);

  const searchResults = useMemo(() => searchCampus(query), [query, searchCampus]);

  const campusGates = useMemo(
    () => locations.filter((l) => l.isGate || l.category === 'gate'),
    [locations]
  );

  const handleSelectSearchHit = (hit: SearchHit) => {
    recordSearch(hit);
    const loc = locations.find((l) => l.id === hit.locationId);
    if (loc) {
      setInspectedModal({
        location: loc,
        room: hit.roomNumber,
        floor: hit.floorLabel,
      });
    }
  };

  const navigateToFirstInCategory = (category: CampusLocation['category']) => {
    const match = locations.find((l) => l.category === category);
    if (match) {
      openOnMap(match.id, { startRouting: true });
    } else {
      openCategoryOnMap(category);
    }
  };

  const quickAccessItems = [
    {
      label: 'Academic Blocks',
      sub: 'CSE, ECE, Science & MBA',
      icon: Building2,
      action: () => openCategoryOnMap('academic'),
    },
    {
      label: 'Library',
      sub: 'Central Knowledge Centre',
      icon: BookOpen,
      action: () => navigateToFirstInCategory('library'),
    },
    {
      label: 'Laboratories',
      sub: 'AI/ML, VLSI & Workshops',
      icon: FlaskConical,
      action: () => openCategoryOnMap('laboratory'),
    },
    {
      label: 'Canteen',
      sub: 'Main Student Cafeteria',
      icon: UtensilsCrossed,
      action: () => navigateToFirstInCategory('canteen'),
    },
    {
      label: 'Auditorium',
      sub: '800-Seat Main Hall',
      icon: Theater,
      action: () => navigateToFirstInCategory('auditorium'),
    },
    {
      label: 'Administrative Office',
      sub: 'Admissions, Exams & Fees',
      icon: Landmark,
      action: () => navigateToFirstInCategory('admin'),
    },
    {
      label: 'Parking',
      sub: 'Student & Visitor Bays',
      icon: Car,
      action: () => navigateToFirstInCategory('parking'),
    },
    {
      label: 'Hostels',
      sub: "Boys' & Girls' Residences",
      icon: BedDouble,
      action: () => openCategoryOnMap('hostel'),
    },
  ];

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section
        ref={heroSectionRef}
        className="relative border-b border-slate-200 dark:border-[#304158] bg-white/85 dark:bg-transparent overflow-x-clip"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Hero Left: Heading, Subtitle, Live Search & Primary CTA */}
            <div className="lg:col-span-5 flex flex-col justify-center space-y-6">
              <div className="space-y-3.5">
                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.42, ease: EASE_OUT }}
                  className="text-xs font-semibold tracking-wide text-blue-700 dark:text-[#38BDF8]"
                >
                  {campusInfo.collegeName} · Bannerghatta Main Road, Bengaluru
                </motion.p>
                <motion.h1
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.48, delay: 0.06, ease: EASE_OUT }}
                  className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#172554] dark:text-[#F1F5F9] leading-[1.08]"
                >
                  Explore Your Campus Smarter
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.48, delay: 0.12, ease: EASE_OUT }}
                  className="max-w-xl text-base sm:text-lg text-[#334155] dark:text-slate-300 leading-relaxed"
                >
                  Find your destination easily with smart campus navigation. Search classrooms, laboratories, departments, and step-free walking routes in seconds.
                </motion.p>
              </div>

              {/* Prominent Live Campus Search Bar */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.48, delay: 0.18, ease: EASE_OUT }}
                className="relative max-w-xl"
              >
                <div className="relative flex items-center">
                  <Search className="h-5 w-5 text-[#64748B] dark:text-slate-400 absolute left-4 pointer-events-none" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search classrooms, departments, labs, libraries..."
                    aria-label="Search classrooms, departments, labs, libraries"
                    className="w-full rounded-xl border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#1B2B40]/90 pl-12 pr-10 py-3.5 text-sm sm:text-base text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-400 shadow-xs focus:outline-none focus:ring-4 focus:ring-blue-600/15 dark:focus:ring-[#38BDF8]/20 focus:border-blue-700 dark:focus:border-[#38BDF8] transition-all"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Clear search query"
                      className="absolute right-3.5 text-[#64748B] hover:text-[#172554] dark:text-slate-400 dark:hover:text-[#F1F5F9] cursor-pointer transition-transform hover:scale-110"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* Dynamic Search Dropdown (Animated Glass Panel) */}
                <AnimatePresence>
                  {query.trim().length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.18, ease: EASE_OUT }}
                      className="absolute left-0 right-0 top-full mt-2 z-40 rounded-xl border border-slate-300 dark:border-[#304158] midnight-glass shadow-2xl overflow-hidden"
                    >
                    {searchResults.length === 0 ? (
                      <div className="p-4 text-sm text-[#475569] dark:text-slate-400">
                        No locations, classrooms, or labs matched &ldquo;{query}&rdquo;. Try searching &ldquo;CS-104&rdquo;, &ldquo;Library&rdquo;, &ldquo;Canteen&rdquo;, or &ldquo;Mechanical&rdquo;.
                      </div>
                    ) : (
                      <ul className="max-h-80 overflow-y-auto divide-y divide-slate-200 dark:divide-[#304158]/70">
                        {searchResults.map((hit) => {
                          const hitLoc = locations.find((l) => l.id === hit.locationId);
                          return (
                            <li
                              key={hit.id}
                              className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-slate-100/80 dark:hover:bg-[#24364D]/80 transition-colors"
                            >
                              <button
                                type="button"
                                onClick={() => handleSelectSearchHit(hit)}
                                className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                              >
                                {hitLoc && <LocationAvatar location={hitLoc} size="sm" />}
                                <div className="min-w-0 flex-1">
                                  <div className="text-sm font-semibold text-[#1E293B] dark:text-[#F1F5F9] truncate">
                                    {hit.title}
                                  </div>
                                  <div className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400 truncate">
                                    {hit.subtitle}
                                  </div>
                                </div>
                              </button>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleSelectSearchHit(hit)}
                                  className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#24364D] text-[#1E293B] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#2C415C] cursor-pointer whitespace-nowrap transition-colors"
                                >
                                  Details
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    recordSearch(hit);
                                    openOnMap(hit.locationId, {
                                      startRouting: true,
                                      roomNumber: hit.roomNumber,
                                    });
                                  }}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-[#38BDF8] dark:hover:bg-[#56CAF9] text-white dark:text-[#0B1522] cursor-pointer whitespace-nowrap transition-colors"
                                >
                                  <Navigation className="h-3 w-3" />
                                  <span>Navigate</span>
                                </button>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Primary CTA & Secondary Map Link */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.48, delay: 0.24, ease: EASE_OUT }}
                className="flex flex-wrap items-center gap-3 pt-1"
              >
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => setActiveSection('map')}
                  className="btn-sheen inline-flex items-center gap-2 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-[#38BDF8] dark:hover:bg-[#56CAF9] px-5 py-3 text-sm font-semibold text-white dark:text-[#0B1522] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-6px_rgba(29,78,216,0.45)] dark:hover:shadow-[0_10px_26px_-6px_rgba(56,189,248,0.5)] cursor-pointer whitespace-nowrap"
                >
                  <MapPin className="h-4 w-4" />
                  <span>Open Interactive Campus Map</span>
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => openOnMap('loc-library', { startRouting: true, accessibleOnly: true })}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#1B2B40] hover:bg-slate-100 hover:border-blue-400 dark:hover:bg-[#24364D] dark:hover:border-[#38BDF8]/50 px-4 py-3 text-sm font-semibold text-[#172554] dark:text-[#F1F5F9] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  <Accessibility className="h-4 w-4 text-blue-700 dark:text-[#818CF8]" />
                  <span>Try Accessible Routing</span>
                </motion.button>
              </motion.div>
            </div>

            {/* Hero Right: Prominent Architectural Campus Media Frame with Parallax */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.56, delay: 0.12, ease: EASE_OUT }}
              className="hero-float-subtle group lg:col-span-7 relative w-full mx-auto rounded-2xl overflow-hidden border border-slate-300 dark:border-[#304158] bg-[#101C2C] min-h-[325px] sm:min-h-[375px] lg:min-h-[440px] xl:min-h-[455px] shadow-lg transition-shadow duration-300 hover:shadow-[0_22px_50px_-14px_rgba(14,165,233,0.28)] dark:hover:shadow-[0_24px_56px_-14px_rgba(56,189,248,0.22)]"
            >
              {!heroImgFailed ? (
                <motion.div
                  style={{ y: heroParallaxY }}
                  className="absolute -inset-y-4 inset-x-0"
                >
                  <img
                    src={CAMPUS_IMAGES.hero}
                    alt="AMC Engineering College main campus building with iconic central dome, green lawn, and Buddha statue"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="hero-photo-motion h-full w-full object-cover object-[44%_45%] transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                </motion.div>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#1B2B40] via-[#101C2C] to-[#0B1522] p-8 text-[#F1F5F9]">
                  <Building2 className="h-12 w-12 text-[#38BDF8] mb-3" />
                  <span className="font-display text-lg font-bold">{campusInfo.collegeName}</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#101C2C]/92 via-[#101C2C]/28 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-[#F1F5F9]">
                <div>
                  <p className="text-xs font-mono text-[#38BDF8] tabular-nums">
                    {campusInfo.centerLat.toFixed(4)}° N · {campusInfo.centerLng.toFixed(4)}° E
                  </p>
                  <p className="mt-0.5 text-sm sm:text-base font-semibold text-white">
                    Live OpenStreetMap + Road-Based Campus Walking Network
                  </p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={() => setActiveSection('map')}
                  className="btn-sheen inline-flex items-center gap-1.5 rounded-lg bg-white hover:bg-slate-100 dark:bg-[#38BDF8] dark:hover:bg-[#56CAF9] text-[#172554] dark:text-[#0B1522] px-3.5 py-2 text-xs font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
                >
                  <span>Launch Map</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </motion.button>
              </div>
            </motion.div>
          </div>

          {/* Grounded Campus Metrics Row (Animated Count-Up Below Hero Split) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.3, ease: EASE_OUT }}
            className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 border-t border-slate-200 dark:border-[#304158] pt-8"
          >
            <div>
              <div className="font-mono text-2xl font-bold tabular-nums text-[#172554] dark:text-[#F1F5F9]">
                <AnimatedCounter value={locations.length} />
              </div>
              <div className="mt-0.5 text-xs font-medium text-[#475569] dark:text-slate-400">
                Mapped Campus Buildings & Landmarks
              </div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold tabular-nums text-[#172554] dark:text-[#F1F5F9]">
                <AnimatedCounter value={departments.length} />
              </div>
              <div className="mt-0.5 text-xs font-medium text-[#475569] dark:text-slate-400">
                Academic & Management Departments
              </div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold tabular-nums text-[#172554] dark:text-[#F1F5F9]">
                <AnimatedCounter value={facilities.length} />
              </div>
              <div className="mt-0.5 text-xs font-medium text-[#475569] dark:text-slate-400">
                Student Facilities & Essential Services
              </div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold tabular-nums text-blue-700 dark:text-[#38BDF8]">
                <AnimatedCounter value={100} suffix="%" />
              </div>
              <div className="mt-0.5 text-xs font-medium text-[#475569] dark:text-slate-400">
                Step-Free Accessible Route Coverage
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Quick Access Campus Destinations (All 8 Required Buttons) */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#172554] dark:text-[#F1F5F9]">
              Quick Campus Access
            </h2>
            <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
              Jump directly to major campus destinations or filter locations on the interactive map.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveSection('facilities')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 dark:text-[#38BDF8] hover:text-[#172554] dark:hover:text-[#56CAF9] hover:underline cursor-pointer whitespace-nowrap"
          >
            <span>Browse all facilities</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickAccessItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.button
                key={item.label}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.36, delay: idx * 0.04, ease: EASE_OUT }}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={item.action}
                className="group flex items-start gap-4 rounded-xl border border-slate-200 dark:border-[#304158] bg-white dark:bg-[#1B2B40] p-4 text-left shadow-xs dark:shadow-none hover:border-blue-600 dark:hover:border-[#38BDF8]/60 hover:bg-blue-50/35 dark:hover:bg-[#24364D] hover:shadow-md dark:hover:shadow-[0_12px_28px_-12px_rgba(56,189,248,0.22)] transition-colors duration-200 cursor-pointer"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 dark:bg-[#24364D] text-blue-700 dark:text-[#38BDF8] border border-blue-100 dark:border-transparent group-hover:bg-blue-700 dark:group-hover:bg-[#38BDF8] group-hover:text-white dark:group-hover:text-[#0B1522] group-hover:scale-105 transition-all duration-200 shrink-0">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#1E293B] dark:text-[#F1F5F9] group-hover:text-[#172554] dark:group-hover:text-[#38BDF8] transition-colors">
                    {item.label}
                  </div>
                  <div className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400 truncate">
                    {item.sub}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Frequently Visited & Recently Searched Split */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Frequently Visited Places */}
          <div className="lg:col-span-7 flex flex-col space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-[#172554] dark:text-[#F1F5F9]">
                  Frequently Visited Places
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                  Most navigated campus buildings and student hubs
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('map')}
                className="text-xs font-semibold text-blue-700 dark:text-[#38BDF8] hover:text-[#172554] dark:hover:text-[#56CAF9] hover:underline cursor-pointer shrink-0"
              >
                View on map
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 flex-1">
              {frequentlyVisited.map((loc, idx) => (
                  <motion.div
                    key={loc.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.12 }}
                    transition={{ duration: 0.36, delay: idx * 0.05, ease: EASE_OUT }}
                    whileHover={{ y: -3 }}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-[#304158] bg-white dark:bg-[#1B2B40] p-4 shadow-xs dark:shadow-none hover:border-slate-300 dark:hover:border-[#38BDF8]/45 hover:shadow-md dark:hover:shadow-[0_12px_28px_-12px_rgba(56,189,248,0.18)] transition-colors duration-200"
                  >
                    <div className="flex items-start gap-3">
                      <LocationAvatar location={loc} size="md" className="mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 text-xs text-[#64748B] dark:text-slate-400">
                          <span className="truncate font-medium">{CATEGORY_META[loc.category].label}</span>
                          <span className="font-mono font-semibold tabular-nums text-indigo-700 dark:text-[#818CF8] shrink-0">
                            {loc.shortCode}
                          </span>
                        </div>
                        <h3 className="mt-0.5 text-base font-semibold text-[#1E293B] dark:text-[#F1F5F9] leading-snug">
                          {loc.name}
                        </h3>
                        <p className="mt-1 text-xs text-[#475569] dark:text-slate-400 line-clamp-2">
                          {loc.hours}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-[#304158]/80 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setInspectedModal({ location: loc })}
                        className="text-xs font-semibold text-[#475569] dark:text-slate-300 hover:text-[#172554] dark:hover:text-[#F1F5F9] transition-colors cursor-pointer"
                      >
                        Floor details
                      </button>
                      <button
                        type="button"
                        onClick={() => openOnMap(loc.id, { startRouting: true })}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-[#38BDF8] hover:text-[#172554] dark:hover:text-[#56CAF9] hover:underline cursor-pointer"
                      >
                        <Navigation className="h-3.5 w-3.5" />
                        <span>Navigate Here</span>
                      </button>
                    </div>
                  </motion.div>
                ))}
            </div>
          </div>

          {/* Recently Searched (Cleanly Aligned Full-Height Column) */}
          <div className="lg:col-span-5 flex flex-col space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-[#172554] dark:text-[#F1F5F9] flex items-center gap-2">
                  <History className="h-5 w-5 text-blue-700 dark:text-[#38BDF8] shrink-0" />
                  <span>Recently Searched</span>
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                  Quick one-tap access to your latest campus lookups
                </p>
              </div>
              {recentSearches.length > 0 && (
                <button
                  type="button"
                  onClick={clearRecentSearches}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] hover:text-red-700 dark:text-slate-400 dark:hover:text-rose-400 transition-colors cursor-pointer shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            <div className="flex-1 flex flex-col justify-between rounded-xl border border-slate-200 dark:border-[#304158] midnight-glass p-5">
              <div>
                {recentSearches.length === 0 ? (
                  <div className="py-8 text-center space-y-2">
                    <History className="h-7 w-7 text-[#64748B] dark:text-slate-500 mx-auto" />
                    <p className="text-sm font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
                      No recent searches yet
                    </p>
                    <p className="text-xs text-[#475569] dark:text-slate-400 max-w-xs mx-auto leading-relaxed">
                      Your recent classroom, lab, and building searches will appear here for one-tap access.
                    </p>
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-200/80 dark:divide-[#304158]/70">
                    {recentSearches.map((item) => {
                      const recentLoc = locations.find((l) => l.id === item.locationId);
                      return (
                        <li
                          key={item.id}
                          className="py-3 first:pt-0 flex items-center justify-between gap-3"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              openOnMap(item.locationId, {
                                startRouting: false,
                                roomNumber: item.roomNumber,
                              })
                            }
                            className="flex items-center gap-3 min-w-0 text-left flex-1 cursor-pointer group"
                          >
                            {recentLoc && <LocationAvatar location={recentLoc} size="sm" />}
                            <div className="min-w-0 flex-1">
                              <div className="text-sm font-semibold text-[#1E293B] dark:text-[#F1F5F9] group-hover:text-blue-700 dark:group-hover:text-[#38BDF8] transition-colors truncate">
                                {item.label}
                              </div>
                              <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                                {item.subtitle}
                              </div>
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              openOnMap(item.locationId, {
                                startRouting: true,
                                roomNumber: item.roomNumber,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-blue-200 dark:border-[#304158] bg-blue-50/70 dark:bg-[#24364D] px-2.5 py-1.5 text-xs font-semibold text-blue-700 dark:text-[#38BDF8] hover:bg-blue-100 dark:hover:bg-[#2C415C] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                          >
                            <Navigation className="h-3 w-3" />
                            <span>Route</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-[#304158]/80 flex items-center justify-between gap-3">
                <span className="text-xs text-[#64748B] dark:text-slate-400">
                  Need turn-by-turn campus directions?
                </span>
                <button
                  type="button"
                  onClick={() => setActiveSection('map')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-[#38BDF8] hover:text-[#172554] dark:hover:text-[#56CAF9] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Open Map Studio</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Campus Gates & Emergency Services Panel */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Campus Gates */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.44, ease: EASE_OUT }}
            className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-[#304158] bg-white dark:bg-[#1B2B40] shadow-xs dark:shadow-none overflow-hidden"
          >
            <div className="group relative h-44 sm:h-52 w-full bg-[#101C2C] overflow-hidden">
              <img
                src={CAMPUS_IMAGES.entrance}
                alt="AMC Institutions main campus entrance gate on Bannerghatta Main Road"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101C2C]/90 via-[#101C2C]/25 to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3 text-[#F1F5F9]">
                <div>
                  <h2 className="text-lg font-bold text-white">Campus Gates & Entry Timings</h2>
                  <p className="text-xs text-slate-200">
                    Main Entrance off Bannerghatta Main Road & secondary campus access gates
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openOnMap('gate-main', { startRouting: true })}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-white hover:bg-slate-100 dark:bg-[#38BDF8] dark:hover:bg-[#56CAF9] px-3 py-1.5 text-xs font-semibold text-[#172554] dark:text-[#0B1522] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <MapPin className="h-3.5 w-3.5 text-blue-700 dark:text-[#0B1522]" />
                  <span>Main Gate Pin</span>
                </button>
              </div>
            </div>
            <div className="p-6 divide-y divide-slate-200 dark:divide-[#304158]/80">
              {campusGates.map((gate) => (
                <div
                  key={gate.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <LocationAvatar location={gate} size="sm" className="mt-0.5" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-blue-700 dark:text-[#38BDF8]">
                          {gate.shortCode}
                        </span>
                        <span className="text-sm font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
                          {gate.name}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-[#64748B] dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-[#64748B] dark:text-slate-400" />
                          {gate.hours}
                        </span>
                        {gate.gateAccessType && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{gate.gateAccessType}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openOnMap(gate.id, { startRouting: true })}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#24364D] px-3 py-1.5 text-xs font-semibold text-[#1E293B] dark:text-[#F1F5F9] hover:bg-slate-100 hover:border-blue-400 dark:hover:border-[#38BDF8]/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <MapPin className="h-3.5 w-3.5 text-blue-700 dark:text-[#38BDF8]" />
                    <span>Show Gate</span>
                  </button>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Emergency Services Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.44, delay: 0.08, ease: EASE_OUT }}
            className="lg:col-span-5 rounded-2xl border border-red-200 dark:border-rose-500/30 bg-red-50/70 dark:bg-[#1B2B40] p-6 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-red-800 dark:text-rose-400">
                <ShieldAlert className="h-5 w-5 shrink-0" />
                <h2 className="text-lg font-bold">Emergency Services</h2>
              </div>
              <p className="text-sm text-[#334155] dark:text-slate-300 leading-relaxed">
                Immediate medical assistance, 24/7 campus security control, and barrier-free ambulance routing on campus.
              </p>

              <div className="space-y-2 text-xs pt-1">
                <div className="flex items-center justify-between py-2 border-b border-red-200 dark:border-[#304158]">
                  <span className="font-medium text-[#475569] dark:text-slate-400">Campus Emergency Helpline</span>
                  <span className="font-mono font-semibold tabular-nums text-[#172554] dark:text-[#F1F5F9] flex items-center gap-1.5">
                    <PhoneCall className="h-3.5 w-3.5 text-red-700 dark:text-rose-500" />
                    {campusInfo.emergencyPhone}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-red-200 dark:border-[#304158]">
                  <span className="font-medium text-[#475569] dark:text-slate-400">Medical Centre & Ambulance</span>
                  <span className="font-mono font-semibold tabular-nums text-[#172554] dark:text-[#F1F5F9]">
                    {campusInfo.medicalPhone}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="font-medium text-[#475569] dark:text-slate-400">Main Gate Security Desk</span>
                  <span className="font-mono font-semibold tabular-nums text-[#172554] dark:text-[#F1F5F9]">
                    {campusInfo.securityPhone}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => openOnMap('loc-medical', { startRouting: true, accessibleOnly: true })}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-red-700 hover:bg-red-800 dark:bg-rose-600 dark:hover:bg-rose-500 px-4 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <Navigation className="h-3.5 w-3.5" />
                <span>Route to Medical Centre</span>
              </button>
              <button
                type="button"
                onClick={() => openOnMap('gate-main', { startRouting: true })}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-300 dark:border-[#304158] bg-white dark:bg-[#24364D] px-3.5 py-2.5 text-xs font-semibold text-red-800 dark:text-rose-300 hover:bg-red-100/70 dark:hover:border-rose-400/40 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Security Gate</span>
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Location Detail Modal */}
      <LocationDetailModal
        location={inspectedModal?.location || null}
        highlightedRoom={inspectedModal?.room}
        highlightedFloor={inspectedModal?.floor}
        onClose={() => setInspectedModal(null)}
        onNavigateHere={(locId, roomNum, accessibleOnly) => {
          setInspectedModal(null);
          openOnMap(locId, {
            startRouting: true,
            roomNumber: roomNum,
            accessibleOnly,
          });
        }}
      />
    </div>
  );
};
