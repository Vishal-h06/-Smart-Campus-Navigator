import {
  ComputedRoute,
  PathNode,
  RouteStep,
} from '../types/campus';

const EARTH_RADIUS_M = 6371000;
const WALKING_SPEED_M_PER_SEC = 1.33; // ~4.8 km/h
const ACCESSIBLE_SPEED_M_PER_SEC = 1.05; // ~3.8 km/h step-free pace
const MAX_SNAP_DISTANCE_METERS = 500;
const ROUTING_TIMEOUT_MS = 8500;

const VALHALLA_ENDPOINT = 'https://valhalla1.openstreetmap.de/route';
const OSRM_FOOT_BASE = 'https://routing.openstreetmap.de/routed-foot/route/v1/foot';

export interface RouteEndpoint {
  label: string;
  lat: number;
  lng: number;
  locationId?: string;
}

export type RouteFetchResult =
  | { ok: true; route: ComputedRoute }
  | { ok: false; error: string };

const routeCache = new Map<string, ComputedRoute>();

export function haversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_M * c;
}

export function findNearestNode(
  lat: number,
  lng: number,
  nodes: PathNode[]
): PathNode | null {
  if (nodes.length === 0) return null;
  let best = nodes[0];
  let bestDist = haversineMeters(lat, lng, best.lat, best.lng);
  for (let i = 1; i < nodes.length; i++) {
    const d = haversineMeters(lat, lng, nodes[i].lat, nodes[i].lng);
    if (d < bestDist) {
      bestDist = d;
      best = nodes[i];
    }
  }
  return best;
}

