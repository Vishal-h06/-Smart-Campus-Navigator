import React, { useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2, Upload } from 'lucide-react';
import { LocationCategory } from '../../types/campus';
import { processLocationImageFile } from '../../utils/imageUpload';
import { LocationAvatar } from './LocationAvatar';

interface LocationImageUploaderProps {
  image: string;
  name: string;
  category: LocationCategory;
  markerColor?: string;
  onChange: (nextImage: string) => void;
}

export const LocationImageUploader: React.FC<LocationImageUploaderProps> = ({
  image,
  name,
  category,
  markerColor,
  onChange,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setProcessing(true);

    try {
      const dataUrl = await processLocationImageFile(file);
      onChange(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process selected image.');
    } finally {
      setProcessing(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  const handleRemoveImage = () => {
    setError(null);
    onChange('');
  };

  return (
    <div className="space-y-2.5 rounded-xl border border-slate-300 dark:border-[#304158] bg-slate-50 dark:bg-[#101C2C]/70 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
          <ImagePlus className="h-3.5 w-3.5 text-blue-700 dark:text-[#38BDF8]" />
          <span>Location Logo / Photo</span>
        </span>
        <span className="text-[11px] text-[#64748B] dark:text-slate-400">
          Optional · Saved locally
        </span>
      </div>

      <div className="flex items-center gap-3.5">
        <LocationAvatar
          location={{
            name: name || 'Preview',
            category,
            markerColor,
            image,
          }}
          size="lg"
        />

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={processing}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#24364D] px-3 py-1.5 text-xs font-semibold text-[#1E293B] dark:text-[#F1F5F9] hover:bg-slate-100 dark:hover:bg-[#2C415C] transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              {processing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-700 dark:text-[#38BDF8]" />
              ) : (
                <Upload className="h-3.5 w-3.5 text-blue-700 dark:text-[#38BDF8]" />
              )}
              <span>
                {processing
                  ? 'Processing...'
                  : image
                    ? 'Change Image'
                    : 'Upload Image'}
              </span>
            </button>

            {image && (
              <button
                type="button"
                disabled={processing}
                onClick={handleRemoveImage}
                className="inline-flex items-center gap-1 rounded-lg border border-red-300 dark:border-red-900/60 bg-white dark:bg-[#24364D] px-2.5 py-1.5 text-xs font-semibold text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove</span>
              </button>
            )}
          </div>
          <p className="text-[11px] text-[#475569] dark:text-slate-400">
            {image
              ? 'Displayed on the map marker, popup, and Frequently Visited cards.'
              : 'No image uploaded — the default category icon will be shown.'}
          </p>
        </div>
      </div>

      {error && (
        <p className="text-xs font-medium text-red-700 dark:text-red-400">{error}</p>
      )}
    </div>
  );
};
