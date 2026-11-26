import React, { useState } from 'react';
import {
  Users,
  Plus,
  MessageCircle,
  ExternalLink,
  Phone,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowRight,
  UserCheck,
  XCircle,
  Trash2
} from 'lucide-react';
import { useGym } from '../../context/GymContext';
import { Lead, LeadStatus, ActivityGroup } from '../../types';

const STAGES: LeadStatus[] = ['New Lead', 'Trial Scheduled', 'Follow-up', 'Converted', 'Lost'];

export const LeadsModule: React.FC = () => {
  const { leads, addLead, updateLeadStatus, deleteLead, staff, currentBranch, addToast } = useGym();
  const [isAddLeadOpen, setIsAddLeadOpen] = useState(false);
  const [newLead, setNewLead] = useState({
    name: '',
    phone: '',
    email: '',
    interest: 'Gym' as ActivityGroup,
    status: 'New Lead' as LeadStatus,
    trialDate: '',
    assignedStaffId: staff[1]?.id || '',
    notes: ''
  });

  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    const assigned = staff.find((s) => s.id === newLead.assignedStaffId);
    addLead({
      name: newLead.name,
      phone: newLead.phone,
      email: newLead.email,
      interest: newLead.interest,
      status: newLead.status,
      trialDate: newLead.trialDate || undefined,
      assignedStaffId: newLead.assignedStaffId,
      assignedStaffName: assigned?.name || 'Staff Representative',
      notes: newLead.notes,
      branchId: currentBranch.id
    });
    setIsAddLeadOpen(false);
    setNewLead({
      name: '',
      phone: '',
      email: '',
      interest: 'Gym',
      status: 'New Lead',
      trialDate: '',
      assignedStaffId: staff[1]?.id || '',
      notes: ''
    });
  };

  const handleWhatsAppLead = (lead: Lead) => {
    const cleanPhone = lead.phone.replace(/\D/g, '');
    let msg = `Hi ${lead.name}! Thank you for reaching out to ABC Fitness Center. We would love to invite you for a complimentary trial pass in ${lead.interest}! When would be a great time for your visit?`;
    if (lead.status === 'Trial Scheduled') {
      msg = `Hi ${lead.name}, confirming your scheduled guest trial session at ABC Fitness on ${lead.trialDate}. Our coaches are looking forward to meeting you!`;
    }

    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
    addToast('success', 'WhatsApp Initiated', `Opening WhatsApp conversation for ${lead.name}`);
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-blue-500/10 text-blue-400 rounded-xl border border-blue-500/20">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-wide">Inquiry & Lead CRM Pipeline</h1>
            <p className="text-xs text-slate-400">
              Track walk-in prospects, scheduled free trials, WhatsApp follow-ups & conversions
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsAddLeadOpen(true)}
          className="px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-blue-500/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New Lead Inquiry (+)</span>
        </button>
      </div>

      {/* Kanban Pipeline Columns */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {STAGES.map((stage) => {
          const stageLeads = leads.filter((l) => l.status === stage);

          let headerBadgeColor = 'bg-slate-800 text-slate-300';
          if (stage === 'New Lead') headerBadgeColor = 'bg-blue-500/20 text-blue-300 border border-blue-500/40';
          if (stage === 'Trial Scheduled') headerBadgeColor = 'bg-amber-500/20 text-amber-300 border border-amber-500/40';
          if (stage === 'Follow-up') headerBadgeColor = 'bg-purple-500/20 text-purple-300 border border-purple-500/40';
          if (stage === 'Converted') headerBadgeColor = 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40';
          if (stage === 'Lost') headerBadgeColor = 'bg-rose-500/20 text-rose-300 border border-rose-500/40';

          return (
            <div key={stage} className="bg-slate-900/70 border border-slate-800 rounded-2xl p-3 flex flex-col space-y-3">
              {/* Column Header */}
              <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
                <span className="font-bold text-xs text-slate-200">{stage}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${headerBadgeColor}`}>
                  {stageLeads.length}
                </span>
              </div>

              {/* Cards List */}
              <div className="space-y-3 flex-1 overflow-y-auto max-h-[600px]">
                {stageLeads.length === 0 ? (
                  <div className="p-4 text-center text-slate-600 text-xs italic">
                    No leads in this stage
                  </div>
                ) : (
                  stageLeads.map((lead) => (
                    <div
                      key={lead.id}
                      className="bg-slate-950 border border-slate-800 hover:border-slate-700 p-3.5 rounded-xl shadow-lg space-y-2.5 transition-all"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-bold text-white text-xs block">{lead.name}</span>
                          <span className="text-[10px] text-slate-400">{lead.phone}</span>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-cyan-300 font-semibold">
                          {lead.interest}
                        </span>
                      </div>

                      {lead.trialDate && (
                        <div className="flex items-center gap-1.5 text-[11px] text-amber-300 font-medium">
                          <Calendar className="w-3 h-3 text-amber-400" />
                          <span>Trial: {lead.trialDate}</span>
                        </div>
                      )}

                      {lead.notes && (
                        <p className="text-[11px] text-slate-400 line-clamp-2 italic bg-slate-900/50 p-1.5 rounded">
                          "{lead.notes}"
                        </p>
                      )}

                      <div className="text-[10px] text-slate-500">
                        Assigned: <span className="text-slate-300">{lead.assignedStaffName}</span>
                      </div>

                      {/* Card Actions */}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                        <button
                          onClick={() => handleWhatsAppLead(lead)}
                          className="px-2 py-1 rounded-lg bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600 hover:text-white border border-emerald-500/30 text-[10px] font-semibold flex items-center gap-1 transition-all"
                        >
                          <MessageCircle className="w-3 h-3" />
                          <span>WhatsApp</span>
                        </button>

                        {/* Move stage dropdown */}
                        <select
                          value={lead.status}
                          onChange={(e) => updateLeadStatus(lead.id, e.target.value as LeadStatus)}
                          className="bg-slate-900 border border-slate-700 text-[10px] rounded px-1.5 py-0.5 text-slate-300 focus:outline-none"
                        >
                          {STAGES.map((s) => (
                            <option key={s} value={s}>
                              Move to: {s}
                            </option>
                          ))}
                        </select>

                        <button
                          onClick={() => {
                            if (confirm(`Remove lead ${lead.name}?`)) {
                              deleteLead(lead.id);
                            }
                          }}
                          className="text-slate-500 hover:text-rose-400"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Lead Modal */}
      {isAddLeadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl shadow-2xl p-5 space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">Register Lead / Walk-in Guest</h3>
              <button onClick={() => setIsAddLeadOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleCreateLead} className="space-y-3">
              <div>
                <label className="font-semibold text-slate-300 block mb-1">Prospect Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Michael Chang"
                  value={newLead.name}
                  onChange={(e) => setNewLead({ ...newLead, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="+1 (555) 000-0000"
                    value={newLead.phone}
                    onChange={(e) => setNewLead({ ...newLead, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Activity Interest</label>
                  <select
                    value={newLead.interest}
                    onChange={(e) => setNewLead({ ...newLead, interest: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  >
                    <option value="Gym">Gym / Heavy Iron</option>
                    <option value="Yoga">Yoga / Pilates</option>
                    <option value="Swimming">Swimming</option>
                    <option value="Zumba">Zumba / Cardio</option>
                    <option value="CrossFit">CrossFit / HIIT</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Email (Optional)</label>
                  <input
                    type="email"
                    placeholder="lead@example.com"
                    value={newLead.email}
                    onChange={(e) => setNewLead({ ...newLead, email: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Scheduled Trial Date</label>
                  <input
                    type="datetime-local"
                    value={newLead.trialDate}
                    onChange={(e) => setNewLead({ ...newLead, trialDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Assigned Sales / Desk Staff</label>
                <select
                  value={newLead.assignedStaffId}
                  onChange={(e) => setNewLead({ ...newLead, assignedStaffId: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                >
                  {staff.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.role})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Requirements & Fitness Goals</label>
                <textarea
                  rows={2}
                  placeholder="Goals, budget preferences, or source (e.g. Instagram ad)..."
                  value={newLead.notes}
                  onChange={(e) => setNewLead({ ...newLead, notes: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddLeadOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold rounded-xl shadow-lg shadow-blue-500/20"
                >
                  Add Lead to Pipeline
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
