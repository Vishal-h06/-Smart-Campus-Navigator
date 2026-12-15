import React, { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Download,
  Edit3,
  GraduationCap,
  Layers,
  Lock,
  LogOut,
  MapPin,
  MessageSquare,
  Plus,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  Wrench,
} from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { CAMPUS_IMAGES } from '../../data/sampleCampusData';
import {
  CampusFacility,
  CampusLocation,
  Department,
  LocationCategory,
  RoomType,
} from '../../types/campus';
import { ALL_CATEGORIES, CATEGORY_META } from '../../utils/categoryMeta';
import { LocationAvatar } from '../common/LocationAvatar';
import { LocationImageUploader } from '../common/LocationImageUploader';
import { CoordinatePickerMap } from './CoordinatePickerMap';

type AdminTab =
  | 'buildings'
  | 'rooms'
  | 'departments'
  | 'facilities'
  | 'map-settings'
  | 'feedback';

const ROOM_TYPES: RoomType[] = [
  'Classroom',
  'Laboratory',
  'Faculty Office',
  'Seminar Hall',
  'Department Office',
  'Reading Area',
  'Washroom',
  'Drinking Water',
  'Service Counter',
  'Workshop',
];

const FACILITY_ICON_KEYS: CampusFacility['iconKey'][] = [
  'library',
  'canteen',
  'auditorium',
  'sports',
  'medical',
  'parking',
  'atm',
  'boys-hostel',
  'girls-hostel',
  'washrooms',
  'water',
];

