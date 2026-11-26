import React, { useState, useEffect } from 'react';
import { Lock, ShieldCheck, Fingerprint, KeyRound, AlertTriangle, Building2, User, Clock, ArrowRight } from 'lucide-react';
import { useGym } from '../../context/GymContext';

export const TerminalLockScreen: React.FC = () => {
  const {
    isTerminalLocked,
    unlockTerminal,
    quickBiometricUnlock,
    currentBranch,
    currentRole,
    currentShift,
    securitySettings
  } = useGym();

  const [enteredPin, setEnteredPin] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    if (isTerminalLocked) {
      setEnteredPin('');
      setErrorMsg('');
    }
  }, [isTerminalLocked]);

  if (!isTerminalLocked) return null;

  const handleKeyPress = (num: string) => {
    if (enteredPin.length < 6) {
      setEnteredPin((prev) => prev + num);
      setErrorMsg('');
    }
  };

  const handleDelete = () => {
    setEnteredPin((prev) => prev.slice(0, -1));
    setErrorMsg('');
  };

  const handleClear = () => {
    setEnteredPin('');
    setErrorMsg('');
  };

  const handleUnlockSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!enteredPin) return;

    setIsVerifying(true);
    setTimeout(() => {
      const ok = unlockTerminal(enteredPin);
      setIsVerifying(false);
      if (!ok) {
        setErrorMsg('Invalid Security PIN. Access denied.');
        setEnteredPin('');
      }
    }, 250);
  };

  const isLockedOut = securitySettings.lockoutUntil && new Date(securitySettings.lockoutUntil).getTime() > Date.now();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cover bg-center bg-no-repeat backdrop-blur-2xl animate-in fade-in duration-300"
      style={{
        backgroundImage: `linear-gradient(to bottom, rgba(11, 15, 23, 0.92), rgba(11, 15, 23, 0.97)), url('/gym-bg.jpg')`
      }}
    >
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
        {/* Top Glow Accent */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-72 h-36 bg-emerald-500/15 blur-3xl pointer-events-none rounded-full" />

        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-2xl bg-slate-800/80 border border-slate-700/80 text-emerald-400 shadow-inner">
            <Lock className="w-7 h-7" />
          </div>

          <div>
            <h2 className="text-xl font-black tracking-wide text-white">
              TERMINAL LOCKED
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Enter Staff Security PIN or scan authorized biometric to resume
            </p>
          </div>
        </div>

        {/* Counter & Shift Context Badge */}
        <div className="mt-5 p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-1.5 text-xs">
          <div className="flex items-center justify-between text-slate-300 font-medium">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Building2 className="w-3.5 h-3.5 text-emerald-400" />
              Center:
            </span>
            <span className="text-white truncate max-w-[200px] text-right font-semibold">
              {currentBranch.name.split('—')[1]?.trim() || currentBranch.name}
            </span>
          </div>

          <div className="flex items-center justify-between text-slate-300 font-medium">
            <span className="flex items-center gap-1.5 text-slate-400">
              <User className="w-3.5 h-3.5 text-cyan-400" />
              Active Operator:
            </span>
            <span className="text-cyan-300 font-semibold">
              {currentShift.cashierName} ({currentRole})
            </span>
          </div>

          <div className="flex items-center justify-between text-slate-300 font-medium">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              Counter Float:
            </span>
            <span className="text-amber-400 font-mono font-semibold">
              ₹{currentShift.openingCash.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* PIN Input Dots */}
        <form onSubmit={handleUnlockSubmit} className="mt-6 space-y-4">
          <div className="flex justify-center items-center gap-3 py-2">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className={`w-4 h-4 rounded-full border-2 transition-all duration-200 ${
                  enteredPin.length > idx
                    ? 'bg-emerald-400 border-emerald-400 scale-110 shadow-lg shadow-emerald-400/50'
                    : 'border-slate-700 bg-slate-950'
                }`}
              />
            ))}
          </div>

          {errorMsg && (
            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs text-center flex items-center justify-center gap-1.5 animate-in shake">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {isLockedOut && (
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs text-center">
              Terminal temporarily locked out due to multiple failed attempts.
            </div>
          )}

          {/* Keypad */}
          <div className="grid grid-cols-3 gap-2.5 pt-2">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleKeyPress(digit)}
                disabled={isLockedOut || isVerifying}
                className="py-3 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-white font-bold text-lg border border-slate-700/60 shadow-sm active:scale-95 transition-all disabled:opacity-50"
              >
                {digit}
              </button>
            ))}

            <button
              type="button"
              onClick={handleClear}
              className="py-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-400 text-xs font-semibold border border-slate-800"
            >
              Clear
            </button>

            <button
              type="button"
              onClick={() => handleKeyPress('0')}
              disabled={isLockedOut || isVerifying}
              className="py-3 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-white font-bold text-lg border border-slate-700/60 shadow-sm active:scale-95 transition-all disabled:opacity-50"
            >
              0
            </button>

            <button
              type="button"
              onClick={handleDelete}
              className="py-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-400 text-xs font-semibold border border-slate-800"
            >
              Del
            </button>
          </div>

          {/* Unlock Submit Button */}
          <button
            type="submit"
            disabled={enteredPin.length < 4 || isLockedOut || isVerifying}
            className="w-full mt-2 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:hover:bg-emerald-600 text-white font-bold rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all"
          >
            <KeyRound className="w-4 h-4" />
            <span>{isVerifying ? 'Authenticating...' : 'Unlock Terminal'}</span>
          </button>
        </form>

        {/* Biometric Fast-Pass Touch Simulation */}
        <div className="mt-5 pt-4 border-t border-slate-800/80 text-center">
          <button
            type="button"
            onClick={quickBiometricUnlock}
            className="w-full py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/50 hover:bg-slate-900 text-cyan-400 text-xs font-semibold flex items-center justify-center gap-2 transition-all group"
          >
            <Fingerprint className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
            <span>Fast-Pass: Touch Biometric Scanner</span>
          </button>
          <p className="text-[10px] text-slate-500 mt-1.5">
            Default Security PIN: <code className="text-slate-400 font-mono font-bold">1234</code>
          </p>
        </div>
      </div>
    </div>
  );
};
