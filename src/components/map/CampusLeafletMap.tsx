import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  CampusInfo,
  CampusLocation,
  ComputedRoute,
  PathEdge,
  PathNode,
} from '../../types/campus';
import { CATEGORY_META } from '../../utils/categoryMeta';

interface CampusLeafletMapProps {
  campusInfo: CampusInfo;
  locations: CampusLocation[];
  pathNodes: PathNode[];
  pathEdges: PathEdge[];
  selectedLocationId: string | null;
  route: ComputedRoute | null;
  userCoords: { lat: number; lng: number; accuracy?: number } | null;
  showPathways: boolean;
  accessibleOnly: boolean;
  isAdminMode: boolean;
  isPlacingLocation: boolean;
  onSelectLocation: (locationId: string) => void;
  onStartRouteTo: (locationId: string) => void;
  onMapClickToAdd: (lat: number, lng: number) => void;
  onMarkerDragEnd: (locationId: string, lat: number, lng: number) => void;
  onEditLocation: (locationId: string) => void;
  onDeleteLocation: (locationId: string) => void;
  mapRefExternal?: React.MutableRefObject<L.Map | null>;
  theme?: 'light' | 'dark';
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function safeHexColor(color: string | undefined, fallback: string): string {
  if (!color) return fallback;
  const trimmed = color.trim();
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(trimmed) ? trimmed : fallback;
}

function safeImageUrl(raw: string | undefined): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-zA-Z0-9+/=\s]+$/i.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

const ROUTE_BLUE = '#2878FF';

function createMarkerIcon(
  loc: CampusLocation,
  isSelected: boolean,
  isRouteEnd: boolean,
  isAdminMode: boolean
) {
  const meta = CATEGORY_META[loc.category];
  const baseColor = safeHexColor(loc.markerColor, meta.color);
  const bg = isRouteEnd ? ROUTE_BLUE : isSelected && !loc.markerColor ? '#0F172A' : baseColor;
  const ring = isSelected || isRouteEnd
    ? '0 0 0 4px rgba(29, 78, 216, 0.30)'
    : isAdminMode
      ? '0 0 0 3px rgba(59, 130, 246, 0.35), 0 3px 8px rgba(15, 23, 42, 0.28)'
      : '0 2px 8px rgba(15, 23, 42, 0.30)';
  const scale = isSelected || isRouteEnd ? 1.15 : 1;
  const safeName = escapeHtml(loc.name);
  const validatedImg = safeImageUrl(loc.image);

  const isHighlighted = isSelected || isRouteEnd;
  const pulseRadius = validatedImg ? '9999px' : '12px';

  if (validatedImg) {
    const safeSrc = escapeHtml(validatedImg);
    return L.divIcon({
      className: 'campus-marker-icon',
      iconSize: [40, 40],
      iconAnchor: [20, 20],
      popupAnchor: [0, -21],
      html: `
        <div class="campus-marker-wrap" style="color: ${bg};">
          <span class="campus-marker-pulse${isHighlighted ? ' campus-marker-pulse-active' : ''}" style="border-radius: ${pulseRadius};"></span>
          <div class="campus-marker-inner" style="
            width: 36px;
            height: 36px;
            border-radius: 9999px;
            background: ${bg};
            border: 2.5px solid #ffffff;
            outline: 2px solid ${bg};
            box-shadow: ${ring};
            overflow: hidden;
            transform: scale(${scale});
            cursor: ${isAdminMode ? 'grab' : 'pointer'};
          " title="${safeName}${isAdminMode ? ' (Drag to move)' : ''}">
            <img
              src="${safeSrc}"
              alt="${safeName}"
              referrerpolicy="no-referrer"
              style="width: 100%; height: 100%; object-fit: cover; object-position: center; display: block;"
            />
          </div>
        </div>
      `,
    });
  }

  return L.divIcon({
    className: 'campus-marker-icon',
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -19],
    html: `
      <div class="campus-marker-wrap" style="color: ${bg};">
        <span class="campus-marker-pulse${isHighlighted ? ' campus-marker-pulse-active' : ''}" style="border-radius: ${pulseRadius};"></span>
        <div class="campus-marker-inner" style="
          width: 32px;
          height: 32px;
          border-radius: 10px;
          background: ${bg};
          color: #ffffff;
          border: 2px solid #ffffff;
          box-shadow: ${ring};
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'JetBrains Mono', monospace;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: -0.02em;
          transform: scale(${scale});
          cursor: ${isAdminMode ? 'grab' : 'pointer'};
        " title="${safeName}${isAdminMode ? ' (Drag to move)' : ''}">
          ${escapeHtml(loc.shortCode.slice(0, 3))}
        </div>
      </div>
    `,
  });
}

