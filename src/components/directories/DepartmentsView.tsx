import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Building2,
  FlaskConical,
  Layers,
  Mail,
  MapPin,
  Navigation,
  Search,
} from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { CampusLocation } from '../../types/campus';
import { LocationDetailModal } from '../common/LocationDetailModal';

export const DepartmentsView: React.FC = () => {
  const { departments, locations, openOnMap } = useCampus();
  const [search, setSearch] = useState('');
  const [buildingFilter, setBuildingFilter] = useState<string>('all');
  const [inspectedLoc, setInspectedLoc] = useState<CampusLocation | null>(null);

  const locMap = useMemo(
    () => new Map(locations.map((l) => [l.id, l])),
    [locations]
  );

  const hostBuildings = useMemo(() => {
    const ids = Array.from(new Set(departments.map((d) => d.buildingId)));
    return ids
      .map((id) => locMap.get(id))
      .filter((b): b is CampusLocation => Boolean(b));
  }, [departments, locMap]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return departments.filter((dept) => {
      if (buildingFilter !== 'all' && dept.buildingId !== buildingFilter) {
        return false;
      }
      if (!q) return true;
      const bld = locMap.get(dept.buildingId);
      return (
        dept.name.toLowerCase().includes(q) ||
        dept.shortName.toLowerCase().includes(q) ||
        dept.description.toLowerCase().includes(q) ||
        dept.roomNumbers.some((r) => r.toLowerCase().includes(q)) ||
        dept.labs.some((l) => l.toLowerCase().includes(q)) ||
        (bld && bld.name.toLowerCase().includes(q))
      );
    });
  }, [departments, search, buildingFilter, locMap]);

  return (
    <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 dark:border-[#304158] pb-6">
        <div>
          <p className="text-xs font-semibold tracking-wide text-blue-700 dark:text-[#38BDF8]">
            Academic Directory
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#172554] dark:text-[#F1F5F9]">
            Departments & Academic Buildings
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#475569] dark:text-slate-400">
            Browse all {departments.length} departments at AMC Engineering College with host building, floor details, room numbers, laboratories, and one-click campus map navigation.
          </p>
        </div>

        {/* Search & Building Filter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative min-w-[260px]">
            <Search className="h-4 w-4 text-[#64748B] dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter department, room (CS-101), lab..."
              className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#1B2B40] pl-9 pr-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:focus:ring-[#38BDF8]/30 focus:border-blue-700 dark:focus:border-[#38BDF8] transition-colors"
            />
          </div>
          <select
            aria-label="Filter by academic building"
            value={buildingFilter}
            onChange={(e) => setBuildingFilter(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#1B2B40] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:focus:ring-[#38BDF8]/30 focus:border-blue-700 dark:focus:border-[#38BDF8]"
          >
            <option value="all">All Buildings ({hostBuildings.length})</option>
            {hostBuildings.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Department Grid */}
      <AnimatePresence mode="popLayout">
      {filtered.length === 0 ? (
        <motion.div
          key="dept-empty"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="rounded-xl border border-dashed border-slate-300 dark:border-[#304158] bg-white/70 dark:bg-[#1B2B40]/60 p-10 text-center"
        >
          <p className="text-sm font-medium text-[#1E293B] dark:text-[#F1F5F9]">
            No departments matched &ldquo;{search}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setBuildingFilter('all');
            }}
            className="mt-3 text-xs font-semibold text-blue-700 dark:text-[#38BDF8] hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        </motion.div>
      ) : (
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence mode="popLayout">
          {filtered.map((dept, idx) => {
            const building = locMap.get(dept.buildingId);
            return (
              <motion.article
                key={dept.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.28, delay: Math.min(idx * 0.04, 0.24), ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -4 }}
                className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-[#304158] bg-white dark:bg-[#1B2B40] p-6 shadow-xs hover:border-slate-300 dark:hover:border-[#38BDF8]/50 hover:shadow-lg dark:hover:shadow-[0_14px_32px_-12px_rgba(56,189,248,0.2)] transition-colors duration-200"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#64748B] dark:text-slate-400">
                        <span className="font-mono font-semibold text-blue-700 dark:text-[#38BDF8]">
                          {dept.shortName}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{building?.name || 'Academic Block'}</span>
                      </div>
                      <h2 className="mt-1 text-xl font-bold text-[#1E293B] dark:text-[#F1F5F9]">
                        {dept.name}
                      </h2>
                    </div>
                  </div>

                  <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                    {dept.description}
                  </p>

                  {/* Structured Info Rows */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-200 dark:border-[#304158]/80 text-xs">
                    <div className="flex items-start gap-2">
                      <Building2 className="h-4 w-4 text-[#64748B] dark:text-[#38BDF8] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-[#64748B] dark:text-slate-400">Building</div>
                        <div className="font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
                          {building?.name || 'Unassigned'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <Layers className="h-4 w-4 text-[#64748B] dark:text-[#818CF8] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-[#64748B] dark:text-slate-400">Floor Information</div>
                        <div className="font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
                          {dept.floorsInfo}
                        </div>
                      </div>
                    </div>

                    <div className="sm:col-span-2 flex items-start gap-2">
                      <FlaskConical className="h-4 w-4 text-[#64748B] dark:text-[#38BDF8] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-[#64748B] dark:text-slate-400">
                          Room Numbers · HOD Office ({dept.hodOffice})
                        </div>
                        <div className="mt-0.5 font-mono text-xs text-[#334155] dark:text-slate-200 leading-relaxed">
                          {dept.roomNumbers.join(' · ')}
                        </div>
                      </div>
                    </div>

                    {dept.labs.length > 0 && (
                      <div className="sm:col-span-2 text-[#475569] dark:text-slate-400">
                        <span className="font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
                          Key Labs:{' '}
                        </span>
                        {dept.labs.join(', ')}
                      </div>
                    )}

                    <div className="sm:col-span-2 flex items-center gap-1.5 text-[#475569] dark:text-slate-400">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-indigo-700 dark:text-[#818CF8]" />
                      <span>{dept.contactEmail}</span>
                    </div>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="mt-6 pt-4 border-t border-slate-200 dark:border-[#304158]/80 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {building && (
                      <button
                        type="button"
                        onClick={() => setInspectedLoc(building)}
                        className="rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#24364D] px-3 py-2 text-xs font-semibold text-[#1E293B] dark:text-[#F1F5F9] hover:bg-slate-50 dark:hover:border-[#38BDF8]/50 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Explore Floors & Rooms
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openOnMap(dept.buildingId, { startRouting: false })}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#24364D] px-3 py-2 text-xs font-semibold text-[#1E293B] dark:text-[#F1F5F9] hover:bg-slate-50 dark:hover:border-[#38BDF8]/50 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <MapPin className="h-3.5 w-3.5 text-blue-700 dark:text-[#38BDF8]" />
                      <span>Map Pin</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => openOnMap(dept.buildingId, { startRouting: true })}
                    className="btn-sheen inline-flex items-center gap-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-[#38BDF8] dark:hover:bg-[#56CAF9] px-4 py-2 text-xs font-semibold text-white dark:text-[#0B1522] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>Navigate Here</span>
                  </button>
                </div>
              </motion.article>
            );
          })}
          </AnimatePresence>
        </motion.div>
      )}
      </AnimatePresence>

      <LocationDetailModal
        location={inspectedLoc}
        onClose={() => setInspectedLoc(null)}
        onNavigateHere={(locId, roomNum, accessibleOnly) => {
          setInspectedLoc(null);
          openOnMap(locId, { startRouting: true, roomNumber: roomNum, accessibleOnly });
        }}
      />
    </section>
  );
};
