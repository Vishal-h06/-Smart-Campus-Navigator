export type LocationCategory =
  | 'academic'
  | 'library'
  | 'laboratory'
  | 'canteen'
  | 'auditorium'
  | 'admin'
  | 'parking'
  | 'hostel'
  | 'medical'
  | 'sports'
  | 'gate'
  | 'utility';

export type RoomType =
  | 'Classroom'
  | 'Laboratory'
  | 'Faculty Office'
  | 'Seminar Hall'
  | 'Department Office'
  | 'Reading Area'
  | 'Washroom'
  | 'Drinking Water'
  | 'Service Counter'
  | 'Workshop';

export interface CampusRoom {
  id: string;
  roomNumber: string;
  name: string;
  type: RoomType;
  department?: string;
  capacity?: number;
  accessible?: boolean;
}

export interface BuildingFloor {
  floorNumber: number; // 0 = Ground, 1 = First, etc.
  label: string;
  summary: string;
  hasAccessibleWashroom?: boolean;
  hasDrinkingWater?: boolean;
  rooms: CampusRoom[];
}

export interface CampusLocation {
  id: string;
  name: string;
  shortCode: string;
  category: LocationCategory;
  markerColor?: string;
  lat: number;
  lng: number;
  description: string;
  hours: string;
  accessible: boolean;
  accessibilityNotes: string;
  hasElevator: boolean;
  hasRamp: boolean;
  isEmergency?: boolean;
  isGate?: boolean;
  gateAccessType?: string;
  isSample?: boolean;
  visitCount: number;
  image?: string;
  floors: BuildingFloor[];
  isPublished?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Department {
  id: string;
  name: string;
  shortName: string;
  buildingId: string;
  description: string;
  floorsInfo: string;
  roomNumbers: string[];
  hodOffice: string;
  labs: string[];
  contactEmail: string;
  isSample?: boolean;
}

export interface CampusFacility {
  id: string;
  name: string;
  iconKey:
    | 'library'
    | 'canteen'
    | 'auditorium'
    | 'sports'
    | 'medical'
    | 'parking'
    | 'atm'
    | 'boys-hostel'
    | 'girls-hostel'
    | 'washrooms'
    | 'water';
  locationId: string;
  description: string;
  locationLabel: string;
  hours: string;
  accessibilityNote: string;
  isEmergency?: boolean;
  isSample?: boolean;
}

export interface PathNode {
  id: string;
  lat: number;
  lng: number;
  label: string;
  locationId?: string;
}

export interface PathEdge {
  id: string;
  from: string;
  to: string;
  pathName: string;
  accessible: boolean;
  surfaceNote?: string;
}

export interface CampusInfo {
  collegeName: string;
  shortName: string;
  affiliation: string;
  address: string;
  cityStateZip: string;
  phone: string;
  email: string;
  emergencyPhone: string;
  securityPhone: string;
  medicalPhone: string;
  centerLat: number;
  centerLng: number;
  defaultZoom: number;
  sampleDataNotice: string;
}

export interface FeedbackEntry {
  id: string;
  name: string;
  email: string;
  role: 'Student' | 'Faculty' | 'Visitor' | 'Staff';
  category: 'Route Issue' | 'Missing Room' | 'Accessibility' | 'General Feedback';
  message: string;
  createdAt: string;
  status: 'open' | 'resolved';
  adminNote?: string;
}

export interface SearchHit {
  id: string;
  kind: 'location' | 'department' | 'facility' | 'room';
  title: string;
  subtitle: string;
  locationId: string;
  buildingName: string;
  floorLabel?: string;
  roomNumber?: string;
  category: string;
}

export interface RecentSearchItem {
  id: string;
  label: string;
  subtitle: string;
  locationId: string;
  floorLabel?: string;
  roomNumber?: string;
  searchedAt: string;
}

export interface RouteStep {
  index: number;
  instruction: string;
  pathName: string;
  distanceMeters: number;
  accessible: boolean;
  landmark?: string;
  coordinate: [number, number];
}

export interface ComputedRoute {
  coordinates: [number, number][];
  totalDistanceMeters: number;
  estimatedMinutes: number;
  accessibleMode: boolean;
  steps: RouteStep[];
  startLabel: string;
  endLabel: string;
  startCoord?: [number, number];
  endCoord?: [number, number];
  engineName?: string;
}

export type AppSection =
  | 'home'
  | 'map'
  | 'campus-3d'
  | 'departments'
  | 'facilities'
  | 'about'
  | 'contact'
  | 'admin';

export interface AdminSession {
  isAuthenticated: boolean;
  userId?: string;
  email?: string;
  username: string;
  role: 'Campus Administrator';
  loggedInAt: string;
}
