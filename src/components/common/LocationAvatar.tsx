import React, { useEffect, useState } from 'react';
import {
  BedDouble,
  BookOpen,
  Building2,
  Car,
  DoorOpen,
  Droplets,
  FlaskConical,
  HeartPulse,
  Landmark,
  Theater,
  Trophy,
  UtensilsCrossed,
} from 'lucide-react';
import { CampusLocation, LocationCategory } from '../../types/campus';
import { CATEGORY_META } from '../../utils/categoryMeta';

const CATEGORY_ICONS: Record<
  LocationCategory,
  React.ComponentType<{ className?: string }>
> = {
  academic: Building2,
  library: BookOpen,
  laboratory: FlaskConical,
  canteen: UtensilsCrossed,
  auditorium: Theater,
  admin: Landmark,
  parking: Car,
  hostel: BedDouble,
  medical: HeartPulse,
  sports: Trophy,
  gate: DoorOpen,
  utility: Droplets,
};

interface LocationAvatarProps {
  location: Pick<CampusLocation, 'name' | 'category' | 'markerColor' | 'image'>;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const LocationAvatar: React.FC<LocationAvatarProps> = ({
  location,
  size = 'md',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [location.image]);

  const meta = CATEGORY_META[location.category];
  const color = location.markerColor || meta.color;
  const Icon = CATEGORY_ICONS[location.category] || Building2;

  const sizeClasses =
    size === 'sm'
      ? 'h-8 w-8'
      : size === 'lg'
        ? 'h-12 w-12'
        : 'h-10 w-10';

  const iconClasses =
    size === 'sm'
      ? 'h-4 w-4'
      : size === 'lg'
        ? 'h-5 w-5'
        : 'h-4 w-4';

  const hasValidImage = Boolean(location.image && location.image.trim() && !imgFailed);

  if (hasValidImage) {
    return (
      <span
        className={`relative inline-flex shrink-0 overflow-hidden rounded-full border-2 bg-slate-100 dark:bg-slate-800 ${sizeClasses} ${className}`}
        style={{ borderColor: color }}
      >
        <img
          src={location.image}
          alt={location.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-center transition-transform duration-300 ease-out hover:scale-110 group-hover:scale-110"
        />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full text-white ${sizeClasses} ${className}`}
      style={{ backgroundColor: color }}
      aria-hidden="true"
    >
      <Icon className={iconClasses} />
    </span>
  );
};
