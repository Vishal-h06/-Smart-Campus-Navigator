import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Accessibility, Clock, MapPin, Navigation, X } from 'lucide-react';
import { CampusLocation } from '../../types/campus';
import { CATEGORY_META } from '../../utils/categoryMeta';
import { FloorExplorer } from '../map/FloorExplorer';
import { LocationAvatar } from './LocationAvatar';

interface LocationDetailModalProps {
  location: CampusLocation | null;
  highlightedRoom?: string;
  highlightedFloor?: string;
  onClose: () => void;
  onNavigateHere: (locationId: string, roomNumber?: string, accessibleOnly?: boolean) => void;
}

export const LocationDetailModal: React.FC<LocationDetailModalProps> = ({
  location,
  highlightedRoom,
  highlightedFloor,
  onClose,
  onNavigateHere,
}) => {
  const meta = location ? CATEGORY_META[location.category] : null;

  return (
    <AnimatePresence>
      {location && meta && (
        <motion.div
          key="location-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[700] flex items-center justify-center bg-[#070E18]/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="location-modal-title"
          onClick={onClose}
        >
          <motion.div
            key={location.id}
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#1B2B40] midnight-glass shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-[#304158] px-6 py-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <LocationAvatar location={location} size="lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] dark:text-slate-400">
                <span>{meta.label}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono font-semibold tabular-nums text-blue-700 dark:text-[#818CF8]">{location.shortCode}</span>
                {highlightedFloor && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-blue-700 dark:text-[#38BDF8]">
                      {highlightedFloor}
                    </span>
                  </>
                )}
                {highlightedRoom && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono font-semibold text-blue-700 dark:text-[#38BDF8]">
                      Room {highlightedRoom}
                    </span>
                  </>
                )}
              </div>
              <h2
                id="location-modal-title"
                className="mt-1 text-xl font-bold text-[#172554] dark:text-[#F1F5F9] truncate"
              >
                {location.name}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close location details"
            className="rounded-lg p-1.5 text-[#64748B] dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#24364D] hover:text-[#172554] dark:hover:text-[#F1F5F9] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {location.image && (
            <div className="relative rounded-2xl overflow-hidden border border-slate-300 dark:border-[#304158] aspect-[16/9] bg-[#101C2C]">
              <img
                src={location.image}
                alt={location.name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#101C2C]/75 to-transparent" />
            </div>
          )}

          <p className="text-sm text-[#334155] dark:text-slate-300 leading-relaxed">
            {location.description}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 rounded-xl border border-slate-200 dark:border-[#304158] bg-slate-50 dark:bg-[#24364D]/60 p-4 text-xs">
            <div className="flex items-start gap-2.5">
              <Clock className="h-4 w-4 text-blue-700 dark:text-[#38BDF8] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
                  Operating Hours
                </div>
                <div className="mt-0.5 text-[#475569] dark:text-slate-300">{location.hours}</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-indigo-700 dark:text-[#818CF8] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
                  Campus Coordinates
                </div>
                <div className="mt-0.5 font-mono tabular-nums text-[#475569] dark:text-slate-300">
                  {location.lat.toFixed(5)}° N, {location.lng.toFixed(5)}° E
                </div>
              </div>
            </div>
            <div className="sm:col-span-2 flex items-start gap-2.5 pt-2.5 border-t border-slate-200 dark:border-[#304158]">
              <Accessibility className="h-4 w-4 text-blue-700 dark:text-[#38BDF8] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
                  Accessibility ({location.hasRamp ? 'Ramp' : 'Standard'}
                  {location.hasElevator ? ' · Elevator' : ''})
                </div>
                <div className="mt-0.5 text-[#475569] dark:text-slate-300">
                  {location.accessibilityNotes}
                </div>
              </div>
            </div>
          </div>

          <FloorExplorer location={location} highlightedRoom={highlightedRoom} />
        </div>

        {/* Footer CTAs */}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 dark:border-[#304158] px-6 py-4 bg-slate-50/80 dark:bg-[#101C2C]/80">
          <button
            type="button"
            onClick={() => onNavigateHere(location.id, highlightedRoom, true)}
            className="inline-flex items-center gap-2 rounded-lg border border-blue-300 dark:border-[#304158] bg-white dark:bg-[#24364D] px-4 py-2 text-sm font-semibold text-[#172554] dark:text-[#38BDF8] hover:bg-blue-50 dark:hover:bg-[#2C415C] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Accessibility className="h-4 w-4 text-blue-700 dark:text-[#38BDF8]" />
            <span>Step-Free Route</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateHere(location.id, highlightedRoom, false)}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-[#38BDF8] dark:hover:bg-[#56CAF9] px-5 py-2 text-sm font-semibold text-white dark:text-[#0B1522] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Navigation className="h-4 w-4" />
            <span>Navigate Here</span>
          </button>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
