import React, { useEffect, useState } from 'react';
import { Crosshair, Loader2, MapPin, Save, Trash2, X } from 'lucide-react';
import { CampusLocation, LocationCategory } from '../../types/campus';
import { ALL_CATEGORIES, CATEGORY_META } from '../../utils/categoryMeta';
import { LocationAvatar } from '../common/LocationAvatar';
import { LocationImageUploader } from '../common/LocationImageUploader';

const PRESET_MARKER_COLORS = [
  { label: 'Royal Blue', hex: '#1D4ED8' },
  { label: 'Sky Blue', hex: '#0369A1' },
  { label: 'Indigo', hex: '#4338CA' },
  { label: 'Deep Navy', hex: '#0F172A' },
  { label: 'Teal', hex: '#0F766E' },
  { label: 'Emerald', hex: '#15803D' },
  { label: 'Amber', hex: '#B45309' },
  { label: 'Violet', hex: '#6D28D9' },
  { label: 'Crimson', hex: '#DC2626' },
  { label: 'Slate', hex: '#475569' },
];

export interface MapLocationFormValues {
  name: string;
  shortCode: string;
  category: LocationCategory;
  markerColor?: string;
  image: string;
  lat: number;
  lng: number;
  description: string;
  hours: string;
  hasRamp: boolean;
  hasElevator: boolean;
}

interface MapLocationEditorModalProps {
  mode: 'add' | 'edit';
  initialLocation?: CampusLocation | null;
  initialCoords?: { lat: number; lng: number } | null;
  onClose: () => void;
  onSave: (values: MapLocationFormValues) => Promise<boolean> | void;
  onDelete?: (locationId: string) => Promise<boolean> | void;
  onPickCoordsOnMap?: () => void;
}