export function formatDistance(meters: number): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(2)} km`;
  }
  return `${Math.round(meters)} m`;
}

/**
 * Decodes a Google/Valhalla encoded polyline (precision 6 for Valhalla).
 */
function decodePolyline6(encoded: string): [number, number][] {
  let index = 0;
  let lat = 0;
  let lng = 0;
  const coordinates: [number, number][] = [];

  while (index < encoded.length) {
    let result = 0;
    let shift = 0;
    let b: number;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    lat += (result & 1) !== 0 ? ~(result >> 1) : result >> 1;

    result = 0;
    shift = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    lng += (result & 1) !== 0 ? ~(result >> 1) : result >> 1;

    coordinates.push([lat / 1e6, lng / 1e6]);
  }

  return coordinates;
}

function createTimedSignal(
  externalSignal?: AbortSignal
): { signal: AbortSignal; cleanup: () => void } {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), ROUTING_TIMEOUT_MS);

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  return {
    signal: controller.signal,
    cleanup: () => {
      window.clearTimeout(timeoutId);
      if (externalSignal) {
        externalSignal.removeEventListener('abort', onExternalAbort);
      }
    },
  };
}

interface ValhallaManeuver {
  type?: number;
  instruction?: string;
  street_names?: string[];
  length?: number;
  time?: number;
  begin_shape_index?: number;
  end_shape_index?: number;
}

interface ValhallaResponse {
  trip?: {
    legs?: Array<{
      shape?: string;
      summary?: {
        length?: number;
        time?: number;
      };
      maneuvers?: ValhallaManeuver[];
    }>;
    summary?: {
      length?: number;
      time?: number;
    };
  };
  error_code?: number;
  error?: string;
}

interface OsrmStep {
  distance?: number;
  duration?: number;
  name?: string;
  maneuver?: {
    type?: string;
    modifier?: string;
    location?: [number, number];
    bearing_after?: number;
  };
}

interface OsrmResponse {
  code?: string;
  message?: string;
  routes?: Array<{
    distance?: number;
    duration?: number;
    geometry?: {
      coordinates?: [number, number][];
    };
    legs?: Array<{
      steps?: OsrmStep[];
    }>;
  }>;
  waypoints?: Array<{
    distance?: number;
    name?: string;
    location?: [number, number];
  }>;
}

function bearingToCardinal(bearing?: number): string {
  if (typeof bearing !== 'number' || !Number.isFinite(bearing)) return 'ahead';
  const dirs = [
    'north',
    'northeast',
    'east',
    'southeast',
    'south',
    'southwest',
    'west',
    'northwest',
  ];
  return dirs[Math.round((((bearing % 360) + 360) % 360) / 45) % 8];
}

function formatOsrmInstruction(step: OsrmStep, endLabel: string): string {
  const type = step.maneuver?.type || 'continue';
  const modifier = step.maneuver?.modifier || '';
  const roadName = step.name && step.name.trim() ? step.name.trim() : 'campus pathway';

  if (type === 'arrive') {
    return `Arrive at ${endLabel}`;
  }
  if (type === 'depart') {
    const dir = bearingToCardinal(step.maneuver?.bearing_after);
    return `Head ${dir} on ${roadName}`;
  }

  const modLabel = modifier
    ? modifier
        .replace('slight ', 'slight ')
        .replace('sharp ', 'sharp ')
        .replace('uturn', 'U-turn')
    : 'straight';

  if (type === 'turn' || type === 'end of road' || type === 'new name') {
    if (modLabel === 'straight') return `Continue onto ${roadName}`;
    if (modLabel === 'U-turn') return `Make a U-turn onto ${roadName}`;
    return `Turn ${modLabel} onto ${roadName}`;
  }

  if (type === 'fork') {
    return `Keep ${modLabel === 'straight' ? 'straight' : modLabel} at the fork onto ${roadName}`;
  }

  if (type === 'roundabout' || type === 'rotary') {
    return `Enter the roundabout and continue onto ${roadName}`;
  }

  if (modLabel === 'straight') {
    return `Continue along ${roadName}`;
  }
  return `Bear ${modLabel} onto ${roadName}`;
}

function formatValhallaArrival(raw: string | undefined, endLabel: string): string {
  if (!raw) return `Arrive at ${endLabel}`;
  const lower = raw.toLowerCase();
  if (lower.includes('on the left')) return `Arrive at ${endLabel} (on your left)`;
  if (lower.includes('on the right')) return `Arrive at ${endLabel} (on your right)`;
  return `Arrive at ${endLabel}`;
}

async function queryValhallaPedestrian(
  start: RouteEndpoint,
  end: RouteEndpoint,
  accessibleOnly: boolean,
  externalSignal?: AbortSignal
): Promise<
  | { status: 'ok'; route: ComputedRoute }
  | { status: 'no_route'; error: string }
  | { status: 'engine_error'; error: string }
> {
  const { signal, cleanup } = createTimedSignal(externalSignal);
  try {
    const response = await fetch(VALHALLA_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal,
      body: JSON.stringify({
        locations: [
          { lat: start.lat, lon: start.lng, search_cutoff: 800 },
          { lat: end.lat, lon: end.lng, search_cutoff: 800 },
        ],
        costing: 'pedestrian',
        costing_options: {
          pedestrian: {
            walking_speed: accessibleOnly ? 3.8 : 4.8,
            use_stairs: accessibleOnly ? 0.0 : 1.0,
            walkway_factor: 0.9,
            service_penalty: 0,
            service_factor: 1.0,
          },
        },
        directions_options: {
          units: 'kilometers',
          language: 'en-US',
        },
      }),
    });

    const data = (await response.json().catch(() => null)) as ValhallaResponse | null;

    if (!response.ok) {
      if (response.status >= 400 && response.status < 500 && response.status !== 429) {
        const errCode = data?.error_code;
        if (errCode === 154) {
          return {
            status: 'no_route',
            error: 'These two locations are too far apart for a walking campus route.',
          };
        }
        return {
          status: 'no_route',
          error:
            'No walkable road or campus pathway connects these two locations on OpenStreetMap.',
        };
      }
      return {
        status: 'engine_error',
        error: `Routing service temporarily unavailable (HTTP ${response.status}).`,
      };
    }

    const leg = data?.trip?.legs?.[0];
    if (!leg?.shape) {
      return {
        status: 'no_route',
        error: 'No walkable road geometry was returned for this route.',
      };
    }

    const coordinates = decodePolyline6(leg.shape);
    if (coordinates.length < 2) {
      return {
        status: 'no_route',
        error: 'Unable to build a walkable road path between these locations.',
      };
    }

    const startSnap = haversineMeters(
      start.lat,
      start.lng,
      coordinates[0][0],
      coordinates[0][1]
    );
    const endSnap = haversineMeters(
      end.lat,
      end.lng,
      coordinates[coordinates.length - 1][0],
      coordinates[coordinates.length - 1][1]
    );

    if (startSnap > MAX_SNAP_DISTANCE_METERS || endSnap > MAX_SNAP_DISTANCE_METERS) {
      return {
        status: 'no_route',
        error:
          'One of the selected markers is too far from any mapped OpenStreetMap road or campus pathway.',
      };
    }

    const totalDistanceMeters = Math.round((leg.summary?.length || 0) * 1000);
    const straightDist = haversineMeters(start.lat, start.lng, end.lat, end.lng);
    if (totalDistanceMeters <= 0 && straightDist > 30) {
      return {
        status: 'no_route',
        error:
          'Both markers snapped to the same road point with no separate walking path available between them.',
      };
    }

    const speed = accessibleOnly ? ACCESSIBLE_SPEED_M_PER_SEC : WALKING_SPEED_M_PER_SEC;
    const durationSeconds =
      leg.summary?.time && leg.summary.time > 0
        ? leg.summary.time
        : Math.max(1, totalDistanceMeters) / speed;
    const estimatedMinutes = Math.max(1, Math.ceil(durationSeconds / 60));

    const maneuvers = leg.maneuvers || [];
    const steps: RouteStep[] = maneuvers.map((m, idx) => {
      const isLast = idx === maneuvers.length - 1 || m.type === 4 || m.type === 5 || m.type === 6;
      const shapeIdx = Math.min(
        Math.max(0, m.begin_shape_index ?? (isLast ? coordinates.length - 1 : 0)),
        coordinates.length - 1
      );
      const streetLabel =
        m.street_names && m.street_names.length > 0
          ? m.street_names.join(' / ')
          : isLast
            ? accessibleOnly
              ? 'Step-Free Arrival'
              : 'Destination Reached'
            : 'Campus Road / Pathway';

      const cleanInstruction = isLast
        ? formatValhallaArrival(m.instruction, end.label)
        : (m.instruction || `Continue along ${streetLabel}`).replace(/\.$/, '');

      return {
        index: idx + 1,
        instruction: cleanInstruction,
        pathName: streetLabel,
        distanceMeters: isLast ? 0 : Math.round((m.length || 0) * 1000),
        accessible: accessibleOnly
          ? true
          : !/\b(stairs|steps|staircase)\b/i.test(cleanInstruction),
        coordinate: coordinates[shapeIdx],
      };
    });

    if (steps.length === 0) {
      steps.push(
        {
          index: 1,
          instruction: `Walk along the campus pathway toward ${end.label}`,
          pathName: 'Campus Pathway',
          distanceMeters: Math.max(1, totalDistanceMeters),
          accessible: true,
          coordinate: coordinates[0],
        },
        {
          index: 2,
          instruction: `Arrive at ${end.label}`,
          pathName: 'Destination Reached',
          distanceMeters: 0,
          accessible: true,
          coordinate: coordinates[coordinates.length - 1],
        }
      );
    }

    return {
      status: 'ok',
      route: {
        coordinates,
        totalDistanceMeters: Math.max(1, totalDistanceMeters),
        estimatedMinutes,
        accessibleMode: accessibleOnly,
        steps,
        startLabel: start.label,
        endLabel: end.label,
        startCoord: [start.lat, start.lng],
        endCoord: [end.lat, end.lng],
        engineName: 'OpenStreetMap Pedestrian Road Network',
      },
    };
  } catch (err) {
    if (externalSignal?.aborted) {
      throw err;
    }
    return {
      status: 'engine_error',
      error: 'Could not reach primary OpenStreetMap routing server.',
    };
  } finally {
    cleanup();
  }
}

async function queryOsrmFoot(
  start: RouteEndpoint,
  end: RouteEndpoint,
  accessibleOnly: boolean,
  externalSignal?: AbortSignal
): Promise<RouteFetchResult> {
  const { signal, cleanup } = createTimedSignal(externalSignal);
  try {
    const url = `${OSRM_FOOT_BASE}/${start.lng},${start.lat};${end.lng},${end.lat}?overview=full&geometries=geojson&steps=true`;
    const response = await fetch(url, { signal });
    const data = (await response.json().catch(() => null)) as OsrmResponse | null;

    if (!response.ok || !data || data.code !== 'Ok' || !data.routes?.length) {
      return {
        ok: false,
        error:
          'No walkable OpenStreetMap road or pathway route could be found between these locations.',
      };
    }

    const best = data.routes[0];
    const rawCoords = best.geometry?.coordinates || [];
    if (rawCoords.length < 2) {
      return {
        ok: false,
        error: 'Unable to calculate road coordinates for this walking route.',
      };
    }

    const waypoints = data.waypoints || [];
    if (
      waypoints.some(
        (wp) => typeof wp.distance === 'number' && wp.distance > MAX_SNAP_DISTANCE_METERS
      )
    ) {
      return {
        ok: false,
        error:
          'One of the selected locations is too far from a mapped OpenStreetMap road or walkway.',
      };
    }

    const coordinates: [number, number][] = rawCoords.map(([lng, lat]) => [lat, lng]);
    const totalDistanceMeters = Math.max(1, Math.round(best.distance || 0));
    const speed = accessibleOnly ? ACCESSIBLE_SPEED_M_PER_SEC : WALKING_SPEED_M_PER_SEC;
    const durationSeconds =
      best.duration && best.duration > 0 ? best.duration : totalDistanceMeters / speed;
    const estimatedMinutes = Math.max(1, Math.ceil(durationSeconds / 60));

    const osrmSteps = best.legs?.[0]?.steps || [];
    const steps: RouteStep[] = osrmSteps.map((s, idx) => {
      const isArrive = s.maneuver?.type === 'arrive' || idx === osrmSteps.length - 1;
      const loc = s.maneuver?.location;
      const coord: [number, number] = loc
        ? [loc[1], loc[0]]
        : isArrive
          ? coordinates[coordinates.length - 1]
          : coordinates[0];

      return {
        index: idx + 1,
        instruction: formatOsrmInstruction(s, end.label),
        pathName: isArrive
          ? 'Destination Reached'
          : s.name && s.name.trim()
            ? s.name.trim()
            : 'Campus Road / Pathway',
        distanceMeters: isArrive ? 0 : Math.round(s.distance || 0),
        accessible: true,
        coordinate: coord,
      };
    });

    return {
      ok: true,
      route: {
        coordinates,
        totalDistanceMeters,
        estimatedMinutes,
        accessibleMode: accessibleOnly,
        steps,
        startLabel: start.label,
        endLabel: end.label,
        startCoord: [start.lat, start.lng],
        endCoord: [end.lat, end.lng],
        engineName: 'OSRM Foot Road Network',
      },
    };
  } catch (err) {
    if (externalSignal?.aborted) {
      throw err;
    }
    return {
      ok: false,
      error:
        'Unable to connect to the OpenStreetMap routing service. Please check your internet connection and try again.',
    };
  } finally {
    cleanup();
  }
}

/**
 * Fetches a real OpenStreetMap road & campus-pathway walking route using
 * Valhalla Pedestrian (supports internal campus pathways and step-free routing)
 * with automatic failover to OSRM Foot if the primary server is unreachable.
 * Never draws a straight-line fallback when no road route exists.
 */
export async function fetchOsmWalkingRoute(
  start: RouteEndpoint,
  end: RouteEndpoint,
  options?: { accessibleOnly?: boolean; signal?: AbortSignal }
): Promise<RouteFetchResult> {
  const accessibleOnly = Boolean(options?.accessibleOnly);
  const signal = options?.signal;

  if (
    !Number.isFinite(start.lat) ||
    !Number.isFinite(start.lng) ||
    !Number.isFinite(end.lat) ||
    !Number.isFinite(end.lng)
  ) {
    return { ok: false, error: 'Invalid start or destination coordinates.' };
  }

  const straightDist = haversineMeters(start.lat, start.lng, end.lat, end.lng);
  if (straightDist < 3) {
    return {
      ok: false,
      error: 'Starting point and destination are at the same location. Pick a different destination.',
    };
  }

  const cacheKey = `${start.lat.toFixed(5)},${start.lng.toFixed(5)}|${end.lat.toFixed(5)},${end.lng.toFixed(5)}|${accessibleOnly ? 'acc' : 'std'}`;
  const cached = routeCache.get(cacheKey);
  if (cached) {
    return {
      ok: true,
      route: {
        ...cached,
        startLabel: start.label,
        endLabel: end.label,
      },
    };
  }

  const primary = await queryValhallaPedestrian(start, end, accessibleOnly, signal);
  if (primary.status === 'ok') {
    routeCache.set(cacheKey, primary.route);
    return { ok: true, route: primary.route };
  }

  if (primary.status === 'no_route') {
    return { ok: false, error: primary.error };
  }

  // Primary routing server unreachable or timed out -> fail over to OSRM Foot (real OSM roads)
  const backup = await queryOsrmFoot(start, end, accessibleOnly, signal);
  if (backup.ok) {
    routeCache.set(cacheKey, backup.route);
  }
  return backup;
}
