import React, { useState } from 'react';
import {
  MessageCircle,
  Send,
  Zap,
  Users,
  CheckCircle2,
  Clock,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  ExternalLink,
  Phone
} from 'lucide-react';
import { useGym } from '../../context/GymContext';
import { SocialCampaign } from '../../types';

export const SocialCampaignsModule: React.FC = () => {
  const { campaigns, toggleCampaign, sendCampaignNow, addToast } = useGym();
  const [selectedCampaign, setSelectedCampaign] = useState<SocialCampaign>(campaigns[0]);
  const [testNumber, setTestNumber] = useState('+91 98201 98765');

  const handleTestDispatch = () => {
    const cleanPhone = testNumber.replace(/\D/g, '');
    const previewMsg = selectedCampaign.templateText
      .replace(/{memberName}/g, 'Rohan Sharma')
      .replace(/{planName}/g, 'Annual Elite Strength Pass')
      .replace(/{expiryDate}/g, '28 Nov 2026')
      .replace(/{duesAmount}/g, '4,500');

    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(previewMsg)}`;
    window.open(url, '_blank');
    addToast('success', 'Test WhatsApp Dispatched', `Direct WhatsApp opened with preview text for ${testNumber}`);
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
            <MessageCircle className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-wide">Automated Social & WhatsApp Campaigns</h1>
            <p className="text-xs text-slate-400">
              Trigger automated WhatsApp receipts, 7-day renewal alerts, birthday treats & inactivity nudges
            </p>
          </div>
        </div>
      </div>

      {/* Campaigns Grid & Live Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Campaign Rules List */}
        <div className="space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block px-1">
            Automated Rules ({campaigns.length})
          </span>

          {campaigns.map((camp) => (
            <div
              key={camp.id}
              onClick={() => setSelectedCampaign(camp)}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                selectedCampaign.id === camp.id
                  ? 'bg-slate-900 border-emerald-500/60 shadow-xl shadow-emerald-500/10 ring-1 ring-emerald-500/30'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-bold text-white text-xs">{camp.title}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleCampaign(camp.id);
                  }}
                  className="text-slate-400 hover:text-white"
                >
                  {camp.active ? (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30">
                      Active
                    </span>
                  ) : (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-500 font-bold">
                      Paused
                    </span>
                  )}
                </button>
              </div>

              <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-2">
                <span>Trigger: {camp.triggerType}</span>
                <span>•</span>
                <span>Audience: ~{camp.audienceCount} members</span>
              </div>

              {camp.lastSent && (
                <div className="text-[10px] text-slate-500 mt-2 pt-2 border-t border-slate-800/80 flex items-center gap-1 font-mono">
                  <Clock className="w-3 h-3 text-slate-500" />
                  <span>Last Dispatched: {camp.lastSent}</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Right: Message Template & Simulation Preview */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h2 className="text-base font-extrabold text-white">{selectedCampaign.title}</h2>
              <p className="text-xs text-slate-400">Trigger Rule: {selectedCampaign.triggerType}</p>
            </div>

            <button
              onClick={() => sendCampaignNow(selectedCampaign.id)}
              className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Broadcast Now ({selectedCampaign.audienceCount} Members)</span>
            </button>
          </div>

          {/* Template Content */}
          <div className="space-y-2">
            <span className="font-semibold text-slate-300 text-xs block">
              Message Template with Dynamic Replacement Tags:
            </span>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
              {selectedCampaign.templateText}
            </div>
            <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-slate-400">
              <span className="font-mono px-2 py-0.5 rounded bg-slate-800 text-emerald-400">&#123;memberName&#125;</span>
              <span className="font-mono px-2 py-0.5 rounded bg-slate-800 text-cyan-400">&#123;planName&#125;</span>
              <span className="font-mono px-2 py-0.5 rounded bg-slate-800 text-amber-400">&#123;expiryDate&#125;</span>
              <span className="font-mono px-2 py-0.5 rounded bg-slate-800 text-rose-400">&#123;duesAmount&#125;</span>
            </div>
          </div>

          {/* WhatsApp Chat Simulator Screen */}
          <div className="p-4 rounded-xl bg-[#0b141a] border border-[#202c33] space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              Simulated WhatsApp Recipient Screen:
            </span>

            <div className="max-w-md ml-auto bg-[#005c4b] p-3.5 rounded-2xl rounded-tr-none text-xs text-white shadow-md leading-relaxed">
              <p>
                {selectedCampaign.templateText
                  .replace(/{memberName}/g, 'Jonathan Sterling')
                  .replace(/{planName}/g, 'Annual Elite Strength Pass')
                  .replace(/{expiryDate}/g, '2026-11-28')
                  .replace(/{duesAmount}/g, '120.00')}
              </p>
              <span className="text-[10px] text-emerald-200/70 block text-right mt-1 font-mono">
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ✓✓
              </span>
            </div>
          </div>

          {/* Send Test Box */}
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
              <input
                type="text"
                placeholder="Enter test phone..."
                value={testNumber}
                onChange={(e) => setTestNumber(e.target.value)}
                className="px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono text-xs w-full sm:w-44"
              />
            </div>

            <button
              onClick={handleTestDispatch}
              className="w-full sm:w-auto px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl font-semibold flex items-center justify-center gap-1.5 transition-all shadow"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Send Single Test Message</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
