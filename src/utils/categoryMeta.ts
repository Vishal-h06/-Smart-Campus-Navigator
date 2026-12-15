import { LocationCategory } from '../types/campus';

export interface CategoryStyle {
  label: string;
  color: string;
  bgTint: string;
  textTint: string;
  shortTag: string;
}

export const CATEGORY_META: Record<LocationCategory, CategoryStyle> = {
  academic: {
    label: 'Academic Block',
    color: '#1D4ED8',
    bgTint: 'bg-blue-50 dark:bg-blue-950/50',
    textTint: 'text-blue-700 dark:text-blue-300',
    shortTag: 'AC',
  },
  library: {
    label: 'Library',
    color: '#0369A1',
    bgTint: 'bg-sky-50 dark:bg-sky-950/50',
    textTint: 'text-sky-700 dark:text-sky-300',
    shortTag: 'LB',
  },
  laboratory: {
    label: 'Laboratory & Workshop',
    color: '#4338CA',
    bgTint: 'bg-indigo-50 dark:bg-indigo-950/50',
    textTint: 'text-indigo-700 dark:text-indigo-300',
    shortTag: 'LAB',
  },
  canteen: {
    label: 'Canteen & Dining',
    color: '#B45309',
    bgTint: 'bg-amber-50 dark:bg-amber-950/50',
    textTint: 'text-amber-700 dark:text-amber-300',
    shortTag: 'CN',
  },
  auditorium: {
    label: 'Auditorium',
    color: '#6D28D9',
    bgTint: 'bg-violet-50 dark:bg-violet-950/50',
    textTint: 'text-violet-700 dark:text-violet-300',
    shortTag: 'AU',
  },
  admin: {
    label: 'Administrative Office',
    color: '#0F172A',
    bgTint: 'bg-slate-100 dark:bg-slate-800',
    textTint: 'text-slate-800 dark:text-slate-200',
    shortTag: 'AD',
  },
  parking: {
    label: 'Parking',
    color: '#475569',
    bgTint: 'bg-slate-100 dark:bg-slate-800',
    textTint: 'text-slate-700 dark:text-slate-300',
    shortTag: 'P',
  },
  hostel: {
    label: 'Hostel',
    color: '#0F766E',
    bgTint: 'bg-teal-50 dark:bg-teal-950/50',
    textTint: 'text-teal-700 dark:text-teal-300',
    shortTag: 'HS',
  },
  medical: {
    label: 'Medical Centre',
    color: '#DC2626',
    bgTint: 'bg-red-50 dark:bg-red-950/50',
    textTint: 'text-red-700 dark:text-red-300',
    shortTag: 'MED',
  },
  sports: {
    label: 'Sports Ground',
    color: '#15803D',
    bgTint: 'bg-emerald-50 dark:bg-emerald-950/50',
    textTint: 'text-emerald-700 dark:text-emerald-300',
    shortTag: 'SP',
  },
  gate: {
    label: 'Campus Gate',
    color: '#1E3A8A',
    bgTint: 'bg-blue-50 dark:bg-blue-950/50',
    textTint: 'text-blue-800 dark:text-blue-300',
    shortTag: 'GT',
  },
  utility: {
    label: 'Campus Utility',
    color: '#0284C7',
    bgTint: 'bg-sky-50 dark:bg-sky-950/50',
    textTint: 'text-sky-700 dark:text-sky-300',
    shortTag: 'UT',
  },
};

export const ALL_CATEGORIES: LocationCategory[] = [
  'academic',
  'library',
  'laboratory',
  'admin',
  'canteen',
  'auditorium',
  'hostel',
  'parking',
  'sports',
  'medical',
  'gate',
  'utility',
];
