import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

interface CoordinatePickerMapProps {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
}

export const CoordinatePickerMap: React.FC<CoordinatePickerMapProps> = ({
  lat,
  lng,
  onChange,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.CircleMarker | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [lat, lng],
      zoom: 17,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 20,
      maxNativeZoom: 19,
    }).addTo(map);

    const marker = L.circleMarker([lat, lng], {
      radius: 9,
      fillColor: '#2878FF',
      color: '#FFFFFF',
      weight: 3,
      fillOpacity: 1,
    }).addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      const nextLat = Number(e.latlng.lat.toFixed(6));
      const nextLng = Number(e.latlng.lng.toFixed(6));
      marker.setLatLng([nextLat, nextLng]);
      onChange(nextLat, nextLng);
    });

    mapRef.current = map;
    markerRef.current = marker;

    const timer = window.setTimeout(() => map.invalidateSize(), 250);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // Intentionally initialize once; external coordinate changes sync via second effect
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!mapRef.current || !markerRef.current) return;
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      markerRef.current.setLatLng([lat, lng]);
      mapRef.current.panTo([lat, lng]);
    }
  }, [lat, lng]);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs text-[#475569] dark:text-slate-400">
        <span>Click anywhere on the map to set building coordinates</span>
        <span className="font-mono font-semibold tabular-nums text-blue-700 dark:text-[#38BDF8]">
          {lat.toFixed(5)}, {lng.toFixed(5)}
        </span>
      </div>
      <div
        ref={containerRef}
        className="h-52 w-full rounded-xl border border-slate-300 dark:border-[#304158] overflow-hidden"
      />
    </div>
  );
};
