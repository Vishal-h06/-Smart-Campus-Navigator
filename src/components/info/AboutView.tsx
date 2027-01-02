import React from 'react';
import { motion } from 'motion/react';
import {
  Accessibility,
  Compass,
  Layers,
  MapPin,
  Route,
  ShieldCheck,
} from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { CAMPUS_IMAGES } from '../../data/sampleCampusData';

export const AboutView: React.FC = () => {
  const { campusInfo, locations, departments, facilities, setActiveSection } = useCampus();

  const capabilities = [
    {
      num: '01.',
      title: 'OpenStreetMap Interactive Campus Engine',
      desc: 'Built on live Leaflet + OpenStreetMap tiles centered directly on AMC Engineering College along Bannerghatta Main Road, with categorized building markers and live GPS positioning.',
      icon: MapPin,
    },
    {
      num: '02.',
      title: 'Road-Based & Step-Free Pedestrian Routing',
      desc: 'Calculates live walking routes directly along OpenStreetMap roads and internal campus pathways with an Accessible Route mode that avoids stairs in favor of step-free paths.',
      icon: Accessibility,
    },
    {
      num: '03.',
      title: 'Floor-Wise Indoor Directory',
      desc: 'Inspect classrooms, engineering laboratories, department offices, seminar halls, accessible washrooms, and RO water points floor by floor before you walk.',
      icon: Layers,
    },
    {
      num: '04.',
      title: 'Local Admin Management & JSON Portability',
      desc: 'Authorized campus staff can add or edit buildings, upload location photos, drag markers directly on the map, manage rooms, and export/import full campus data.',
      icon: ShieldCheck,
    },
  ];

  return (
    <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Intro Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border-b border-slate-200 dark:border-[#304158] pb-10">
        <div className="lg:col-span-7 space-y-4">
          <p className="text-xs font-semibold tracking-wide text-blue-700 dark:text-[#38BDF8]">
            About the System
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#172554] dark:text-[#F1F5F9]">
            Smart Campus Navigation for {campusInfo.collegeName}
          </h1>
          <p className="text-base text-[#334155] dark:text-slate-300 leading-relaxed">
            Designed for students, faculty, staff, and first-time visitors at{' '}
            <strong className="font-semibold text-[#172554] dark:text-[#F1F5F9]">
              {campusInfo.collegeName}
            </strong>{' '}
            ({campusInfo.address}, {campusInfo.cityStateZip}), this platform unifies real-world campus mapping, indoor floor navigation, and barrier-free pedestrian wayfinding in one responsive web portal.
          </p>
          <p className="text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">
            {campusInfo.affiliation}. {campusInfo.sampleDataNotice}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => setActiveSection('map')}
              className="btn-sheen inline-flex items-center gap-2 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-[#38BDF8] dark:hover:bg-[#56CAF9] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#0B1522] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
            >
              <Route className="h-4 w-4" />
              <span>Open Campus Map</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('admin')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#1B2B40] px-4 py-2.5 text-sm font-semibold text-[#172554] dark:text-[#F1F5F9] hover:bg-slate-50 dark:hover:bg-[#24364D] dark:hover:border-[#38BDF8]/50 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
            >
              <Compass className="h-4 w-4 text-blue-700 dark:text-[#818CF8]" />
              <span>Customize in Admin Dashboard</span>
            </button>
          </div>
        </div>

        <div className="group lg:col-span-5 relative rounded-2xl overflow-hidden border border-slate-300 dark:border-[#304158] aspect-[16/10] bg-[#101C2C] shadow-lg">
          <img
            src={CAMPUS_IMAGES.hero}
            alt="AMC Engineering College main campus building, central dome, lawn, and Buddha statue"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101C2C]/70 via-transparent to-transparent pointer-events-none" />
        </div>
      </div>

      {/* Core Capabilities */}
      <div>
        <h2 className="text-2xl font-bold text-[#172554] dark:text-[#F1F5F9] mb-6">
          Core Wayfinding Capabilities
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {capabilities.map((cap, idx) => {
            const Icon = cap.icon;
            return (
              <motion.div
                key={cap.num}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.38, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -3 }}
                className="rounded-xl border border-slate-200 dark:border-[#304158] bg-white dark:bg-[#1B2B40] p-6 space-y-3 shadow-xs hover:border-slate-300 dark:hover:border-[#38BDF8]/50 hover:shadow-lg dark:hover:shadow-[0_14px_32px_-12px_rgba(56,189,248,0.2)] transition-colors duration-200"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-semibold text-blue-700 dark:text-[#38BDF8]">
                    {cap.num}
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 dark:bg-[#24364D] text-blue-700 dark:text-[#818CF8]">
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#1E293B] dark:text-[#F1F5F9]">
                  {cap.title}
                </h3>
                <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                  {cap.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Live Coverage Summary */}
      <div className="rounded-2xl border border-slate-200 dark:border-[#304158] midnight-glass p-6">
        <h2 className="text-lg font-bold text-[#172554] dark:text-[#F1F5F9] mb-4">
          Current Campus Data Coverage
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 dark:border-[#304158] bg-slate-50 dark:bg-[#24364D]/80">
            <div className="font-mono text-2xl font-bold tabular-nums text-blue-700 dark:text-[#38BDF8]">
              {locations.length}
            </div>
            <div className="text-xs font-medium text-[#475569] dark:text-slate-300 mt-1">
              Mapped Locations & Gates
            </div>
          </div>
          <div className="p-4 rounded-xl border border-slate-200 dark:border-[#304158] bg-slate-50 dark:bg-[#24364D]/80">
            <div className="font-mono text-2xl font-bold tabular-nums text-[#172554] dark:text-[#F1F5F9]">
              {locations.reduce((sum, l) => sum + l.floors.length, 0)}
            </div>
            <div className="text-xs font-medium text-[#475569] dark:text-slate-300 mt-1">
              Indexed Building Floors
            </div>
          </div>
          <div className="p-4 rounded-xl border border-slate-200 dark:border-[#304158] bg-slate-50 dark:bg-[#24364D]/80">
            <div className="font-mono text-2xl font-bold tabular-nums text-[#172554] dark:text-[#F1F5F9]">
              {departments.length}
            </div>
            <div className="text-xs font-medium text-[#475569] dark:text-slate-300 mt-1">
              Academic Departments
            </div>
          </div>
          <div className="p-4 rounded-xl border border-slate-200 dark:border-[#304158] bg-slate-50 dark:bg-[#24364D]/80">
            <div className="font-mono text-2xl font-bold tabular-nums text-indigo-700 dark:text-[#818CF8]">
              {facilities.length}
            </div>
            <div className="text-xs font-medium text-[#475569] dark:text-slate-300 mt-1">
              Essential Facilities
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
