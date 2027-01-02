import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Accessibility,
  Bath,
  BedDouble,
  BookOpen,
  Car,
  Clock,
  CreditCard,
  Droplets,
  HeartPulse,
  MapPin,
  Navigation,
  Search,
  Theater,
  Trophy,
  UtensilsCrossed,
} from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { CampusFacility } from '../../types/campus';
import { LocationAvatar } from '../common/LocationAvatar';

const FACILITY_ICONS: Record<CampusFacility['iconKey'], React.ComponentType<{ className?: string }>> = {
  library: BookOpen,
  canteen: UtensilsCrossed,
  auditorium: Theater,
  sports: Trophy,
  medical: HeartPulse,
  parking: Car,
  atm: CreditCard,
  'boys-hostel': BedDouble,
  'girls-hostel': BedDouble,
  washrooms: Bath,
  water: Droplets,
};

type FacilityFilter = 'all' | 'academic' | 'living' | 'health' | 'utilities';

export const FacilitiesView: React.FC = () => {
  const { facilities, locations, openOnMap } = useCampus();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FacilityFilter>('all');

  const locMap = useMemo(
    () => new Map(locations.map((l) => [l.id, l])),
    [locations]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return facilities.filter((fac) => {
      if (filter === 'academic' && !['library', 'auditorium', 'sports'].includes(fac.iconKey)) {
        return false;
      }
      if (filter === 'living' && !['canteen', 'boys-hostel', 'girls-hostel'].includes(fac.iconKey)) {
        return false;
      }
      if (filter === 'health' && fac.iconKey !== 'medical') {
        return false;
      }
      if (filter === 'utilities' && !['parking', 'atm', 'washrooms', 'water'].includes(fac.iconKey)) {
        return false;
      }
      if (!q) return true;
      return (
        fac.name.toLowerCase().includes(q) ||
        fac.description.toLowerCase().includes(q) ||
        fac.locationLabel.toLowerCase().includes(q)
      );
    });
  }, [facilities, search, filter]);

  const filterTabs: Array<{ id: FacilityFilter; label: string }> = [
    { id: 'all', label: 'All Facilities' },
    { id: 'academic', label: 'Study & Events' },
    { id: 'living', label: 'Dining & Hostels' },
    { id: 'utilities', label: 'Utilities & Parking' },
    { id: 'health', label: 'Medical & Emergency' },
  ];

  return (
    <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 dark:border-[#304158] pb-6">
        <div>
          <p className="text-xs font-semibold tracking-wide text-blue-700 dark:text-[#38BDF8]">
            Student & Visitor Amenities
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#172554] dark:text-[#F1F5F9]">
            Campus Facilities
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#475569] dark:text-slate-400">
            Locate essential amenities across AMC Engineering College. Click &ldquo;Find Location&rdquo; on any card to center its pin on the live interactive campus map.
          </p>
        </div>

        <div className="relative min-w-[260px]">
          <Search className="h-4 w-4 text-[#64748B] dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search library, ATM, water, hostel..."
            className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#1B2B40] pl-9 pr-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:focus:ring-[#38BDF8]/30 focus:border-blue-700 dark:focus:border-[#38BDF8] transition-colors"
          />
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1">
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#1B2B40] border border-slate-300 dark:border-[#304158]">
          {filterTabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`relative px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-white dark:text-[#0B1522]'
                    : 'text-[#334155] dark:text-slate-300 hover:text-[#172554] hover:bg-white/70 dark:hover:text-[#F1F5F9]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="facility-filter-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-md bg-blue-700 dark:bg-[#38BDF8] shadow-xs"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Facility Cards Grid */}
      <AnimatePresence mode="popLayout">
      {filtered.length === 0 ? (
        <motion.div
          key="fac-empty"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="rounded-xl border border-dashed border-slate-300 dark:border-[#304158] bg-white/70 dark:bg-[#1B2B40]/60 p-10 text-center"
        >
          <p className="text-sm font-medium text-[#1E293B] dark:text-[#F1F5F9]">
            No facilities matched your search.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setFilter('all');
            }}
            className="mt-3 text-xs font-semibold text-blue-700 dark:text-[#38BDF8] hover:underline cursor-pointer"
          >
            Show all facilities
          </button>
        </motion.div>
      ) : (
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <AnimatePresence mode="popLayout">
          {filtered.map((fac, idx) => {
            const Icon = FACILITY_ICONS[fac.iconKey] || MapPin;
            const linkedLoc = locMap.get(fac.locationId);
            return (
              <motion.article
                key={fac.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.26, delay: Math.min(idx * 0.035, 0.22), ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -4 }}
                className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-[#304158] bg-white dark:bg-[#1B2B40] p-5 shadow-xs hover:border-slate-300 dark:hover:border-[#38BDF8]/50 hover:shadow-lg dark:hover:shadow-[0_14px_32px_-12px_rgba(56,189,248,0.2)] transition-colors duration-200"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    {linkedLoc && linkedLoc.image ? (
                      <LocationAvatar location={linkedLoc} size="md" />
                    ) : (
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-lg shrink-0 ${
                          fac.isEmergency
                            ? 'bg-red-50 dark:bg-rose-500/15 text-red-700 dark:text-rose-400'
                            : 'bg-blue-50 dark:bg-[#24364D] text-blue-700 dark:text-[#38BDF8]'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                    )}
                    <span className="text-xs font-medium text-[#64748B] dark:text-slate-400 text-right">
                      {fac.isEmergency ? 'Emergency Service' : 'Campus Facility'}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-[#1E293B] dark:text-[#F1F5F9]">
                      {fac.name}
                    </h2>
                    <p className="mt-1 text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                      {fac.description}
                    </p>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-[#304158]/80 text-xs text-[#475569] dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-[#64748B] dark:text-[#38BDF8] shrink-0" />
                      <span>{fac.locationLabel}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-[#64748B] dark:text-slate-400 shrink-0" />
                      <span>{fac.hours}</span>
                    </div>
                    <div className="flex items-center gap-2 font-medium text-blue-700 dark:text-[#818CF8]">
                      <Accessibility className="h-3.5 w-3.5 shrink-0" />
                      <span>{fac.accessibilityNote}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-200 dark:border-[#304158]/80 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openOnMap(fac.locationId, { startRouting: false })}
                    className="btn-sheen flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-[#38BDF8] dark:hover:bg-[#56CAF9] px-3.5 py-2 text-xs font-semibold text-white dark:text-[#0B1522] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    <span>Find Location</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openOnMap(fac.locationId, { startRouting: true })}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#24364D] px-3.5 py-2 text-xs font-semibold text-[#1E293B] dark:text-[#F1F5F9] hover:bg-slate-50 dark:hover:border-[#38BDF8]/50 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Navigation className="h-3.5 w-3.5 text-blue-700 dark:text-[#38BDF8]" />
                    <span>Route</span>
                  </button>
                </div>
              </motion.article>
            );
          })}
          </AnimatePresence>
        </motion.div>
      )}
      </AnimatePresence>
    </section>
  );
};
