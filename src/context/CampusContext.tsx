import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  INITIAL_CAMPUS_INFO,
  INITIAL_DEPARTMENTS,
  INITIAL_FACILITIES,
  INITIAL_FEEDBACK,
  INITIAL_LOCATIONS,
  INITIAL_PATH_EDGES,
  INITIAL_PATH_NODES,
} from '../data/sampleCampusData';
import {
  AdminSession,
  AppSection,
  BuildingFloor,
  CampusFacility,
  CampusInfo,
  CampusLocation,
  CampusRoom,
  Department,
  FeedbackEntry,
  LocationCategory,
  PathEdge,
  PathNode,
  RecentSearchItem,
  SearchHit,
} from '../types/campus';
import {
  fetchServerCampusState,
  readStateFromIndexedDb,
  saveServerCampusState,
  SYNC_CHANNEL_NAME,
  writeStateToIndexedDb,
} from '../utils/campusPersistence';
import { findNearestNode } from '../utils/routing';

const STORAGE_KEY = 'amc_campus_nav_data_v1';
const STORAGE_META_KEY = 'amc_campus_nav_meta_v1';
const THEME_KEY = 'amc_campus_nav_theme_v2';
const ADMIN_SESSION_KEY = 'amc_campus_nav_admin_v1';

interface PersistedState {
  campusInfo: CampusInfo;
  locations: CampusLocation[];
  departments: Department[];
  facilities: CampusFacility[];
  pathNodes: PathNode[];
  pathEdges: PathEdge[];
  feedback: FeedbackEntry[];
  recentSearches: RecentSearchItem[];
}

interface ToastMessage {
  id: number;
  text: string;
  tone: 'info' | 'success' | 'error';
}

interface MapNavigationIntent {
  selectedLocationId: string | null;
  destinationId: string | null;
  startId: string; // 'MY_LOCATION' or locationId
  categoryFilter: LocationCategory | 'all';
  accessibleOnly: boolean;
  highlightedRoom?: string;
}

interface CampusContextValue {
  // Navigation & UI
  activeSection: AppSection;
  setActiveSection: (section: AppSection) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  toast: ToastMessage | null;
  showToast: (text: string, tone?: 'info' | 'success' | 'error') => void;
  dismissToast: () => void;

  // Data
  campusInfo: CampusInfo;
  locations: CampusLocation[];
  departments: Department[];
  facilities: CampusFacility[];
  pathNodes: PathNode[];
  pathEdges: PathEdge[];
  feedback: FeedbackEntry[];
  recentSearches: RecentSearchItem[];
  frequentlyVisited: CampusLocation[];

  // Map focus & routing intent
  mapIntent: MapNavigationIntent;
  setMapIntent: React.Dispatch<React.SetStateAction<MapNavigationIntent>>;
  openOnMap: (
    locationId: string,
    opts?: { startRouting?: boolean; roomNumber?: string; accessibleOnly?: boolean }
  ) => void;
  openCategoryOnMap: (category: LocationCategory) => void;

  // Search
  searchCampus: (query: string) => SearchHit[];
  recordSearch: (hit: SearchHit) => void;
  clearRecentSearches: () => void;

  // Admin Auth
  adminSession: AdminSession | null;
  loginAdmin: (username: string, password: string) => { ok: boolean; error?: string };
  logoutAdmin: () => void;

  // CRUD — Locations, Floors & Rooms
  addLocation: (loc: Omit<CampusLocation, 'id' | 'visitCount'>) => CampusLocation;
  updateLocation: (id: string, patch: Partial<CampusLocation>) => void;
  deleteLocation: (id: string) => void;
  addFloorToLocation: (locationId: string, floor: BuildingFloor) => void;
  deleteFloorFromLocation: (locationId: string, floorNumber: number) => void;
  addRoomToFloor: (
    locationId: string,
    floorNumber: number,
    room: Omit<CampusRoom, 'id'>
  ) => void;
  deleteRoomFromFloor: (locationId: string, floorNumber: number, roomId: string) => void;

  // CRUD — Departments
  addDepartment: (dept: Omit<Department, 'id'>) => void;
  updateDepartment: (id: string, patch: Partial<Department>) => void;
  deleteDepartment: (id: string) => void;

  // CRUD — Facilities
  addFacility: (fac: Omit<CampusFacility, 'id'>) => void;
  updateFacility: (id: string, patch: Partial<CampusFacility>) => void;
  deleteFacility: (id: string) => void;

  // Campus Info & Pathways
  updateCampusInfo: (patch: Partial<CampusInfo>) => void;
  togglePathEdgeAccessibility: (edgeId: string) => void;