export const CampusLeafletMap: React.FC<CampusLeafletMapProps> = ({
  campusInfo,
  locations,
  pathNodes,
  pathEdges,
  selectedLocationId,
  route,
  userCoords,
  showPathways,
  accessibleOnly,
  isAdminMode,
  isPlacingLocation,
  onSelectLocation,
  onStartRouteTo,
  onMapClickToAdd,
  onMarkerDragEnd,
  onEditLocation,
  onDeleteLocation,
  mapRefExternal,
  theme = 'dark',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const pathwaysLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);
  const userLayerRef = useRef<L.LayerGroup | null>(null);
  const [tilesLoaded, setTilesLoaded] = useState(false);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [campusInfo.centerLat, campusInfo.centerLng],
      zoom: campusInfo.defaultZoom || 17,
      minZoom: 15,
      maxZoom: 20,
      zoomControl: false,
    });

    const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 20,
      maxNativeZoom: 19,
    });

    tileLayer.on('load', () => setTilesLoaded(true));
    tileLayer.addTo(map);

    // Subtle campus grounds boundary rectangle around AMC Engineering College
    L.polygon(
      [
        [12.8301, 77.5872],
        [12.8301, 77.5908],
        [12.8271, 77.5908],
        [12.8271, 77.5872],
      ],
      {
        color: ROUTE_BLUE,
        weight: 1.5,
        dashArray: '6 6',
        fillColor: ROUTE_BLUE,
        fillOpacity: 0.04,
        interactive: false,
      }
    ).addTo(map);

    pathwaysLayerRef.current = L.layerGroup().addTo(map);
    routeLayerRef.current = L.layerGroup().addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);
    userLayerRef.current = L.layerGroup().addTo(map);

    mapRef.current = map;
    if (mapRefExternal) {
      mapRefExternal.current = map;
    }

    // Handle Leaflet resize when container settles
    const timer = window.setTimeout(() => {
      map.invalidateSize();
      setTilesLoaded(true);
    }, 350);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      if (mapRefExternal) {
        mapRefExternal.current = null;
      }
    };
  }, [campusInfo.centerLat, campusInfo.centerLng, campusInfo.defaultZoom, mapRefExternal]);

  // Handle click-anywhere-on-map placement mode
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const container = map.getContainer();
    container.style.cursor = isPlacingLocation ? 'crosshair' : '';

    if (!isPlacingLocation) return;

    const handleMapClick = (e: L.LeafletMouseEvent) => {
      const clickedLat = Number(e.latlng.lat.toFixed(6));
      const clickedLng = Number(e.latlng.lng.toFixed(6));
      onMapClickToAdd(clickedLat, clickedLng);
    };

    map.on('click', handleMapClick);
    return () => {
      map.off('click', handleMapClick);
      container.style.cursor = '';
    };
  }, [isPlacingLocation, onMapClickToAdd]);

  // Draw campus pedestrian pathways
  useEffect(() => {
    const layer = pathwaysLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (!showPathways) return;

    const locMap = new Map(locations.map((l) => [l.id, l]));
    const nodeMap = new Map(
      pathNodes.map((n) => {
        if (n.locationId && locMap.has(n.locationId)) {
          const l = locMap.get(n.locationId)!;
          return [n.id, { ...n, lat: l.lat, lng: l.lng }];
        }
        return [n.id, n];
      })
    );

    for (const edge of pathEdges) {
      const a = nodeMap.get(edge.from);
      const b = nodeMap.get(edge.to);
      if (!a || !b) continue;

      const isStepBlocked = accessibleOnly && !edge.accessible;
      L.polyline(
        [
          [a.lat, a.lng],
          [b.lat, b.lng],
        ],
        {
          color: isStepBlocked ? '#DC2626' : edge.accessible ? ROUTE_BLUE : '#D97706',
          weight: isStepBlocked ? 2.5 : 4,
          opacity: isStepBlocked ? 0.55 : 0.92,
          dashArray: edge.accessible ? '0.1 9' : '2 8',
          lineCap: 'round',
          lineJoin: 'round',
        }
      )
        .bindTooltip(
          `${edge.pathName} (${edge.accessible ? 'Step-Free' : 'Has Steps'})`,
          { sticky: true, direction: 'top' }
        )
        .addTo(layer);
    }
  }, [pathNodes, pathEdges, locations, showPathways, accessibleOnly]);

  // Draw building & facility markers
  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    locations.forEach((loc) => {
      const isSelected = loc.id === selectedLocationId;
      const isRouteEnd = Boolean(route && route.endLabel === loc.name);
      const marker = L.marker([loc.lat, loc.lng], {
        icon: createMarkerIcon(loc, isSelected, isRouteEnd, isAdminMode),
        zIndexOffset: isSelected ? 500 : 100,
        draggable: isAdminMode && !isPlacingLocation,
      });

      if (isAdminMode) {
        marker.on('dragend', () => {
          const pos = marker.getLatLng();
          onMarkerDragEnd(
            loc.id,
            Number(pos.lat.toFixed(6)),
            Number(pos.lng.toFixed(6))
          );
        });
      }

      const meta = CATEGORY_META[loc.category];
      const badgeColor = safeHexColor(loc.markerColor, meta.color);
      const safeName = escapeHtml(loc.name);
      const safeHours = escapeHtml(loc.hours);
      const validatedPopupImg = safeImageUrl(loc.image);
      const popupAvatarHtml = validatedPopupImg
        ? `<img src="${escapeHtml(validatedPopupImg)}" alt="${safeName}" referrerpolicy="no-referrer" style="width:40px; height:40px; border-radius:9999px; object-fit:cover; border:2px solid ${badgeColor}; flex-shrink:0;" />`
        : `<div style="width:36px; height:36px; border-radius:9999px; background:${badgeColor}; color:#fff; display:flex; align-items:center; justify-content:center; font-family:'JetBrains Mono',monospace; font-size:10px; font-weight:700; flex-shrink:0;">${escapeHtml(loc.shortCode.slice(0, 3))}</div>`;

      const isDark = theme === 'dark';
      const titleText = isDark ? '#F1F5F9' : '#1E293B';
      const mutedText = isDark ? '#94A3B8' : '#475569';
      const primaryBg = isDark ? '#38BDF8' : '#1D4ED8';
      const primaryText = isDark ? '#0B1522' : '#FFFFFF';
      const secondaryBg = isDark ? '#24364D' : '#F1F5F9';
      const secondaryText = isDark ? '#F1F5F9' : '#172554';
      const secondaryBorder = isDark ? '#304158' : '#CBD5E1';
      const dividerColor = isDark ? '#304158' : '#E2E8F0';
      const editBg = isDark ? 'rgba(56, 189, 248, 0.14)' : '#EFF6FF';
      const editText = isDark ? '#38BDF8' : '#1D4ED8';
      const editBorder = isDark ? 'rgba(56, 189, 248, 0.35)' : '#93C5FD';
      const delBg = isDark ? 'rgba(244, 63, 94, 0.14)' : '#FEF2F2';
      const delText = isDark ? '#FB7185' : '#B91C1C';
      const delBorder = isDark ? 'rgba(244, 63, 94, 0.35)' : '#FCA5A5';

      const popupContainer = document.createElement('div');
      popupContainer.className = 'p-3.5 text-[#1E293B] dark:text-[#F1F5F9]';
      popupContainer.innerHTML = `
        <div style="display:flex; align-items:center; gap:10px; margin-bottom:7px;">
          ${popupAvatarHtml}
          <div style="min-width:0;">
            <div style="font-size: 11px; color: ${mutedText}; font-weight: 500;">${escapeHtml(meta.label)} · ${escapeHtml(loc.shortCode)}</div>
            <div style="font-family: 'Manrope', sans-serif; font-weight: 700; font-size: 14px; line-height: 1.25; color: ${titleText};">${safeName}</div>
          </div>
        </div>
        <div style="font-size: 12px; color: ${mutedText}; margin-bottom: 10px; line-height: 1.4;">${safeHours}</div>
        <div style="display: flex; gap: 6px;">
          <button type="button" data-action="nav" style="flex:1; background:${primaryBg}; color:${primaryText}; border:none; border-radius:8px; padding:6px 10px; font-size:12px; font-weight:600; cursor:pointer;">Navigate Here</button>
          <button type="button" data-action="details" style="background:${secondaryBg}; color:${secondaryText}; border:1px solid ${secondaryBorder}; border-radius:8px; padding:6px 10px; font-size:12px; font-weight:600; cursor:pointer;">Details</button>
        </div>
        ${
          isAdminMode
            ? `
        <div style="display: flex; gap: 6px; margin-top: 7px; padding-top: 7px; border-top: 1px solid ${dividerColor};">
          <button type="button" data-action="edit" style="flex:1; background:${editBg}; color:${editText}; border:1px solid ${editBorder}; border-radius:8px; padding:5px 8px; font-size:11px; font-weight:600; cursor:pointer;">Edit Marker</button>
          <button type="button" data-action="delete" style="background:${delBg}; color:${delText}; border:1px solid ${delBorder}; border-radius:8px; padding:5px 8px; font-size:11px; font-weight:600; cursor:pointer;">Delete</button>
        </div>
        <div style="font-size: 10px; color: ${mutedText}; margin-top: 5px;">Drag marker directly on map to reposition</div>
        `
            : ''
        }
      `;

      popupContainer.querySelector('[data-action="nav"]')?.addEventListener('click', (e) => {
        e.stopPropagation();
        onStartRouteTo(loc.id);
        marker.closePopup();
      });

      popupContainer.querySelector('[data-action="details"]')?.addEventListener('click', (e) => {
        e.stopPropagation();
        onSelectLocation(loc.id);
        marker.closePopup();
      });

      popupContainer.querySelector('[data-action="edit"]')?.addEventListener('click', (e) => {
        e.stopPropagation();
        onEditLocation(loc.id);
        marker.closePopup();
      });

      popupContainer.querySelector('[data-action="delete"]')?.addEventListener('click', (e) => {
        e.stopPropagation();
        onDeleteLocation(loc.id);
        marker.closePopup();
      });

      marker.bindPopup(popupContainer, { maxWidth: 265 });
      marker.on('click', () => {
        if (!isPlacingLocation) {
          onSelectLocation(loc.id);
        }
      });

      marker.addTo(layer);

      if (isSelected && !route && !isAdminMode) {
        marker.openPopup();
      }
    });
  }, [
    locations,
    selectedLocationId,
    route,
    isAdminMode,
    isPlacingLocation,
    onSelectLocation,
    onStartRouteTo,
    onMarkerDragEnd,
    onEditLocation,
    onDeleteLocation,
    theme,
  ]);

  const prevSelectedIdRef = useRef<string | null>(null);

  // Pan to newly selected location when selectedLocationId changes and no route is active
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedLocationId || route) {
      prevSelectedIdRef.current = selectedLocationId;
      return;
    }
    if (prevSelectedIdRef.current === selectedLocationId) return;
    prevSelectedIdRef.current = selectedLocationId;

    const loc = locations.find((l) => l.id === selectedLocationId);
    if (loc) {
      map.flyTo([loc.lat, loc.lng], Math.max(map.getZoom(), 18), {
        duration: 0.55,
      });
    }
  }, [selectedLocationId, locations, route]);

  // Draw active computed road-based route
  useEffect(() => {
    const layer = routeLayerRef.current;
    const map = mapRef.current;
    if (!layer || !map) return;
    layer.clearLayers();

    if (!route || route.coordinates.length < 2) return;

    const coreBlue = ROUTE_BLUE;
    const haloBlue = ROUTE_BLUE;

    const startPt = route.coordinates[0];
    const endPt = route.coordinates[route.coordinates.length - 1];

    // Bright blue evenly spaced dotted entrance connector if building pin sits slightly off the road
    if (route.startCoord) {
      const startOffset = L.latLng(route.startCoord).distanceTo(L.latLng(startPt));
      if (startOffset > 6 && startOffset < 220) {
        L.polyline([route.startCoord, startPt], {
          color: ROUTE_BLUE,
          weight: 8,
          opacity: 0.22,
          lineCap: 'round',
        }).addTo(layer);

        L.polyline([route.startCoord, startPt], {
          color: ROUTE_BLUE,
          weight: 4.5,
          opacity: 0.98,
          dashArray: '0.1 9',
          lineCap: 'round',
          lineJoin: 'round',
          className: 'campus-route-dots-animated',
        }).addTo(layer);
      }
    }

    if (route.endCoord) {
      const endOffset = L.latLng(route.endCoord).distanceTo(L.latLng(endPt));
      if (endOffset > 6 && endOffset < 220) {
        L.polyline([endPt, route.endCoord], {
          color: ROUTE_BLUE,
          weight: 8,
          opacity: 0.22,
          lineCap: 'round',
        }).addTo(layer);

        L.polyline([endPt, route.endCoord], {
          color: ROUTE_BLUE,
          weight: 4.5,
          opacity: 0.98,
          dashArray: '0.1 9',
          lineCap: 'round',
          lineJoin: 'round',
          className: 'campus-route-dots-animated',
        }).addTo(layer);
      }
    }

    // Outer blue glow halo along OSM road geometry
    L.polyline(route.coordinates, {
      color: haloBlue,
      weight: 10,
      opacity: 0.26,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(layer);

    // Core crisp animated blue route line following actual OSM roads & campus pathways
    const routeLine = L.polyline(route.coordinates, {
      color: coreBlue,
      weight: 5,
      opacity: 0.98,
      dashArray: route.accessibleMode ? '0.1 10' : '10 8',
      lineCap: 'round',
      lineJoin: 'round',
      className: route.accessibleMode ? 'campus-route-dots-animated' : 'campus-route-animated',
    }).addTo(layer);

    // Road-snapped Start & Destination nodes
    L.circleMarker(startPt, {
      radius: 7,
      fillColor: ROUTE_BLUE,
      color: '#FFFFFF',
      weight: 3,
      fillOpacity: 1,
    })
      .bindTooltip(`Start: ${route.startLabel}`, { permanent: false, direction: 'top' })
      .addTo(layer);

    L.circleMarker(endPt, {
      radius: 8,
      fillColor: coreBlue,
      color: '#FFFFFF',
      weight: 3,
      fillOpacity: 1,
    })
      .bindTooltip(`Destination: ${route.endLabel}`, { permanent: false, direction: 'top' })
      .addTo(layer);

    map.fitBounds(routeLine.getBounds(), {
      padding: [56, 56],
      maxZoom: 18,
    });
  }, [route]);

  // Draw live user GPS location marker
  useEffect(() => {
    const layer = userLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (!userCoords) return;

    if (userCoords.accuracy && userCoords.accuracy < 300) {
      L.circle([userCoords.lat, userCoords.lng], {
        radius: Math.min(userCoords.accuracy, 80),
        color: ROUTE_BLUE,
        weight: 1.5,
        fillColor: ROUTE_BLUE,
        fillOpacity: 0.16,
      }).addTo(layer);
    }

    L.circleMarker([userCoords.lat, userCoords.lng], {
      radius: 8,
      fillColor: ROUTE_BLUE,
      color: '#FFFFFF',
      weight: 3,
      fillOpacity: 1,
    })
      .bindTooltip('Your Current Location', { direction: 'top' })
      .addTo(layer);
  }, [userCoords]);

  return (
    <div className="relative h-full w-full">
      {!tilesLoaded && (
        <div className="absolute inset-0 z-10 flex flex-col justify-between p-6 bg-slate-100/95 dark:bg-[#101C2C]/95 backdrop-blur-xs">
          <div className="grid grid-cols-3 gap-4 flex-1 opacity-70">
            <div className="rounded-xl skeleton-shimmer" />
            <div className="rounded-xl skeleton-shimmer col-span-2" />
            <div className="rounded-xl skeleton-shimmer col-span-2" />
            <div className="rounded-xl skeleton-shimmer" />
          </div>
          <div className="mt-4 flex items-center justify-center">
            <div className="inline-flex items-center gap-2.5 rounded-xl border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#1B2B40] px-4 py-2.5 shadow-md">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-700 dark:border-[#38BDF8] border-t-transparent" />
              <span className="text-xs font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
                Loading OpenStreetMap campus tiles...
              </span>
            </div>
          </div>
        </div>
      )}
      <div
        ref={containerRef}
        className="h-full w-full"
        aria-label="AMC Engineering College Interactive Campus Map"
      />
    </div>
  );
};
