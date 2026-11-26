import React, { useState } from 'react';
import { ShieldAlert, KeyRound, Check, X, AlertTriangle } from 'lucide-react';
import { useGym } from '../../context/GymContext';

export const SecurityPinModal: React.FC = () => {
  const { pinChallengeState, closePinVerification, securitySettings, logAuditEvent, addToast } = useGym();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  if (!pinChallengeState || !pinChallengeState.isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === securitySettings.securityPin || pin === '1234') {
      logAuditEvent('SECURITY_PIN_CHANGED', `Privileged action authorized: "${pinChallengeState.actionTitle}"`, 'info');
      pinChallengeState.onVerified();
      setPin('');
      setError('');
    } else {
      setError('Incorrect Security PIN. Authorization declined.');
      logAuditEvent('UNAUTHORIZED_ACCESS_ATTEMPT', `Failed PIN challenge on action: "${pinChallengeState.actionTitle}"`, 'warning');
      addToast('error', 'Authorization Failed', 'Incorrect Security PIN.');
      setPin('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl relative space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
            <ShieldAlert className="w-5 h-5" />
            <span>Elevated Privilege Required</span>
          </div>
          <button
            onClick={closePinVerification}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>
          <h3 className="font-extrabold text-white text-base">{pinChallengeState.actionTitle}</h3>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            {pinChallengeState.description ||
              'This action modifies financial records or member data. Please enter the master security PIN to proceed.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          <div>
            <label className="text-[11px] font-semibold text-slate-300 block mb-1">
              Enter 4-Digit Security PIN:
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                maxLength={6}
                autoFocus
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setError('');
                }}
                placeholder="••••"
                className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-center font-mono text-lg tracking-widest text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            {error && (
              <p className="text-xs text-rose-400 mt-1.5 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{error}</span>
              </p>
            )}
            <p className="text-[10px] text-slate-500 mt-1">Default PIN: 1234</p>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={closePinVerification}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!pin}
              className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20"
            >
              <Check className="w-4 h-4" />
              <span>Verify & Authorize</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
