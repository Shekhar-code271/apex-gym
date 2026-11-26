import React, { useState } from 'react';
import { Briefcase, Clock, Users, Award, Phone } from 'lucide-react';
import { useGym } from '../../context/GymContext';
import { formatINR } from '../../utils/formatters';

export const StaffModule: React.FC = () => {
  const { staff, currentRole } = useGym();
  const [roleFilter, setRoleFilter] = useState<string>('All');

  const filteredStaff = staff.filter(
    (s) => roleFilter === 'All' || s.role === roleFilter
  );

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-wide">Staff & Coaches Roster</h1>
            <p className="text-xs text-slate-400">
              Personal trainers, front desk team, shift rosters & monthly compensation
            </p>
          </div>
        </div>

        {/* Role Filter Pills */}
        <div className="flex flex-wrap gap-1.5 text-xs">
          {(['All', 'Super Admin', 'Front Desk', 'Trainer'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-xl font-semibold border transition-all ${
                roleFilter === r
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-sm'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Staff Roster Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredStaff.map((member) => (
          <div
            key={member.id}
            className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4 transition-all"
          >
            <div>
              <div className="flex items-start gap-4">
                <img
                  src={member.photo}
                  alt={member.name}
                  className="w-14 h-14 rounded-2xl object-cover border-2 border-slate-700 shadow-md shrink-0"
                />
                <div className="truncate">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-extrabold text-white text-sm truncate">{member.name}</h3>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span>
                  </div>
                  <span
                    className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 ${
                      member.role === 'Super Admin'
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                        : member.role === 'Front Desk'
                        ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}
                  >
                    {member.role}
                  </span>
                  {member.specialization && (
                    <p className="text-[11px] text-slate-400 mt-1 truncate">
                      {member.specialization}
                    </p>
                  )}
                </div>
              </div>

              {/* Details List */}
              <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-2 text-xs text-slate-300">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> Shift:
                  </span>
                  <span className="font-medium text-slate-200">{member.shift}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" /> Assigned Clients:
                  </span>
                  <span className="font-bold text-cyan-400">{member.assignedMembersCount} Members</span>
                </div>

                {currentRole === 'Super Admin' && (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 flex items-center gap-1.5">
                        Fixed Salary:
                      </span>
                      <span className="font-mono font-bold text-emerald-400">
                        {formatINR(member.salary)} / mo
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5" /> PT Commission:
                      </span>
                      <span className="font-mono text-slate-200">{member.commissionRate}% per session</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Contact Footer */}
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1">
                <Phone className="w-3 h-3 text-slate-500" />
                <span className="font-mono">{member.phone}</span>
              </span>
              <span className="truncate max-w-[140px]">{member.email}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
