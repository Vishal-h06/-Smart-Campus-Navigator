import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import L from 'leaflet';
import {
  Accessibility,
  AlertCircle,
  ArrowUpDown,
  Clock,
  Compass,
  Crosshair,
  Edit3,
  Footprints,
  Globe2,
  Loader2,
  LocateFixed,
  MapPin,
  Minus,
  Move,
  Navigation,
  Plus,
  PlusCircle,
  RefreshCw,
  Route,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Waypoints,
  X,
} from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { CampusLocation, ComputedRoute, LocationCategory } from '../../types/campus';
import { CATEGORY_META } from '../../utils/categoryMeta';
import {
  fetchOsmWalkingRoute,
  formatDistance,
  haversineMeters,
  RouteEndpoint,
} from '../../utils/routing';
import { CampusLeafletMap } from './CampusLeafletMap';
import { FloorExplorer } from './FloorExplorer';
import {
  MapLocationEditorModal,
  MapLocationFormValues,
} from './MapLocationEditorModal';
import { LocationAvatar } from '../common/LocationAvatar';

const MAP_FILTER_TABS: Array<{ id: LocationCategory | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'academic', label: 'Academic' },
  { id: 'library', label: 'Library' },
  { id: 'laboratory', label: 'Labs' },
  { id: 'canteen', label: 'Canteen' },
  { id: 'auditorium', label: 'Auditorium' },
  { id: 'hostel', label: 'Hostels' },
  { id: 'gate', label: 'Gates' },
  { id: 'medical', label: 'Medical' },
  { id: 'utility', label: 'Utilities' },
];

