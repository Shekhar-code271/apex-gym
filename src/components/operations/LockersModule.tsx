import React, { useState } from 'react';
import { KeyRound, Lock, Unlock, AlertTriangle, Wrench, CheckCircle2, User, Search, Plus } from 'lucide-react';
import { useGym } from '../../context/GymContext';
import { Locker } from '../../types';

export const LockersModule: React.FC = () => {
  const { lockers, assignLocker, releaseLocker, members, addToast } = useGym();
  const [floorFilter, setFloorFilter] = useState<number | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Selected Locker for Assignment Modal
  const [selectedLocker, setSelectedLocker] = useState<Locker | null>(null);
  const [assignForm, setAssignForm] = useState({
    memberId: '',
    pinCode: '4921',
    expiryDate: new Date(Date.now() + 90 * 24 * 3600 * 1000).toISOString().substring(0, 10)
  });

  // Stats
  const totalLockers = lockers.length;
  const occupiedCount = lockers.filter((l) => l.status === 'Occupied' || l.status === 'Expiring Soon').length;
  const availableCount = lockers.filter((l) => l.status === 'Available').length;
  const maintenanceCount = lockers.filter((l) => l.status === 'Maintenance').length;
  const occupancyRate = Math.round((occupiedCount / totalLockers) * 100);

  const filteredLockers = lockers.filter((l) => {
    if (floorFilter !== 'All' && l.floor !== floorFilter) return false;
    if (statusFilter !== 'All' && l.status !== statusFilter) return false;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const matchNum = l.number.toLowerCase().includes(q);
      const matchMem = l.assignedMemberName?.toLowerCase().includes(q);
      return matchNum || matchMem;
    }
    return true;
  });

  const handleOpenAssign = (locker: Locker) => {
    setSelectedLocker(locker);
    // Generate 4-digit PIN
    const randomPin = Math.floor(1000 + Math.random() * 9000).toString();
    setAssignForm({
      memberId: members[0]?.memberId || '',
      pinCode: randomPin,
      expiryDate: new Date(Date.now() + 90 * 24 * 3600 * 1000).toISOString().substring(0, 10)
    });
  };

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLocker) return;

    const mem = members.find((m) => m.memberId === assignForm.memberId);
    if (!mem) return;

    assignLocker(
      selectedLocker.id,
      mem.memberId,
      mem.name,
      assignForm.pinCode,
      assignForm.expiryDate
    );

    setSelectedLocker(null);
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-cyan-500/10 text-cyan-400 rounded-xl border border-cyan-500/20">
            <KeyRound className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-wide">Locker Management</h1>
            <p className="text-xs text-slate-400">
              Interactive smart locker grid, digital PIN keys, member assignments & maintenance
            </p>
          </div>
        </div>

        {/* Stats Badges */}
        <div className="flex items-center gap-3 text-xs">
          <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-slate-400 block text-[10px]">Occupancy</span>
            <span className="font-bold text-white text-sm">{occupancyRate}% ({occupiedCount}/{totalLockers})</span>
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-slate-400 block text-[10px]">Available</span>
            <span className="font-bold text-emerald-400 text-sm">{availableCount} Lockers</span>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          {/* Floor selector */}
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
            {(['All', 1, 2] as const).map((floor) => (
              <button
                key={String(floor)}
                onClick={() => setFloorFilter(floor)}
                className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                  floorFilter === floor
                    ? 'bg-cyan-500 text-slate-950 shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {floor === 'All' ? 'All Floors' : `Floor ${floor}`}
              </button>
            ))}
          </div>

          {/* Status selector */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-slate-200"
          >
            <option value="All">All Statuses</option>
            <option value="Available">Available</option>
            <option value="Occupied">Occupied</option>
            <option value="Expiring Soon">Expiring Soon</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search Locker # or Member..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>
      </div>

      {/* Interactive Locker Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
        {filteredLockers.map((locker) => {
          let cardColor = 'bg-slate-950 border-slate-800 hover:border-emerald-500/50';
          let iconColor = 'text-emerald-400';
          let StatusIcon = Unlock;

          if (locker.status === 'Occupied') {
            cardColor = 'bg-slate-900 border-slate-700/80 hover:border-cyan-500/50';
            iconColor = 'text-cyan-400';
            StatusIcon = Lock;
          } else if (locker.status === 'Expiring Soon') {
            cardColor = 'bg-amber-950/20 border-amber-500/50';
            iconColor = 'text-amber-400';
            StatusIcon = AlertTriangle;
          } else if (locker.status === 'Maintenance') {
            cardColor = 'bg-rose-950/20 border-rose-500/40 opacity-70';
            iconColor = 'text-rose-400';
            StatusIcon = Wrench;
          }

          return (
            <div
              key={locker.id}
              className={`p-3.5 rounded-2xl border transition-all duration-200 shadow-lg flex flex-col justify-between ${cardColor}`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono font-black text-white text-sm">{locker.number}</span>
                  <StatusIcon className={`w-4 h-4 ${iconColor}`} />
                </div>
                <span className="text-[10px] text-slate-500 block mt-0.5">Floor {locker.floor}</span>

                {locker.assignedMemberName ? (
                  <div className="mt-2.5 p-2 rounded-lg bg-slate-950/80 border border-slate-800/80 space-y-1">
                    <span className="font-bold text-white text-xs block truncate" title={locker.assignedMemberName}>
                      {locker.assignedMemberName}
                    </span>
                    <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                      <span>PIN: <strong className="text-cyan-400">{locker.pinCode || '****'}</strong></span>
                    </div>
                    <span className="text-[9px] text-slate-500 block truncate">Exp: {locker.expiryDate}</span>
                  </div>
                ) : (
                  <div className="mt-2.5 p-2 rounded-lg bg-emerald-950/10 border border-emerald-500/20 text-center">
                    <span className="text-xs font-semibold text-emerald-400">Available</span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-3 pt-2 border-t border-slate-800/60 flex items-center justify-between text-xs">
                {locker.status === 'Available' ? (
                  <button
                    onClick={() => handleOpenAssign(locker)}
                    className="w-full py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-[11px] transition-all shadow"
                  >
                    Assign Member
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      if (confirm(`Release locker ${locker.number}?`)) {
                        releaseLocker(locker.id);
                      }
                    }}
                    className="w-full py-1 bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white font-semibold rounded-lg text-[11px] transition-all"
                  >
                    Release Locker
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Locker Assignment Modal */}
      {selectedLocker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl shadow-2xl p-5 space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">Assign Locker {selectedLocker.number}</h3>
              <button onClick={() => setSelectedLocker(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleAssignSubmit} className="space-y-3">
              <div>
                <label className="font-semibold text-slate-300 block mb-1">Select Member:</label>
                <select
                  required
                  value={assignForm.memberId}
                  onChange={(e) => setAssignForm({ ...assignForm, memberId: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.memberId}>
                      {m.name} ({m.memberId})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Digital Locker PIN Code (4 Digits):</label>
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={assignForm.pinCode}
                  onChange={(e) => setAssignForm({ ...assignForm, pinCode: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono font-bold tracking-widest text-sm text-center"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Locker Rental Expiry Date:</label>
                <input
                  type="date"
                  required
                  value={assignForm.expiryDate}
                  onChange={(e) => setAssignForm({ ...assignForm, expiryDate: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedLocker(null)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl shadow-lg shadow-cyan-500/20"
                >
                  Confirm Locker Key
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
