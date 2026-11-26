import React from 'react';
import {
  Users,
  UserCheck,
  Clock,
  ArrowUpRight,
  Flame,
  Plus,
  ChevronRight,
  AlertTriangle
} from 'lucide-react';
import { useGym } from '../../context/GymContext';
import { formatINR, formatLakhs } from '../../utils/formatters';

export const DashboardOverview: React.FC = () => {
  const {
    members,
    attendanceRecords,
    monthlyFinancials,
    currentBranch,
    currentRole,
    setActiveModule,
    setActiveSubModule,
    setIsAddMemberModalOpen,
    setIsQuickPunchOpen,
    setIsWhatsAppQuickModalOpen
  } = useGym();

  const activeMembersCount = members.filter((m) => m.status === 'Active').length;
  const expiringCount = members.filter((m) => m.status === 'Expiring Soon').length;
  const duesCount = members.filter((m) => m.duesAmount > 0).length;
  const totalDuesAmount = members.reduce((sum, m) => sum + m.duesAmount, 0);

  const todayAttendanceCount = attendanceRecords.length;
  const currentMonthData = monthlyFinancials[10] || monthlyFinancials[0];

  const activityDistribution = {
    Gym: members.filter((m) => m.activityGroup === 'Gym').length,
    Yoga: members.filter((m) => m.activityGroup === 'Yoga').length,
    Swimming: members.filter((m) => m.activityGroup === 'Swimming').length,
    Zumba: members.filter((m) => m.activityGroup === 'Zumba').length,
    CrossFit: members.filter((m) => m.activityGroup === 'CrossFit').length
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden gym-hero-banner border border-slate-800/80 p-6 rounded-2xl shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-bold text-xs border border-emerald-500/20">
                Live Desk Online
              </span>
              <span className="text-xs text-slate-400">
                {new Date().toLocaleDateString('en-IN', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric'
                })}
              </span>
            </div>

            <h1 className="text-2xl font-black text-white tracking-tight sm:text-3xl">
              Welcome back,{' '}
              <span className="text-emerald-400">
                {currentRole === 'Super Admin'
                  ? 'Vikram Rathore'
                  : currentRole === 'Front Desk'
                  ? 'Pooja Nair'
                  : 'Amit Saxena'}
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Operations Center • <span className="text-slate-200 font-semibold">{currentBranch.name}</span>
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-2.5">
            <button
              onClick={() => setIsQuickPunchOpen(true)}
              className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-md transition-all"
            >
              <UserCheck className="w-4 h-4" />
              <span>Desk Punch-in</span>
            </button>

            <button
              onClick={() => setIsAddMemberModalOpen(true)}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-md transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Register Member</span>
            </button>
          </div>
        </div>
      </div>

      {/* Top 4 KPI Metric Cards in INR */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Active Members */}
        <div
          onClick={() => {
            setActiveModule('members');
            setActiveSubModule('all');
          }}
          className="bg-slate-900 border border-slate-800 hover:border-slate-700 p-5 rounded-2xl shadow-xl transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Active Members
            </span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-white font-mono">{activeMembersCount}</div>
            <div className="flex items-center justify-between text-xs text-slate-400 mt-1">
              <span>Total Enrolled: {members.length}</span>
              <span className="text-emerald-400 font-semibold flex items-center">
                +12% <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>
          </div>
        </div>

        {/* Live Today Attendance */}
        <div
          onClick={() => {
            setActiveModule('attendance');
            setActiveSubModule('desk');
          }}
          className="bg-slate-900 border border-slate-800 hover:border-slate-700 p-5 rounded-2xl shadow-xl transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Today's Punches
            </span>
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
              <UserCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-cyan-300 font-mono">{todayAttendanceCount}</div>
            <div className="flex items-center justify-between text-xs text-slate-400 mt-1">
              <span>Turnstiles & Counter</span>
              <span className="text-cyan-400 font-semibold">Real-time</span>
            </div>
          </div>
        </div>

        {/* Current Month Collection in INR */}
        <div
          onClick={() => {
            if (currentRole !== 'Trainer') {
              setActiveModule('finance');
              setActiveSubModule('invoices');
            }
          }}
          className="bg-slate-900 border border-slate-800 hover:border-slate-700 p-5 rounded-2xl shadow-xl transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Monthly Revenue (Nov)
            </span>
            <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-400 font-bold flex items-center justify-center font-mono">
              ₹
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-emerald-400 font-mono">
              {formatINR(currentMonthData.totalCollection)}
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400 mt-1">
              <span>Net: +{formatINR(currentMonthData.netProfitLoss)}</span>
              <span className="text-teal-400 font-semibold font-mono">Rank #{currentMonthData.rank}</span>
            </div>
          </div>
        </div>

        {/* Unpaid Dues in INR */}
        <div
          onClick={() => {
            setActiveModule('members');
            setActiveSubModule('dues');
          }}
          className="bg-slate-900 border border-slate-800 hover:border-slate-700 p-5 rounded-2xl shadow-xl transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Pending Installments
            </span>
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-rose-400 font-mono">
              {formatINR(totalDuesAmount)}
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400 mt-1">
              <span>{duesCount} Members Pending</span>
              <span className="text-amber-300 font-semibold">{expiringCount} Expiring</span>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Grid: Live Desk Feed (2/3) + Activity & Quick Actions (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              <h3 className="font-bold text-white text-sm">Latest Turnstile Punches</h3>
            </div>
            <button
              onClick={() => {
                setActiveModule('attendance');
                setActiveSubModule('desk');
              }}
              className="text-xs font-semibold text-emerald-400 hover:underline flex items-center gap-1"
            >
              <span>View Full Desk</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-800/60">
            {attendanceRecords.slice(0, 4).map((rec) => (
              <div
                key={rec.id}
                className="p-3.5 flex items-center justify-between hover:bg-slate-800/40 transition-colors text-xs"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={rec.photo}
                    alt=""
                    className="w-9 h-9 rounded-full object-cover border border-slate-700"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">{rec.memberName}</span>
                      <span className="font-mono text-[10px] text-slate-400 bg-slate-800 px-1.5 py-0.2 rounded">
                        {rec.memberId}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {rec.activityGroup} • {rec.punchTime}
                    </div>
                  </div>
                </div>

                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    rec.status === 'Granted'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : rec.status === 'Alert: Expired'
                      ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  }`}
                >
                  {rec.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3 text-xs">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Flame className="w-4 h-4 text-emerald-400" />
              Member Activity Breakdown
            </h3>

            <div className="space-y-2">
              {Object.entries(activityDistribution).map(([group, count]) => {
                const percent = Math.round((count / (members.length || 1)) * 100);
                return (
                  <div key={group} className="space-y-1">
                    <div className="flex justify-between text-slate-300">
                      <span>{group}</span>
                      <span className="font-bold">{count} members ({percent}%)</span>
                    </div>
                    <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-500 h-full rounded-full transition-all"
                        style={{ width: `${percent}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 flex items-center justify-between text-xs">
            <div>
              <span className="font-bold text-emerald-300 block">WhatsApp Due Notices</span>
              <span className="text-[11px] text-slate-400">{duesCount} members have pending fees</span>
            </div>
            <button
              onClick={() => setIsWhatsAppQuickModalOpen(true)}
              className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all shadow"
            >
              Trigger Notices
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