  // Feedback
  submitFeedback: (entry: Omit<FeedbackEntry, 'id' | 'createdAt' | 'status'>) => void;
  updateFeedbackStatus: (id: string, status: 'open' | 'resolved', adminNote?: string) => void;
  deleteFeedback: (id: string) => void;

  // Export / Import / Reset
  exportDataJson: () => string;
  importDataJson: (raw: string) => { ok: boolean; error?: string };
  resetToSampleData: () => void;
}

const DEFAULT_PERSISTED_STATE: PersistedState = {
  campusInfo: INITIAL_CAMPUS_INFO,
  locations: INITIAL_LOCATIONS,
  departments: INITIAL_DEPARTMENTS,
  facilities: INITIAL_FACILITIES,
  pathNodes: INITIAL_PATH_NODES,
  pathEdges: INITIAL_PATH_EDGES,
  feedback: INITIAL_FEEDBACK,
  recentSearches: [],
};

function normalizePersistedState(parsed: Partial<PersistedState> | null | undefined): PersistedState {
  if (!parsed || typeof parsed !== 'object') {
    return DEFAULT_PERSISTED_STATE;
  }
  return {
    campusInfo: { ...INITIAL_CAMPUS_INFO, ...(parsed.campusInfo || {}) },
    locations:
      Array.isArray(parsed.locations) && parsed.locations.length > 0
        ? parsed.locations
        : INITIAL_LOCATIONS,
    departments: Array.isArray(parsed.departments)
      ? parsed.departments
      : INITIAL_DEPARTMENTS,
    facilities: Array.isArray(parsed.facilities)
      ? parsed.facilities
      : INITIAL_FACILITIES,
    pathNodes:
      Array.isArray(parsed.pathNodes) && parsed.pathNodes.length > 0
        ? parsed.pathNodes
        : INITIAL_PATH_NODES,
    pathEdges:
      Array.isArray(parsed.pathEdges) && parsed.pathEdges.length > 0
        ? parsed.pathEdges
        : INITIAL_PATH_EDGES,
    feedback: Array.isArray(parsed.feedback) ? parsed.feedback : INITIAL_FEEDBACK,
    recentSearches: Array.isArray(parsed.recentSearches) ? parsed.recentSearches : [],
  };
}

function readLocalSnapshot(): {
  hasSavedData: boolean;
  updatedAt: number;
  state: PersistedState;
} {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { hasSavedData: false, updatedAt: 0, state: DEFAULT_PERSISTED_STATE };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const normalized = normalizePersistedState(parsed);

    let updatedAt = 0;
    try {
      const metaRaw = localStorage.getItem(STORAGE_META_KEY);
      if (metaRaw) {
        const meta = JSON.parse(metaRaw) as { updatedAt?: number };
        if (typeof meta.updatedAt === 'number' && Number.isFinite(meta.updatedAt)) {
          updatedAt = meta.updatedAt;
        }
      }
    } catch {
      // ignore meta read error
    }

    // Preserve pre-existing localStorage snapshots created before metadata tracking existed
    if (updatedAt === 0) {
      updatedAt = 1;
    }

    return { hasSavedData: true, updatedAt, state: normalized };
  } catch {
    return { hasSavedData: false, updatedAt: 0, state: DEFAULT_PERSISTED_STATE };
  }
}

function writeLocalSnapshot(state: PersistedState, updatedAt: number): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    localStorage.setItem(STORAGE_META_KEY, JSON.stringify({ updatedAt }));
  } catch {
    // localStorage quota may be exceeded when many large images exist; IndexedDB & server remain authoritative
  }
}

function loadInitialTheme(): 'light' | 'dark' {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
  } catch {
    // ignore storage errors
  }
  return 'dark';
}

function loadInitialAdminSession(): AdminSession | null {
  try {
    const raw = localStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminSession;
    return parsed && parsed.isAuthenticated ? parsed : null;
  } catch {
    return null;
  }
}

const CampusContext = createContext<CampusContextValue | null>(null);

