import React, { useState } from 'react';
import { Compass, Mail, MapPin, Phone, ShieldAlert } from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { CAMPUS_IMAGES } from '../../data/sampleCampusData';
import { AppSection } from '../../types/campus';

export const Footer: React.FC = () => {
  const { campusInfo, setActiveSection, openOnMap } = useCampus();
  const [logoError, setLogoError] = useState(false);

  const navigate = (section: AppSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="mt-16 border-t border-slate-200 dark:border-[#304158] bg-white dark:bg-[#101C2C]/90 transition-colors">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              {!logoError ? (
                <img
                  src={CAMPUS_IMAGES.logo}
                  alt={`${campusInfo.collegeName} Logo`}
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="h-9 w-9 rounded-lg object-contain bg-[#001a4d] p-0.5 border border-slate-300 dark:border-[#304158] shrink-0"
                />
              ) : (
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-700 dark:bg-[#38BDF8] text-white dark:text-[#0B1522] shrink-0">
                  <Compass className="h-4 w-4" />
                </span>
              )}
              <span className="font-display text-base font-bold text-[#172554] dark:text-[#F1F5F9]">
                {campusInfo.collegeName}
              </span>
            </div>
            <p className="text-xs text-[#475569] dark:text-slate-400 leading-relaxed">
              {campusInfo.affiliation}
            </p>
            <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
              {campusInfo.address}, {campusInfo.cityStateZip}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#172554] dark:text-[#F1F5F9] mb-3">
              Campus Navigation
            </h3>
            <ul className="space-y-2 text-sm text-[#334155] dark:text-slate-400">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('map')}
                  className="hover:text-blue-700 dark:hover:text-[#38BDF8] transition-colors cursor-pointer"
                >
                  Interactive Campus Map
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('campus-3d')}
                  className="hover:text-blue-700 dark:hover:text-[#38BDF8] transition-colors cursor-pointer"
                >
                  3D Campus View (360°)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('departments')}
                  className="hover:text-blue-700 dark:hover:text-[#38BDF8] transition-colors cursor-pointer"
                >
                  Academic Departments
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('facilities')}
                  className="hover:text-blue-700 dark:hover:text-[#38BDF8] transition-colors cursor-pointer"
                >
                  Campus Facilities
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className="hover:text-blue-700 dark:hover:text-[#38BDF8] transition-colors cursor-pointer"
                >
                  Admin Dashboard
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#172554] dark:text-[#F1F5F9] mb-3">
              Emergency & Helpdesk
            </h3>
            <ul className="space-y-2 text-xs text-[#475569] dark:text-slate-400">
              <li className="flex items-center gap-2">
                <ShieldAlert className="h-3.5 w-3.5 text-red-700 dark:text-rose-500 shrink-0" />
                <span>
                  Emergency Desk:{' '}
                  <span className="font-mono tabular-nums font-semibold text-[#172554] dark:text-[#F1F5F9]">
                    {campusInfo.emergencyPhone}
                  </span>
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-blue-700 dark:text-[#38BDF8] shrink-0" />
                <span>
                  Main Office:{' '}
                  <span className="font-mono tabular-nums font-medium text-[#1E293B] dark:text-slate-300">
                    {campusInfo.phone}
                  </span>
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-indigo-700 dark:text-[#818CF8] shrink-0" />
                <span className="text-[#334155] dark:text-slate-300">{campusInfo.email}</span>
              </li>
            </ul>
            <button
              type="button"
              onClick={() => openOnMap('loc-medical', { startRouting: true })}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 dark:text-rose-400 hover:underline cursor-pointer"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Route to Medical Centre</span>
            </button>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#172554] dark:text-[#F1F5F9] mb-3">
              Sample Campus Data
            </h3>
            <p className="text-xs text-[#475569] dark:text-slate-400 leading-relaxed">
              {campusInfo.sampleDataNotice}
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 dark:border-[#304158] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B] dark:text-slate-400">
          <p>
            © {new Date().getFullYear()} {campusInfo.collegeName} Smart Campus Navigation System.
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('about')}
              className="text-[#334155] dark:text-slate-400 hover:text-[#172554] dark:hover:text-[#38BDF8] font-medium transition-colors cursor-pointer"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="text-[#334155] dark:text-slate-400 hover:text-[#172554] dark:hover:text-[#38BDF8] font-medium transition-colors cursor-pointer"
            >
              Contact & Feedback
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