export const MapStudio: React.FC = () => {
  const {
    campusInfo,
    locations,
    pathNodes,
    pathEdges,
    mapIntent,
    setMapIntent,
    searchCampus,
    recordSearch,
    addLocation,
    updateLocation,
    deleteLocation,
    showToast,
    setActiveSection,
    theme,
  } = useCampus();

  const mapRef = useRef<L.Map | null>(null);
  const [mapSearch, setMapSearch] = useState('');
  const [showPathways, setShowPathways] = useState(false);
  const [activeSideTab, setActiveSideTab] = useState<'route' | 'details' | 'manage'>('route');

  // Live OpenStreetMap Road-Based Route State
  const [computedRoute, setComputedRoute] = useState<ComputedRoute | null>(null);
  const [isRouting, setIsRouting] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [routeRetryNonce, setRouteRetryNonce] = useState(0);

  // Location Management (Simple Map Admin Mode)
  const [mapAdminMode, setMapAdminMode] = useState(false);
  const [placementMode, setPlacementMode] = useState<'none' | 'add' | 'reposition'>('none');
  const [editorState, setEditorState] = useState<{
    open: boolean;
    mode: 'add' | 'edit';
    location?: CampusLocation | null;
    coords?: { lat: number; lng: number } | null;
  }>({ open: false, mode: 'add', location: null, coords: null });
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Geolocation state
  const [userCoords, setUserCoords] = useState<{
    lat: number;
    lng: number;
    accuracy?: number;
    isOutsideCampus?: boolean;
  } | null>(null);
  const [locatingGps, setLocatingGps] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const visibleLocations = useMemo(() => {
    const q = mapSearch.trim().toLowerCase();
    return locations.filter((l) => {
      if (mapIntent.categoryFilter !== 'all' && l.category !== mapIntent.categoryFilter) {
        return false;
      }
      if (activeSideTab === 'manage' && q) {
        return (
          l.name.toLowerCase().includes(q) ||
          l.shortCode.toLowerCase().includes(q) ||
          l.category.toLowerCase().includes(q) ||
          l.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [locations, mapIntent.categoryFilter, mapSearch, activeSideTab]);

  const selectedLocation = useMemo(() => {
    return (
      locations.find((l) => l.id === mapIntent.selectedLocationId) ||
      locations[0] ||
      null
    );
  }, [locations, mapIntent.selectedLocationId]);

  const searchHits = useMemo(() => {
    return mapSearch.trim() ? searchCampus(mapSearch) : [];
  }, [mapSearch, searchCampus]);

  const handleRequestGps = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      return;
    }
    setLocatingGps(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const distFromCampus = haversineMeters(
          lat,
          lng,
          campusInfo.centerLat,
          campusInfo.centerLng
        );
        const isOutsideCampus = distFromCampus > 1500;
        setUserCoords({
          lat,
          lng,
          accuracy: pos.coords.accuracy,
          isOutsideCampus,
        });
        setLocatingGps(false);

        if (isOutsideCampus) {
          showToast(
            `Live GPS detected (${(distFromCampus / 1000).toFixed(1)} km from AMC campus). You can still simulate campus routes from Main Gate.`,
            'info'
          );
          mapRef.current?.flyTo([campusInfo.centerLat, campusInfo.centerLng], 17);
        } else {
          setMapIntent((prev) => ({ ...prev, startId: 'MY_LOCATION' }));
          mapRef.current?.flyTo([lat, lng], 18);
          showToast('Current campus location detected!', 'success');
        }
      },
      (err) => {
        setLocatingGps(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGpsError(
            'Location permission denied. Enable browser location access or pick a campus starting point (such as Main Gate).'
          );
        } else {
          setGpsError(
            'Unable to fetch GPS signal right now. Choose any campus gate or building as your starting point.'
          );
        }
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, [campusInfo.centerLat, campusInfo.centerLng, setMapIntent, showToast]);

  const routeEndpoints = useMemo(() => {
    if (!mapIntent.destinationId) return null;
    const endLoc = locations.find((l) => l.id === mapIntent.destinationId);
    if (!endLoc) return null;

    let startEndpoint: RouteEndpoint | null = null;

    if (mapIntent.startId === 'MY_LOCATION') {
      if (userCoords && !userCoords.isOutsideCampus) {
        startEndpoint = {
          label: 'My Current Location',
          lat: userCoords.lat,
          lng: userCoords.lng,
        };
      } else {
        const mainGate =
          locations.find((l) => l.isGate || l.category === 'gate') || locations[0];
        if (mainGate) {
          startEndpoint = {
            label: `${mainGate.name} (GPS fallback)`,
            lat: mainGate.lat,
            lng: mainGate.lng,
            locationId: mainGate.id,
          };
        }
      }
    } else {
      const startLoc = locations.find((l) => l.id === mapIntent.startId);
      if (startLoc) {
        startEndpoint = {
          label: startLoc.name,
          lat: startLoc.lat,
          lng: startLoc.lng,
          locationId: startLoc.id,
        };
      }
    }

    if (!startEndpoint) return null;

    return {
      start: startEndpoint,
      end: {
        label: endLoc.name,
        lat: endLoc.lat,
        lng: endLoc.lng,
        locationId: endLoc.id,
      } as RouteEndpoint,
    };
  }, [mapIntent.startId, mapIntent.destinationId, locations, userCoords]);

  useEffect(() => {
    if (!routeEndpoints) {
      setComputedRoute(null);
      setRouteError(null);
      setIsRouting(false);
      return;
    }

    const { start, end } = routeEndpoints;
    if (start.locationId && end.locationId && start.locationId === end.locationId) {
      setComputedRoute(null);
      setIsRouting(false);
      setRouteError(
        'Starting point and destination are the same location. Choose a different destination to calculate a walking route.'
      );
      return;
    }

    const controller = new AbortController();
    setIsRouting(true);
    setRouteError(null);

    fetchOsmWalkingRoute(start, end, {
      accessibleOnly: mapIntent.accessibleOnly,
      signal: controller.signal,
    })
      .then((result) => {
        if (controller.signal.aborted) return;
        if (result.ok) {
          setComputedRoute(result.route);
          setRouteError(null);
        } else {
          setComputedRoute(null);
          setRouteError(result.error);
        }
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setComputedRoute(null);
        setRouteError(
          'Unable to calculate a road-based walking route right now. Please check your connection and try again.'
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsRouting(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [routeEndpoints, mapIntent.accessibleOnly, routeRetryNonce]);

  const handleSelectLocation = useCallback(
    (locId: string) => {
      setMapIntent((prev) => ({
        ...prev,
        selectedLocationId: locId,
        highlightedRoom: undefined,
      }));
      setActiveSideTab('details');
    },
    [setMapIntent]
  );

  const handleStartRouteTo = useCallback(
    (locId: string) => {
      const defaultGate =
        locations.find((l) => l.isGate || l.category === 'gate') || locations[0];
      const alternateStart = locations.find((l) => l.id !== locId);
      setMapIntent((prev) => ({
        ...prev,
        selectedLocationId: locId,
        destinationId: locId,
        startId:
          prev.startId === locId
            ? alternateStart?.id || defaultGate?.id || ''
            : prev.startId || defaultGate?.id || '',
      }));
      setActiveSideTab('route');
    },
    [locations, setMapIntent]
  );

  const handleSwapEndpoints = () => {
    if (!mapIntent.destinationId || mapIntent.startId === 'MY_LOCATION') return;
    const defaultGate =
      locations.find((l) => l.isGate || l.category === 'gate') || locations[0];
    setMapIntent((prev) => ({
      ...prev,
      startId: prev.destinationId || defaultGate?.id || '',
      destinationId: prev.startId,
      selectedLocationId: prev.startId,
    }));
  };

  const handleClearRoute = () => {
    setMapIntent((prev) => ({
      ...prev,
      destinationId: null,
    }));
  };

  const handleZoomIn = () => mapRef.current?.zoomIn();
  const handleZoomOut = () => mapRef.current?.zoomOut();
  const handleRecenter = () => {
    mapRef.current?.flyTo([campusInfo.centerLat, campusInfo.centerLng], campusInfo.defaultZoom || 17, {
      duration: 0.5,
    });
  };

  const handleStepFocus = (coord: [number, number]) => {
    mapRef.current?.flyTo(coord, 19, { duration: 0.45 });
  };

  // Map Location Management Handlers
  const handleToggleAdminMode = () => {
    setMapAdminMode((prev) => {
      const next = !prev;
      if (!next) {
        setPlacementMode('none');
        setPendingDeleteId(null);
        if (activeSideTab === 'manage') {
          setActiveSideTab('route');
        }
        showToast('Map Admin Mode turned off.', 'info');
      } else {
        showToast('Admin Mode enabled: drag markers to move, or click Add Location.', 'info');
      }
      return next;
    });
  };

  const handleStartAddLocation = () => {
    if (!mapAdminMode) {
      setMapAdminMode(true);
    }
    setPendingDeleteId(null);
    setPlacementMode((prev) => (prev === 'add' ? 'none' : 'add'));
  };

  const handleMapClickToAdd = useCallback(
    (lat: number, lng: number) => {
      if (placementMode === 'reposition' && editorState.location) {
        setPlacementMode('none');
        setEditorState((prev) => ({
          ...prev,
          open: true,
          coords: { lat, lng },
        }));
        showToast(`New position selected (${lat.toFixed(5)}, ${lng.toFixed(5)}).`, 'info');
        return;
      }

      setPlacementMode('none');
      setEditorState({
        open: true,
        mode: 'add',
        location: null,
        coords: { lat, lng },
      });
    },
    [placementMode, editorState.location, showToast]
  );

  const handleMarkerDragEnd = useCallback(
    (locationId: string, lat: number, lng: number) => {
      const target = locations.find((l) => l.id === locationId);
      updateLocation(locationId, { lat, lng });
      if (target) {
        showToast(
          `Moved "${target.name}" to ${lat.toFixed(5)}, ${lng.toFixed(5)}.`,
          'success'
        );
      }
    },
    [locations, updateLocation, showToast]
  );

  const handleOpenEditLocation = useCallback(
    (locationId: string) => {
      const target = locations.find((l) => l.id === locationId);
      if (!target) return;
      setPlacementMode('none');
      setPendingDeleteId(null);
      setEditorState({
        open: true,
        mode: 'edit',
        location: target,
        coords: { lat: target.lat, lng: target.lng },
      });
    },
    [locations]
  );

  const handleRequestDeleteLocation = useCallback(
    (locationId: string) => {
      setPendingDeleteId(locationId);
      setMapIntent((prev) => ({ ...prev, selectedLocationId: locationId }));
    },
    [setMapIntent]
  );

  const handleConfirmDeleteLocation = useCallback(
    (locationId: string) => {
      deleteLocation(locationId);
      setPendingDeleteId(null);
      setEditorState((prev) =>
        prev.location?.id === locationId
          ? { open: false, mode: 'add', location: null, coords: null }
          : prev
      );
      const fallbackGate =
        locations.find((l) => l.id !== locationId && (l.isGate || l.category === 'gate')) ||
        locations.find((l) => l.id !== locationId);
      setMapIntent((prev) => ({
        ...prev,
        selectedLocationId:
          prev.selectedLocationId === locationId ? null : prev.selectedLocationId,
        destinationId: prev.destinationId === locationId ? null : prev.destinationId,
        startId: prev.startId === locationId ? fallbackGate?.id || '' : prev.startId,
      }));
    },
    [deleteLocation, locations, setMapIntent]
  );

  const handleSaveEditor = (values: MapLocationFormValues) => {
    if (editorState.mode === 'add') {
      const created = addLocation({
        name: values.name,
        shortCode: values.shortCode,
        category: values.category,
        markerColor: values.markerColor,
        image: values.image,
        lat: values.lat,
        lng: values.lng,
        description: values.description,
        hours: values.hours,
        accessible: values.hasRamp || values.hasElevator,
        accessibilityNotes: values.hasRamp
          ? 'Ramp access available.'
          : 'Standard building entrance.',
        hasRamp: values.hasRamp,
        hasElevator: values.hasElevator,
        isSample: false,
        floors: [
          {
            floorNumber: 0,
            label: 'Ground Floor',
            summary: 'Main Entrance',
            hasAccessibleWashroom: values.hasRamp,
            hasDrinkingWater: true,
            rooms: [],
          },
        ],
      });
      setMapIntent((prev) => ({
        ...prev,
        selectedLocationId: created.id,
        categoryFilter: 'all',
      }));
      setActiveSideTab('details');
      setEditorState({ open: false, mode: 'add', location: null, coords: null });
      return;
    }

    if (editorState.location) {
      updateLocation(editorState.location.id, {
        name: values.name,
        shortCode: values.shortCode,
        category: values.category,
        markerColor: values.markerColor,
        image: values.image,
        lat: values.lat,
        lng: values.lng,
        description: values.description,
        hours: values.hours,
        hasRamp: values.hasRamp,
        hasElevator: values.hasElevator,
        accessible: values.hasRamp || values.hasElevator,
        isSample: false,
      });
      setEditorState({ open: false, mode: 'add', location: null, coords: null });
    }
  };

  const pendingDeleteLocation = useMemo(
    () => (pendingDeleteId ? locations.find((l) => l.id === pendingDeleteId) || null : null),
    [pendingDeleteId, locations]
  );

  return (
    <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-6">
      {/* Studio Header Bar */}
      <div className="mb-5 flex flex-col gap-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172554] dark:text-[#F1F5F9]">
              Campus Map
            </h1>
            <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
              {campusInfo.collegeName} · {campusInfo.address}
            </p>
          </div>

          {/* Location Management Controls */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveSection('campus-3d');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-300 dark:border-[#818CF8]/40 bg-indigo-50 dark:bg-[#24364D] px-3.5 py-2 text-xs font-semibold text-indigo-800 dark:text-[#818CF8] hover:bg-indigo-100 dark:hover:bg-[#2C415C] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe2 className="h-3.5 w-3.5" />
              <span>3D Campus View</span>
            </button>

            <button
              type="button"
              onClick={handleStartAddLocation}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                placementMode === 'add'
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-blue-700 hover:bg-blue-800 dark:bg-[#38BDF8] dark:hover:bg-[#56CAF9] text-white dark:text-[#0B1522]'
              }`}
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>
                {placementMode === 'add' ? 'Click Map to Place...' : 'Add Location'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleAdminMode}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                mapAdminMode
                  ? 'border-blue-700 dark:border-[#38BDF8]/60 bg-blue-50 dark:bg-[#24364D] text-[#172554] dark:text-[#38BDF8]'
                  : 'border-slate-300 dark:border-[#304158] bg-white dark:bg-[#1B2B40] text-[#1E293B] dark:text-[#F1F5F9] hover:bg-slate-50 dark:hover:bg-[#24364D]'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{mapAdminMode ? 'Admin Mode: ON' : 'Admin Mode'}</span>
            </button>
          </div>
        </div>

        {/* Category Filter Strip */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#1B2B40] border border-slate-300 dark:border-[#304158]">
            {MAP_FILTER_TABS.map((tab) => {
              const active = mapIntent.categoryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() =>
                    setMapIntent((prev) => ({ ...prev, categoryFilter: tab.id }))
                  }
                  className={`relative px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-white dark:text-[#0B1522]'
                      : 'text-[#334155] dark:text-slate-300 hover:text-[#172554] hover:bg-white/70 dark:hover:text-[#F1F5F9] dark:hover:bg-[#24364D]/60'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="map-category-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-lg bg-blue-700 dark:bg-[#38BDF8] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

      </div>

      {/* Main Split Workspace: Left Controls & Directory Panel + Right Live Leaflet Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Navigation & Details Sidebar */}
        <aside className="lg:col-span-4 xl:col-span-4 flex flex-col rounded-2xl border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#1B2B40] shadow-xs dark:shadow-lg dark:shadow-black/20 overflow-hidden lg:h-[740px]">
          {/* Quick Search inside Map Studio */}
          <div className="p-4 border-b border-slate-200 dark:border-[#304158] space-y-3">
            <div className="relative">
              <Search className="h-4 w-4 text-[#64748B] dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={mapSearch}
                onChange={(e) => setMapSearch(e.target.value)}
                placeholder="Search buildings, rooms (e.g. CS-104), labs..."
                className="w-full rounded-xl border border-slate-300 dark:border-[#304158] bg-slate-50 dark:bg-[#101C2C] pl-9 pr-8 py-2.5 text-sm text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:focus:ring-[#38BDF8]/30 focus:border-blue-700 dark:focus:border-[#38BDF8] transition-colors"
              />
              {mapSearch && (
                <button
                  type="button"
                  onClick={() => setMapSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#172554] dark:text-slate-400 dark:hover:text-[#F1F5F9] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}

              {/* Live Search Dropdown */}
              <AnimatePresence>
                {searchHits.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute left-0 right-0 top-full mt-1.5 z-30 max-h-64 overflow-y-auto rounded-xl border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#1B2B40] midnight-glass shadow-xl divide-y divide-slate-200 dark:divide-[#304158]"
                  >
                  {searchHits.map((hit) => {
                    const hitLoc = locations.find((l) => l.id === hit.locationId);
                    return (
                      <div
                        key={hit.id}
                        className="p-2.5 flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-[#24364D]/70 transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            recordSearch(hit);
                            setMapIntent((prev) => ({
                              ...prev,
                              selectedLocationId: hit.locationId,
                              highlightedRoom: hit.roomNumber,
                              categoryFilter: 'all',
                            }));
                            setActiveSideTab('details');
                            setMapSearch('');
                          }}
                          className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                        >
                          {hitLoc && <LocationAvatar location={hitLoc} size="sm" />}
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium text-[#1E293B] dark:text-[#F1F5F9] truncate">
                              {hit.title}
                            </div>
                            <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                              {hit.subtitle}
                            </div>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            recordSearch(hit);
                            handleStartRouteTo(hit.locationId);
                            setMapSearch('');
                          }}
                          className="px-2.5 py-1 text-xs font-semibold text-blue-700 dark:text-[#38BDF8] hover:bg-blue-50 dark:hover:bg-[#38BDF8]/15 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Route
                        </button>
                      </div>
                    );
                  })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Panel Mode Switcher */}
            <div
              className={`grid gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#101C2C] border border-slate-200 dark:border-[#304158]/70 ${
                mapAdminMode ? 'grid-cols-3' : 'grid-cols-2'
              }`}
            >
              <button
                type="button"
                onClick={() => setActiveSideTab('route')}
                className={`relative flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                  activeSideTab === 'route'
                    ? 'text-[#172554] dark:text-[#38BDF8]'
                    : 'text-[#475569] dark:text-slate-400 hover:text-[#172554] dark:hover:text-[#F1F5F9]'
                }`}
              >
                {activeSideTab === 'route' && (
                  <motion.span
                    layoutId="map-side-tab-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-lg bg-white dark:bg-[#24364D] shadow-xs"
                  />
                )}
                <Route className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">Route</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveSideTab('details')}
                className={`relative flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                  activeSideTab === 'details'
                    ? 'text-[#172554] dark:text-[#38BDF8]'
                    : 'text-[#475569] dark:text-slate-400 hover:text-[#172554] dark:hover:text-[#F1F5F9]'
                }`}
              >
                {activeSideTab === 'details' && (
                  <motion.span
                    layoutId="map-side-tab-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-lg bg-white dark:bg-[#24364D] shadow-xs"
                  />
                )}
                <MapPin className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">Floors</span>
              </button>
              {mapAdminMode && (
                <button
                  type="button"
                  onClick={() => setActiveSideTab('manage')}
                  className={`relative flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                    activeSideTab === 'manage'
                      ? 'text-[#172554] dark:text-[#38BDF8]'
                      : 'text-[#475569] dark:text-slate-400 hover:text-[#172554] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  {activeSideTab === 'manage' && (
                    <motion.span
                      layoutId="map-side-tab-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-lg bg-white dark:bg-[#24364D] shadow-xs"
                    />
                  )}
                  <Edit3 className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">Manage</span>
                </button>
              )}
            </div>
          </div>

          {/* Scrollable Panel Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            <AnimatePresence mode="wait">
            <motion.div
              key={`${activeSideTab}-${activeSideTab === 'details' ? selectedLocation?.id || 'none' : activeSideTab}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-5"
            >
            {activeSideTab === 'route' ? (
              <>
                {/* Route Start / Destination Selectors */}
                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="route-start"
                      className="block text-xs font-semibold text-[#1E293B] dark:text-slate-300 mb-1"
                    >
                      Starting Point
                    </label>
                    <select
                      id="route-start"
                      value={mapIntent.startId}
                      onChange={(e) =>
                        setMapIntent((prev) => ({ ...prev, startId: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:focus:ring-[#38BDF8]/30 focus:border-blue-700 dark:focus:border-[#38BDF8]"
                    >
                      <option value="MY_LOCATION">
                        {userCoords
                          ? userCoords.isOutsideCampus
                            ? 'My GPS (Off-Campus — uses Main Gate)'
                            : 'My Current Campus Location (GPS)'
                          : 'My Current Location (Enable GPS)'}
                      </option>
                      {locations.map((loc) => (
                        <option key={loc.id} value={loc.id}>
                          {loc.name} ({loc.shortCode})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={handleSwapEndpoints}
                      disabled={!mapIntent.destinationId || mapIntent.startId === 'MY_LOCATION'}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-[#38BDF8] hover:underline disabled:opacity-45 disabled:no-underline cursor-pointer"
                    >
                      <ArrowUpDown className="h-3.5 w-3.5" />
                      <span>Swap start & destination</span>
                    </button>
                    {mapIntent.destinationId && (
                      <button
                        type="button"
                        onClick={handleClearRoute}
                        className="text-xs font-medium text-[#64748B] dark:text-slate-400 hover:text-[#172554] dark:hover:text-[#F1F5F9] cursor-pointer"
                      >
                        Clear route
                      </button>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="route-destination"
                      className="block text-xs font-semibold text-[#1E293B] dark:text-slate-300 mb-1"
                    >
                      Destination
                    </label>
                    <select
                      id="route-destination"
                      value={mapIntent.destinationId || ''}
                      onChange={(e) =>
                        setMapIntent((prev) => ({
                          ...prev,
                          destinationId: e.target.value || null,
                          selectedLocationId: e.target.value || prev.selectedLocationId,
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:focus:ring-[#38BDF8]/30 focus:border-blue-700 dark:focus:border-[#38BDF8]"
                    >
                      <option value="">Select a destination...</option>
                      {locations.map((loc) => (
                        <option key={loc.id} value={loc.id}>
                          {loc.name} ({loc.shortCode})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Accessible Route Toggle */}
                  <label className="flex items-start gap-3 rounded-xl border border-slate-300 dark:border-[#304158] bg-slate-50 dark:bg-[#101C2C]/70 p-3 cursor-pointer hover:border-slate-400 dark:hover:border-[#38BDF8]/40 transition-colors">
                    <input
                      type="checkbox"
                      checked={mapIntent.accessibleOnly}
                      onChange={(e) =>
                        setMapIntent((prev) => ({
                          ...prev,
                          accessibleOnly: e.target.checked,
                        }))
                      }
                      className="mt-0.5 h-4 w-4 rounded border-slate-400 dark:border-[#304158] text-blue-700 accent-blue-700 dark:accent-[#38BDF8] focus:ring-blue-600"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-sm font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
                        <Accessibility className="h-4 w-4 text-blue-700 dark:text-[#38BDF8] shrink-0" />
                        <span>Accessible Step-Free Route</span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#475569] dark:text-slate-400">
                        Avoids outdoor stairs (such as Library & Workshop steps) and routes via paved ramps.
                      </p>
                    </div>
                  </label>

                  {/* Quick Emergency Route Button */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleRequestGps}
                      disabled={locatingGps}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#24364D] px-3 py-2 text-xs font-semibold text-[#1E293B] dark:text-[#F1F5F9] hover:bg-slate-50 dark:hover:bg-[#2C415C] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-55"
                    >
                      <LocateFixed className={`h-3.5 w-3.5 text-blue-700 dark:text-[#38BDF8] ${locatingGps ? 'animate-spin' : ''}`} />
                      <span>{locatingGps ? 'Locating...' : 'Use My Location'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartRouteTo('loc-medical')}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-300 dark:border-red-900/70 bg-red-50 dark:bg-red-950/40 px-3 py-2 text-xs font-semibold text-red-800 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-950/70 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" />
                      <span>Medical Centre</span>
                    </button>
                  </div>

                  {gpsError && (
                    <div className="flex items-start gap-2 rounded-lg border border-amber-300 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/40 p-2.5 text-xs text-amber-900 dark:text-amber-200">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{gpsError}</span>
                    </div>
                  )}
                </div>

                {/* Computed Route Summary, Shimmer Loading Skeleton, Error State & Turn-by-Turn */}
                {isRouting ? (
                  <div className="pt-4 border-t border-slate-200 dark:border-[#304158] space-y-3" aria-busy="true">
                    <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-[#38BDF8]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
                      <span>Calculating OpenStreetMap walking route...</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 dark:border-[#304158] bg-slate-50/70 dark:bg-[#101C2C]/70 p-3">
                      <div className="space-y-2">
                        <div className="h-3 w-20 rounded skeleton-shimmer" />
                        <div className="h-6 w-24 rounded-md skeleton-shimmer" />
                      </div>
                      <div className="space-y-2">
                        <div className="h-3 w-20 rounded skeleton-shimmer" />
                        <div className="h-6 w-20 rounded-md skeleton-shimmer" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      {[0, 1, 2].map((idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-3 rounded-xl border border-slate-200/80 dark:border-[#304158]/80 bg-white dark:bg-[#24364D]/35 p-2.5"
                        >
                          <div className="h-5 w-5 rounded-md skeleton-shimmer shrink-0" />
                          <div className="flex-1 space-y-1.5">
                            <div className="h-3.5 w-3/4 rounded skeleton-shimmer" />
                            <div className="h-2.5 w-1/2 rounded skeleton-shimmer" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : routeError ? (
                  <div className="pt-4 border-t border-slate-200 dark:border-[#304158]">
                    <div className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 p-4 space-y-3">
                      <div className="flex items-start gap-2.5">
                        <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-red-800 dark:text-red-300">
                            No Walking Route Available
                          </p>
                          <p className="mt-1 text-xs text-red-700 dark:text-red-300/90 leading-relaxed">
                            {routeError}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setRouteRetryNonce((n) => n + 1)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 dark:border-red-800 bg-white dark:bg-[#24364D] px-3 py-1.5 text-xs font-semibold text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/60 transition-colors cursor-pointer"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>Retry Route</span>
                      </button>
                    </div>
                  </div>
                ) : computedRoute ? (
                  <div className="space-y-4 pt-3 border-t border-slate-200 dark:border-[#304158]">
                    {/* Metrics strip */}
                    <div className="grid grid-cols-2 gap-3 rounded-xl bg-blue-50/80 dark:bg-[#24364D]/70 border border-blue-200 dark:border-[#304158] p-3.5">
                      <div>
                        <div className="text-xs font-medium text-[#475569] dark:text-slate-300">
                          Walking Distance
                        </div>
                        <div className="mt-1 flex items-baseline gap-1.5 font-mono text-xl font-bold tabular-nums text-[#172554] dark:text-[#38BDF8]">
                          <Footprints className="h-4 w-4 shrink-0 text-blue-700 dark:text-[#38BDF8]" />
                          <span>{formatDistance(computedRoute.totalDistanceMeters)}</span>
                        </div>
                      </div>
                      <div>
                        <div className="text-xs font-medium text-[#475569] dark:text-slate-300">
                          Est. Travel Time
                        </div>
                        <div className="mt-1 flex items-baseline gap-1.5 font-mono text-xl font-bold tabular-nums text-[#172554] dark:text-[#F1F5F9]">
                          <Clock className="h-4 w-4 text-blue-700 dark:text-[#818CF8] shrink-0" />
                          <span>{computedRoute.estimatedMinutes} min</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-[#475569] dark:text-slate-400">
                      <span>
                        {computedRoute.accessibleMode
                          ? 'Step-Free Road Route (OSM)'
                          : 'Road & Pathway Route (OSM)'}
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-[#1E293B] dark:text-[#818CF8]">
                        {computedRoute.steps.length} steps
                      </span>
                    </div>

                    {/* Turn-by-Turn Instructions */}
                    <ol className="space-y-2">
                      {computedRoute.steps.map((step) => (
                        <li key={step.index}>
                          <button
                            type="button"
                            onClick={() => handleStepFocus(step.coordinate)}
                            className="w-full text-left flex items-start gap-3 rounded-xl border border-slate-200 dark:border-[#304158] bg-white dark:bg-[#101C2C]/45 p-2.5 hover:bg-slate-50 dark:hover:bg-[#24364D]/75 transition-colors cursor-pointer"
                          >
                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-blue-700 dark:bg-[#38BDF8] text-[11px] font-mono font-bold text-white dark:text-[#0B1522] tabular-nums">
                              {step.index}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-medium text-[#1E293B] dark:text-[#F1F5F9] leading-snug">
                                {step.instruction}
                              </p>
                              <div className="mt-1 flex items-center gap-2 text-[11px] text-[#64748B] dark:text-slate-400">
                                <span>{step.pathName}</span>
                                {step.distanceMeters > 0 && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-mono tabular-nums text-[#475569] dark:text-slate-300">
                                      {formatDistance(step.distanceMeters)}
                                    </span>
                                  </>
                                )}
                                {!step.accessible && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="text-amber-800 dark:text-amber-400 font-medium">
                                      Steps
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </button>
                        </li>
                      ))}
                    </ol>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-300 dark:border-[#304158] bg-slate-50/70 dark:bg-[#101C2C]/40 p-4 text-center space-y-2.5">
                    <Compass className="h-6 w-6 text-blue-700 dark:text-[#38BDF8] mx-auto" />
                    <p className="text-sm font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
                      Ready to plan your walk
                    </p>
                    <p className="text-xs text-[#475569] dark:text-slate-400 leading-relaxed">
                      Pick a destination above or click any campus marker on the map to get shortest walking distance, travel time, and turn-by-turn directions.
                    </p>
                    <div className="pt-1 flex flex-wrap justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleStartRouteTo('loc-library')}
                        className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-transparent bg-white dark:bg-[#24364D] text-[#1E293B] dark:text-[#F1F5F9] hover:bg-blue-50 dark:hover:bg-[#2C415C] hover:text-blue-700 dark:hover:text-[#38BDF8] transition-colors cursor-pointer"
                      >
                        Main Gate → Library
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStartRouteTo('loc-cse')}
                        className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-transparent bg-white dark:bg-[#24364D] text-[#1E293B] dark:text-[#F1F5F9] hover:bg-blue-50 dark:hover:bg-[#2C415C] hover:text-blue-700 dark:hover:text-[#38BDF8] transition-colors cursor-pointer"
                      >
                        Main Gate → CSE Block
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : activeSideTab === 'manage' && mapAdminMode ? (
              /* Admin Mode: Manage All Locations List */
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-[#172554] dark:text-[#F1F5F9]">
                      Manage Markers ({visibleLocations.length})
                    </h2>
                    <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                      Drag markers on the map or edit/delete below
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleStartAddLocation}
                    className="inline-flex items-center gap-1 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-[#38BDF8] dark:hover:bg-[#56CAF9] px-2.5 py-1.5 text-xs font-semibold text-white dark:text-[#0B1522] cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add</span>
                  </button>
                </div>

                {visibleLocations.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300 dark:border-[#304158] p-5 text-center text-xs text-[#475569] dark:text-slate-400">
                    No markers match the current search or category filter.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200 dark:divide-[#304158] rounded-xl border border-slate-200 dark:border-[#304158] dark:bg-[#101C2C]/45 overflow-hidden">
                    {visibleLocations.map((loc) => (
                      <div
                        key={loc.id}
                        className="p-2.5 flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-[#24364D]/65 transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setMapIntent((prev) => ({ ...prev, selectedLocationId: loc.id }));
                            mapRef.current?.flyTo([loc.lat, loc.lng], 18, { duration: 0.45 });
                          }}
                          className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <LocationAvatar location={loc} size="sm" />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[#1E293B] dark:text-[#F1F5F9] truncate">
                              {loc.name}
                            </div>
                            <div className="text-[11px] text-[#64748B] dark:text-slate-400 truncate">
                              {CATEGORY_META[loc.category].label}
                            </div>
                          </div>
                        </button>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleOpenEditLocation(loc.id)}
                            title={`Edit ${loc.name}`}
                            className="p-1.5 rounded-md text-[#475569] dark:text-slate-400 hover:text-blue-700 dark:hover:text-[#38BDF8] hover:bg-blue-50 dark:hover:bg-[#38BDF8]/15 cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRequestDeleteLocation(loc.id)}
                            title={`Delete ${loc.name}`}
                            className="p-1.5 rounded-md text-[#475569] dark:text-slate-400 hover:text-red-700 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/60 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : selectedLocation ? (
              /* Building & Floor Explorer Tab */
              <div className="space-y-4">
                {selectedLocation.image && (
                  <div className="relative rounded-xl overflow-hidden border border-slate-300 dark:border-[#304158] aspect-[16/10] bg-[#101C2C]">
                    <img
                      src={selectedLocation.image}
                      alt={selectedLocation.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-center"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#101C2C]/75 to-transparent" />
                  </div>
                )}
                <div>
                  <div className="flex items-start gap-3">
                    <LocationAvatar location={selectedLocation} size="md" className="mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs text-[#64748B] dark:text-slate-400">
                        <span>{CATEGORY_META[selectedLocation.category].label}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono font-semibold tabular-nums text-blue-700 dark:text-[#818CF8]">
                          {selectedLocation.shortCode}
                        </span>
                        {selectedLocation.isSample && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Sample Campus Pin</span>
                          </>
                        )}
                      </div>
                      <h2 className="mt-0.5 text-xl font-bold text-[#172554] dark:text-[#F1F5F9] leading-tight">
                        {selectedLocation.name}
                      </h2>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                    {selectedLocation.description}
                  </p>
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStartRouteTo(selectedLocation.id)}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-[#38BDF8] dark:hover:bg-[#56CAF9] px-4 py-2.5 text-sm font-semibold text-white dark:text-[#0B1522] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Navigation className="h-4 w-4" />
                    <span>Navigate Here</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMapIntent((prev) => ({
                        ...prev,
                        startId: selectedLocation.id,
                      }));
                      setActiveSideTab('route');
                      showToast(`Set ${selectedLocation.name} as starting point.`, 'info');
                    }}
                    className="rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#24364D] px-3 py-2.5 text-xs font-semibold text-[#1E293B] dark:text-[#F1F5F9] hover:bg-slate-50 dark:hover:bg-[#2C415C] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Set as Start
                  </button>
                </div>

                {/* Admin Edit & Delete controls when Admin Mode is ON */}
                {mapAdminMode && (
                  <div className="flex items-center gap-2 rounded-xl border border-blue-200 dark:border-[#38BDF8]/30 bg-blue-50/70 dark:bg-[#24364D]/60 p-2.5">
                    <button
                      type="button"
                      onClick={() => handleOpenEditLocation(selectedLocation.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-white dark:bg-[#1B2B40] border border-blue-300 dark:border-[#304158] px-3 py-1.5 text-xs font-semibold text-[#172554] dark:text-[#38BDF8] hover:bg-blue-50 dark:hover:bg-[#2C415C] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit Marker</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRequestDeleteLocation(selectedLocation.id)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-white dark:bg-[#1B2B40] border border-red-300 dark:border-red-900/70 px-3 py-1.5 text-xs font-semibold text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                )}

                {/* Operational & Accessibility Info */}
                <div className="space-y-2 rounded-xl border border-slate-200 dark:border-[#304158] bg-slate-50/70 dark:bg-[#101C2C]/60 p-3.5 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[#64748B] dark:text-slate-400">Hours</span>
                    <span className="font-medium text-[#1E293B] dark:text-[#F1F5F9] text-right">
                      {selectedLocation.hours}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[#64748B] dark:text-slate-400">Coordinates</span>
                    <span className="font-mono tabular-nums text-[#334155] dark:text-slate-200">
                      {selectedLocation.lat.toFixed(5)}, {selectedLocation.lng.toFixed(5)}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[#64748B] dark:text-slate-400">Accessibility</span>
                    <span className="font-semibold text-blue-700 dark:text-[#38BDF8] text-right">
                      {selectedLocation.hasRamp ? 'Ramp' : 'Standard'}
                      {selectedLocation.hasElevator ? ' · Elevator' : ''}
                    </span>
                  </div>
                  <p className="pt-2 border-t border-slate-200 dark:border-[#304158] text-[#475569] dark:text-slate-300">
                    {selectedLocation.accessibilityNotes}
                  </p>
                </div>

                {/* Floor-Wise Building Navigation */}
                <FloorExplorer
                  location={selectedLocation}
                  highlightedRoom={mapIntent.highlightedRoom}
                />
              </div>
            ) : null}
            </motion.div>
            </AnimatePresence>
          </div>
        </aside>

        {/* Right Interactive OpenStreetMap Canvas */}
        <div className="lg:col-span-8 xl:col-span-8 relative rounded-2xl border border-slate-300 dark:border-[#304158] bg-slate-100 dark:bg-[#1B2B40] shadow-xs dark:shadow-lg dark:shadow-black/20 overflow-hidden h-[520px] sm:h-[600px] lg:h-[740px]">
          <CampusLeafletMap
            campusInfo={campusInfo}
            locations={visibleLocations}
            pathNodes={pathNodes}
            pathEdges={pathEdges}
            selectedLocationId={mapIntent.selectedLocationId}
            route={computedRoute}
            userCoords={userCoords}
            showPathways={showPathways}
            accessibleOnly={mapIntent.accessibleOnly}
            isAdminMode={mapAdminMode}
            isPlacingLocation={placementMode !== 'none'}
            theme={theme}
            onSelectLocation={handleSelectLocation}
            onStartRouteTo={handleStartRouteTo}
            onMapClickToAdd={handleMapClickToAdd}
            onMarkerDragEnd={handleMarkerDragEnd}
            onEditLocation={handleOpenEditLocation}
            onDeleteLocation={handleRequestDeleteLocation}
            mapRefExternal={mapRef}
          />

          {/* Floating Admin / Placement / Delete Confirmation Banner (Top-Left) */}
          <AnimatePresence mode="wait">
          {placementMode !== 'none' ? (
            <motion.div
              key="placement-banner"
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-4 left-4 right-16 sm:right-auto z-[450] flex items-center gap-3 rounded-xl border border-emerald-500 bg-emerald-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-lg"
            >
              <Crosshair className="h-4 w-4 shrink-0" />
              <span>
                {placementMode === 'add'
                  ? 'Click anywhere on the map to place your new location marker'
                  : 'Click anywhere on the map to pick a new position'}
              </span>
              <button
                type="button"
                onClick={() => {
                  const wasReposition = placementMode === 'reposition';
                  setPlacementMode('none');
                  if (wasReposition && editorState.location) {
                    setEditorState((prev) => ({ ...prev, open: true }));
                  }
                }}
                className="ml-1 rounded-md bg-white/20 hover:bg-white/30 px-2 py-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap"
              >
                Cancel
              </button>
            </motion.div>
          ) : pendingDeleteLocation ? (
            <motion.div
              key="delete-banner"
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-4 left-4 right-16 sm:right-auto z-[450] flex flex-wrap items-center gap-2.5 rounded-xl border border-red-300 dark:border-red-800/80 bg-white/95 dark:bg-[#1B2B40]/92 midnight-glass px-3.5 py-2.5 text-xs text-[#1E293B] dark:text-[#F1F5F9] shadow-lg"
            >
              <Trash2 className="h-4 w-4 text-red-600 dark:text-red-400 shrink-0" />
              <span>
                Delete <strong>{pendingDeleteLocation.name}</strong>?
              </span>
              <button
                type="button"
                onClick={() => void handleConfirmDeleteLocation(pendingDeleteLocation.id)}
                className="rounded-md bg-red-600 hover:bg-red-700 px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
              >
                Confirm Delete
              </button>
              <button
                type="button"
                onClick={() => setPendingDeleteId(null)}
                className="rounded-md border border-slate-300 dark:border-[#304158] bg-white dark:bg-transparent px-2 py-1 text-[11px] font-medium text-[#334155] dark:text-slate-300 hover:bg-slate-50 hover:dark:bg-[#24364D] cursor-pointer"
              >
                Cancel
              </button>
            </motion.div>
          ) : mapAdminMode ? (
            <motion.div
              key="admin-banner"
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-4 left-4 right-16 sm:right-auto z-[450] flex items-center gap-2 rounded-xl border border-blue-300 dark:border-[#38BDF8]/40 bg-white/95 dark:bg-[#1B2B40]/90 midnight-glass px-3.5 py-2 text-xs text-[#1E293B] dark:text-[#F1F5F9] shadow-md"
            >
              <Move className="h-3.5 w-3.5 text-blue-700 dark:text-[#38BDF8] shrink-0" />
              <span>
                <strong>Admin Mode:</strong> Drag markers to move · Click any marker to edit or delete
              </span>
            </motion.div>
          ) : null}
          </AnimatePresence>

          {/* Floating Map Controls (Top-Right) */}
          <div className="absolute top-4 right-4 z-[400] flex flex-col gap-2">
            <div className="flex flex-col rounded-xl border border-slate-300 dark:border-[#304158] bg-white/95 dark:bg-[#1B2B40]/90 midnight-glass shadow-lg overflow-hidden">
              <button
                type="button"
                onClick={handleZoomIn}
                title="Zoom in"
                aria-label="Zoom in"
                className="p-2.5 text-[#172554] dark:text-[#F1F5F9] hover:bg-slate-100 dark:hover:bg-[#24364D] border-b border-slate-200 dark:border-[#304158] transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleZoomOut}
                title="Zoom out"
                aria-label="Zoom out"
                className="p-2.5 text-[#172554] dark:text-[#F1F5F9] hover:bg-slate-100 dark:hover:bg-[#24364D] transition-colors cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleRecenter}
              title="Recenter on AMC Campus"
              aria-label="Recenter on AMC Campus"
              className="p-2.5 rounded-xl border border-slate-300 dark:border-[#304158] bg-white/95 dark:bg-[#1B2B40]/90 midnight-glass text-[#172554] dark:text-[#F1F5F9] hover:bg-slate-100 dark:hover:bg-[#24364D] transition-colors shadow-lg cursor-pointer"
            >
              <Crosshair className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleRequestGps}
              title="Show my current location"
              aria-label="Show my current location"
              className="p-2.5 rounded-xl border border-slate-300 dark:border-[#304158] bg-white/95 dark:bg-[#1B2B40]/90 midnight-glass text-blue-700 dark:text-[#38BDF8] hover:bg-blue-50 dark:hover:bg-[#24364D] transition-colors shadow-lg cursor-pointer"
            >
              <LocateFixed className={`h-4 w-4 ${locatingGps ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => setShowPathways((prev) => !prev)}
              title="Toggle campus walkway overlay"
              aria-label="Toggle campus walkway overlay"
              className={`p-2.5 rounded-xl border shadow-lg transition-colors cursor-pointer ${
                showPathways
                  ? 'border-blue-700 dark:border-[#38BDF8] bg-blue-700 dark:bg-[#38BDF8] text-white dark:text-[#0B1522]'
                  : 'border-slate-300 dark:border-[#304158] bg-white/95 dark:bg-[#1B2B40]/90 midnight-glass text-[#172554] dark:text-[#F1F5F9] hover:bg-slate-100 dark:hover:bg-[#24364D]'
              }`}
            >
              <Waypoints className="h-4 w-4" />
            </button>
          </div>

          {/* Map Legend Overlay (Bottom-Left) */}
          <div className="hidden sm:flex absolute bottom-4 left-4 z-[400] items-center gap-4 rounded-xl border border-slate-300 dark:border-[#304158] bg-white/95 dark:bg-[#1B2B40]/90 midnight-glass px-3.5 py-2 text-xs font-medium text-[#334155] dark:text-slate-200 shadow-lg">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-blue-700 dark:bg-[#38BDF8]" />
              Academic
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-sky-700 dark:bg-[#818CF8]" />
              Library / Utility
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-amber-600" />
              Canteen
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-red-600" />
              Medical
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-teal-600" />
              Hostels
            </span>
          </div>
        </div>
      </div>

      {/* Add / Edit Location Modal */}
      {editorState.open && (
        <MapLocationEditorModal
          mode={editorState.mode}
          initialLocation={editorState.location}
          initialCoords={editorState.coords}
          onClose={() =>
            setEditorState({ open: false, mode: 'add', location: null, coords: null })
          }
          onSave={handleSaveEditor}
          onDelete={
            editorState.mode === 'edit' && editorState.location
              ? handleConfirmDeleteLocation
              : undefined
          }
          onPickCoordsOnMap={
            editorState.mode === 'edit'
              ? () => {
                  setEditorState((prev) => ({ ...prev, open: false }));
                  setPlacementMode('reposition');
                }
              : undefined
          }
        />
      )}
    </section>
  );
};
