import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Building,
  Bell,
  MessageCircle,
  Plus,
  UserCheck,
  ChevronDown,
  Shield,
  CreditCard,
  UserPlus,
  ShoppingBag,
  CheckCircle2,
  AlertTriangle,
  X,
  Command,
  Lock,
  Eye,
  EyeOff,
  Clock,
  Database
} from 'lucide-react';
import { useGym } from '../../context/GymContext';
import { Role, Member } from '../../types';
import { formatINR } from '../../utils/formatters';
import { ShiftModal } from '../security/ShiftModal';

export const TopBar: React.FC = () => {
  const {
    currentRole,
    setCurrentRole,
    currentBranch,
    allBranches,
    setCurrentBranch,
    globalSearch,
    setGlobalSearch,
    members,
    invoices,
    setActiveModule,
    setActiveSubModule,
    punchIn,
    setIsAddMemberModalOpen,
    setIsQuickPunchOpen,
    setIsWhatsAppQuickModalOpen,
    addToast,
    privacyMode,
    togglePrivacyMode,
    lockTerminal,
    currentShift,
    isSupabaseConfigured,
    isSupabaseConnected
  } = useGym();

  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isBranchDropdownOpen, setIsBranchDropdownOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);
  const branchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const quickAddRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut Ctrl+K to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setIsSearchFocused(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
      if (roleRef.current && !roleRef.current.contains(e.target as Node)) {
        setIsRoleDropdownOpen(false);
      }
      if (branchRef.current && !branchRef.current.contains(e.target as Node)) {
        setIsBranchDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotificationsOpen(false);
      }
      if (quickAddRef.current && !quickAddRef.current.contains(e.target as Node)) {
        setIsQuickAddOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredSearchResults = globalSearch.trim()
    ? members
        .filter((m) => {
          const q = globalSearch.toLowerCase();
          return (
            m.name.toLowerCase().includes(q) ||
            m.phone.includes(q) ||
            m.memberId.toLowerCase().includes(q) ||
            m.biometricId.toLowerCase().includes(q)
          );
        })
        .slice(0, 6)
    : [];

  const pendingInvoices = invoices.filter((i) => i.status === 'Pending For Approval');
  const expiringMembers = members.filter((m) => m.status === 'Expiring Soon');
  const dueMembers = members.filter((m) => m.duesAmount > 0);
  const unreadCount = pendingInvoices.length + expiringMembers.length + dueMembers.length;

  const handleSelectMember = (member: Member) => {
    setGlobalSearch('');
    setIsSearchFocused(false);
    setActiveModule('members');
    setActiveSubModule('all');
    addToast('info', 'Member Selected', `Viewing profile for ${member.name}`);
  };

  const handleQuickPunch = (member: Member) => {
    punchIn(member.memberId);
    setGlobalSearch('');
    setIsSearchFocused(false);
  };

  return (
    <header className="h-16 bg-slate-900/85 backdrop-blur-md border-b border-slate-800/80 px-4 md:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
      {/* Left: Global Quick Search */}
      <div className="relative flex-1 max-w-md" ref={searchRef}>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search by Name or Number (e.g. Rohan, 98201..., APX-1001)..."
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            onFocus={() => setIsSearchFocused(true)}
            className="w-full pl-10 pr-16 py-2 bg-slate-950/80 border border-slate-700/80 rounded-xl text-xs sm:text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all shadow-inner"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
            {globalSearch ? (
              <button
                onClick={() => setGlobalSearch('')}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <span className="hidden sm:inline-flex items-center text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                Ctrl K
              </span>
            )}
          </div>
        </div>

        {/* Live Search Dropdown */}
        {isSearchFocused && globalSearch.trim().length > 0 && (
          <div className="absolute left-0 right-0 top-full mt-2 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-1 duration-150">
            <div className="p-2 border-b border-slate-800 text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex justify-between">
              <span>Matching Members ({filteredSearchResults.length})</span>
              <span>Punch-in & View</span>
            </div>

            {filteredSearchResults.length === 0 ? (
              <div className="p-4 text-center text-sm text-slate-400">
                No member found for "{globalSearch}". Try another name, mobile number, or ID.
              </div>
            ) : (
              <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/60">
                {filteredSearchResults.map((m) => (
                  <div
                    key={m.id}
                    className="p-3 hover:bg-slate-800/80 transition-colors flex items-center justify-between gap-3"
                  >
                    <div
                      className="flex items-center gap-3 cursor-pointer flex-1 truncate"
                      onClick={() => handleSelectMember(m)}
                    >
                      <img
                        src={m.photo}
                        alt={m.name}
                        className="w-9 h-9 rounded-full object-cover border border-slate-700 shrink-0"
                      />
                      <div className="truncate">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-white truncate">{m.name}</span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-emerald-400 border border-slate-700">
                            {m.memberId}
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                          <span className="font-mono">{m.phone}</span>
                          <span>•</span>
                          <span className="text-slate-300">{m.activityGroup}</span>
                          {m.duesAmount > 0 && (
                            <span className="text-rose-400 font-semibold font-mono">
                              • Due: {formatINR(m.duesAmount)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleQuickPunch(m)}
                        className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-all flex items-center gap-1"
                        title="Punch In Now"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Punch</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Branch Switcher */}
        <div className="relative" ref={branchRef}>
          <button
            onClick={() => setIsBranchDropdownOpen(!isBranchDropdownOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 hover:border-slate-600 text-slate-200 text-xs sm:text-sm font-medium transition-all"
          >
            <Building className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="hidden sm:inline-block max-w-[170px] truncate">{currentBranch.name}</span>
            <span className="sm:hidden font-mono font-bold text-emerald-400">{currentBranch.code}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {isBranchDropdownOpen && (
            <div className="absolute right-0 top-full mt-2 w-72 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-2 z-50">
              <div className="text-[11px] font-semibold uppercase text-slate-400 px-2 py-1">
                Select Branch / Club
              </div>
              <div className="space-y-1 mt-1">
                {allBranches.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => {
                      setCurrentBranch(b);
                      setIsBranchDropdownOpen(false);
                      addToast('info', 'Branch Switched', `Active branch: ${b.name}`);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors flex flex-col gap-0.5 ${
                      b.id === currentBranch.id
                        ? 'bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <span className="font-semibold text-white">{b.name}</span>
                    <span className="text-[11px] text-slate-400 truncate">{b.address}</span>
                    <span className="text-[10px] font-mono text-emerald-400">GSTIN: {b.gstin}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Quick Add Button */}
        <div className="relative" ref={quickAddRef}>
          <button
            onClick={() => setIsQuickAddOpen(!isQuickAddOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold shadow transition-all"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden md:inline">Quick Add</span>
          </button>

          {isQuickAddOpen && (
            <div className="absolute right-0 top-full mt-2 w-52 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-1.5 z-50">
              <button
                onClick={() => {
                  setIsQuickAddOpen(false);
                  setIsAddMemberModalOpen(true);
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white flex items-center gap-2.5 transition-colors"
              >
                <UserPlus className="w-4 h-4 text-emerald-400" />
                <span>Register New Member</span>
              </button>

              <button
                onClick={() => {
                  setIsQuickAddOpen(false);
                  setIsQuickPunchOpen(true);
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white flex items-center gap-2.5 transition-colors"
              >
                <UserCheck className="w-4 h-4 text-cyan-400" />
                <span>Counter Punch-in Entry</span>
              </button>

              <button
                onClick={() => {
                  setIsQuickAddOpen(false);
                  setActiveModule('finance');
                  setActiveSubModule('invoices');
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white flex items-center gap-2.5 transition-colors"
              >
                <CreditCard className="w-4 h-4 text-teal-400" />
                <span>Generate GST Invoice</span>
              </button>

              <button
                onClick={() => {
                  setIsQuickAddOpen(false);
                  setActiveModule('operations');
                  setActiveSubModule('store');
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white flex items-center gap-2.5 transition-colors"
              >
                <ShoppingBag className="w-4 h-4 text-amber-400" />
                <span>POS Retail Sale</span>
              </button>
            </div>
          )}
        </div>

        {/* WhatsApp Alerts Quick Trigger */}
        <button
          onClick={() => setIsWhatsAppQuickModalOpen(true)}
          className="relative p-2 rounded-xl bg-slate-800/80 border border-slate-700 hover:border-slate-600 text-slate-300 hover:text-white transition-colors"
          title="WhatsApp Automation Alerts"
        >
          <MessageCircle className="w-4 h-4 text-emerald-400" />
          {dueMembers.length > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-white shadow">
              {dueMembers.length}
            </span>
          )}
        </button>

        {/* Counter Shift & Till Float Register */}
        <button
          onClick={() => setIsShiftModalOpen(true)}
          className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 hover:border-slate-600 text-slate-300 hover:text-white text-xs transition-colors"
          title="Front Desk Cash Till & Shift Handover"
        >
          <Clock className="w-3.5 h-3.5 text-amber-400" />
          <span className="font-mono font-semibold text-slate-200">
            ₹{currentShift.openingCash.toLocaleString('en-IN')}
          </span>
        </button>

        {/* Supabase Cloud Database Status Badge */}
        <button
          onClick={() => {
            setActiveModule('settings');
          }}
          className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
            isSupabaseConnected
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20 shadow-sm'
              : isSupabaseConfigured
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-300 hover:bg-amber-500/20'
              : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-slate-200 hover:border-slate-600'
          }`}
          title={
            isSupabaseConnected
              ? 'Supabase Cloud Database: Online & Live Sync Active'
              : isSupabaseConfigured
              ? 'Supabase Cloud Database: Configured (Verification Needed)'
              : 'Supabase Cloud Database: Not Configured (Click to set up)'
          }
        >
          <Database className={`w-3.5 h-3.5 ${isSupabaseConnected ? 'text-emerald-400 animate-pulse' : 'text-slate-400'}`} />
          <span className="hidden xl:inline font-mono">
            {isSupabaseConnected ? 'Supabase: Live' : isSupabaseConfigured ? 'Supabase: Pending' : 'Supabase Setup'}
          </span>
        </button>

        {/* Privacy Shield (Shoulder-Surfing Defense) */}
        <button
          onClick={togglePrivacyMode}
          className={`p-2 rounded-xl border transition-all ${
            privacyMode
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-sm'
              : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-white'
          }`}
          title={privacyMode ? 'Privacy Shield Active: Member contacts masked' : 'Enable Privacy Shield (Shoulder-Surfing Defense)'}
        >
          {privacyMode ? <EyeOff className="w-4 h-4 text-emerald-400" /> : <Eye className="w-4 h-4" />}
        </button>

        {/* Manual Lock Terminal (Ctrl+L) */}
        <button
          onClick={lockTerminal}
          className="p-2 rounded-xl bg-slate-800/80 border border-slate-700 hover:border-slate-600 text-slate-400 hover:text-amber-400 transition-colors"
          title="Lock Terminal Immediately (Ctrl+L)"
        >
          <Lock className="w-4 h-4" />
        </button>

        {/* Notifications Bell */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            className="relative p-2 rounded-xl bg-slate-800/80 border border-slate-700 hover:border-slate-600 text-slate-300 hover:text-white transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4 text-amber-400" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow">
                {unreadCount}
              </span>
            )}
          </button>

          {isNotificationsOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50">
              <div className="p-3 border-b border-slate-800 flex items-center justify-between">
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Live Notifications ({unreadCount})
                </span>
                <span className="text-[11px] text-emerald-400 font-medium">Real-time alerts</span>
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/60 text-xs">
                {pendingInvoices.length > 0 && (
                  <div
                    onClick={() => {
                      setIsNotificationsOpen(false);
                      setActiveModule('finance');
                      setActiveSubModule('invoices');
                    }}
                    className="p-3 hover:bg-slate-800 cursor-pointer flex gap-2.5 items-start"
                  >
                    <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-300 shrink-0">
                      <CreditCard className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-200">
                        {pendingInvoices.length} Invoices Pending Approval
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Manager verification needed to settle accounts.
                      </p>
                    </div>
                  </div>
                )}

                {expiringMembers.length > 0 && (
                  <div
                    onClick={() => {
                      setIsNotificationsOpen(false);
                      setActiveModule('members');
                      setActiveSubModule('expiring');
                    }}
                    className="p-3 hover:bg-slate-800 cursor-pointer flex gap-2.5 items-start"
                  >
                    <div className="p-1.5 rounded-lg bg-rose-500/20 text-rose-300 shrink-0">
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-200">
                        {expiringMembers.length} Members Expiring Soon
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Send WhatsApp renewal reminder with UPI link.
                      </p>
                    </div>
                  </div>
                )}

                {dueMembers.length > 0 && (
                  <div
                    onClick={() => {
                      setIsNotificationsOpen(false);
                      setActiveModule('members');
                      setActiveSubModule('dues');
                    }}
                    className="p-3 hover:bg-slate-800 cursor-pointer flex gap-2.5 items-start"
                  >
                    <div className="p-1.5 rounded-lg bg-purple-500/20 text-purple-300 shrink-0">
                      <CreditCard className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-200">
                        {dueMembers.length} Unpaid Member Installments
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5 font-mono">
                        Direct UPI payment link ready for dispatch.
                      </p>
                    </div>
                  </div>
                )}

                {unreadCount === 0 && (
                  <div className="p-6 text-center text-slate-400 flex flex-col items-center gap-2">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                    <span>All clear! No urgent alerts.</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Role Switcher & Profile Dropdown */}
        <div className="relative" ref={roleRef}>
          <button
            onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
            className="flex items-center gap-2 p-1.5 rounded-xl bg-slate-800/80 border border-slate-700 hover:border-slate-600 transition-all"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-xs shadow">
              {currentRole[0]}
            </div>
            <div className="hidden lg:flex flex-col text-left">
              <span className="text-xs font-bold text-white leading-tight">
                {currentRole === 'Super Admin'
                  ? 'Vikram Rathore'
                  : currentRole === 'Front Desk'
                  ? 'Pooja Nair'
                  : 'Amit Saxena'}
              </span>
              <span className="text-[10px] text-slate-400 font-semibold">{currentRole}</span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {isRoleDropdownOpen && (
            <div className="absolute right-0 top-full mt-2 w-64 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-2 z-50">
              <div className="px-3 py-2 border-b border-slate-800">
                <p className="text-xs font-bold text-white">Interactive Role Switcher</p>
                <p className="text-[11px] text-slate-400">
                  Switch roles to inspect real-time permission adaptations
                </p>
              </div>

              <div className="space-y-1 mt-2">
                {(['Super Admin', 'Front Desk', 'Trainer'] as Role[]).map((role) => (
                  <button
                    key={role}
                    onClick={() => {
                      setCurrentRole(role);
                      setIsRoleDropdownOpen(false);
                      addToast('info', 'Role Switched', `Logged in as ${role}. Access permissions updated.`);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors flex items-center justify-between ${
                      role === currentRole
                        ? 'bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div>
                      <span className="font-semibold block">{role}</span>
                      <span className="text-[10px] text-slate-400 font-normal">
                        {role === 'Super Admin'
                          ? 'Full P&L, GST reports & overrides'
                          : role === 'Front Desk'
                          ? 'Attendance desk, counter billing & leads'
                          : 'Assigned clients & workout/diet charts'}
                      </span>
                    </div>
                    {role === currentRole && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <ShiftModal isOpen={isShiftModalOpen} onClose={() => setIsShiftModalOpen(false)} />
    </header>
  );
};