export const AdminDashboard: React.FC = () => {
  const {
    campusInfo,
    locations,
    departments,
    facilities,
    pathEdges,
    feedback,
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
    updateFeedbackStatus,
    deleteFeedback,
    exportDataJson,
    importDataJson,
    resetToSampleData,
    openOnMap,
    showToast,
  } = useCampus();

  // Admin Login form state
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('buildings');

  // Building CRUD form state
  const [editingLocId, setEditingLocId] = useState<string | null>(null);
  const [locForm, setLocForm] = useState({
    name: '',
    shortCode: '',
    category: 'academic' as LocationCategory,
    image: '',
    lat: campusInfo.centerLat,
    lng: campusInfo.centerLng,
    description: '',
    hours: '8:00 AM – 6:00 PM (Mon – Sat)',
    accessible: true,
    accessibilityNotes: 'Ground-level ramp and step-free walkway access.',
    hasRamp: true,
    hasElevator: false,
    isGate: false,
    isEmergency: false,
  });

  // Floor & Room CRUD state
  const [selectedBuildingForRooms, setSelectedBuildingForRooms] = useState<string>(
    locations[0]?.id || ''
  );
  const [newFloorNumber, setNewFloorNumber] = useState('0');
  const [newFloorLabel, setNewFloorLabel] = useState('');
  const [newFloorSummary, setNewFloorSummary] = useState('');
  const [targetFloorNum, setTargetFloorNum] = useState<number>(0);
  const [roomForm, setRoomForm] = useState({
    roomNumber: '',
    name: '',
    type: 'Classroom' as RoomType,
    department: '',
    capacity: '60',
    accessible: true,
  });

  // Department CRUD state
  const [editingDeptId, setEditingDeptId] = useState<string | null>(null);
  const [deptForm, setDeptForm] = useState({
    name: '',
    shortName: '',
    buildingId: locations[0]?.id || '',
    description: '',
    floorsInfo: '',
    roomNumbersText: '',
    hodOffice: '',
    labsText: '',
    contactEmail: '',
  });

  // Facility CRUD state
  const [editingFacId, setEditingFacId] = useState<string | null>(null);
  const [facForm, setFacForm] = useState({
    name: '',
    iconKey: 'library' as CampusFacility['iconKey'],
    locationId: locations[0]?.id || '',
    description: '',
    locationLabel: '',
    hours: '8:00 AM – 6:00 PM',
    accessibilityNote: 'Step-free entrance',
    isEmergency: false,
  });

  // Campus Info Settings state
  const [infoForm, setInfoForm] = useState(campusInfo);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [feedbackNoteDrafts, setFeedbackNoteDrafts] = useState<Record<string, string>>({});

  const selectedRoomBuilding = useMemo(() => {
    return (
      locations.find((l) => l.id === selectedBuildingForRooms) || locations[0] || null
    );
  }, [locations, selectedBuildingForRooms]);

  const openFeedbackCount = useMemo(
    () => feedback.filter((f) => f.status === 'open').length,
    [feedback]
  );

  // Auth Gate Screen
  if (!adminSession?.isAuthenticated) {
    const handleLogin = (e: React.FormEvent) => {
      e.preventDefault();
      setAuthError(null);
      const res = loginAdmin(username, password);
      if (!res.ok) {
        setAuthError(res.error || 'Login failed.');
      } else {
        setPassword('');
      }
    };

    const handleQuickDemoLogin = () => {
      setAuthError(null);
      loginAdmin('admin', 'amc2026');
    };

    return (
      <section className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-2xl border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#1B2B40] midnight-glass p-7 shadow-sm dark:shadow-xl dark:shadow-black/25 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3.5">
              <img
                src={CAMPUS_IMAGES.logo}
                alt={`${campusInfo.collegeName} Logo`}
                referrerPolicy="no-referrer"
                className="h-12 w-12 rounded-xl object-contain bg-[#001a4d] p-0.5 border border-slate-300 dark:border-[#304158] shrink-0"
              />
              <div>
                <div className="text-xs font-semibold text-blue-700 dark:text-[#38BDF8] flex items-center gap-1">
                  <Lock className="h-3.5 w-3.5" />
                  <span>{campusInfo.collegeName}</span>
                </div>
                <h1 className="text-2xl font-bold text-[#172554] dark:text-[#F1F5F9]">
                  Campus Admin Login
                </h1>
              </div>
            </div>
            <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
              Manage buildings, GPS coordinates, floor directories, rooms, departments, facilities, and user feedback.
            </p>
          </div>

          {authError && (
            <div className="rounded-xl border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 p-3 text-xs font-medium text-red-800 dark:text-red-300">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-user"
                className="block text-xs font-semibold text-[#1E293B] dark:text-slate-300 mb-1"
              >
                Username
              </label>
              <input
                id="admin-user"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                required
                className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3.5 py-2.5 text-sm text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:focus:ring-[#38BDF8]/30 focus:border-blue-700 dark:focus:border-[#38BDF8]"
              />
            </div>
            <div>
              <label
                htmlFor="admin-pass"
                className="block text-xs font-semibold text-[#1E293B] dark:text-slate-300 mb-1"
              >
                Password
              </label>
              <input
                id="admin-pass"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password (amc2026)"
                required
                className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3.5 py-2.5 text-sm text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:focus:ring-[#38BDF8]/30 focus:border-blue-700 dark:focus:border-[#38BDF8]"
              />
            </div>

            <div className="pt-1 space-y-2.5">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-[#38BDF8] dark:hover:bg-[#56CAF9] px-4 py-2.5 text-sm font-semibold text-white dark:text-[#0B1522] transition-colors cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Sign In to Dashboard</span>
              </button>
              <button
                type="button"
                onClick={handleQuickDemoLogin}
                className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-slate-50 dark:bg-[#24364D] hover:bg-slate-100 dark:hover:bg-[#2C415C] px-4 py-2 text-xs font-semibold text-[#172554] dark:text-[#F1F5F9] transition-colors cursor-pointer"
              >
                Quick Demo Sign In (admin / amc2026)
              </button>
            </div>
          </form>
        </div>
      </section>
    );
  }

  // Handlers for Buildings CRUD
  const resetLocForm = () => {
    setEditingLocId(null);
    setLocForm({
      name: '',
      shortCode: '',
      category: 'academic',
      image: '',
      lat: campusInfo.centerLat,
      lng: campusInfo.centerLng,
      description: '',
      hours: '8:00 AM – 6:00 PM (Mon – Sat)',
      accessible: true,
      accessibilityNotes: 'Ground-level ramp and step-free walkway access.',
      hasRamp: true,
      hasElevator: false,
      isGate: false,
      isEmergency: false,
    });
  };

  const handleEditLocation = (loc: CampusLocation) => {
    setEditingLocId(loc.id);
    setLocForm({
      name: loc.name,
      shortCode: loc.shortCode,
      category: loc.category,
      image: loc.image || '',
      lat: loc.lat,
      lng: loc.lng,
      description: loc.description,
      hours: loc.hours,
      accessible: loc.accessible,
      accessibilityNotes: loc.accessibilityNotes,
      hasRamp: loc.hasRamp,
      hasElevator: loc.hasElevator,
      isGate: Boolean(loc.isGate),
      isEmergency: Boolean(loc.isEmergency),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!locForm.name.trim() || !locForm.shortCode.trim()) {
      showToast('Building name and short code are required.', 'error');
      return;
    }
    if (!Number.isFinite(locForm.lat) || !Number.isFinite(locForm.lng)) {
      showToast('Please enter valid numeric latitude and longitude.', 'error');
      return;
    }

    if (editingLocId) {
      updateLocation(editingLocId, {
        ...locForm,
        name: locForm.name.trim(),
        shortCode: locForm.shortCode.trim().toUpperCase(),
        isSample: false,
      });
    } else {
      addLocation({
        ...locForm,
        name: locForm.name.trim(),
        shortCode: locForm.shortCode.trim().toUpperCase(),
        isSample: false,
        floors: [
          {
            floorNumber: 0,
            label: 'Ground Floor',
            summary: 'Main Entrance & Reception',
            hasAccessibleWashroom: locForm.accessible,
            hasDrinkingWater: true,
            rooms: [],
          },
        ],
      });
    }
    resetLocForm();
  };

  // Floor & Room handlers
  const handleAddFloor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoomBuilding) return;
    const fNum = Number(newFloorNumber);
    if (!Number.isInteger(fNum) || !newFloorLabel.trim()) {
      showToast('Enter a valid floor number and label.', 'error');
      return;
    }
    addFloorToLocation(selectedRoomBuilding.id, {
      floorNumber: fNum,
      label: newFloorLabel.trim(),
      summary: newFloorSummary.trim() || `${newFloorLabel.trim()} spaces`,
      hasAccessibleWashroom: true,
      hasDrinkingWater: true,
      rooms: [],
    });
    setTargetFloorNum(fNum);
    setNewFloorLabel('');
    setNewFloorSummary('');
  };

  const handleAddRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoomBuilding) return;
    if (!roomForm.roomNumber.trim() || !roomForm.name.trim()) {
      showToast('Room number and room name are required.', 'error');
      return;
    }
    addRoomToFloor(selectedRoomBuilding.id, targetFloorNum, {
      roomNumber: roomForm.roomNumber.trim().toUpperCase(),
      name: roomForm.name.trim(),
      type: roomForm.type,
      department: roomForm.department.trim() || undefined,
      capacity: roomForm.capacity ? Number(roomForm.capacity) : undefined,
      accessible: roomForm.accessible,
    });
    setRoomForm({
      roomNumber: '',
      name: '',
      type: 'Classroom',
      department: '',
      capacity: '60',
      accessible: true,
    });
  };

  // Department CRUD handlers
  const resetDeptForm = () => {
    setEditingDeptId(null);
    setDeptForm({
      name: '',
      shortName: '',
      buildingId: locations[0]?.id || '',
      description: '',
      floorsInfo: '',
      roomNumbersText: '',
      hodOffice: '',
      labsText: '',
      contactEmail: '',
    });
  };

  const handleEditDept = (dept: Department) => {
    setEditingDeptId(dept.id);
    setDeptForm({
      name: dept.name,
      shortName: dept.shortName,
      buildingId: dept.buildingId,
      description: dept.description,
      floorsInfo: dept.floorsInfo,
      roomNumbersText: dept.roomNumbers.join(', '),
      hodOffice: dept.hodOffice,
      labsText: dept.labs.join(', '),
      contactEmail: dept.contactEmail,
    });
  };

  const handleSaveDept = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptForm.name.trim() || !deptForm.shortName.trim()) {
      showToast('Department name and short code are required.', 'error');
      return;
    }
    const payload = {
      name: deptForm.name.trim(),
      shortName: deptForm.shortName.trim().toUpperCase(),
      buildingId: deptForm.buildingId || locations[0]?.id || '',
      description: deptForm.description.trim(),
      floorsInfo: deptForm.floorsInfo.trim() || 'Ground Floor',
      roomNumbers: deptForm.roomNumbersText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      hodOffice: deptForm.hodOffice.trim() || 'Department Office',
      labs: deptForm.labsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      contactEmail: deptForm.contactEmail.trim() || campusInfo.email,
      isSample: false,
    };

    if (editingDeptId) {
      updateDepartment(editingDeptId, payload);
    } else {
      addDepartment(payload);
    }
    resetDeptForm();
  };

  // Facility CRUD handlers
  const resetFacForm = () => {
    setEditingFacId(null);
    setFacForm({
      name: '',
      iconKey: 'library',
      locationId: locations[0]?.id || '',
      description: '',
      locationLabel: '',
      hours: '8:00 AM – 6:00 PM',
      accessibilityNote: 'Step-free entrance',
      isEmergency: false,
    });
  };

  const handleEditFac = (fac: CampusFacility) => {
    setEditingFacId(fac.id);
    setFacForm({
      name: fac.name,
      iconKey: fac.iconKey,
      locationId: fac.locationId,
      description: fac.description,
      locationLabel: fac.locationLabel,
      hours: fac.hours,
      accessibilityNote: fac.accessibilityNote,
      isEmergency: Boolean(fac.isEmergency),
    });
  };

  const handleSaveFac = (e: React.FormEvent) => {
    e.preventDefault();
    if (!facForm.name.trim() || !facForm.locationId) {
      showToast('Facility name and linked map location are required.', 'error');
      return;
    }
    const payload = {
      ...facForm,
      name: facForm.name.trim(),
      locationLabel: facForm.locationLabel.trim() || 'Campus Ground Level',
      isSample: false,
    };
    if (editingFacId) {
      updateFacility(editingFacId, payload);
    } else {
      addFacility(payload);
    }
    resetFacForm();
  };

  // Export JSON file download
  const handleDownloadBackup = () => {
    const json = exportDataJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `amc-campus-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Campus dataset JSON exported.', 'success');
  };

  const handleImportJson = () => {
    setImportError(null);
    const res = importDataJson(importText);
    if (!res.ok) {
      setImportError(res.error || 'Import failed.');
    } else {
      setImportText('');
    }
  };

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }>; count?: number }> = [
    { id: 'buildings', label: 'Buildings & Coords', icon: Building2, count: locations.length },
    { id: 'rooms', label: 'Floors & Rooms', icon: Layers },
    { id: 'departments', label: 'Departments', icon: GraduationCap, count: departments.length },
    { id: 'facilities', label: 'Facilities', icon: Wrench, count: facilities.length },
    { id: 'map-settings', label: 'Map & Pathways', icon: Settings },
    { id: 'feedback', label: 'User Feedback', icon: MessageSquare, count: openFeedbackCount },
  ];

  return (
    <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-[#304158] pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs text-blue-700 dark:text-[#38BDF8] font-semibold">
            <ShieldCheck className="h-4 w-4" />
            <span>
              {adminSession.role} ({adminSession.username}) · Local Storage Persistence Active
            </span>
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#172554] dark:text-[#F1F5F9]">
            Campus Navigation Admin Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#1B2B40] px-3 py-2 text-xs font-semibold text-[#1E293B] dark:text-[#F1F5F9] hover:bg-slate-50 dark:hover:bg-[#24364D] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5 text-blue-700 dark:text-[#38BDF8]" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={resetToSampleData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#1B2B40] px-3 py-2 text-xs font-semibold text-[#1E293B] dark:text-[#F1F5F9] hover:bg-slate-50 dark:hover:bg-[#24364D] transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5 text-blue-700 dark:text-[#38BDF8]" />
            <span>Reset Sample Data</span>
          </button>
          <button
            type="button"
            onClick={logoutAdmin}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#172554] dark:bg-[#24364D] hover:bg-slate-800 dark:hover:bg-[#2C415C] dark:border dark:border-[#304158] px-3.5 py-2 text-xs font-semibold text-white dark:text-[#F1F5F9] transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Dashboard Navigation Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#1B2B40] border border-slate-300 dark:border-[#304158]">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-blue-700 dark:bg-[#38BDF8] text-white dark:text-[#0B1522] shadow-xs'
                    : 'text-[#334155] dark:text-slate-300 hover:text-[#172554] hover:bg-white/70 dark:hover:text-[#F1F5F9] dark:hover:bg-[#24364D]/60'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`ml-0.5 font-mono text-[11px] tabular-nums ${
                      active ? 'text-blue-100 dark:text-[#0B1522]/80' : 'text-[#64748B] dark:text-slate-400'
                    }`}
                  >
                    ({tab.count})
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: BUILDINGS & COORDINATES CRUD */}
      {activeTab === 'buildings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Building Editor Form */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-[#304158] bg-white dark:bg-[#1B2B40] p-5 shadow-xs dark:shadow-lg dark:shadow-black/15 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#172554] dark:text-[#F1F5F9]">
                {editingLocId ? 'Edit Campus Building / Pin' : 'Add New Building / Pin'}
              </h2>
              {editingLocId && (
                <button
                  type="button"
                  onClick={resetLocForm}
                  className="text-xs font-semibold text-blue-700 dark:text-[#38BDF8] hover:underline cursor-pointer"
                >
                  Cancel edit
                </button>
              )}
            </div>

            <form onSubmit={handleSaveLocation} className="space-y-3.5">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-300 mb-1">
                    Building Name *
                  </label>
                  <input
                    type="text"
                    value={locForm.name}
                    onChange={(e) => setLocForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. Innovation & Research Block"
                    required
                    className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-300 mb-1">
                    Code *
                  </label>
                  <input
                    type="text"
                    value={locForm.shortCode}
                    onChange={(e) => setLocForm((p) => ({ ...p, shortCode: e.target.value }))}
                    placeholder="IRB"
                    maxLength={5}
                    required
                    className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm font-mono text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    value={locForm.category}
                    onChange={(e) =>
                      setLocForm((p) => ({ ...p, category: e.target.value as LocationCategory }))
                    }
                    className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                  >
                    {ALL_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {CATEGORY_META[cat].label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-300 mb-1">
                    Operating Hours
                  </label>
                  <input
                    type="text"
                    value={locForm.hours}
                    onChange={(e) => setLocForm((p) => ({ ...p, hours: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                  />
                </div>
              </div>

              <LocationImageUploader
                image={locForm.image}
                name={locForm.name}
                category={locForm.category}
                onChange={(nextImage) => setLocForm((p) => ({ ...p, image: nextImage }))}
              />

              {/* Coordinates + Interactive Map Picker */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-300 mb-1">
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="0.00001"
                    value={locForm.lat}
                    onChange={(e) =>
                      setLocForm((p) => ({ ...p, lat: parseFloat(e.target.value) || 0 }))
                    }
                    className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm font-mono tabular-nums text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-300 mb-1">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="0.00001"
                    value={locForm.lng}
                    onChange={(e) =>
                      setLocForm((p) => ({ ...p, lng: parseFloat(e.target.value) || 0 }))
                    }
                    className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm font-mono tabular-nums text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                  />
                </div>
              </div>

              <CoordinatePickerMap
                lat={locForm.lat}
                lng={locForm.lng}
                onChange={(lat, lng) => setLocForm((p) => ({ ...p, lat, lng }))}
              />

              <div>
                <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={locForm.description}
                  onChange={(e) => setLocForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Describe wings, departments, or services inside..."
                  className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                />
              </div>

              <div className="flex flex-wrap gap-4 text-xs font-medium text-[#334155] dark:text-slate-300">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={locForm.hasRamp}
                    onChange={(e) => setLocForm((p) => ({ ...p, hasRamp: e.target.checked }))}
                    className="accent-blue-700 dark:accent-[#38BDF8]"
                  />
                  <span>Wheelchair Ramp</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={locForm.hasElevator}
                    onChange={(e) => setLocForm((p) => ({ ...p, hasElevator: e.target.checked }))}
                    className="accent-blue-700 dark:accent-[#38BDF8]"
                  />
                  <span>Elevator</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={locForm.isEmergency}
                    onChange={(e) => setLocForm((p) => ({ ...p, isEmergency: e.target.checked }))}
                    className="accent-blue-700 dark:accent-[#38BDF8]"
                  />
                  <span>Emergency Point</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-[#38BDF8] dark:hover:bg-[#56CAF9] px-4 py-2.5 text-sm font-semibold text-white dark:text-[#0B1522] transition-colors cursor-pointer"
              >
                {editingLocId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                <span>{editingLocId ? 'Update Building' : 'Add Building to Map'}</span>
              </button>
            </form>
          </div>

          {/* Buildings Table */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-[#304158] bg-white dark:bg-[#1B2B40] shadow-xs dark:shadow-lg dark:shadow-black/15 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-[#304158] flex items-center justify-between">
              <h2 className="text-base font-bold text-[#172554] dark:text-[#F1F5F9]">
                Registered Campus Locations ({locations.length})
              </h2>
              <span className="text-xs text-[#64748B] dark:text-slate-400">
                Click Edit to modify pins or coordinates
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 dark:border-[#304158] bg-slate-50 dark:bg-[#24364D]/65 text-xs text-[#475569] dark:text-slate-300">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Building</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold">Coordinates</th>
                    <th className="px-4 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-[#304158]">
                  {locations.map((loc) => (
                    <tr
                      key={loc.id}
                      className="hover:bg-slate-50 dark:hover:bg-[#24364D]/45 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <LocationAvatar location={loc} size="sm" />
                          <div className="min-w-0">
                            <div className="font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
                              {loc.name}
                            </div>
                            <div className="text-xs text-[#64748B] dark:text-slate-400">
                              <span className="font-mono font-semibold text-blue-700 dark:text-[#818CF8]">{loc.shortCode}</span>
                              {' · '}
                              {loc.floors.length} floors
                              {loc.isSample ? ' · Sample Data' : ' · Custom'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#475569] dark:text-slate-300">
                        {CATEGORY_META[loc.category].label}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#334155] dark:text-slate-300">
                        {loc.lat.toFixed(5)}, {loc.lng.toFixed(5)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openOnMap(loc.id, { startRouting: false })}
                            title="View on map"
                            className="p-1.5 rounded-md text-[#475569] dark:text-slate-400 hover:text-blue-700 dark:hover:text-[#38BDF8] hover:bg-blue-50 dark:hover:bg-[#38BDF8]/15 transition-colors cursor-pointer"
                          >
                            <MapPin className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEditLocation(loc)}
                            title="Edit building"
                            className="p-1.5 rounded-md text-[#475569] dark:text-slate-400 hover:text-blue-700 dark:hover:text-[#38BDF8] hover:bg-blue-50 dark:hover:bg-[#38BDF8]/15 transition-colors cursor-pointer"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteLocation(loc.id)}
                            title="Delete building"
                            className="p-1.5 rounded-md text-[#475569] dark:text-slate-400 hover:text-red-700 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FLOORS & ROOMS MANAGER */}
      {activeTab === 'rooms' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-5">
            {/* Building selector */}
            <div className="rounded-2xl border border-slate-200 dark:border-[#304158] bg-white dark:bg-[#1B2B40] p-5 space-y-3 shadow-xs">
              <label className="block text-xs font-semibold text-[#172554] dark:text-[#F1F5F9]">
                Select Building to Manage Floors & Rooms
              </label>
              <select
                value={selectedRoomBuilding?.id || ''}
                onChange={(e) => {
                  setSelectedBuildingForRooms(e.target.value);
                  const b = locations.find((l) => l.id === e.target.value);
                  setTargetFloorNum(b?.floors[0]?.floorNumber ?? 0);
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
              >
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name} ({loc.shortCode}) — {loc.floors.length} floors
                  </option>
                ))}
              </select>
            </div>

            {/* Add Floor Form */}
            <form
              onSubmit={handleAddFloor}
              className="rounded-2xl border border-slate-200 dark:border-[#304158] bg-white dark:bg-[#1B2B40] p-5 space-y-3 shadow-xs"
            >
              <h2 className="text-sm font-bold text-[#172554] dark:text-[#F1F5F9]">
                Add Floor to {selectedRoomBuilding?.name}
              </h2>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">Floor #</label>
                  <input
                    type="number"
                    value={newFloorNumber}
                    onChange={(e) => setNewFloorNumber(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm font-mono text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">Floor Label *</label>
                  <input
                    type="text"
                    value={newFloorLabel}
                    onChange={(e) => setNewFloorLabel(e.target.value)}
                    placeholder="e.g. Fourth Floor"
                    required
                    className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">Summary</label>
                <input
                  type="text"
                  value={newFloorSummary}
                  onChange={(e) => setNewFloorSummary(e.target.value)}
                  placeholder="e.g. Research Labs & Faculty Offices"
                  className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                />
              </div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-blue-300 dark:border-[#38BDF8]/40 bg-blue-50 dark:bg-[#24364D] px-3 py-2 text-xs font-semibold text-[#172554] dark:text-[#38BDF8] hover:bg-blue-100 dark:hover:bg-[#2C415C] transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 text-blue-700 dark:text-[#38BDF8]" />
                <span>Add / Update Floor</span>
              </button>
            </form>

            {/* Add Room Form */}
            {selectedRoomBuilding && selectedRoomBuilding.floors.length > 0 && (
              <form
                onSubmit={handleAddRoom}
                className="rounded-2xl border border-slate-200 dark:border-[#304158] bg-white dark:bg-[#1B2B40] p-5 space-y-3 shadow-xs"
              >
                <h2 className="text-sm font-bold text-[#172554] dark:text-[#F1F5F9]">
                  Add Classroom, Lab or Office
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">Target Floor</label>
                    <select
                      value={targetFloorNum}
                      onChange={(e) => setTargetFloorNum(Number(e.target.value))}
                      className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                    >
                      {selectedRoomBuilding.floors.map((f) => (
                        <option key={f.floorNumber} value={f.floorNumber}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">Room Number *</label>
                    <input
                      type="text"
                      value={roomForm.roomNumber}
                      onChange={(e) =>
                        setRoomForm((p) => ({ ...p, roomNumber: e.target.value }))
                      }
                      placeholder="CS-401"
                      required
                      className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm font-mono text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">Room Name *</label>
                  <input
                    type="text"
                    value={roomForm.name}
                    onChange={(e) => setRoomForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. Robotics & Autonomous Systems Lab"
                    required
                    className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">Room Type</label>
                    <select
                      value={roomForm.type}
                      onChange={(e) =>
                        setRoomForm((p) => ({ ...p, type: e.target.value as RoomType }))
                      }
                      className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                    >
                      {ROOM_TYPES.map((rt) => (
                        <option key={rt} value={rt}>
                          {rt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">Capacity</label>
                    <input
                      type="number"
                      value={roomForm.capacity}
                      onChange={(e) =>
                        setRoomForm((p) => ({ ...p, capacity: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm font-mono text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-[#38BDF8] dark:hover:bg-[#56CAF9] px-4 py-2 text-xs font-semibold text-white dark:text-[#0B1522] transition-colors cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Room</span>
                </button>
              </form>
            )}
          </div>

          {/* Right: Floor & Room Directory */}
          <div className="lg:col-span-7 space-y-4">
            {selectedRoomBuilding && selectedRoomBuilding.floors.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 dark:border-[#304158] bg-white/70 dark:bg-transparent p-8 text-center text-sm text-[#475569] dark:text-slate-400">
                No floors added yet for {selectedRoomBuilding.name}. Add a floor on the left to start registering rooms.
              </div>
            ) : (
              selectedRoomBuilding?.floors.map((floor) => (
                <div
                  key={floor.floorNumber}
                  className="rounded-2xl border border-slate-200 dark:border-[#304158] bg-white dark:bg-[#1B2B40] shadow-xs overflow-hidden"
                >
                  <div className="px-5 py-3.5 border-b border-slate-200 dark:border-[#304158] bg-slate-50 dark:bg-[#24364D]/65 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-[#172554] dark:text-[#F1F5F9]">
                        {floor.label}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-slate-400">
                        {floor.summary}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        deleteFloorFromLocation(selectedRoomBuilding.id, floor.floorNumber)
                      }
                      className="text-xs font-medium text-[#475569] dark:text-slate-400 hover:text-red-700 dark:hover:text-red-400 cursor-pointer"
                    >
                      Remove floor
                    </button>
                  </div>
                  <div className="divide-y divide-slate-200 dark:divide-[#304158]">
                    {floor.rooms.length === 0 ? (
                      <div className="px-5 py-4 text-xs text-[#64748B] dark:text-slate-400">
                        No rooms registered on this floor yet.
                      </div>
                    ) : (
                      floor.rooms.map((room) => (
                        <div
                          key={room.id}
                          className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50 hover:dark:bg-[#24364D]/35 transition-colors"
                        >
                          <div>
                            <span className="font-mono text-xs font-semibold text-blue-700 dark:text-[#38BDF8] mr-2">
                              {room.roomNumber}
                            </span>
                            <span className="text-sm font-medium text-[#1E293B] dark:text-[#F1F5F9]">
                              {room.name}
                            </span>
                            <div className="text-xs text-[#64748B] dark:text-slate-400">
                              {room.type}
                              {room.capacity ? ` · Cap. ${room.capacity}` : ''}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              deleteRoomFromFloor(
                                selectedRoomBuilding.id,
                                floor.floorNumber,
                                room.id
                              )
                            }
                            aria-label={`Delete room ${room.roomNumber}`}
                            className="p-1.5 text-[#64748B] dark:text-slate-400 hover:text-red-700 dark:hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: DEPARTMENTS CRUD */}
      {activeTab === 'departments' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveDept}
            className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-[#304158] bg-white dark:bg-[#1B2B40] p-5 space-y-3.5 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#172554] dark:text-[#F1F5F9]">
                {editingDeptId ? 'Edit Department' : 'Add Department'}
              </h2>
              {editingDeptId && (
                <button
                  type="button"
                  onClick={resetDeptForm}
                  className="text-xs font-semibold text-blue-700 dark:text-[#38BDF8] hover:underline cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">Department Name *</label>
                <input
                  type="text"
                  value={deptForm.name}
                  onChange={(e) => setDeptForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Artificial Intelligence & Data Science"
                  required
                  className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">Short Code *</label>
                <input
                  type="text"
                  value={deptForm.shortName}
                  onChange={(e) => setDeptForm((p) => ({ ...p, shortName: e.target.value }))}
                  placeholder="AIDS"
                  required
                  className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm font-mono text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">Host Building</label>
              <select
                value={deptForm.buildingId}
                onChange={(e) => setDeptForm((p) => ({ ...p, buildingId: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
              >
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">Floor Info</label>
                <input
                  type="text"
                  value={deptForm.floorsInfo}
                  onChange={(e) => setDeptForm((p) => ({ ...p, floorsInfo: e.target.value }))}
                  placeholder="1st & 2nd Floors"
                  className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">HOD Office</label>
                <input
                  type="text"
                  value={deptForm.hodOffice}
                  onChange={(e) => setDeptForm((p) => ({ ...p, hodOffice: e.target.value }))}
                  placeholder="CS-201"
                  className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">
                Room Numbers (comma-separated)
              </label>
              <input
                type="text"
                value={deptForm.roomNumbersText}
                onChange={(e) =>
                  setDeptForm((p) => ({ ...p, roomNumbersText: e.target.value }))
                }
                placeholder="CS-101, CS-102, CS-104"
                className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm font-mono text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">Labs (comma-separated)</label>
              <input
                type="text"
                value={deptForm.labsText}
                onChange={(e) => setDeptForm((p) => ({ ...p, labsText: e.target.value }))}
                placeholder="Deep Learning Lab, Cloud Studio"
                className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">Description</label>
              <textarea
                rows={2}
                value={deptForm.description}
                onChange={(e) => setDeptForm((p) => ({ ...p, description: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-[#38BDF8] dark:hover:bg-[#56CAF9] px-4 py-2.5 text-sm font-semibold text-white dark:text-[#0B1522] transition-colors cursor-pointer"
            >
              {editingDeptId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              <span>{editingDeptId ? 'Update Department' : 'Add Department'}</span>
            </button>
          </form>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-[#304158] bg-white dark:bg-[#1B2B40] shadow-xs divide-y divide-slate-200 dark:divide-[#304158] overflow-hidden">
            {departments.map((dept) => {
              const bld = locations.find((l) => l.id === dept.buildingId);
              return (
                <div
                  key={dept.id}
                  className="p-4 flex items-start justify-between gap-4 hover:bg-slate-50 dark:hover:bg-[#24364D]/45 transition-colors"
                >
                  <div>
                    <div className="text-sm font-bold text-[#1E293B] dark:text-[#F1F5F9]">
                      {dept.name}{' '}
                      <span className="font-mono text-xs font-semibold text-blue-700 dark:text-[#38BDF8]">
                        ({dept.shortName})
                      </span>
                    </div>
                    <div className="mt-0.5 text-xs text-[#475569] dark:text-slate-400">
                      {bld?.name || 'Unassigned'} · {dept.floorsInfo} · Rooms:{' '}
                      <span className="font-mono text-[#334155] dark:text-slate-300">{dept.roomNumbers.join(', ')}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEditDept(dept)}
                      className="p-1.5 rounded-md text-[#475569] dark:text-slate-400 hover:text-blue-700 dark:hover:text-[#38BDF8] hover:bg-blue-50 hover:dark:bg-[#38BDF8]/15 transition-colors cursor-pointer"
                      title="Edit department"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteDepartment(dept.id)}
                      className="p-1.5 rounded-md text-[#475569] dark:text-slate-400 hover:text-red-700 dark:hover:text-red-400 hover:bg-red-50 hover:dark:bg-red-950/50 transition-colors cursor-pointer"
                      title="Delete department"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: FACILITIES CRUD */}
      {activeTab === 'facilities' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveFac}
            className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-[#304158] bg-white dark:bg-[#1B2B40] p-5 space-y-3.5 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#172554] dark:text-[#F1F5F9]">
                {editingFacId ? 'Edit Campus Facility' : 'Add Campus Facility'}
              </h2>
              {editingFacId && (
                <button
                  type="button"
                  onClick={resetFacForm}
                  className="text-xs font-semibold text-blue-700 dark:text-[#38BDF8] hover:underline cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">Facility Name *</label>
              <input
                type="text"
                value={facForm.name}
                onChange={(e) => setFacForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Campus Stationary & Print Hub"
                required
                className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">Map Pin Location</label>
                <select
                  value={facForm.locationId}
                  onChange={(e) => setFacForm((p) => ({ ...p, locationId: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                >
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">Icon Style</label>
                <select
                  value={facForm.iconKey}
                  onChange={(e) =>
                    setFacForm((p) => ({
                      ...p,
                      iconKey: e.target.value as CampusFacility['iconKey'],
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                >
                  {FACILITY_ICON_KEYS.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">Location Label</label>
                <input
                  type="text"
                  value={facForm.locationLabel}
                  onChange={(e) =>
                    setFacForm((p) => ({ ...p, locationLabel: e.target.value }))
                  }
                  placeholder="Ground Floor · Plaza"
                  className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">Hours</label>
                <input
                  type="text"
                  value={facForm.hours}
                  onChange={(e) => setFacForm((p) => ({ ...p, hours: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">Description</label>
              <textarea
                rows={2}
                value={facForm.description}
                onChange={(e) => setFacForm((p) => ({ ...p, description: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-[#38BDF8] dark:hover:bg-[#56CAF9] px-4 py-2.5 text-sm font-semibold text-white dark:text-[#0B1522] transition-colors cursor-pointer"
            >
              {editingFacId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              <span>{editingFacId ? 'Update Facility' : 'Add Facility'}</span>
            </button>
          </form>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-[#304158] bg-white dark:bg-[#1B2B40] shadow-xs divide-y divide-slate-200 dark:divide-[#304158] overflow-hidden">
            {facilities.map((fac) => (
              <div
                key={fac.id}
                className="p-4 flex items-start justify-between gap-4 hover:bg-slate-50 dark:hover:bg-[#24364D]/45 transition-colors"
              >
                <div>
                  <div className="text-sm font-bold text-[#1E293B] dark:text-[#F1F5F9]">
                    {fac.name}
                  </div>
                  <div className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
                    {fac.locationLabel} · {fac.hours}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEditFac(fac)}
                    className="p-1.5 rounded-md text-[#475569] dark:text-slate-400 hover:text-blue-700 dark:hover:text-[#38BDF8] hover:bg-blue-50 hover:dark:bg-[#38BDF8]/15 transition-colors cursor-pointer"
                    title="Edit facility"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteFacility(fac.id)}
                    className="p-1.5 rounded-md text-[#475569] dark:text-slate-400 hover:text-red-700 dark:hover:text-red-400 hover:bg-red-50 hover:dark:bg-red-950/50 transition-colors cursor-pointer"
                    title="Delete facility"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: CAMPUS MAP SETTINGS, PATHWAYS & JSON BACKUP */}
      {activeTab === 'map-settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateCampusInfo(infoForm);
            }}
            className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-[#304158] bg-white dark:bg-[#1B2B40] p-5 space-y-4 shadow-xs"
          >
            <h2 className="text-base font-bold text-[#172554] dark:text-[#F1F5F9]">
              Campus Information & Map Center
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">College / University Name</label>
                <input
                  type="text"
                  value={infoForm.collegeName}
                  onChange={(e) => setInfoForm((p) => ({ ...p, collegeName: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">Street Address</label>
                <input
                  type="text"
                  value={infoForm.address}
                  onChange={(e) => setInfoForm((p) => ({ ...p, address: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">Map Center Latitude</label>
                <input
                  type="number"
                  step="0.00001"
                  value={infoForm.centerLat}
                  onChange={(e) =>
                    setInfoForm((p) => ({ ...p, centerLat: parseFloat(e.target.value) || 0 }))
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm font-mono tabular-nums text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">Map Center Longitude</label>
                <input
                  type="number"
                  step="0.00001"
                  value={infoForm.centerLng}
                  onChange={(e) =>
                    setInfoForm((p) => ({ ...p, centerLng: parseFloat(e.target.value) || 0 }))
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm font-mono tabular-nums text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">Emergency Helpline</label>
                <input
                  type="text"
                  value={infoForm.emergencyPhone}
                  onChange={(e) =>
                    setInfoForm((p) => ({ ...p, emergencyPhone: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm font-mono text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1E293B] dark:text-slate-400 mb-1">Helpdesk Email</label>
                <input
                  type="email"
                  value={infoForm.email}
                  onChange={(e) => setInfoForm((p) => ({ ...p, email: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-[#38BDF8] dark:hover:bg-[#56CAF9] px-4 py-2 text-sm font-semibold text-white dark:text-[#0B1522] transition-colors cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>Save Campus Settings</span>
            </button>

            {/* Import JSON */}
            <div className="pt-5 border-t border-slate-200 dark:border-[#304158] space-y-2.5">
              <h3 className="text-sm font-bold text-[#172554] dark:text-[#F1F5F9]">
                Import Custom Campus JSON
              </h3>
              <p className="text-xs text-[#475569] dark:text-slate-400">
                Paste an exported campus JSON configuration to bulk-replace buildings, coordinates, and departments.
              </p>
              {importError && (
                <div className="text-xs font-medium text-red-700 dark:text-red-400">{importError}</div>
              )}
              <textarea
                rows={4}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder='{"campusInfo": {...}, "locations": [...]}'
                className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-2 text-xs font-mono text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
              />
              <button
                type="button"
                onClick={handleImportJson}
                disabled={!importText.trim()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#24364D] px-3.5 py-2 text-xs font-semibold text-[#1E293B] dark:text-[#F1F5F9] hover:bg-slate-50 dark:hover:bg-[#2C415C] transition-colors disabled:opacity-45 cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5 text-blue-700 dark:text-[#38BDF8]" />
                <span>Import JSON Dataset</span>
              </button>
            </div>
          </form>

          {/* Pathway Accessibility Controls */}
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-[#304158] bg-white dark:bg-[#1B2B40] shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-[#304158]">
              <h2 className="text-base font-bold text-[#172554] dark:text-[#F1F5F9]">
                Campus Pedestrian Pathways ({pathEdges.length})
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Toggle step-free accessibility status for any walkway segment used by the campus pathway overlay.
              </p>
            </div>
            <div className="max-h-[520px] overflow-y-auto divide-y divide-slate-200 dark:divide-[#304158]">
              {pathEdges.map((edge) => (
                <div
                  key={edge.id}
                  className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50 hover:dark:bg-[#24364D]/35 transition-colors"
                >
                  <div>
                    <div className="text-sm font-medium text-[#1E293B] dark:text-[#F1F5F9]">
                      {edge.pathName}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400">
                      {edge.accessible ? 'Step-Free Ramp / Paved Path' : 'Contains Outdoor Steps'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => togglePathEdgeAccessibility(edge.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      edge.accessible
                        ? 'bg-blue-50 dark:bg-[#24364D] text-blue-800 dark:text-[#38BDF8] border border-blue-200 dark:border-[#304158]'
                        : 'bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-900/60'
                    }`}
                  >
                    {edge.accessible ? 'Step-Free' : 'Has Steps'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: USER FEEDBACK MANAGEMENT */}
      {activeTab === 'feedback' && (
        <div className="space-y-4">
          {feedback.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-[#304158] bg-white/70 dark:bg-transparent p-10 text-center text-sm text-[#475569] dark:text-slate-400">
              No feedback submissions yet. Messages submitted from the Contact page will appear here.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {feedback.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-200 dark:border-[#304158] bg-white dark:bg-[#1B2B40] p-5 shadow-xs flex flex-col justify-between space-y-4 transition-colors hover:border-slate-300 hover:dark:border-[#38BDF8]/40"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-[#64748B] dark:text-slate-400">
                        {item.category} · {item.role}
                      </span>
                      <span
                        className={`font-semibold ${
                          item.status === 'resolved'
                            ? 'text-emerald-800 dark:text-emerald-400'
                            : 'text-amber-800 dark:text-amber-400'
                        }`}
                      >
                        {item.status === 'resolved' ? 'Resolved' : 'Open'}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#1E293B] dark:text-[#F1F5F9]">
                      {item.name}{' '}
                      <span className="text-xs font-normal text-[#64748B] dark:text-slate-400">({item.email})</span>
                    </h3>
                    <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                      {item.message}
                    </p>
                    {item.adminNote && (
                      <div className="rounded-lg bg-slate-50 dark:bg-[#101C2C]/70 border border-slate-200 dark:border-[#304158] p-2.5 text-xs text-[#334155] dark:text-slate-300">
                        <strong className="text-[#172554] dark:text-[#38BDF8]">Admin Note: </strong>
                        {item.adminNote}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2.5 pt-3 border-t border-slate-200 dark:border-[#304158]">
                    <input
                      type="text"
                      value={feedbackNoteDrafts[item.id] ?? item.adminNote ?? ''}
                      onChange={(e) =>
                        setFeedbackNoteDrafts((p) => ({ ...p, [item.id]: e.target.value }))
                      }
                      placeholder="Add resolution note..."
                      className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] px-3 py-1.5 text-xs text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-700 dark:focus:border-[#38BDF8]"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateFeedbackStatus(
                            item.id,
                            item.status === 'resolved' ? 'open' : 'resolved',
                            feedbackNoteDrafts[item.id] ?? item.adminNote
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-[#38BDF8] dark:hover:bg-[#56CAF9] px-3 py-1.5 text-xs font-semibold text-white dark:text-[#0B1522] transition-colors cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>
                          {item.status === 'resolved' ? 'Reopen Issue' : 'Mark Resolved'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteFeedback(item.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 dark:text-red-400 hover:underline cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
