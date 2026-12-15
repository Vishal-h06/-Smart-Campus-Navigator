import React, { useEffect, useState } from 'react';
import { Accessibility, Building2, Droplets, Layers, Search } from 'lucide-react';
import { CampusLocation } from '../../types/campus';

interface FloorExplorerProps {
  location: CampusLocation;
  highlightedRoom?: string;
}

export const FloorExplorer: React.FC<FloorExplorerProps> = ({
  location,
  highlightedRoom,
}) => {
  const [selectedFloorNum, setSelectedFloorNum] = useState<number>(
    location.floors[0]?.floorNumber ?? 0
  );
  const [roomFilter, setRoomFilter] = useState('');

  useEffect(() => {
    if (highlightedRoom) {
      const matchingFloor = location.floors.find((f) =>
        f.rooms.some(
          (r) =>
            r.roomNumber.toLowerCase() === highlightedRoom.toLowerCase() ||
            highlightedRoom.toLowerCase().includes(r.roomNumber.toLowerCase())
        )
      );
      if (matchingFloor) {
        setSelectedFloorNum(matchingFloor.floorNumber);
        return;
      }
    }
    setSelectedFloorNum(location.floors[0]?.floorNumber ?? 0);
  }, [location.id, location.floors, highlightedRoom]);

  if (!location.floors || location.floors.length === 0) {
    return (
      <div className="rounded-xl border border-slate-300 dark:border-[#304158] bg-slate-50 dark:bg-[#24364D]/60 p-4 text-sm text-[#475569] dark:text-slate-300">
        Outdoor campus location — no indoor floors registered. Administrators can add floor layouts from the Admin Dashboard.
      </div>
    );
  }

  const currentFloor =
    location.floors.find((f) => f.floorNumber === selectedFloorNum) || location.floors[0];

  const q = roomFilter.trim().toLowerCase();
  const visibleRooms = q
    ? currentFloor.rooms.filter(
        (r) =>
          r.roomNumber.toLowerCase().includes(q) ||
          r.name.toLowerCase().includes(q) ||
          r.type.toLowerCase().includes(q) ||
          (r.department && r.department.toLowerCase().includes(q))
      )
    : currentFloor.rooms;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-bold text-[#172554] dark:text-[#F1F5F9]">
          <Layers className="h-4 w-4 text-blue-700 dark:text-[#38BDF8] shrink-0" />
          <span>Floor-Wise Navigation</span>
        </div>
        <span className="text-xs font-mono font-medium tabular-nums text-[#64748B] dark:text-slate-400">
          {location.floors.length} {location.floors.length === 1 ? 'Level' : 'Levels'}
        </span>
      </div>

      {/* Floor Selector Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-[#101C2C] border border-slate-300 dark:border-[#304158]">
        {location.floors.map((floor) => {
          const isActive = floor.floorNumber === currentFloor.floorNumber;
          return (
            <button
              key={floor.floorNumber}
              type="button"
              onClick={() => setSelectedFloorNum(floor.floorNumber)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-white dark:bg-[#24364D] text-[#172554] dark:text-[#38BDF8] shadow-xs'
                  : 'text-[#475569] dark:text-slate-400 hover:text-[#172554] dark:hover:text-[#F1F5F9]'
              }`}
            >
              {floor.label}
            </button>
          );
        })}
      </div>

      {/* Floor Summary & Amenities */}
      <div className="rounded-lg border border-slate-200 dark:border-[#304158] bg-slate-50 dark:bg-[#24364D]/60 p-3 space-y-2">
        <p className="text-xs font-semibold text-[#334155] dark:text-slate-200">
          {currentFloor.summary}
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748B] dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Building2 className="h-3.5 w-3.5 text-[#64748B] dark:text-slate-400" />
            <span className="font-mono tabular-nums text-[#334155] dark:text-slate-300">{currentFloor.rooms.length}</span> spaces
          </span>
          {currentFloor.hasAccessibleWashroom && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-medium text-blue-700 dark:text-[#818CF8]">
                <Accessibility className="h-3.5 w-3.5" />
                Accessible Washroom
              </span>
            </>
          )}
          {currentFloor.hasDrinkingWater && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-medium text-sky-800 dark:text-[#38BDF8]">
                <Droplets className="h-3.5 w-3.5" />
                RO Drinking Water
              </span>
            </>
          )}
        </div>
      </div>

      {/* Filter rooms on this floor */}
      {currentFloor.rooms.length > 3 && (
        <div className="relative">
          <Search className="h-3.5 w-3.5 text-[#64748B] dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={roomFilter}
            onChange={(e) => setRoomFilter(e.target.value)}
            placeholder={`Filter rooms on ${currentFloor.label}...`}
            className="w-full rounded-lg border border-slate-300 dark:border-[#304158] bg-white dark:bg-[#101C2C] pl-8 pr-3 py-1.5 text-xs text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:focus:ring-[#38BDF8]/30 focus:border-blue-700 dark:focus:border-[#38BDF8]"
          />
        </div>
      )}

      {/* Room Roster */}
      <div className="divide-y divide-slate-200 dark:divide-[#304158]/80 rounded-lg border border-slate-200 dark:border-[#304158] bg-white dark:bg-[#101C2C]/70 overflow-hidden">
        {visibleRooms.length === 0 ? (
          <div className="p-4 text-xs text-[#475569] dark:text-slate-400 text-center">
            No rooms match &ldquo;{roomFilter}&rdquo; on this floor.
          </div>
        ) : (
          visibleRooms.map((room) => {
            const isHighlighted =
              highlightedRoom &&
              (room.roomNumber.toLowerCase() === highlightedRoom.toLowerCase() ||
                highlightedRoom.toLowerCase().includes(room.roomNumber.toLowerCase()));

            return (
              <div
                key={room.id}
                className={`px-3 py-2.5 flex items-start justify-between gap-3 transition-colors ${
                  isHighlighted
                    ? 'bg-blue-50/90 dark:bg-[#38BDF8]/15'
                    : 'hover:bg-slate-50 dark:hover:bg-[#24364D]/60'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold tabular-nums text-blue-700 dark:text-[#38BDF8] shrink-0">
                      {room.roomNumber}
                    </span>
                    <span className="text-sm font-medium text-[#1E293B] dark:text-[#F1F5F9] truncate">
                      {room.name}
                    </span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-[#64748B] dark:text-slate-400">
                    <span>{room.type}</span>
                    {room.department && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{room.department}</span>
                      </>
                    )}
                    {room.capacity && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">Cap. {room.capacity}</span>
                      </>
                    )}
                  </div>
                </div>
                {room.accessible && (
                  <span
                    title="Wheelchair accessible room"
                    className="text-blue-700 dark:text-[#818CF8] shrink-0 mt-0.5"
                  >
                    <Accessibility className="h-3.5 w-3.5" />
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
