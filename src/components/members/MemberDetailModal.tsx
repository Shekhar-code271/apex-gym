import React, { useState } from 'react';
import {
  X,
  Phone,
  Calendar,
  CreditCard,
  UserCheck,
  MessageCircle,
  AlertTriangle
} from 'lucide-react';
import { useGym } from '../../context/GymContext';
import { Member } from '../../types';
import { formatINR, formatDateIndian, maskPhoneNumber } from '../../utils/formatters';

interface MemberDetailModalProps {
  member: Member;
  onClose: () => void;
}

export const MemberDetailModal: React.FC<MemberDetailModalProps> = ({ member, onClose }) => {
  const { invoices, attendanceRecords, punchIn, updateMember, requestPinVerification, logAuditEvent, privacyMode, addToast } = useGym();
  const [activeTab, setActiveTab] = useState<'profile' | 'invoices' | 'attendance'>('profile');

  const memberInvoices = invoices.filter(
    (i) => i.memberId === member.memberId || i.memberName === member.name
  );

  const memberAttendance = attendanceRecords.filter(
    (a) => a.memberId === member.memberId || a.phone === member.phone
  );

  const handleQuickWhatsApp = () => {
    const cleanPhone = member.phone.replace(/\D/g, '');
    let text = `Namaste ${member.name}, greeting from ABC Fitness Club! Have a great workout session today!`;
    if (member.duesAmount > 0) {
      text = `Hi ${member.name}, reminder from ABC Fitness: your membership account has a balance due of ${formatINR(member.duesAmount)}. Please settle at reception counter or pay via UPI: https://abcfitness.in/pay`;
    }
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    addToast('success', 'WhatsApp Initiated', `Opening WhatsApp conversation for ${member.name}`);
  };

  const handleSettleDues = () => {
    requestPinVerification(
      `Clear Dues Balance (${formatINR(member.duesAmount)})`,
      `Financial authorization to mark outstanding dues as fully settled for ${member.name}.`,
      () => {
        const settledAmount = member.duesAmount;
        updateMember({ ...member, duesAmount: 0, status: 'Active' });
        logAuditEvent('DUES_CLEARED', `Cleared outstanding dues of ${formatINR(settledAmount)} for ${member.name} (${member.memberId})`, 'info');
        addToast('success', 'Dues Cleared', `${formatINR(settledAmount)} settled in full for ${member.name}.`);
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Banner with Avatar */}
        <div className="relative p-6 bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950/40 border-b border-slate-800">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
            <img
              src={member.photo}
              alt={member.name}
              className="w-20 h-20 rounded-2xl object-cover border-2 border-emerald-500 shadow-xl"
            />
            <div className="text-center sm:text-left space-y-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h2 className="text-xl font-extrabold text-white">{member.name}</h2>
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-800 text-emerald-400 border border-slate-700">
                  {member.memberId}
                </span>
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-800 text-cyan-400 border border-slate-700">
                  BIO: {member.biometricId}
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium">{member.planName}</p>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                  member.status === 'Active'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : member.status === 'Expired'
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                }`}>
                  Status: {member.status}
                </span>

                {member.duesAmount > 0 && (
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 flex items-center gap-1 font-mono">
                    <AlertTriangle className="w-3 h-3" />
                    Unpaid Dues: {formatINR(member.duesAmount)}
                  </span>
                )}
              </div>
            </div>

            <div className="sm:ml-auto flex items-center gap-2">
              <button
                onClick={handleQuickWhatsApp}
                className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow"
                title="Send WhatsApp Message"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </button>

              <button
                onClick={() => punchIn(member.memberId)}
                className="px-3 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow"
                title="Check In Now"
              >
                <UserCheck className="w-4 h-4" />
                <span>Punch In</span>
              </button>
            </div>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex border-b border-slate-800 bg-slate-950 px-6 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('profile')}
            className={`py-3 px-4 border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'profile'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <span>Overview & Bio</span>
          </button>
          <button
            onClick={() => setActiveTab('invoices')}
            className={`py-3 px-4 border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'invoices'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <span>Tax Invoices ({memberInvoices.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('attendance')}
            className={`py-3 px-4 border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'attendance'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <span>Attendance History ({memberAttendance.length})</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-6 overflow-y-auto flex-1 text-xs">
          {activeTab === 'profile' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2.5">
                  <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[11px] flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-emerald-400" />
                    Contact & Address
                  </h4>
                  <div className="space-y-1.5 text-slate-300">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Mobile:</span>
                      <span className="font-mono text-white">{member.phone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Email:</span>
                      <span className="text-white">{member.email || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">City / State:</span>
                      <span className="text-white">{member.city || 'Mumbai, Maharashtra'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Address:</span>
                      <span className="text-white text-right max-w-[220px]">{member.address || 'N/A'}</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2.5">
                  <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[11px] flex items-center gap-2">
                    <CreditCard className="w-3.5 h-3.5 text-teal-400" />
                    Membership & Locker
                  </h4>
                  <div className="space-y-1.5 text-slate-300">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Activity Group:</span>
                      <span className="font-semibold text-emerald-400">{member.activityGroup}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Joined On:</span>
                      <span className="text-white">{formatDateIndian(member.joinDate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Expiry Date:</span>
                      <span className="text-white font-semibold">{formatDateIndian(member.expiryDate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Assigned Coach:</span>
                      <span className="text-cyan-400 font-semibold">{member.assignedTrainerName || 'None'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Assigned Locker:</span>
                      <span className="text-purple-400 font-mono font-bold">{member.lockerNumber || 'Unassigned'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dues Settlement Section in INR */}
              {member.duesAmount > 0 && (
                <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/40 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="w-5 h-5 text-rose-400" />
                    <div>
                      <span className="font-bold text-rose-200 block text-sm">
                        Outstanding Account Balance: {formatINR(member.duesAmount)}
                      </span>
                      <span className="text-slate-400 text-[11px]">
                        Installment pending for membership renewal or store register items.
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={handleSettleDues}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-all shadow"
                  >
                    Clear Balance (₹0)
                  </button>
                </div>
              )}

              {member.notes && (
                <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800">
                  <span className="font-bold text-slate-400 block uppercase text-[10px] mb-1">
                    Staff & Coaching Notes:
                  </span>
                  <p className="text-slate-300 italic">{member.notes}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'invoices' && (
            <div className="space-y-3">
              {memberInvoices.length === 0 ? (
                <div className="p-6 text-center text-slate-500">No invoices recorded for this member.</div>
              ) : (
                <div className="divide-y divide-slate-800 border border-slate-800 rounded-xl overflow-hidden bg-slate-950/70">
                  {memberInvoices.map((inv) => (
                    <div key={inv.id} className="p-3.5 flex items-center justify-between hover:bg-slate-800/40">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-white">{inv.id}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            inv.status === 'Approved'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : inv.status === 'Pending For Approval'
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-rose-500/20 text-rose-300'
                          }`}>
                            {inv.status}
                          </span>
                        </div>
                        <div className="text-slate-400 text-[11px] mt-0.5">
                          {inv.packageDescription} • Date: {formatDateIndian(inv.date)}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="font-mono font-bold text-emerald-400 text-sm">
                          {formatINR(inv.receivedAmount)}
                        </div>
                        {inv.remainingBalance > 0 && (
                          <div className="text-rose-400 font-mono text-[11px]">
                            Remaining: {formatINR(inv.remainingBalance)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'attendance' && (
            <div className="space-y-3">
              {memberAttendance.length === 0 ? (
                <div className="p-6 text-center text-slate-500">No check-in logs recorded yet.</div>
              ) : (
                <div className="divide-y divide-slate-800 border border-slate-800 rounded-xl overflow-hidden bg-slate-950/70">
                  {memberAttendance.map((rec) => (
                    <div key={rec.id} className="p-3 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <UserCheck className="w-4 h-4 text-cyan-400" />
                        <div>
                          <div className="font-semibold text-slate-200">{rec.punchTime}</div>
                          <div className="text-slate-400 text-[11px]">{rec.activityGroup} Session</div>
                        </div>
                      </div>

                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        rec.status === 'Granted'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}>
                        {rec.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
