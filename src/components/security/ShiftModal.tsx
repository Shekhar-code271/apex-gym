import React, { useState } from 'react';
import { Clock, IndianRupee, ShieldCheck, X, CheckCircle2, User, Building2, AlertCircle, ArrowRight } from 'lucide-react';
import { useGym } from '../../context/GymContext';
import { formatINR } from '../../utils/formatters';

interface ShiftModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShiftModal: React.FC<ShiftModalProps> = ({ isOpen, onClose }) => {
  const { currentShift, openShift, closeShift, invoices, currentBranch, staff } = useGym();
  const [modalMode, setModalMode] = useState<'view' | 'close' | 'open'>('view');

  const [openingCashInput, setOpeningCashInput] = useState('5000');
  const [closingCashInput, setClosingCashInput] = useState('');
  const [cashierSelect, setCashierSelect] = useState(currentShift.cashierName);
  const [handoverNotes, setHandoverNotes] = useState('');

  if (!isOpen) return null;

  // Calculate cash invoices collected during this shift
  const cashInvoices = invoices.filter(
    (inv) => inv.paymentMethod === 'Cash (Front Counter)' && inv.status === 'Approved'
  );
  const totalCashCollected = cashInvoices.reduce((sum, i) => sum + i.receivedAmount, 0);
  const expectedClosingCash = currentShift.openingCash + totalCashCollected;

  const actualCash = Number(closingCashInput) || 0;
  const cashVariance = actualCash - expectedClosingCash;

  const handleOpenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    openShift(cashierSelect, Number(openingCashInput) || 0, handoverNotes);
    setModalMode('view');
    onClose();
  };

  const handleCloseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    closeShift(Number(closingCashInput) || 0, handoverNotes);
    setModalMode('view');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">Front Desk Shift & Till Handover</h3>
              <p className="text-[11px] text-slate-400">Cash reconciliation & shift operator register</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* View Mode */}
        {modalMode === 'view' && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Shift Status:</span>
                <span
                  className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                    currentShift.status === 'Open'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {currentShift.status === 'Open' ? 'Active Shift' : 'Closed'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400">Current Cashier:</span>
                <span className="text-white font-bold">{currentShift.cashierName}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400">Shift Started:</span>
                <span className="text-slate-300 font-mono">
                  {new Date(currentShift.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                <span className="text-slate-400">Opening Till Float:</span>
                <span className="text-white font-mono font-bold">{formatINR(currentShift.openingCash)}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400">Cash Collected (Invoices):</span>
                <span className="text-emerald-400 font-mono font-bold">{formatINR(totalCashCollected)}</span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-sm">
                <span className="text-slate-200 font-bold">Expected Cash in Drawer:</span>
                <span className="text-amber-400 font-mono font-black">{formatINR(expectedClosingCash)}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              {currentShift.status === 'Open' ? (
                <button
                  type="button"
                  onClick={() => {
                    setClosingCashInput(expectedClosingCash.toString());
                    setModalMode('close');
                  }}
                  className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Reconcile & Close Shift</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setModalMode('open')}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>Open New Shift Handover</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Close Shift Mode */}
        {modalMode === 'close' && (
          <form onSubmit={handleCloseSubmit} className="space-y-4 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
              <span className="text-slate-400 block text-[11px]">System Expected Drawer Cash:</span>
              <span className="text-lg font-black text-amber-400 font-mono">{formatINR(expectedClosingCash)}</span>
            </div>

            <div>
              <label className="font-semibold text-slate-300 block mb-1">
                Actual Cash Counted in Till (INR):
              </label>
              <input
                type="number"
                required
                value={closingCashInput}
                onChange={(e) => setClosingCashInput(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono text-base font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Variance indicator */}
            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <span className="text-slate-400">Cash Variance:</span>
              <span
                className={`font-mono font-bold ${
                  cashVariance === 0 ? 'text-emerald-400' : cashVariance > 0 ? 'text-cyan-400' : 'text-rose-400'
                }`}
              >
                {cashVariance === 0 ? 'Exact Match (₹0)' : formatINR(cashVariance)}
              </span>
            </div>

            <div>
              <label className="font-semibold text-slate-300 block mb-1">Handover Notes:</label>
              <textarea
                rows={2}
                value={handoverNotes}
                onChange={(e) => setHandoverNotes(e.target.value)}
                placeholder="e.g. Handed float over to evening cashier Pooja Nair. Verified drawer receipts."
                className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalMode('view')}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                Back
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md"
              >
                Confirm Shift Close
              </button>
            </div>
          </form>
        )}

        {/* Open Shift Mode */}
        {modalMode === 'open' && (
          <form onSubmit={handleOpenSubmit} className="space-y-4 text-xs">
            <div>
              <label className="font-semibold text-slate-300 block mb-1">Assign Shift Cashier:</label>
              <select
                value={cashierSelect}
                onChange={(e) => setCashierSelect(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white"
              >
                {staff.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name} ({s.role})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-300 block mb-1">Opening Till Cash Float (₹):</label>
              <input
                type="number"
                required
                value={openingCashInput}
                onChange={(e) => setOpeningCashInput(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono text-base font-bold"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-300 block mb-1">Shift Notes:</label>
              <textarea
                rows={2}
                value={handoverNotes}
                onChange={(e) => setHandoverNotes(e.target.value)}
                placeholder="e.g. Counter float counted and confirmed."
                className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalMode('view')}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                Back
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md"
              >
                Start Shift
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
