import React, { useState } from 'react';
import {
  Users,
  CreditCard,
  UserCheck,
  Dumbbell,
  ShoppingBag,
  Briefcase,
  Settings,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  LayoutDashboard,
  Calendar,
  KeyRound,
  MessageSquare,
  FileText,
  BarChart3,
  Flame,
  ShieldCheck,
  Building2,
  BellRing
} from 'lucide-react';
import { useGym } from '../../context/GymContext';

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, setCollapsed }) => {
  const {
    activeModule,
    setActiveModule,
    activeSubModule,
    setActiveSubModule,
    currentRole,
    invoices,
    members,
    leads
  } = useGym();

  const [openDropdowns, setOpenDropdowns] = useState<Record<string, boolean>>({
    members: true,
    finance: true,
    operations: false,
    attendance: false
  });

  const toggleDropdown = (key: string) => {
    setOpenDropdowns((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Badges
  const pendingInvoicesCount = invoices.filter((i) => i.status === 'Pending For Approval').length;
  const expiringMembersCount = members.filter(
    (m) => m.status === 'Expiring Soon' || m.status === 'Pending Dues'
  ).length;
  const newLeadsCount = leads.filter((l) => l.status === 'New Lead').length;

  // RBAC checks for navigation items
  const isTrainer = currentRole === 'Trainer';
  const isFrontDesk = currentRole === 'Front Desk';

  const handleNav = (module: string, subModule: string) => {
    setActiveModule(module);
    setActiveSubModule(subModule);
  };

  return (
    <aside
      className={`relative flex flex-col bg-slate-900/90 backdrop-blur-md border-r border-slate-800/80 transition-all duration-300 z-30 select-none ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800/80 bg-slate-900/90 backdrop-blur">
        <div className="flex items-center gap-3 overflow-hidden cursor-pointer" onClick={() => handleNav('dashboard', 'overview')}>
          <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-600/30 shrink-0">
            <Flame className="w-6 h-6" />
          </div>
          {!collapsed && (
            <div className="flex flex-col truncate">
              <span className="font-black text-base tracking-wider text-white">
                APEX <span className="text-emerald-400 font-extrabold">FITNESS</span>
              </span>
              <span className="text-[10px] text-slate-400 font-medium tracking-tight">
                Club Operations Platform
              </span>
            </div>
          )}
        </div>

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
      </div>

      {/* Role Pill Banner */}
      {!collapsed && (
        <div className="mx-3 mt-3 p-2 rounded-lg bg-slate-800/60 border border-slate-700/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-semibold text-slate-300">Active Role:</span>
          </div>
          <span
            className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
              currentRole === 'Super Admin'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                : currentRole === 'Front Desk'
                ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
            }`}
          >
            {currentRole}
          </span>
        </div>
      )}

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5 text-sm font-medium">
        {/* Dashboard */}
        <button
          onClick={() => handleNav('dashboard', 'overview')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
            activeModule === 'dashboard'
              ? 'bg-emerald-500 text-white font-semibold shadow-lg shadow-emerald-500/20'
              : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
          }`}
          title="Dashboard"
        >
          <LayoutDashboard className="w-5 h-5 shrink-0" />
          {!collapsed && <span>Dashboard Overview</span>}
        </button>

        {/* Live Attendance */}
        <button
          onClick={() => handleNav('attendance', 'desk')}
          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
            activeModule === 'attendance'
              ? 'bg-emerald-500 text-white font-semibold shadow-lg shadow-emerald-500/20'
              : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
          }`}
          title="Live Attendance Desk"
        >
          <div className="flex items-center gap-3 truncate">
            <UserCheck className="w-5 h-5 shrink-0 text-cyan-400" />
            {!collapsed && <span>Live Attendance</span>}
          </div>
          {!collapsed && (
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
            </span>
          )}
        </button>

        {/* Members Module with dropdown */}
        <div>
          <button
            onClick={() => {
              if (collapsed) {
                handleNav('members', 'all');
              } else {
                toggleDropdown('members');
              }
            }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
              activeModule === 'members'
                ? 'bg-slate-800 text-emerald-400 font-semibold'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-3 truncate">
              <Users className="w-5 h-5 shrink-0 text-emerald-400" />
              {!collapsed && <span>Members</span>}
            </div>
            {!collapsed && (
              <div className="flex items-center gap-1.5">
                {expiringMembersCount > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {expiringMembersCount}
                  </span>
                )}
                {openDropdowns.members ? (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                )}
              </div>
            )}
          </button>

          {!collapsed && openDropdowns.members && (
            <div className="ml-8 mt-1 space-y-1 border-l border-slate-800 pl-2">
              <button
                onClick={() => handleNav('members', 'all')}
                className={`w-full text-left py-1.5 px-2 rounded-lg text-xs transition-colors ${
                  activeModule === 'members' && activeSubModule === 'all'
                    ? 'text-emerald-400 font-semibold bg-emerald-500/10'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                }`}
              >
                All Members Directory
              </button>
              <button
                onClick={() => handleNav('members', 'expiring')}
                className={`w-full text-left py-1.5 px-2 rounded-lg text-xs flex items-center justify-between transition-colors ${
                  activeModule === 'members' && activeSubModule === 'expiring'
                    ? 'text-amber-400 font-semibold bg-amber-500/10'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                }`}
              >
                <span>Expiring Soon</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300">
                  {members.filter((m) => m.status === 'Expiring Soon').length}
                </span>
              </button>
              <button
                onClick={() => handleNav('members', 'dues')}
                className={`w-full text-left py-1.5 px-2 rounded-lg text-xs flex items-center justify-between transition-colors ${
                  activeModule === 'members' && activeSubModule === 'dues'
                    ? 'text-rose-400 font-semibold bg-rose-500/10'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                }`}
              >
                <span>Pending Dues</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-rose-500/20 text-rose-300">
                  {members.filter((m) => m.duesAmount > 0).length}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Finance & Invoices (Visible for Super Admin & Front Desk, hidden for Trainer) */}
        {!isTrainer && (
          <div>
            <button
              onClick={() => {
                if (collapsed) {
                  handleNav('finance', 'invoices');
                } else {
                  toggleDropdown('finance');
                }
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                activeModule === 'finance'
                  ? 'bg-slate-800 text-emerald-400 font-semibold'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3 truncate">
                <CreditCard className="w-5 h-5 shrink-0 text-teal-400" />
                {!collapsed && <span>Finance & Invoicing</span>}
              </div>
              {!collapsed && (
                <div className="flex items-center gap-1.5">
                  {pendingInvoicesCount > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      {pendingInvoicesCount}
                    </span>
                  )}
                  {openDropdowns.finance ? (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  )}
                </div>
              )}
            </button>

            {!collapsed && openDropdowns.finance && (
              <div className="ml-8 mt-1 space-y-1 border-l border-slate-800 pl-2">
                <button
                  onClick={() => handleNav('finance', 'invoices')}
                  className={`w-full text-left py-1.5 px-2 rounded-lg text-xs flex items-center justify-between transition-colors ${
                    activeModule === 'finance' && activeSubModule === 'invoices'
                      ? 'text-emerald-400 font-semibold bg-emerald-500/10'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                  }`}
                >
                  <span>Manage Invoices</span>
                  {pendingInvoicesCount > 0 && (
                    <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 font-bold">
                      {pendingInvoicesCount} pending
                    </span>
                  )}
                </button>

                {currentRole === 'Super Admin' && (
                  <>
                    <button
                      onClick={() => handleNav('finance', 'summary')}
                      className={`w-full text-left py-1.5 px-2 rounded-lg text-xs transition-colors ${
                        activeModule === 'finance' && activeSubModule === 'summary'
                          ? 'text-emerald-400 font-semibold bg-emerald-500/10'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                      }`}
                    >
                      P&L Summary & Staff Split
                    </button>
                    <button
                      onClick={() => handleNav('finance', 'monthly-breakdown')}
                      className={`w-full text-left py-1.5 px-2 rounded-lg text-xs transition-colors ${
                        activeModule === 'finance' && activeSubModule === 'monthly-breakdown'
                          ? 'text-emerald-400 font-semibold bg-emerald-500/10'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                      }`}
                    >
                      Monthly Breakdown Cards
                    </button>
                    <button
                      onClick={() => handleNav('finance', 'matrix')}
                      className={`w-full text-left py-1.5 px-2 rounded-lg text-xs transition-colors ${
                        activeModule === 'finance' && activeSubModule === 'matrix'
                          ? 'text-emerald-400 font-semibold bg-emerald-500/10'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                      }`}
                    >
                      Category Revenue Matrix
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* Operations & Engagement */}
        <div>
          <button
            onClick={() => {
              if (collapsed) {
                handleNav('operations', 'workouts');
              } else {
                toggleDropdown('operations');
              }
            }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
              activeModule === 'operations'
                ? 'bg-slate-800 text-emerald-400 font-semibold'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-3 truncate">
              <Dumbbell className="w-5 h-5 shrink-0 text-cyan-400" />
              {!collapsed && <span>Operations</span>}
            </div>
            {!collapsed && (
              <div className="flex items-center gap-1.5">
                {newLeadsCount > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    {newLeadsCount}
                  </span>
                )}
                {openDropdowns.operations ? (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                )}
              </div>
            )}
          </button>

          {!collapsed && openDropdowns.operations && (
            <div className="ml-8 mt-1 space-y-1 border-l border-slate-800 pl-2">
              <button
                onClick={() => handleNav('operations', 'workouts')}
                className={`w-full text-left py-1.5 px-2 rounded-lg text-xs transition-colors ${
                  activeModule === 'operations' && activeSubModule === 'workouts'
                    ? 'text-emerald-400 font-semibold bg-emerald-500/10'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                }`}
              >
                Workout & Diet Plans
              </button>

              {!isTrainer && (
                <>
                  <button
                    onClick={() => handleNav('operations', 'lockers')}
                    className={`w-full text-left py-1.5 px-2 rounded-lg text-xs transition-colors ${
                      activeModule === 'operations' && activeSubModule === 'lockers'
                        ? 'text-emerald-400 font-semibold bg-emerald-500/10'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                    }`}
                  >
                    Locker Management
                  </button>
                  <button
                    onClick={() => handleNav('operations', 'leads')}
                    className={`w-full text-left py-1.5 px-2 rounded-lg text-xs flex items-center justify-between transition-colors ${
                      activeModule === 'operations' && activeSubModule === 'leads'
                        ? 'text-emerald-400 font-semibold bg-emerald-500/10'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                    }`}
                  >
                    <span>Inquiry & Lead CRM</span>
                    {newLeadsCount > 0 && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-cyan-500/20 text-cyan-300 font-bold">
                        {newLeadsCount}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => handleNav('operations', 'store')}
                    className={`w-full text-left py-1.5 px-2 rounded-lg text-xs transition-colors ${
                      activeModule === 'operations' && activeSubModule === 'store'
                        ? 'text-emerald-400 font-semibold bg-emerald-500/10'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                    }`}
                  >
                    POS Store & Supplements
                  </button>
                  <button
                    onClick={() => handleNav('operations', 'campaigns')}
                    className={`w-full text-left py-1.5 px-2 rounded-lg text-xs transition-colors ${
                      activeModule === 'operations' && activeSubModule === 'campaigns'
                        ? 'text-emerald-400 font-semibold bg-emerald-500/10'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                    }`}
                  >
                    WhatsApp Campaigns
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* HR / Staff Directory */}
        {!isTrainer && (
          <button
            onClick={() => handleNav('hr', 'staff')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
              activeModule === 'hr'
                ? 'bg-emerald-500 text-white font-semibold shadow-lg shadow-emerald-500/20'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            }`}
            title="HR & Staff"
          >
            <Briefcase className="w-5 h-5 shrink-0 text-amber-400" />
            {!collapsed && <span>HR & Trainers</span>}
          </button>
        )}

        {/* Settings & Hardware Integrations */}
        {currentRole === 'Super Admin' && (
          <>
            <button
              onClick={() => handleNav('settings', 'integrations')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                activeModule === 'settings' && activeSubModule === 'integrations'
                  ? 'bg-emerald-500 text-white font-semibold shadow-lg shadow-emerald-500/20'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
              title="Settings & Hardware APIs"
            >
              <Settings className="w-5 h-5 shrink-0 text-indigo-400" />
              {!collapsed && <span>Settings & APIs</span>}
            </button>

            <button
              onClick={() => handleNav('settings', 'audit')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                activeModule === 'settings' && activeSubModule === 'audit'
                  ? 'bg-emerald-500 text-white font-semibold shadow-lg shadow-emerald-500/20'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
              title="Security & Audit Trail"
            >
              <ShieldCheck className="w-5 h-5 shrink-0 text-emerald-400" />
              {!collapsed && <span>Security & Audit Logs</span>}
            </button>
          </>
        )}
      </div>

      {/* Footer Info */}
      {!collapsed && (
        <div className="p-3 border-t border-slate-800 bg-slate-900/60">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
            <span>Biometric Gateway: Live</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-0.5">v2.4 Enterprise Edition</p>
        </div>
      )}
    </aside>
  );
};
