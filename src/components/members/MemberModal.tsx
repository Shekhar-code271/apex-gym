import React, { useState } from 'react';
import { X, User, Phone, Mail, MapPin, Dumbbell, ShieldCheck, DollarSign, Calendar } from 'lucide-react';
import { useGym } from '../../context/GymContext';
import { Member, ActivityGroup, MemberStatus } from '../../types';

interface MemberModalProps {
  member: Member | null;
  onClose: () => void;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=250',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=250',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=250',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=250'
];

export const MemberModal: React.FC<MemberModalProps> = ({ member, onClose }) => {
  const { addMember, updateMember, members, staff, currentBranch } = useGym();

  const isEditing = Boolean(member);
  const nextNumber = members.length + 1001;
  const defaultMemberId = isEditing ? member!.memberId : `APX-${nextNumber}`;
  const defaultBioId = isEditing ? member!.biometricId : `BIO-${8800 + members.length + 1}`;

  const [formData, setFormData] = useState({
    name: member?.name || '',
    phone: member?.phone || '+91 ',
    email: member?.email || '',
    address: member?.address || '',
    city: member?.city || currentBranch.city,
    gender: member?.gender || ('Male' as const),
    activityGroup: member?.activityGroup || ('Gym' as ActivityGroup),
    memberId: defaultMemberId,
    biometricId: defaultBioId,
    photo: member?.photo || PRESET_AVATARS[0],
    planName: member?.planName || 'Annual Elite Strength Pass (36 PT Sessions)',
    planDurationMonths: member?.planDurationMonths || 12,
    joinDate: member?.joinDate || new Date().toISOString().substring(0, 10),
    expiryDate:
      member?.expiryDate ||
      new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString().substring(0, 10),
    status: member?.status || ('Active' as MemberStatus),
    duesAmount: member?.duesAmount ?? 0,
    assignedTrainerId: member?.assignedTrainerId || '',
    lockerNumber: member?.lockerNumber || '',
    notes: member?.notes || ''
  });

  const trainers = staff.filter((s) => s.role === 'Trainer');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const selectedTrainer = trainers.find((t) => t.id === formData.assignedTrainerId);

    if (isEditing && member) {
      updateMember({
        ...member,
        ...formData,
        assignedTrainerName: selectedTrainer?.name,
        branchId: currentBranch.id
      });
    } else {
      addMember({
        ...formData,
        assignedTrainerName: selectedTrainer?.name,
        branchId: currentBranch.id
      });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-300">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-white text-base">
                {isEditing ? `Edit Member: ${member?.name}` : 'Register New Member'}
              </h2>
              <p className="text-xs text-slate-400">Complete personal, biometric and plan profile</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-xs">
          {/* Photo Selector */}
          <div>
            <label className="font-semibold text-slate-300 block mb-2">Member Photo Avatar:</label>
            <div className="flex items-center gap-3">
              <img
                src={formData.photo}
                alt="Selected"
                className="w-14 h-14 rounded-full object-cover border-2 border-emerald-500 shadow-md"
              />
              <div className="flex gap-2">
                {PRESET_AVATARS.map((url, idx) => (
                  <img
                    key={idx}
                    src={url}
                    alt=""
                    onClick={() => setFormData({ ...formData, photo: url })}
                    className={`w-9 h-9 rounded-full object-cover cursor-pointer border transition-all ${
                      formData.photo === url
                        ? 'border-emerald-400 ring-2 ring-emerald-400/40 scale-105'
                        : 'border-slate-700 opacity-60 hover:opacity-100'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Biometric & System IDs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-950/70 rounded-xl border border-slate-800">
            <div>
              <label className="font-semibold text-slate-300 block mb-1">Unique Member ID</label>
              <input
                type="text"
                required
                value={formData.memberId}
                onChange={(e) => setFormData({ ...formData, memberId: e.target.value })}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-300 block mb-1">Biometric / RFID Card ID</label>
              <input
                type="text"
                required
                value={formData.biometricId}
                onChange={(e) => setFormData({ ...formData, biometricId: e.target.value })}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-emerald-400 font-mono font-semibold"
              />
            </div>
          </div>

          {/* Personal Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-slate-300 block mb-1">Full Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Rohan Sharma"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-300 block mb-1">Mobile / WhatsApp Number *</label>
              <input
                type="tel"
                required
                placeholder="+91 98201 45678"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-300 block mb-1">Email Address</label>
              <input
                type="email"
                placeholder="member@gmail.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-300 block mb-1">City & State</label>
              <input
                type="text"
                placeholder="Mumbai, Maharashtra"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="font-semibold text-slate-300 block mb-1">Residential Address</label>
              <input
                type="text"
                placeholder="Flat / Building, Street, Area, Pincode"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-300 block mb-1">Gender</label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value as any })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-300 block mb-1">Activity Group *</label>
              <select
                value={formData.activityGroup}
                onChange={(e) => setFormData({ ...formData, activityGroup: e.target.value as any })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
              >
                <option value="Gym">Gym / Heavy Iron</option>
                <option value="Yoga">Yoga / Pilates</option>
                <option value="Swimming">Swimming</option>
                <option value="Zumba">Zumba / Dance Cardio</option>
                <option value="CrossFit">CrossFit / HIIT</option>
              </select>
            </div>
          </div>

          {/* Membership Plan & Expiry */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-slate-950/70 rounded-xl border border-slate-800">
            <div className="sm:col-span-2">
              <label className="font-semibold text-slate-300 block mb-1">Membership Package</label>
              <input
                type="text"
                value={formData.planName}
                onChange={(e) => setFormData({ ...formData, planName: e.target.value })}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-300 block mb-1">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
              >
                <option value="Active">Active</option>
                <option value="Expiring Soon">Expiring Soon</option>
                <option value="Expired">Expired</option>
                <option value="Pending Dues">Pending Dues</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-300 block mb-1">Join Date</label>
              <input
                type="date"
                value={formData.joinDate}
                onChange={(e) => setFormData({ ...formData, joinDate: e.target.value })}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-300 block mb-1">Expiry Date</label>
              <input
                type="date"
                value={formData.expiryDate}
                onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-300 block mb-1">Pending Dues (₹ INR)</label>
              <input
                type="number"
                min="0"
                value={formData.duesAmount}
                onChange={(e) => setFormData({ ...formData, duesAmount: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-rose-400 font-bold font-mono"
              />
            </div>
          </div>

          {/* Trainer & Locker Assignment */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-slate-300 block mb-1">Personal Trainer</label>
              <select
                value={formData.assignedTrainerId}
                onChange={(e) => setFormData({ ...formData, assignedTrainerId: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
              >
                <option value="">None / General Floor Member</option>
                {trainers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.specialization})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-300 block mb-1">Assigned Locker</label>
              <input
                type="text"
                placeholder="e.g. L-101"
                value={formData.lockerNumber}
                onChange={(e) => setFormData({ ...formData, lockerNumber: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-300 block mb-1">Operational Remarks / Medical Notes</label>
            <textarea
              rows={2}
              placeholder="e.g. Prefers morning workout, shoulder injury rehab, etc."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
            />
          </div>

          {/* Footer Submit */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-colors font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/20 transition-all"
            >
              {isEditing ? 'Save Changes' : 'Confirm Registration'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
