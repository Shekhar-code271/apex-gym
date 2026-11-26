import React, { useState } from 'react';
import { X, MessageCircle, Send, CheckCheck, ExternalLink } from 'lucide-react';
import { useGym } from '../../context/GymContext';
import { Member } from '../../types';
import { formatINR } from '../../utils/formatters';

export const WhatsAppQuickModal: React.FC = () => {
  const { isWhatsAppQuickModalOpen, setIsWhatsAppQuickModalOpen, members, addToast } = useGym();
  const [selectedRecipientType, setSelectedRecipientType] = useState<'Expiring' | 'Pending Dues' | 'Custom'>('Pending Dues');
  const [messageText, setMessageText] = useState(
    'Namaste {memberName}, gentle reminder from ABC Fitness Club. Your account has an outstanding balance of ₹{duesAmount}. Please clear this at our front counter or scan our UPI QR code: https://abcfitness.in/pay'
  );

  if (!isWhatsAppQuickModalOpen) return null;

  const targetMembers = members.filter((m) => {
    if (selectedRecipientType === 'Pending Dues') return m.duesAmount > 0;
    if (selectedRecipientType === 'Expiring') return m.status === 'Expiring Soon';
    return true;
  });

  const handleSendToMember = (m: Member) => {
    const formattedMsg = messageText
      .replace(/{memberName}/g, m.name)
      .replace(/{planName}/g, m.planName)
      .replace(/{duesAmount}/g, m.duesAmount.toLocaleString('en-IN'))
      .replace(/{expiryDate}/g, m.expiryDate);

    const cleanPhone = m.phone.replace(/\D/g, '');
    const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(formattedMsg)}`;
    window.open(waUrl, '_blank');

    addToast('success', 'WhatsApp Triggered', `Direct link created for ${m.name} (${m.phone}).`);
  };

  const handleBroadcast = () => {
    addToast(
      'success',
      'Batch WhatsApp Triggered',
      `Simulated broadcast to ${targetMembers.length} members via WhatsApp Business Cloud API.`
    );
    setIsWhatsAppQuickModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-300">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">WhatsApp Alerts & Billing Reminders</h3>
              <p className="text-xs text-slate-400">Direct wa.me payment links & batch notices</p>
            </div>
          </div>
          <button
            onClick={() => setIsWhatsAppQuickModalOpen(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 text-xs">
          <div>
            <label className="font-semibold text-slate-300 block mb-1.5">Target Audience Filter:</label>
            <div className="grid grid-cols-3 gap-2">
              {(['Pending Dues', 'Expiring', 'Custom'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => {
                    setSelectedRecipientType(type);
                    if (type === 'Expiring') {
                      setMessageText(
                        'Namaste {memberName}, your {planName} at ABC Fitness expires on {expiryDate}. Renew before expiry to lock in your special loyalty discount! Renew online: https://abcfitness.in/renew'
                      );
                    } else if (type === 'Pending Dues') {
                      setMessageText(
                        'Namaste {memberName}, reminder from ABC Fitness Club: your account has a balance due of ₹{duesAmount}. Please settle at reception counter or scan this UPI link: https://abcfitness.in/pay'
                      );
                    }
                  }}
                  className={`py-2 px-3 rounded-xl font-semibold border transition-all text-center ${
                    selectedRecipientType === type
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-semibold text-slate-300">Message Body Template:</label>
              <span className="text-[10px] text-slate-400">Tags: &#123;memberName&#125;, &#123;duesAmount&#125;</span>
            </div>
            <textarea
              rows={3}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <span className="font-semibold text-slate-300 block mb-1.5">
              Target Members ({targetMembers.length}):
            </span>
            <div className="max-h-48 overflow-y-auto divide-y divide-slate-800 border border-slate-800 rounded-xl bg-slate-950/60 p-1">
              {targetMembers.length === 0 ? (
                <div className="p-3 text-center text-slate-500">No members match this filter.</div>
              ) : (
                targetMembers.map((m) => (
                  <div key={m.id} className="p-2 flex items-center justify-between hover:bg-slate-800/40 rounded-lg">
                    <div className="flex items-center gap-2">
                      <img src={m.photo} className="w-7 h-7 rounded-full object-cover" alt="" />
                      <div>
                        <span className="font-semibold text-white block">{m.name}</span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {m.phone} • {m.duesAmount > 0 ? `Due: ${formatINR(m.duesAmount)}` : `Exp: ${m.expiryDate}`}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleSendToMember(m)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold flex items-center gap-1 transition-all"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Send WhatsApp</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-800">
            <span className="text-slate-400 text-[11px] flex items-center gap-1">
              <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
              WhatsApp Web / Cloud API Ready
            </span>
            <button
              onClick={handleBroadcast}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow transition-all flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Simulate Batch Dispatch ({targetMembers.length})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
