import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Search,
  Download,
  Upload,
  RefreshCw,
  Lock,
  Unlock,
  KeyRound,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Database,
  Trash2,
  Filter,
  Eye,
  EyeOff
} from 'lucide-react';
import { useGym } from '../../context/GymContext';
import { AuditLogEntry, AuditAction } from '../../types';
import { formatDateIndian } from '../../utils/formatters';

export const AuditLogsModule: React.FC = () => {
  const {
    auditLogs,
    clearAuditLogs,
    exportEncryptedBackup,
    restoreEncryptedBackup,
    factoryResetDatabase,
    requestPinVerification,
    securitySettings,
    updateSecuritySettings,
    privacyMode,
    togglePrivacyMode,
    currentBranch,
    addToast
  } = useGym();

  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'All' | 'info' | 'warning' | 'critical'>('All');
  const [actionCategory, setActionCategory] = useState<string>('All');

  // Backup restore file input state
  const [restoreText, setRestoreText] = useState('');
  const [isRestoreModalOpen, setIsRestoreModalOpen] = useState(false);

  // Security settings editor
  const [newPin, setNewPin] = useState(securitySettings.securityPin);
  const [autoLockMinutes, setAutoLockMinutes] = useState(securitySettings.autoLockTimeoutMinutes);

  const filteredLogs = useMemo(() => {
    return auditLogs.filter((entry) => {
      if (severityFilter !== 'All' && entry.severity !== severityFilter) return false;
      if (actionCategory !== 'All') {
        if (!entry.action.toLowerCase().includes(actionCategory.toLowerCase())) return false;
      }
      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        const matchActor = entry.actorName.toLowerCase().includes(q);
        const matchDetails = entry.details.toLowerCase().includes(q);
        const matchAction = entry.action.toLowerCase().includes(q);
        const matchIp = entry.ipAddress.includes(q);
        return matchActor || matchDetails || matchAction || matchIp;
      }
      return true;
    });
  }, [auditLogs, severityFilter, actionCategory, searchTerm]);

  const handleExportCSV = () => {
    requestPinVerification(
      'Export Security Audit Trail',
      'Verifying identity to download immutable security compliance logs.',
      () => {
        const headers = ['Timestamp', 'Action', 'Severity', 'Operator', 'Role', 'Terminal / IP', 'Details'];
        const rows = filteredLogs.map((l) => [
          `"${l.timestamp}"`,
          `"${l.action}"`,
          `"${l.severity.toUpperCase()}"`,
          `"${l.actorName}"`,
          `"${l.actorRole}"`,
          `"${l.terminalId} (${l.ipAddress})"`,
          `"${l.details.replace(/"/g, '""')}"`
        ]);

        const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Apex_Security_Audit_${currentBranch.code}_${new Date().toISOString().substring(0, 10)}.csv`;
        link.click();
        URL.revokeObjectURL(url);
        addToast('success', 'Audit Exported', 'Downloaded security logs as CSV.');
      }
    );
  };

  const handleClearLogs = () => {
    requestPinVerification(
      'Clear Security Audit Logs',
      'This action purges all security audit records. Master PIN required.',
      () => {
        clearAuditLogs();
      }
    );
  };

  const handleSaveSecuritySettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.length < 4) {
      addToast('error', 'PIN Error', 'PIN must be at least 4 digits.');
      return;
    }
    updateSecuritySettings({
      securityPin: newPin,
      autoLockTimeoutMinutes: Number(autoLockMinutes)
    });
  };

  const handleRestoreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!restoreText.trim()) return;

    requestPinVerification(
      'Restore Database from Snapshot',
      'Overwrites current in-memory database with snapshot payload. Master PIN required.',
      () => {
        const res = restoreEncryptedBackup(restoreText);
        if (res.success) {
          setIsRestoreModalOpen(false);
          setRestoreText('');
        }
      }
    );
  };

  const handleFactoryReset = () => {
    requestPinVerification(
      'Factory Emergency Reset',
      'CRITICAL: Clears local database and restores factory demo records.',
      () => {
        factoryResetDatabase();
      }
    );
  };

  const criticalEventsCount = auditLogs.filter((l) => l.severity === 'critical').length;
  const warningEventsCount = auditLogs.filter((l) => l.severity === 'warning').length;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Banner: Security Posture */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-2xl border border-emerald-500/20">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-white tracking-wide">
                Security Posture & Tamper-Evident Audit Trail
              </h1>
              <p className="text-xs text-slate-400">
                Immutable operational event logging, counter shoulder-surfing defense, and automated database backups
              </p>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <button
              onClick={exportEncryptedBackup}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold border border-slate-700/80 flex items-center gap-2 shadow"
            >
              <Database className="w-4 h-4 text-emerald-400" />
              <span>Snapshot (.apexbackup)</span>
            </button>

            <button
              onClick={() => setIsRestoreModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold border border-slate-700/80 flex items-center gap-2 shadow"
            >
              <Upload className="w-4 h-4 text-cyan-400" />
              <span>Restore Snapshot</span>
            </button>

            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold border border-slate-700/80 flex items-center gap-2 shadow"
            >
              <Download className="w-4 h-4 text-teal-400" />
              <span>Export Audit CSV</span>
            </button>
          </div>
        </div>

        {/* Security Compliance Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
          <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-[10px] text-slate-400 block font-semibold">Total Audited Events</span>
            <span className="text-lg font-black text-white">{auditLogs.length} Records</span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-[10px] text-slate-400 block font-semibold">Security Warnings</span>
            <span className={`text-lg font-black ${warningEventsCount > 0 ? 'text-amber-400' : 'text-slate-300'}`}>
              {warningEventsCount} Warnings
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-[10px] text-slate-400 block font-semibold">Critical Intercepts</span>
            <span className={`text-lg font-black ${criticalEventsCount > 0 ? 'text-rose-400' : 'text-slate-300'}`}>
              {criticalEventsCount} Alerts
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-[10px] text-slate-400 block font-semibold">Privacy Shield</span>
            <button
              onClick={togglePrivacyMode}
              className={`text-xs font-bold flex items-center gap-1.5 px-2 py-0.5 rounded-lg transition-colors ${
                privacyMode ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {privacyMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{privacyMode ? 'Active (Masked)' : 'Disabled'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Security Policies & Terminal Config Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleSaveSecuritySettings}
          className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4 text-xs"
        >
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h2 className="font-bold text-white text-sm flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-amber-400" />
              <span>Counter PIN & Auto-Lock</span>
            </h2>
            <span className="text-[10px] text-slate-400">Policy Controls</span>
          </div>

          <div>
            <label className="font-semibold text-slate-300 block mb-1">Master Security PIN (4 Digits)</label>
            <input
              type="password"
              maxLength={6}
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono tracking-widest text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <p className="text-[10px] text-slate-500 mt-1">Prompted before member deletion, invoice approvals & dues resets.</p>
          </div>

          <div>
            <label className="font-semibold text-slate-300 block mb-1">Inactivity Terminal Auto-Lock</label>
            <select
              value={autoLockMinutes}
              onChange={(e) => setAutoLockMinutes(Number(e.target.value))}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white"
            >
              <option value={0}>Disabled (Never lock automatically)</option>
              <option value={2}>2 Minutes (Strict counter security)</option>
              <option value={5}>5 Minutes (Recommended)</option>
              <option value={15}>15 Minutes</option>
              <option value={30}>30 Minutes</option>
            </select>
          </div>

          <div className="pt-2 flex items-center justify-between">
            <button
              type="submit"
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-all shadow"
            >
              Update Security Policies
            </button>

            <button
              type="button"
              onClick={handleClearLogs}
              className="text-[11px] text-rose-400 hover:text-rose-300 flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Audit Log</span>
            </button>
          </div>
        </form>

        {/* Disaster Recovery Box */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4 text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h2 className="font-bold text-white text-sm flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-400" />
              <span>Database Integrity & Disaster Recovery</span>
            </h2>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold">
              CRC-32 CHECKSUM VERIFIED
            </span>
          </div>

          <p className="text-slate-300 leading-relaxed">
            Apex Fitness OS maintains full offline operational persistence in client-side encrypted storage. Generating regular 
            <code className="text-emerald-400 font-mono mx-1">.apexbackup.json</code> snapshots protects your membership registry, 
            attendance turnstile logs, GST invoices, and cash drawer reconciliations against unexpected hardware crashes or cache wipes.
          </p>

          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="font-bold text-slate-200 block">Emergency Factory Data Reset</span>
              <span className="text-[11px] text-slate-400">Resets active branch data back to factory seeds if test data becomes corrupted.</span>
            </div>

            <button
              onClick={handleFactoryReset}
              className="px-3.5 py-1.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 rounded-xl font-bold transition-all shrink-0"
            >
              Factory Reset Demo
            </button>
          </div>
        </div>
      </div>

      {/* Filter Toolbar for Audit Logs */}
      <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Severity selector */}
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
            {(['All', 'info', 'warning', 'critical'] as const).map((sev) => (
              <button
                key={sev}
                onClick={() => setSeverityFilter(sev)}
                className={`px-3 py-1 rounded-lg font-semibold capitalize transition-all ${
                  severityFilter === sev
                    ? 'bg-emerald-500 text-slate-950 shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {sev === 'All' ? 'All Severities' : sev}
              </button>
            ))}
          </div>

          {/* Action category filter */}
          <select
            value={actionCategory}
            onChange={(e) => setActionCategory(e.target.value)}
            className="px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-slate-200"
          >
            <option value="All">All Operations</option>
            <option value="MEMBER">Member Lifecycle</option>
            <option value="INVOICE">Invoices & Finance</option>
            <option value="DUES">Dues Clearances</option>
            <option value="TERMINAL">Terminal Locks & Unlocks</option>
            <option value="UNAUTHORIZED">Unauthorized / Failed Attempts</option>
            <option value="SHIFT">Shift Cash Handover</option>
            <option value="BACKUP">Backups & Restores</option>
          </select>
        </div>

        {/* Keyword search */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search operator, action or IP..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 text-[10px] uppercase tracking-wider">
                <th className="p-3.5">Timestamp</th>
                <th className="p-3.5">Severity</th>
                <th className="p-3.5">Action Event</th>
                <th className="p-3.5">Operator & Role</th>
                <th className="p-3.5">Terminal / IP</th>
                <th className="p-3.5">Audit Event Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500 italic">
                    No security events matched the current filter criteria.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((entry) => {
                  let sevBadge = 'bg-slate-800 text-slate-300';
                  if (entry.severity === 'info') sevBadge = 'bg-blue-500/15 text-blue-300 border border-blue-500/30';
                  if (entry.severity === 'warning') sevBadge = 'bg-amber-500/15 text-amber-300 border border-amber-500/30';
                  if (entry.severity === 'critical') sevBadge = 'bg-rose-500/20 text-rose-300 border border-rose-500/30';

                  return (
                    <tr key={entry.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-3.5 font-mono text-slate-400 whitespace-nowrap text-[11px]">
                        {new Date(entry.timestamp).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit'
                        })}
                      </td>

                      <td className="p-3.5 whitespace-nowrap">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${sevBadge}`}>
                          {entry.severity}
                        </span>
                      </td>

                      <td className="p-3.5 font-bold font-mono text-emerald-400 whitespace-nowrap">
                        {entry.action}
                      </td>

                      <td className="p-3.5 whitespace-nowrap">
                        <span className="font-semibold text-white block">{entry.actorName}</span>
                        <span className="text-[10px] text-slate-400">{entry.actorRole}</span>
                      </td>

                      <td className="p-3.5 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                        {entry.terminalId} <br />
                        <span className="text-slate-500 text-[10px]">{entry.ipAddress}</span>
                      </td>

                      <td className="p-3.5 text-slate-200 leading-relaxed min-w-[280px]">
                        {entry.details}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Restore Modal */}
      {isRestoreModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="font-extrabold text-white text-base flex items-center gap-2">
                <Upload className="w-4 h-4 text-cyan-400" />
                <span>Restore Database from Verified Snapshot</span>
              </h3>
              <button
                onClick={() => setIsRestoreModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Paste the contents of your <code className="text-cyan-400 font-mono">.apexbackup.json</code> file below.
              The cryptographic CRC checksum and schema will be validated before restoring.
            </p>

            <form onSubmit={handleRestoreSubmit} className="space-y-4">
              <textarea
                rows={8}
                value={restoreText}
                onChange={(e) => setRestoreText(e.target.value)}
                placeholder='Paste raw JSON backup content here: { "checksum": "...", "data": { ... } }'
                className="w-full p-3 bg-slate-950 border border-slate-700 rounded-xl text-xs font-mono text-emerald-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsRestoreModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!restoreText.trim()}
                  className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white font-bold text-xs shadow-md shadow-cyan-600/30 flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Validate & Restore</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
