import React, { useState } from 'react';
import { X, UserCheck, Zap, CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';
import { useGym } from '../../context/GymContext';
import { Member } from '../../types';
import { formatINR } from '../../utils/formatters';

export const QuickPunchModal: React.FC = () => {
  const { isQuickPunchOpen, setIsQuickPunchOpen, punchIn, members } = useGym();
  const [inputVal, setInputVal] = useState('');
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
    member?: Member;
    alertType?: string;
  } | null>(null);

  if (!isQuickPunchOpen) return null;

  const handlePunch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputVal.trim()) return;

    const res = punchIn(inputVal);
    setResult(res);
    setInputVal('');
  };

  const handleSimulateMember = (m: Member) => {
    const res = punchIn(m.memberId);
    setResult(res);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-300">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Desk Punch-in Entry</h3>
              <p className="text-xs text-slate-400">Scan biometric RFID or enter member mobile / ID</p>
            </div>
          </div>
          <button
            onClick={() => {
              setIsQuickPunchOpen(false);
              setResult(null);
            }}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-5 space-y-4 text-xs">
          <form onSubmit={handlePunch} className="space-y-3">
            <label className="font-semibold text-slate-300 block">
              Enter Mobile Number, Member ID, or Scan Biometric:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                autoFocus
                placeholder="e.g. APX-1001 or 98201 45678 or BIO-8801"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                className="flex-1 px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl text-sm transition-all shadow flex items-center gap-1.5"
              >
                <Zap className="w-4 h-4 fill-current" />
                Punch
              </button>
            </div>
          </form>

          {/* Quick Simulation Picks */}
          <div>
            <span className="text-[11px] font-semibold uppercase text-slate-400 tracking-wider block mb-2">
              Quick Test Scenarios (1-Click Punch):
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {members.slice(0, 4).map((m) => (
                <button
                  key={m.id}
                  onClick={() => handleSimulateMember(m)}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-750 border border-slate-700 text-left hover:border-slate-500 transition-all flex items-center gap-2"
                >
                  <img src={m.photo} className="w-6 h-6 rounded-full object-cover shrink-0" alt="" />
                  <div className="truncate">
                    <span className="font-semibold text-slate-200 block truncate">{m.name}</span>
                    <span className={`text-[10px] ${
                      m.status === 'Active'
                        ? 'text-emerald-400'
                        : m.status === 'Expired'
                        ? 'text-rose-400'
                        : 'text-amber-400 font-mono'
                    }`}>
                      {m.duesAmount > 0 ? `Due: ${formatINR(m.duesAmount)}` : m.status}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Result Feedback Banner */}
          {result && (
            <div
              className={`p-3.5 rounded-xl border text-xs animate-in zoom-in-95 ${
                result.alertType === 'Granted'
                  ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300'
                  : result.alertType === 'Expired'
                  ? 'bg-rose-950/40 border-rose-500/50 text-rose-300'
                  : 'bg-amber-950/40 border-amber-500/50 text-amber-300'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm">
                {result.alertType === 'Granted' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : result.alertType === 'Expired' ? (
                  <AlertCircle className="w-4 h-4 text-rose-400" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                )}
                <span>{result.message}</span>
              </div>

              {result.member && (
                <div className="mt-2 text-slate-300 flex items-center justify-between border-t border-slate-800/80 pt-2">
                  <span>Member: {result.member.name}</span>
                  <span>Plan: {result.member.planName}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