export function CampusProvider({ children }: { children: React.ReactNode }) {
  const initialLocalRef = useRef(readLocalSnapshot());
  const [state, setState] = useState<PersistedState>(() => initialLocalRef.current.state);
  const [activeSection, setActiveSection] = useState<AppSection>('home');
  const [theme, setTheme] = useState<'light' | 'dark'>(loadInitialTheme);
  const [adminSession, setAdminSession] = useState<AdminSession | null>(
    loadInitialAdminSession
  );
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const tabIdRef = useRef<string>(
    `tab-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  );
  const lastUpdatedAtRef = useRef<number>(initialLocalRef.current.updatedAt);
  const hydratedRef = useRef<boolean>(false);
  const broadcastChannelRef = useRef<BroadcastChannel | null>(null);

  const [mapIntent, setMapIntent] = useState<MapNavigationIntent>(() => {
    const initial = initialLocalRef.current.state;
    const defaultGate =
      initial.locations.find((l) => l.isGate || l.category === 'gate') ||
      initial.locations[0];
    return {
      selectedLocationId: initial.locations[0]?.id || null,
      destinationId: null,
      startId: defaultGate?.id || '',
      categoryFilter: 'all',
      accessibleOnly: false,
    };
  });

  const reconcileMapIntent = useCallback((nextLocations: CampusLocation[]) => {
    setMapIntent((prev) => {
      const validIds = new Set(nextLocations.map((l) => l.id));
      const defaultGate =
        nextLocations.find((l) => l.isGate || l.category === 'gate') ||
        nextLocations[0] ||
        null;
      const nextSelected =
        prev.selectedLocationId && validIds.has(prev.selectedLocationId)
          ? prev.selectedLocationId
          : nextLocations[0]?.id || null;
      const nextDestination =
        prev.destinationId && validIds.has(prev.destinationId) ? prev.destinationId : null;
      const nextStart =
        prev.startId === 'MY_LOCATION' || (prev.startId && validIds.has(prev.startId))
          ? prev.startId
          : defaultGate?.id || '';

      if (
        nextSelected === prev.selectedLocationId &&
        nextDestination === prev.destinationId &&
        nextStart === prev.startId
      ) {
        return prev;
      }

      return {
        ...prev,
        selectedLocationId: nextSelected,
        destinationId: nextDestination,
        startId: nextStart,
      };
    });
  }, []);

  const applyExternalState = useCallback(
    (incoming: Partial<PersistedState>, incomingUpdatedAt: number) => {
      const normalized = normalizePersistedState(incoming);
      lastUpdatedAtRef.current = Math.max(lastUpdatedAtRef.current, incomingUpdatedAt);
      setState(normalized);
      reconcileMapIntent(normalized.locations);
      writeLocalSnapshot(normalized, lastUpdatedAtRef.current);
      void writeStateToIndexedDb({
        updatedAt: lastUpdatedAtRef.current,
        state: normalized,
      });
    },
    [reconcileMapIntent]
  );

  // Persist user/admin edits across localStorage, IndexedDB, BroadcastChannel, and shared server API
  const persistStateEverywhere = useCallback(
    (nextState: PersistedState, nextUpdatedAt: number) => {
      lastUpdatedAtRef.current = nextUpdatedAt;
      writeLocalSnapshot(nextState, nextUpdatedAt);
      void writeStateToIndexedDb({ updatedAt: nextUpdatedAt, state: nextState });

      try {
        broadcastChannelRef.current?.postMessage({
          type: 'STATE_UPDATED',
          sourceId: tabIdRef.current,
          updatedAt: nextUpdatedAt,
          state: nextState,
        });
      } catch {
        // ignore channel errors
      }

      void saveServerCampusState(nextState, nextUpdatedAt).then((res) => {
        if (res.ok && typeof res.updatedAt === 'number' && res.updatedAt > lastUpdatedAtRef.current) {
          lastUpdatedAtRef.current = res.updatedAt;
          writeLocalSnapshot(nextState, res.updatedAt);
        }
      });
    },
    []
  );

  const commitState = useCallback(
    (updater: (prev: PersistedState) => PersistedState) => {
      setState((prev) => {
        const next = updater(prev);
        const nextUpdatedAt = Math.max(Date.now(), lastUpdatedAtRef.current + 1);
        persistStateEverywhere(next, nextUpdatedAt);
        return next;
      });
    },
    [persistStateEverywhere]
  );

  // Hydrate canonical saved campus locations on app startup:
  // Shared server (/api/campus-state) <-> localStorage <-> IndexedDB
  // Never overwrites or resets existing saved markers.
  useEffect(() => {
    let active = true;

    const hydrate = async () => {
      const localSnap = initialLocalRef.current;
      const [idbSnap, serverRes] = await Promise.all([
        readStateFromIndexedDb<PersistedState>(),
        fetchServerCampusState<PersistedState>(),
      ]);

      if (!active) return;

      // Determine best local copy (IndexedDB can hold larger image payloads than localStorage)
      let bestLocalState = localSnap.state;
      let bestLocalUpdatedAt = localSnap.updatedAt;
      let hasAnyLocal = localSnap.hasSavedData;

      if (idbSnap && idbSnap.state && idbSnap.updatedAt > bestLocalUpdatedAt) {
        bestLocalState = normalizePersistedState(idbSnap.state);
        bestLocalUpdatedAt = idbSnap.updatedAt;
        hasAnyLocal = true;
      }

      if (serverRes.available && serverRes.exists && serverRes.state) {
        if (!hasAnyLocal || serverRes.updatedAt >= bestLocalUpdatedAt) {
          // Server has authoritative persisted state (new tab, refresh, or deployed build)
          applyExternalState(serverRes.state, serverRes.updatedAt);
        } else {
          // Local copy is strictly newer (e.g., offline edit); promote to server
          applyExternalState(bestLocalState, bestLocalUpdatedAt);
          void saveServerCampusState(bestLocalState, bestLocalUpdatedAt);
        }
      } else if (hasAnyLocal) {
        // Promote existing browser/preview saved locations permanently to the server store
        const promotedAt = Math.max(Date.now(), bestLocalUpdatedAt);
        applyExternalState(bestLocalState, promotedAt);
        if (serverRes.available) {
          void saveServerCampusState(bestLocalState, promotedAt);
        }
      } else {
        // First-ever startup: lock in the predefined AMC campus locations permanently
        const seedTimestamp = Date.now();
        lastUpdatedAtRef.current = seedTimestamp;
        writeLocalSnapshot(DEFAULT_PERSISTED_STATE, seedTimestamp);
        void writeStateToIndexedDb({
          updatedAt: seedTimestamp,
          state: DEFAULT_PERSISTED_STATE,
        });
        if (serverRes.available) {
          void saveServerCampusState(DEFAULT_PERSISTED_STATE, seedTimestamp);
        }
      }

      hydratedRef.current = true;
    };

    void hydrate();

    return () => {
      active = false;
    };
  }, [applyExternalState]);

  // Real-time cross-tab synchronization (BroadcastChannel + storage event + tab focus refresh)
  useEffect(() => {
    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
        broadcastChannelRef.current = channel;
        channel.onmessage = (event: MessageEvent) => {
          const msg = event.data as {
            type?: string;
            sourceId?: string;
            updatedAt?: number;
            state?: Partial<PersistedState>;
          } | null;
          if (
            msg &&
            msg.type === 'STATE_UPDATED' &&
            msg.sourceId !== tabIdRef.current &&
            msg.state &&
            typeof msg.updatedAt === 'number' &&
            msg.updatedAt > lastUpdatedAtRef.current
          ) {
            applyExternalState(msg.state, msg.updatedAt);
          }
        };
      } catch {
        channel = null;
      }
    }

    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        const parsed = JSON.parse(event.newValue) as Partial<PersistedState>;
        const snap = readLocalSnapshot();
        if (snap.updatedAt > lastUpdatedAtRef.current) {
          applyExternalState(parsed, snap.updatedAt);
        }
      } catch {
        // ignore malformed storage updates
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState !== 'visible' || !hydratedRef.current) return;
      void fetchServerCampusState<PersistedState>().then((serverRes) => {
        if (
          serverRes.available &&
          serverRes.exists &&
          serverRes.state &&
          serverRes.updatedAt > lastUpdatedAtRef.current
        ) {
          applyExternalState(serverRes.state, serverRes.updatedAt);
        }
      });
    };

    window.addEventListener('storage', onStorage);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (channel) {
        channel.close();
        broadcastChannelRef.current = null;
      }
    };
  }, [applyExternalState]);

  // Sync theme preference to <html> class & localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  // Persist admin session
  useEffect(() => {
    try {
      if (adminSession) {
        localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(adminSession));
      } else {
        localStorage.removeItem(ADMIN_SESSION_KEY);
      }
    } catch {
      // ignore
    }
  }, [adminSession]);

  const showToast = useCallback((text: string, tone: 'info' | 'success' | 'error' = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 4500);
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const frequentlyVisited = useMemo(() => {
    return [...state.locations]
      .sort((a, b) => b.visitCount - a.visitCount)
      .slice(0, 6);
  }, [state.locations]);

  const openOnMap = useCallback(
    (
      locationId: string,
      opts?: { startRouting?: boolean; roomNumber?: string; accessibleOnly?: boolean }
    ) => {
      commitState((prev) => ({
        ...prev,
        locations: prev.locations.map((loc) =>
          loc.id === locationId ? { ...loc, visitCount: loc.visitCount + 1 } : loc
        ),
      }));

      setMapIntent((prev) => {
        const gateLoc = state.locations.find((l) => l.isGate || l.category === 'gate');
        const fallbackAlt = state.locations.find((l) => l.id !== locationId);
        const defaultStart = gateLoc?.id || fallbackAlt?.id || '';

        return {
          ...prev,
          selectedLocationId: locationId,
          destinationId: opts?.startRouting ? locationId : prev.destinationId,
          startId:
            opts?.startRouting && prev.startId === locationId
              ? fallbackAlt?.id || defaultStart
              : prev.startId || defaultStart,
          categoryFilter: 'all',
          accessibleOnly:
            opts?.accessibleOnly !== undefined ? opts.accessibleOnly : prev.accessibleOnly,
          highlightedRoom: opts?.roomNumber,
        };
      });
      setActiveSection('map');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [commitState, state.locations]
  );

  const openCategoryOnMap = useCallback(
    (category: LocationCategory) => {
      const firstMatch = state.locations.find((l) => l.category === category);
      setMapIntent((prev) => ({
        ...prev,
        categoryFilter: category,
        selectedLocationId: firstMatch ? firstMatch.id : prev.selectedLocationId,
      }));
      setActiveSection('map');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [state.locations]
  );

  const searchCampus = useCallback(
    (rawQuery: string): SearchHit[] => {
      const q = rawQuery.trim().toLowerCase();
      if (!q) return [];
      const hits: SearchHit[] = [];
      const locMap = new Map(state.locations.map((l) => [l.id, l]));

      for (const loc of state.locations) {
        if (
          loc.name.toLowerCase().includes(q) ||
          loc.shortCode.toLowerCase().includes(q) ||
          loc.category.toLowerCase().includes(q) ||
          loc.description.toLowerCase().includes(q)
        ) {
          hits.push({
            id: `hit-loc-${loc.id}`,
            kind: 'location',
            title: loc.name,
            subtitle: `${loc.shortCode} · ${
              loc.floors.length > 0
                ? `${loc.floors.length} Floor${loc.floors.length > 1 ? 's' : ''}`
                : 'Campus Landmark'
            }`,
            locationId: loc.id,
            buildingName: loc.name,
            category: loc.category,
          });
        }

        for (const floor of loc.floors) {
          for (const room of floor.rooms) {
            if (
              room.roomNumber.toLowerCase().includes(q) ||
              room.name.toLowerCase().includes(q) ||
              room.type.toLowerCase().includes(q) ||
              (room.department && room.department.toLowerCase().includes(q))
            ) {
              hits.push({
                id: `hit-room-${room.id}`,
                kind: 'room',
                title: `${room.roomNumber} — ${room.name}`,
                subtitle: `${loc.name} · ${floor.label} · ${room.type}`,
                locationId: loc.id,
                buildingName: loc.name,
                floorLabel: floor.label,
                roomNumber: room.roomNumber,
                category: room.type,
              });
            }
          }
        }
      }

      for (const dept of state.departments) {
        if (
          dept.name.toLowerCase().includes(q) ||
          dept.shortName.toLowerCase().includes(q) ||
          dept.labs.some((l) => l.toLowerCase().includes(q))
        ) {
          const bld = locMap.get(dept.buildingId);
          hits.push({
            id: `hit-dept-${dept.id}`,
            kind: 'department',
            title: dept.name,
            subtitle: `${bld?.name || 'Campus Block'} · ${dept.floorsInfo}`,
            locationId: bld?.id || dept.buildingId,
            buildingName: bld?.name || 'Academic Block',
            floorLabel: dept.floorsInfo,
            roomNumber: dept.hodOffice,
            category: 'Department',
          });
        }
      }

      for (const fac of state.facilities) {
        if (
          fac.name.toLowerCase().includes(q) ||
          fac.description.toLowerCase().includes(q) ||
          fac.locationLabel.toLowerCase().includes(q)
        ) {
          const bld = locMap.get(fac.locationId);
          hits.push({
            id: `hit-fac-${fac.id}`,
            kind: 'facility',
            title: fac.name,
            subtitle: `${fac.locationLabel} · ${fac.hours}`,
            locationId: bld?.id || fac.locationId,
            buildingName: bld?.name || fac.locationLabel,
            category: 'Facility',
          });
        }
      }

      return hits
        .sort((a, b) => {
          const aStarts = a.title.toLowerCase().startsWith(q) ? 0 : 1;
          const bStarts = b.title.toLowerCase().startsWith(q) ? 0 : 1;
          return aStarts - bStarts;
        })
        .slice(0, 14);
    },
    [state.locations, state.departments, state.facilities]
  );

  const recordSearch = useCallback(
    (hit: SearchHit) => {
      commitState((prev) => {
        const nextItem: RecentSearchItem = {
          id: `rs-${Date.now()}`,
          label: hit.title,
          subtitle: hit.subtitle,
          locationId: hit.locationId,
          floorLabel: hit.floorLabel,
          roomNumber: hit.roomNumber,
          searchedAt: new Date().toISOString(),
        };
        const filtered = prev.recentSearches.filter(
          (r) => !(r.locationId === hit.locationId && r.label === hit.title)
        );
        return {
          ...prev,
          recentSearches: [nextItem, ...filtered].slice(0, 6),
        };
      });
    },
    [commitState]
  );

  const clearRecentSearches = useCallback(() => {
    commitState((prev) => ({ ...prev, recentSearches: [] }));
    showToast('Recent search history cleared.', 'info');
  }, [commitState, showToast]);

  // Local Admin Authentication
  const loginAdmin = useCallback(
    (username: string, password: string): { ok: boolean; error?: string } => {
      const cleanUser = username.trim().toLowerCase();
      if (
        (cleanUser === 'admin' || cleanUser === 'amcadmin') &&
        (password === 'amc2026' || password === 'admin123')
      ) {
        setAdminSession({
          isAuthenticated: true,
          username: username.trim() || 'admin',
          role: 'Campus Administrator',
          loggedInAt: new Date().toISOString(),
        });
        showToast('Signed in to Campus Admin Dashboard.', 'success');
        return { ok: true };
      }
      return {
        ok: false,
        error: 'Invalid credentials. Use admin / amc2026 to access the Campus Admin Dashboard.',
      };
    },
    [showToast]
  );

  const logoutAdmin = useCallback(() => {
    setAdminSession(null);
    showToast('Signed out of Admin Dashboard.', 'info');
  }, [showToast]);

  // CRUD — Locations, Floors & Rooms (persisted to server store + localStorage + IndexedDB)
  const addLocation = useCallback(
    (locInput: Omit<CampusLocation, 'id' | 'visitCount'>): CampusLocation => {
      const id = `loc-${Date.now()}`;
      const newLoc: CampusLocation = {
        ...locInput,
        id,
        visitCount: 0,
      };

      commitState((prev) => {
        const nearest = findNearestNode(newLoc.lat, newLoc.lng, prev.pathNodes);
        const newNode: PathNode = {
          id: `n-${id}`,
          lat: newLoc.lat,
          lng: newLoc.lng,
          label: newLoc.name,
          locationId: id,
        };
        const nextEdges: PathEdge[] = nearest
          ? [
              ...prev.pathEdges,
              {
                id: `e-${id}`,
                from: newNode.id,
                to: nearest.id,
                pathName: `${newLoc.name} Access Path`,
                accessible: newLoc.accessible,
              },
            ]
          : prev.pathEdges;

        return {
          ...prev,
          locations: [...prev.locations, newLoc],
          pathNodes: [...prev.pathNodes, newNode],
          pathEdges: nextEdges,
        };
      });

      showToast(`Saved "${newLoc.name}" permanently to the campus map.`, 'success');
      return newLoc;
    },
    [commitState, showToast]
  );

  const updateLocation = useCallback(
    (id: string, patch: Partial<CampusLocation>) => {
      commitState((prev) => {
        const nextLocations = prev.locations.map((loc) =>
          loc.id === id ? { ...loc, ...patch } : loc
        );
        const updatedLoc = nextLocations.find((l) => l.id === id);
        const nextNodes = prev.pathNodes.map((n) =>
          n.locationId === id && updatedLoc
            ? {
                ...n,
                lat: updatedLoc.lat,
                lng: updatedLoc.lng,
                label: updatedLoc.name,
              }
            : n
        );
        return {
          ...prev,
          locations: nextLocations,
          pathNodes: nextNodes,
        };
      });
      showToast('Campus location saved.', 'success');
    },
    [commitState, showToast]
  );

  const deleteLocation = useCallback(
    (id: string) => {
      commitState((prev) => {
        const removedNodeIds = new Set(
          prev.pathNodes.filter((n) => n.locationId === id).map((n) => n.id)
        );
        return {
          ...prev,
          locations: prev.locations.filter((l) => l.id !== id),
          pathNodes: prev.pathNodes.filter((n) => n.locationId !== id),
          pathEdges: prev.pathEdges.filter(
            (e) => !removedNodeIds.has(e.from) && !removedNodeIds.has(e.to)
          ),
        };
      });
      setMapIntent((prev) => ({
        ...prev,
        selectedLocationId: prev.selectedLocationId === id ? null : prev.selectedLocationId,
        destinationId: prev.destinationId === id ? null : prev.destinationId,
        startId: prev.startId === id ? '' : prev.startId,
      }));
      showToast('Campus location removed.', 'info');
    },
    [commitState, showToast]
  );

  const addFloorToLocation = useCallback(
    (locationId: string, floor: BuildingFloor) => {
      commitState((prev) => ({
        ...prev,
        locations: prev.locations.map((loc) => {
          if (loc.id !== locationId) return loc;
          const exists = loc.floors.some((f) => f.floorNumber === floor.floorNumber);
          const nextFloors = exists
            ? loc.floors.map((f) => (f.floorNumber === floor.floorNumber ? floor : f))
            : [...loc.floors, floor].sort((a, b) => a.floorNumber - b.floorNumber);
          return { ...loc, floors: nextFloors };
        }),
      }));
      showToast(`Saved "${floor.label}".`, 'success');
    },
    [commitState, showToast]
  );

  const deleteFloorFromLocation = useCallback(
    (locationId: string, floorNumber: number) => {
      commitState((prev) => ({
        ...prev,
        locations: prev.locations.map((loc) =>
          loc.id === locationId
            ? {
                ...loc,
                floors: loc.floors.filter((f) => f.floorNumber !== floorNumber),
              }
            : loc
        ),
      }));
      showToast('Floor removed.', 'info');
    },
    [commitState, showToast]
  );

  const addRoomToFloor = useCallback(
    (locationId: string, floorNumber: number, room: Omit<CampusRoom, 'id'>) => {
      const newRoom: CampusRoom = { ...room, id: `r-${Date.now()}` };
      commitState((prev) => ({
        ...prev,
        locations: prev.locations.map((loc) => {
          if (loc.id !== locationId) return loc;
          return {
            ...loc,
            floors: loc.floors.map((f) =>
              f.floorNumber === floorNumber
                ? { ...f, rooms: [...f.rooms, newRoom] }
                : f
            ),
          };
        }),
      }));
      showToast(`Added room "${room.roomNumber} — ${room.name}".`, 'success');
    },
    [commitState, showToast]
  );

  const deleteRoomFromFloor = useCallback(
    (locationId: string, floorNumber: number, roomId: string) => {
      commitState((prev) => ({
        ...prev,
        locations: prev.locations.map((loc) => {
          if (loc.id !== locationId) return loc;
          return {
            ...loc,
            floors: loc.floors.map((f) =>
              f.floorNumber === floorNumber
                ? { ...f, rooms: f.rooms.filter((r) => r.id !== roomId) }
                : f
            ),
          };
        }),
      }));
      showToast('Room removed.', 'info');
    },
    [commitState, showToast]
  );

  // CRUD — Departments
  const addDepartment = useCallback(
    (dept: Omit<Department, 'id'>) => {
      commitState((prev) => ({
        ...prev,
        departments: [...prev.departments, { ...dept, id: `dept-${Date.now()}` }],
      }));
      showToast(`Added department "${dept.name}".`, 'success');
    },
    [commitState, showToast]
  );

  const updateDepartment = useCallback(
    (id: string, patch: Partial<Department>) => {
      commitState((prev) => ({
        ...prev,
        departments: prev.departments.map((d) => (d.id === id ? { ...d, ...patch } : d)),
      }));
      showToast('Department updated.', 'success');
    },
    [commitState, showToast]
  );

  const deleteDepartment = useCallback(
    (id: string) => {
      commitState((prev) => ({
        ...prev,
        departments: prev.departments.filter((d) => d.id !== id),
      }));
      showToast('Department deleted.', 'info');
    },
    [commitState, showToast]
  );

  // CRUD — Facilities
  const addFacility = useCallback(
    (fac: Omit<CampusFacility, 'id'>) => {
      commitState((prev) => ({
        ...prev,
        facilities: [...prev.facilities, { ...fac, id: `fac-${Date.now()}` }],
      }));
      showToast(`Added facility "${fac.name}".`, 'success');
    },
    [commitState, showToast]
  );

  const updateFacility = useCallback(
    (id: string, patch: Partial<CampusFacility>) => {
      commitState((prev) => ({
        ...prev,
        facilities: prev.facilities.map((f) => (f.id === id ? { ...f, ...patch } : f)),
      }));
      showToast('Facility updated.', 'success');
    },
    [commitState, showToast]
  );

  const deleteFacility = useCallback(
    (id: string) => {
      commitState((prev) => ({
        ...prev,
        facilities: prev.facilities.filter((f) => f.id !== id),
      }));
      showToast('Facility deleted.', 'info');
    },
    [commitState, showToast]
  );

  // Campus Info & Pathways
  const updateCampusInfo = useCallback(
    (patch: Partial<CampusInfo>) => {
      commitState((prev) => ({
        ...prev,
        campusInfo: { ...prev.campusInfo, ...patch },
      }));
      showToast('Campus settings updated.', 'success');
    },
    [commitState, showToast]
  );

  const togglePathEdgeAccessibility = useCallback(
    (edgeId: string) => {
      commitState((prev) => ({
        ...prev,
        pathEdges: prev.pathEdges.map((e) =>
          e.id === edgeId ? { ...e, accessible: !e.accessible } : e
        ),
      }));
      showToast('Pathway accessibility updated.', 'success');
    },
    [commitState, showToast]
  );

  // Feedback
  const submitFeedback = useCallback(
    (entry: Omit<FeedbackEntry, 'id' | 'createdAt' | 'status'>) => {
      const next: FeedbackEntry = {
        ...entry,
        id: `fb-${Date.now()}`,
        createdAt: new Date().toISOString(),
        status: 'open',
      };
      commitState((prev) => ({
        ...prev,
        feedback: [next, ...prev.feedback],
      }));
      showToast('Thank you! Your feedback has been submitted to Campus Admin.', 'success');
    },
    [commitState, showToast]
  );

  const updateFeedbackStatus = useCallback(
    (id: string, status: 'open' | 'resolved', adminNote?: string) => {
      commitState((prev) => ({
        ...prev,
        feedback: prev.feedback.map((f) =>
          f.id === id ? { ...f, status, adminNote: adminNote ?? f.adminNote } : f
        ),
      }));
      showToast(`Feedback marked as ${status}.`, 'success');
    },
    [commitState, showToast]
  );

  const deleteFeedback = useCallback(
    (id: string) => {
      commitState((prev) => ({
        ...prev,
        feedback: prev.feedback.filter((f) => f.id !== id),
      }));
      showToast('Feedback deleted.', 'info');
    },
    [commitState, showToast]
  );

  // JSON Export / Import / Reset
  const exportDataJson = useCallback(() => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importDataJson = useCallback(
    (raw: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        if (!parsed || !Array.isArray(parsed.locations) || parsed.locations.length === 0) {
          return { ok: false, error: 'JSON must include a non-empty "locations" array.' };
        }
        commitState((prev) => ({
          campusInfo: { ...prev.campusInfo, ...(parsed.campusInfo || {}) },
          locations: parsed.locations as CampusLocation[],
          departments: Array.isArray(parsed.departments)
            ? parsed.departments
            : prev.departments,
          facilities: Array.isArray(parsed.facilities)
            ? parsed.facilities
            : prev.facilities,
          pathNodes: Array.isArray(parsed.pathNodes) ? parsed.pathNodes : prev.pathNodes,
          pathEdges: Array.isArray(parsed.pathEdges) ? parsed.pathEdges : prev.pathEdges,
          feedback: Array.isArray(parsed.feedback) ? parsed.feedback : prev.feedback,
          recentSearches: Array.isArray(parsed.recentSearches)
            ? parsed.recentSearches
            : prev.recentSearches,
        }));
        showToast('Campus dataset imported and persisted.', 'success');
        return { ok: true };
      } catch {
        return { ok: false, error: 'Invalid JSON format. Please check your file.' };
      }
    },
    [commitState, showToast]
  );

  const resetToSampleData = useCallback(() => {
    commitState(() => DEFAULT_PERSISTED_STATE);
    const defaultGate =
      DEFAULT_PERSISTED_STATE.locations.find((l) => l.isGate || l.category === 'gate') ||
      DEFAULT_PERSISTED_STATE.locations[0];
    setMapIntent({
      selectedLocationId: DEFAULT_PERSISTED_STATE.locations[0]?.id || null,
      destinationId: null,
      startId: defaultGate?.id || '',
      categoryFilter: 'all',
      accessibleOnly: false,
    });
    showToast('Restored default AMC campus dataset.', 'info');
  }, [commitState, showToast]);

  const value: CampusContextValue = {
    activeSection,
    setActiveSection,
    theme,
    toggleTheme,
    toast,
    showToast,
    dismissToast,
    campusInfo: state.campusInfo,
    locations: state.locations,
    departments: state.departments,
    facilities: state.facilities,
    pathNodes: state.pathNodes,
    pathEdges: state.pathEdges,
    feedback: state.feedback,
    recentSearches: state.recentSearches,
    frequentlyVisited,
    mapIntent,
    setMapIntent,
    openOnMap,
    openCategoryOnMap,
    searchCampus,
    recordSearch,
    clearRecentSearches,
    adminSession,
    loginAdmin,
    logoutAdmin,
    addLocation,
    updateLocation,
    deleteLocation,
    addFloorToLocation,
    deleteFloorFromLocation,
    addRoomToFloor,
    deleteRoomFromFloor,
    addDepartment,
    updateDepartment,
    deleteDepartment,
    addFacility,
    updateFacility,
    deleteFacility,
    updateCampusInfo,
    togglePathEdgeAccessibility,
    submitFeedback,
    updateFeedbackStatus,
    deleteFeedback,
    exportDataJson,
    importDataJson,
    resetToSampleData,
  };

  return <CampusContext.Provider value={value}>{children}</CampusContext.Provider>;
}

export function useCampus(): CampusContextValue {
  const ctx = useContext(CampusContext);
  if (!ctx) {
    throw new Error('useCampus must be used inside CampusProvider');
  }
  return ctx;
}