export const MapLocationEditorModal: React.FC<MapLocationEditorModalProps> = ({
  mode,
  initialLocation,
  initialCoords,
  onClose,
  onSave,
  onDelete,
  onPickCoordsOnMap,
}) => {
  const [name, setName] = useState(initialLocation?.name || '');
  const [shortCode, setShortCode] = useState(initialLocation?.shortCode || '');
  const [category, setCategory] = useState<LocationCategory>(
    initialLocation?.category || 'academic'
  );
  const [markerColor, setMarkerColor] = useState<string>(
    initialLocation?.markerColor || ''
  );
  const [image, setImage] = useState<string>(initialLocation?.image || '');
  const [lat, setLat] = useState<string>(
    String(
      Number(
        (initialCoords?.lat ?? initialLocation?.lat ?? 12.82855).toFixed(6)
      )
    )
  );
  const [lng, setLng] = useState<string>(
    String(
      Number(
        (initialCoords?.lng ?? initialLocation?.lng ?? 77.58895).toFixed(6)
      )
    )
  );
  const [description, setDescription] = useState(
    initialLocation?.description || ''
  );
  const [hours, setHours] = useState(
    initialLocation?.hours || '8:00 AM – 6:00 PM (Mon – Sat)'
  );
  const [hasRamp, setHasRamp] = useState(initialLocation?.hasRamp ?? true);
  const [hasElevator, setHasElevator] = useState(
    initialLocation?.hasElevator ?? false
  );
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (initialCoords) {
      setLat(String(Number(initialCoords.lat.toFixed(6))));
      setLng(String(Number(initialCoords.lng.toFixed(6))));
    }
  }, [initialCoords]);

  const effectivePreviewColor = markerColor || CATEGORY_META[category].color;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedLat = parseFloat(lat);
    const parsedLng = parseFloat(lng);

    if (!name.trim()) {
      setError('Please enter a location name.');
      return;
    }
    if (!shortCode.trim()) {
      setError('Please enter a short code (2–4 characters, e.g. CSB).');
      return;
    }
    if (!Number.isFinite(parsedLat) || !Number.isFinite(parsedLng)) {
      setError('Please enter valid numeric latitude and longitude values.');
      return;
    }

    setSaving(true);
    try {
      const ok = await onSave({
        name: name.trim(),
        shortCode: shortCode.trim().toUpperCase().slice(0, 5),
        category,
        markerColor: markerColor || undefined,
        image,
        lat: parsedLat,
        lng: parsedLng,
        description:
          description.trim() ||
          `${name.trim()} at AMC Engineering College campus.`,
        hours: hours.trim() || '8:00 AM – 6:00 PM',
        hasRamp,
        hasElevator,
      });
      if (ok === false) {
        setError('Unable to save changes. Please verify your inputs and try again.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = async (locationId: string) => {
    if (!onDelete) return;
    setDeleting(true);
    setError(null);
    try {
      const ok = await onDelete(locationId);
      if (ok === false) {
        setError('Unable to delete this location.');
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[750] flex items-center justify-center bg-[#070E18]/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="map-loc-editor-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#1B2B40] midnight-glass shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-[#304158] px-5 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <LocationAvatar
              location={{
                name: name || 'Location',
                category,
                markerColor: effectivePreviewColor,
                image,
              }}
              size="md"
            />
            <div className="min-w-0">
              <h2
                id="map-loc-editor-title"
                className="text-base font-bold text-[#172554] dark:text-[#F1F5F9] truncate"
              >
                {mode === 'add' ? 'Add New Campus Location' : `Edit ${initialLocation?.name}`}
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Changes apply immediately to the live campus map
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="rounded-lg p-1.5 text-[#64748B] dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#24364D] hover:text-[#172554] dark:hover:text-[#F1F5F9] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          {error && (
            <div className="rounded-lg border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3 py-2 text-xs font-medium text-red-800 dark:text-red-300">
              {error}
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label
                htmlFor="editor-loc-name"
                className="block text-xs font-semibold text-[#1E293B] dark:text-slate-300 mb-1"
              >
                Location Name *
              </label>
              <input
                id="editor-loc-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Innovation Hub"
                required
                className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:focus:ring-[#38BDF8]/30 focus:border-blue-700 dark:focus:border-[#38BDF8]"
              />
            </div>
            <div>
              <label
                htmlFor="editor-loc-code"
                className="block text-xs font-semibold text-[#1E293B] dark:text-slate-300 mb-1"
              >
                Short Code *
              </label>
              <input
                id="editor-loc-code"
                type="text"
                value={shortCode}
                onChange={(e) => setShortCode(e.target.value)}
                placeholder="INH"
                maxLength={5}
                required
                className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm font-mono uppercase text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:focus:ring-[#38BDF8]/30 focus:border-blue-700 dark:focus:border-[#38BDF8]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="editor-loc-cat"
                className="block text-xs font-semibold text-[#1E293B] dark:text-slate-300 mb-1"
              >
                Category
              </label>
              <select
                id="editor-loc-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as LocationCategory)}
                className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:focus:ring-[#38BDF8]/30 focus:border-blue-700 dark:focus:border-[#38BDF8]"
              >
                {ALL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_META[cat].label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="editor-loc-hours"
                className="block text-xs font-semibold text-[#1E293B] dark:text-slate-300 mb-1"
              >
                Operating Hours
              </label>
              <input
                id="editor-loc-hours"
                type="text"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:focus:ring-[#38BDF8]/30 focus:border-blue-700 dark:focus:border-[#38BDF8]"
              />
            </div>
          </div>

          {/* Image / Logo Uploader */}
          <LocationImageUploader
            image={image}
            name={name}
            category={category}
            markerColor={effectivePreviewColor}
            onChange={setImage}
          />

          {/* Marker Color Picker */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#1E293B] dark:text-slate-300">
                Marker Color
              </span>
              {markerColor && (
                <button
                  type="button"
                  onClick={() => setMarkerColor('')}
                  className="text-xs font-semibold text-blue-700 dark:text-[#38BDF8] hover:underline cursor-pointer"
                >
                  Use category default
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {PRESET_MARKER_COLORS.map((swatch) => {
                const isSelected = effectivePreviewColor.toLowerCase() === swatch.hex.toLowerCase();
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    title={swatch.label}
                    aria-label={`Select ${swatch.label} color`}
                    onClick={() => setMarkerColor(swatch.hex)}
                    className={`h-7 w-7 rounded-md border-2 transition-transform cursor-pointer ${
                      isSelected
                        ? 'border-[#172554] dark:border-[#38BDF8] scale-110'
                        : 'border-slate-200 dark:border-[#304158] hover:scale-105'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  />
                );
              })}
              <label
                title="Pick custom hex color"
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-2 py-1 text-xs text-[#334155] dark:text-slate-300 cursor-pointer hover:bg-slate-50 dark:hover:bg-[#24364D]"
              >
                <input
                  type="color"
                  value={effectivePreviewColor}
                  onChange={(e) => setMarkerColor(e.target.value)}
                  className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
                />
                <span className="font-mono text-[11px] uppercase">
                  {effectivePreviewColor}
                </span>
              </label>
            </div>
          </div>

          {/* Position Coordinates */}
          <div className="space-y-2 rounded-xl border border-slate-300 dark:border-[#304158] bg-slate-50 dark:bg-[#101C2C]/70 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
                <MapPin className="h-3.5 w-3.5 text-blue-700 dark:text-[#38BDF8]" />
                <span>Marker Position</span>
              </span>
              {onPickCoordsOnMap && (
                <button
                  type="button"
                  onClick={onPickCoordsOnMap}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-[#38BDF8] hover:underline cursor-pointer"
                >
                  <Crosshair className="h-3.5 w-3.5" />
                  <span>Click Map to Move</span>
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#475569] dark:text-slate-400 mb-0.5">
                  Latitude
                </label>
                <input
                  type="number"
                  step="0.000001"
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                  required
                  className="w-full rounded-md border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#1B2B40] px-2.5 py-1.5 text-xs font-mono tabular-nums text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#475569] dark:text-slate-400 mb-0.5">
                  Longitude
                </label>
                <input
                  type="number"
                  step="0.000001"
                  value={lng}
                  onChange={(e) => setLng(e.target.value)}
                  required
                  className="w-full rounded-md border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#1B2B40] px-2.5 py-1.5 text-xs font-mono tabular-nums text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                />
              </div>
            </div>
            <p className="text-[11px] text-[#64748B] dark:text-slate-400">
              Tip: In Admin Mode you can also drag any marker directly on the map to reposition it.
            </p>
          </div>

          <div>
            <label
              htmlFor="editor-loc-desc"
              className="block text-xs font-semibold text-[#1E293B] dark:text-slate-300 mb-1"
            >
              Description
            </label>
            <textarea
              id="editor-loc-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief notes about classrooms, facilities, or entry access..."
              className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:focus:ring-[#38BDF8]/30 focus:border-blue-700 dark:focus:border-[#38BDF8]"
            />
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-medium text-[#334155] dark:text-slate-300">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={hasRamp}
                onChange={(e) => setHasRamp(e.target.checked)}
                className="rounded border-slate-400 dark:border-[#304158] dark:bg-[#101C2C] accent-blue-700 dark:accent-[#38BDF8]"
              />
              <span>Wheelchair Ramp</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={hasElevator}
                onChange={(e) => setHasElevator(e.target.checked)}
                className="rounded border-slate-400 dark:border-[#304158] dark:bg-[#101C2C] accent-blue-700 dark:accent-[#38BDF8]"
              />
              <span>Elevator Access</span>
            </label>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-200 dark:border-[#304158] flex flex-wrap items-center justify-between gap-2">
            {mode === 'edit' && initialLocation && onDelete ? (
              confirmDelete ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={deleting || saving}
                    onClick={() => void handleDeleteClick(initialLocation.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-red-600 hover:bg-red-700 px-3 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                  >
                    {deleting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                    <span>{deleting ? 'Deleting...' : 'Confirm Delete'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => setConfirmDelete(false)}
                    className="text-xs font-medium text-[#64748B] dark:text-slate-400 hover:text-[#172554] dark:hover:text-[#F1F5F9] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 dark:border-red-900/70 bg-white dark:bg-transparent px-3 py-2 text-xs font-semibold text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete Location</span>
                </button>
              )
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={saving || deleting}
                onClick={onClose}
                className="rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#24364D] px-3.5 py-2 text-xs font-semibold text-[#1E293B] dark:text-[#F1F5F9] hover:bg-slate-50 dark:hover:bg-[#2C415C] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || deleting}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-[#38BDF8] dark:hover:bg-[#56CAF9] px-4 py-2 text-xs font-semibold text-white dark:text-[#0B1522] transition-colors cursor-pointer disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                <span>
                  {saving ? 'Saving...' : mode === 'add' ? 'Add Marker' : 'Save Changes'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
