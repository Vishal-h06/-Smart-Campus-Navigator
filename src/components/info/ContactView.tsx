import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  Mail,
  MapPin,
  Navigation,
  Phone,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { CAMPUS_IMAGES } from '../../data/sampleCampusData';
import { FeedbackEntry } from '../../types/campus';

export const ContactView: React.FC = () => {
  const { campusInfo, submitFeedback, openOnMap } = useCampus();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<FeedbackEntry['role']>('Student');
  const [category, setCategory] = useState<FeedbackEntry['category']>('General Feedback');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please complete your name, email address, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please enter at least 10 characters so our campus team can help effectively.');
      return;
    }

    submitFeedback({
      name: name.trim(),
      email: email.trim(),
      role,
      category,
      message: message.trim(),
    });

    setName('');
    setEmail('');
    setMessage('');
    setSubmitted(true);
  };

  return (
    <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-slate-200 dark:border-[#304158] pb-6">
        <p className="text-xs font-semibold tracking-wide text-blue-700 dark:text-[#38BDF8]">
          Support & Feedback
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#172554] dark:text-[#F1F5F9]">
          Contact Campus Navigation Helpdesk
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#475569] dark:text-slate-400">
          Report a missing room number, blocked pathway, accessibility update, or general question. Submissions go directly to the Admin Dashboard feedback queue.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Campus Directory & Emergency Details */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-slate-200 dark:border-[#304158] bg-white dark:bg-[#1B2B40] shadow-xs overflow-hidden">
            <div className="group relative aspect-[16/10] w-full bg-[#101C2C] overflow-hidden">
              <img
                src={CAMPUS_IMAGES.entrance}
                alt="AMC Institutions main campus entrance gate"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101C2C]/75 via-transparent to-transparent pointer-events-none" />
            </div>
            <div className="p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#1E293B] dark:text-[#F1F5F9]">
                {campusInfo.collegeName}
              </h2>
              <div className="space-y-3 text-sm text-[#334155] dark:text-slate-300">
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-blue-700 dark:text-[#38BDF8] shrink-0 mt-1" />
                  <div>
                    <div>{campusInfo.address}</div>
                    <div>{campusInfo.cityStateZip}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-blue-700 dark:text-[#38BDF8] shrink-0" />
                  <span className="font-mono tabular-nums">{campusInfo.phone}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-indigo-700 dark:text-[#818CF8] shrink-0" />
                  <span>{campusInfo.email}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => openOnMap('gate-main', { startRouting: true })}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#24364D] px-4 py-2.5 text-xs font-semibold text-[#172554] dark:text-[#F1F5F9] hover:bg-slate-50 dark:hover:border-[#38BDF8]/50 transition-colors cursor-pointer"
              >
                <Navigation className="h-3.5 w-3.5 text-blue-700 dark:text-[#38BDF8]" />
                <span>Locate Main Entrance on Campus Map</span>
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-red-200 dark:border-rose-500/30 bg-red-50/70 dark:bg-[#1B2B40] p-6 space-y-3">
            <div className="flex items-center gap-2 text-red-800 dark:text-rose-400">
              <ShieldAlert className="h-5 w-5" />
              <h2 className="text-base font-bold">24/7 Campus Emergency Numbers</h2>
            </div>
            <div className="space-y-2 text-xs text-[#334155] dark:text-slate-300">
              <div className="flex justify-between py-1.5 border-b border-red-200/80 dark:border-[#304158]">
                <span>Emergency Helpline</span>
                <span className="font-mono font-semibold tabular-nums text-[#172554] dark:text-[#F1F5F9]">
                  {campusInfo.emergencyPhone}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-red-200/80 dark:border-[#304158]">
                <span>Medical Centre & First Aid</span>
                <span className="font-mono font-semibold tabular-nums text-[#172554] dark:text-[#F1F5F9]">
                  {campusInfo.medicalPhone}
                </span>
              </div>
              <div className="flex justify-between py-1.5">
                <span>Main Gate Security Control</span>
                <span className="font-mono font-semibold tabular-nums text-[#172554] dark:text-[#F1F5F9]">
                  {campusInfo.securityPhone}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Validated Feedback Form */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-[#304158] bg-white dark:bg-[#1B2B40] shadow-xs p-6 sm:p-8">
          <h2 className="text-xl font-bold text-[#172554] dark:text-[#F1F5F9] mb-1">
            Submit Map Feedback or Room Correction
          </h2>
          <p className="text-xs text-[#64748B] dark:text-slate-400 mb-6">
            Help keep AMC Engineering College campus directions accurate and accessible for everyone.
          </p>

          <AnimatePresence>
            {submitted && (
              <motion.div
                key="fb-success"
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-300 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 p-4 text-sm text-emerald-900 dark:text-emerald-300"
              >
                <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold">Feedback received</div>
                  <p className="mt-0.5 text-xs">
                    Your report has been saved and is now visible to administrators in the Admin Dashboard.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {error && (
              <motion.div
                key="fb-error"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="mb-5 rounded-xl border border-red-300 dark:border-rose-500/30 bg-red-50 dark:bg-rose-500/10 p-3 text-xs font-medium text-red-800 dark:text-rose-300"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="fb-name"
                  className="block text-xs font-semibold text-[#1E293B] dark:text-slate-300 mb-1"
                >
                  Full Name *
                </label>
                <input
                  id="fb-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Karthik Sharma"
                  className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3.5 py-2.5 text-sm text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:focus:ring-[#38BDF8]/30 focus:border-blue-700 dark:focus:border-[#38BDF8]"
                />
              </div>
              <div>
                <label
                  htmlFor="fb-email"
                  className="block text-xs font-semibold text-[#1E293B] dark:text-slate-300 mb-1"
                >
                  Email Address *
                </label>
                <input
                  id="fb-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@amceducation.in"
                  className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3.5 py-2.5 text-sm text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:focus:ring-[#38BDF8]/30 focus:border-blue-700 dark:focus:border-[#38BDF8]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="fb-role"
                  className="block text-xs font-semibold text-[#1E293B] dark:text-slate-300 mb-1"
                >
                  Your Role
                </label>
                <select
                  id="fb-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as FeedbackEntry['role'])}
                  className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3.5 py-2.5 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:focus:ring-[#38BDF8]/30 focus:border-blue-700 dark:focus:border-[#38BDF8]"
                >
                  <option value="Student">Student</option>
                  <option value="Faculty">Faculty</option>
                  <option value="Staff">Staff</option>
                  <option value="Visitor">Visitor</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="fb-category"
                  className="block text-xs font-semibold text-[#1E293B] dark:text-slate-300 mb-1"
                >
                  Topic
                </label>
                <select
                  id="fb-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as FeedbackEntry['category'])}
                  className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3.5 py-2.5 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:focus:ring-[#38BDF8]/30 focus:border-blue-700 dark:focus:border-[#38BDF8]"
                >
                  <option value="Route Issue">Route Issue</option>
                  <option value="Missing Room">Missing Room / Lab</option>
                  <option value="Accessibility">Accessibility Update</option>
                  <option value="General Feedback">General Feedback</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="fb-message"
                className="block text-xs font-semibold text-[#1E293B] dark:text-slate-300 mb-1"
              >
                Details *
              </label>
              <textarea
                id="fb-message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe the building, room number, walkway, or suggestion..."
                className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3.5 py-2.5 text-sm text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:focus:ring-[#38BDF8]/30 focus:border-blue-700 dark:focus:border-[#38BDF8]"
              />
            </div>

            <button
              type="submit"
              className="btn-sheen inline-flex items-center gap-2 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-[#38BDF8] dark:hover:bg-[#56CAF9] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#0B1522] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
            >
              <Send className="h-4 w-4" />
              <span>Send Feedback</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
