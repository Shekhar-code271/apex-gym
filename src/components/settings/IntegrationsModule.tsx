import React, { useState } from 'react';
import {
  Settings,
  Wifi,
  CreditCard,
  MessageCircle,
  Shield,
  Key,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
  Lock,
  Layers,
  Sparkles,
  Server,
  ShieldCheck,
  Eye,
  EyeOff,
  Database,
  Copy,
  Check,
  Cloud,
  ArrowUpRight,
  AlertCircle
} from 'lucide-react';
import { useGym } from '../../context/GymContext';
import { Role } from '../../types';
import {
  getSupabaseConfig,
  saveSupabaseConfig,
  clearSupabaseConfig,
  testSupabaseConnection,
  isSupabaseConfigured
} from '../../lib/supabase';
import fullSetupSql from '../../../supabase/full_setup.sql?raw';

export const IntegrationsModule: React.FC = () => {
  const {
    hardwareConfig,
    triggerHardwareSync,
    currentRole,
    setCurrentRole,
    setActiveSubModule,
    requestPinVerification,
    logAuditEvent,
    addToast,
    isSupabaseConfigured: isConfigured,
    isSupabaseConnected,
    isSyncingWithSupabase,
    supabaseSyncError,
    refreshFromSupabase,
    syncAllToSupabase
  } = useGym();

  const [activeTab, setActiveTab] = useState<'supabase' | 'hardware' | 'whatsapp' | 'payment' | 'rbac'>('supabase');
  const [revealedSecrets, setRevealedSecrets] = useState<Record<string, boolean>>({});

  // Supabase Local Form State
  const [supabaseUrlInput, setSupabaseUrlInput] = useState(() => getSupabaseConfig().url);
  const [supabaseKeyInput, setSupabaseKeyInput] = useState(() => getSupabaseConfig().anonKey);
  const [testingSupabase, setTestingSupabase] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string; details?: any } | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);
  const [isPushingLocalData, setIsPushingLocalData] = useState(false);

  const handleSaveSupabaseConfig = async () => {
    saveSupabaseConfig(supabaseUrlInput, supabaseKeyInput);
    addToast('info', 'Supabase Config Saved', 'Credentials saved. Verifying connection...');
    await handleTestSupabaseConnection();
  };

  const handleClearSupabaseConfig = () => {
    clearSupabaseConfig();
    setSupabaseUrlInput('');
    setSupabaseKeyInput('');
    setTestResult(null);
    addToast('warning', 'Supabase Disconnected', 'Switched back to local storage database mode.');
  };

  const handleTestSupabaseConnection = async () => {
    setTestingSupabase(true);
    setTestResult(null);
    try {
      const res = await testSupabaseConnection();
      setTestResult(res);
      if (res.success) {
        addToast('success', 'Supabase Connected', res.message);
        refreshFromSupabase();
      } else {
        addToast('error', 'Connection Issue', res.message);
      }
    } catch (err: any) {
      setTestResult({ success: false, message: err.message || 'Connection test failed.' });
      addToast('error', 'Connection Failed', err.message);
    } finally {
      setTestingSupabase(false);
    }
  };

  const handleSyncToSupabase = async () => {
    setIsPushingLocalData(true);
    try {
      const res = await syncAllToSupabase();
      if (res.success) {
        handleTestSupabaseConnection();
      }
    } finally {
      setIsPushingLocalData(false);
    }
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(fullSetupSql);
    setCopiedSql(true);
    addToast('success', 'SQL Script Copied', 'Paste into Supabase -> SQL Editor and click Run.');
    setTimeout(() => setCopiedSql(false), 3000);
  };

  const handleRevealSecret = (secretKey: string, secretLabel: string) => {
    if (revealedSecrets[secretKey]) {
      setRevealedSecrets((prev) => ({ ...prev, [secretKey]: false }));
      return;
    }
    requestPinVerification(
      `Reveal API Credential (${secretLabel})`,
      `Security authorization required to display live production secret on counter screen.`,
      () => {
        setRevealedSecrets((prev) => ({ ...prev, [secretKey]: true }));
        logAuditEvent('SENSITIVE_DATA_UNMASKED', `Operator unmasked sensitive API credential token: ${secretLabel}`, 'warning');
      }
    );
  };

  // WhatsApp Form State
  const [waConfig, setWaConfig] = useState({
    businessId: 'WAB-982149021',
    phoneNumberId: '1092837482910',
    authToken: 'EAAQ294028...hidden',
    autoPaymentReceipts: true,
    autoRenewalReminders: true,
    autoWelcomeMessages: true
  });

  // Payment Gateway Form State
  const [payConfig, setPayConfig] = useState({
    provider: 'Razorpay UPI & Cashfree India Routing',
    sandboxMode: true,
    publicKey: 'rzp_test_981ApexGymEnterprise',
    webhookSecret: 'whsec_908129038102391028301',
    autoInvoiceOnSuccess: true
  });

  // Hardware sync ping
  const handleTestPing = () => {
    triggerHardwareSync();
  };

  const handleTestPaymentWebhook = () => {
    addToast('success', 'Webhook Received', 'Razorpay test event: payment.captured (₹4,500). GST Invoice auto-created!');
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-wide">
              Hardware Integrations, APIs & RBAC Controls
            </h1>
            <p className="text-xs text-slate-400">
              Configure biometric RFID turnstiles, WhatsApp Business Cloud API, payment gateways & permission tiers
            </p>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex flex-wrap bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('supabase')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'supabase'
                ? 'bg-emerald-600 text-white font-bold shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Supabase Cloud DB</span>
          </button>

          <button
            onClick={() => setActiveTab('hardware')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'hardware'
                ? 'bg-indigo-600 text-white font-bold shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Wifi className="w-3.5 h-3.5" />
            <span>Biometric Hardware</span>
          </button>

          <button
            onClick={() => setActiveTab('whatsapp')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'whatsapp'
                ? 'bg-emerald-600 text-white font-bold shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>WhatsApp Business API</span>
          </button>

          <button
            onClick={() => setActiveTab('payment')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'payment'
                ? 'bg-teal-600 text-white font-bold shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Payment Gateways</span>
          </button>

          <button
            onClick={() => setActiveTab('rbac')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'rbac'
                ? 'bg-purple-600 text-white font-bold shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>RBAC Matrix</span>
          </button>

          <button
            onClick={() => setActiveSubModule('audit')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-emerald-400 hover:text-white hover:bg-slate-800 transition-all font-semibold"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Security & Audit Logs</span>
          </button>
        </div>
      </div>

      {/* Supabase Tab */}
      {activeTab === 'supabase' && (
        <div className="space-y-6 text-xs">
          {/* Top Status & Overview Banner */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-2xl border border-emerald-500/20">
                    <Database className="w-7 h-7" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-lg font-bold text-white tracking-wide">
                        Supabase PostgreSQL Cloud Database
                      </h2>
                      {isSupabaseConnected ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-[11px] font-bold border border-emerald-500/40">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                          ONLINE & SYNCED
                        </span>
                      ) : isConfigured ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono text-[11px] font-bold border border-amber-500/40">
                          <span className="w-2 h-2 rounded-full bg-amber-400" />
                          CONFIGURED (TEST NEEDED)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono text-[11px] font-medium border border-slate-700">
                          <span className="w-2 h-2 rounded-full bg-slate-500" />
                          LOCAL BROWSER STORAGE MODE
                        </span>
                      )}
                    </div>
                    <p className="text-slate-400 text-xs mt-0.5">
                      Relational PostgreSQL schema with Row Level Security (RLS), auto-timestamps, and real-time event broadcasting.
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href="https://supabase.com/dashboard/"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 hover:text-white font-semibold transition-all shadow"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Open Supabase Dashboard</span>
                </a>

                <button
                  onClick={handleCopySql}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 font-semibold transition-all shadow"
                >
                  {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSql ? 'Copied to Clipboard!' : 'Copy Schema SQL'}</span>
                </button>
              </div>
            </div>

            {/* Test result display */}
            {testResult && (
              <div
                className={`mt-4 p-3.5 rounded-xl border flex items-start gap-3 transition-all ${
                  testResult.success
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                }`}
              >
                {testResult.success ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                )}
                <div className="flex-1">
                  <div className="font-semibold text-xs">{testResult.message}</div>
                  {testResult.details && (
                    <div className="text-[11px] text-slate-300 mt-1 space-x-3 font-mono">
                      <span>Branches: {testResult.details.branchesCount}</span>
                      <span>•</span>
                      <span>Members: {testResult.details.membersCount}</span>
                      <span>•</span>
                      <span>Endpoint: {testResult.details.url}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Credentials & Sync Controls (7 cols) */}
            <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5">
              <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Key className="w-4 h-4 text-emerald-400" />
                    <span>Project API Credentials</span>
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Found in your Supabase project under <strong>Project Settings → API</strong>
                  </p>
                </div>
                {getSupabaseConfig().source !== 'none' && (
                  <span className="px-2 py-0.5 rounded-md bg-slate-800 text-[10px] font-mono text-emerald-400 border border-slate-700">
                    Source: {getSupabaseConfig().source}
                  </span>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">
                    Project URL (VITE_SUPABASE_URL)
                  </label>
                  <input
                    type="text"
                    value={supabaseUrlInput}
                    onChange={(e) => setSupabaseUrlInput(e.target.value)}
                    placeholder="https://your-project-id.supabase.co"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono text-xs focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Example: https://abcdefghijklmnopqrst.supabase.co
                  </span>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-semibold text-slate-300">
                      Anon Public API Key (VITE_SUPABASE_ANON_KEY)
                    </label>
                    <button
                      type="button"
                      onClick={() => handleRevealSecret('supabase_key', 'Supabase Anon Key')}
                      className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-semibold"
                    >
                      {revealedSecrets['supabase_key'] ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                      <span>{revealedSecrets['supabase_key'] ? 'Hide' : 'Reveal'}</span>
                    </button>
                  </div>
                  <input
                    type={revealedSecrets['supabase_key'] ? 'text' : 'password'}
                    value={supabaseKeyInput}
                    onChange={(e) => setSupabaseKeyInput(e.target.value)}
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono text-xs focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Safe to use client-side with Supabase Row Level Security (RLS) policies.
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center gap-3 border-t border-slate-800">
                <button
                  onClick={handleSaveSupabaseConfig}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-all shadow flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save & Connect</span>
                </button>

                <button
                  onClick={handleTestSupabaseConnection}
                  disabled={testingSupabase}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${testingSupabase ? 'animate-spin text-emerald-400' : ''}`} />
                  <span>{testingSupabase ? 'Pinging Database...' : 'Test Connection'}</span>
                </button>

                <button
                  onClick={handleSyncToSupabase}
                  disabled={isPushingLocalData || !isConfigured}
                  className="px-4 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 font-semibold transition-all flex items-center gap-2 disabled:opacity-40"
                  title="Upload all local gym branches, members, invoices and records to Supabase"
                >
                  <Cloud className="w-3.5 h-3.5" />
                  <span>{isPushingLocalData ? 'Syncing...' : 'Push Local Data to Cloud'}</span>
                </button>

                <button
                  onClick={handleClearSupabaseConfig}
                  className="px-3 py-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-slate-800 font-semibold transition-all ml-auto"
                >
                  Disconnect
                </button>
              </div>
            </div>

            {/* Quick 4-Step Instructions (5 cols) */}
            <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>Quick Setup on Supabase.com</span>
              </h3>

              <div className="space-y-3">
                <div className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                  <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                    1
                  </div>
                  <div>
                    <div className="font-semibold text-white">Create New Project</div>
                    <p className="text-slate-400 text-[11px] mt-0.5">
                      Log in to <a href="https://supabase.com/" target="_blank" rel="noreferrer" className="text-emerald-400 hover:underline inline-flex items-center gap-0.5">supabase.com <ArrowUpRight className="w-2.5 h-2.5" /></a> and create an organization & project named <strong>Apex Gym</strong>.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                  <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                    2
                  </div>
                  <div>
                    <div className="font-semibold text-white">Run Database Schema SQL</div>
                    <p className="text-slate-400 text-[11px] mt-0.5">
                      Go to <strong>SQL Editor → New Query</strong>, click <strong className="text-emerald-400">Copy Schema SQL</strong> above, paste it in, and click <strong>Run</strong>.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                  <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                    3
                  </div>
                  <div>
                    <div className="font-semibold text-white">Copy API Credentials</div>
                    <p className="text-slate-400 text-[11px] mt-0.5">
                      Navigate to <strong>Project Settings → API</strong>. Copy the <strong>Project URL</strong> and <strong>anon public API key</strong>.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                  <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                    4
                  </div>
                  <div>
                    <div className="font-semibold text-white">Connect & Enjoy Cloud Sync</div>
                    <p className="text-slate-400 text-[11px] mt-0.5">
                      Paste the credentials into the fields on the left and click <strong>Save & Connect</strong>!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Database Tables Summary */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="font-bold text-white text-sm">Supabase Database Tables (16 Entities)</h3>
                <p className="text-slate-400 text-xs">PostgreSQL relational tables created by the migration script</p>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-slate-800 font-mono text-[11px] text-emerald-400 border border-slate-700">
                PostgreSQL 15+ Schema
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 text-xs">
              {[
                { name: 'branches', desc: 'Fitness center locations, GSTIN & UPI IDs', count: 3 },
                { name: 'staff', desc: 'Trainers, Super Admins, Front Desk staff', count: 6 },
                { name: 'members', desc: 'Member profiles, biometric IDs, memberships', count: 10 },
                { name: 'invoices', desc: 'Tax invoices, SAC 999723, GST splits & payments', count: 10 },
                { name: 'attendance_records', desc: 'Live turnstile punch logs & security alerts', count: 15 },
                { name: 'lockers', desc: 'Locker bays, floor plans, PIN codes', count: 16 },
                { name: 'leads', desc: 'Inquiry board & CRM trial pipeline', count: 8 },
                { name: 'products', desc: 'POS store inventory, supplements & SKUs', count: 8 },
                { name: 'social_campaigns', desc: 'Automated WhatsApp broadcast templates', count: 5 },
                { name: 'monthly_financials', desc: 'Monthly revenue ledger & P&L breakdown', count: 12 },
                { name: 'workout_plans', desc: 'Workout splits, exercise routines (JSONB)', count: 3 },
                { name: 'diet_plans', desc: 'Macro nutrition plans & daily meals (JSONB)', count: 3 },
                { name: 'shifts', desc: 'Counter cash drawer shifts & reconciliation', count: 1 },
                { name: 'audit_logs', desc: 'Tamper-evident system activity audit trail', count: 5 },
                { name: 'security_settings', desc: 'Terminal auto-lock timeouts & PIN policy', count: 1 },
                { name: 'hardware_sync_config', desc: 'ZKTeco / eSSL LAN turnstile connection', count: 1 },
              ].map((tbl) => (
                <div key={tbl.name} className="p-3 bg-slate-950/70 border border-slate-800 rounded-xl space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-white text-[12px]">{tbl.name}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                      {tbl.count} seed records
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2">{tbl.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Hardware Tab */}
      {activeTab === 'hardware' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="font-bold text-white text-base">ZKTeco / RFID Biometric Terminal Sync</h3>
                <p className="text-slate-400">Direct TCP/IP LAN socket integration for automated turnstiles</p>
              </div>

              <div className="flex items-center gap-2">
                <span className="flex h-2.5 w-2.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
                <span className="text-emerald-400 font-bold font-mono">STATUS: CONNECTED</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-semibold text-slate-300 block mb-1">Terminal IP Address</label>
                <input
                  type="text"
                  readOnly
                  value={hardwareConfig.biometricDeviceIp}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Communication Port</label>
                <input
                  type="text"
                  readOnly
                  value={hardwareConfig.port}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Hardware Model</label>
                <input
                  type="text"
                  readOnly
                  value={hardwareConfig.deviceModel}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Heartbeat Timestamp</label>
                <input
                  type="text"
                  readOnly
                  value={hardwareConfig.lastHeartbeat}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-emerald-400 font-mono"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <span className="font-bold text-slate-300 block">Biometric Templates Synchronized</span>
              <p className="text-slate-400">
                {hardwareConfig.syncedCount} unique fingerprints & RFID card serial numbers active on local device memory cache.
              </p>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <span className="text-slate-500">Poll Interval: 5 seconds (Real-time socket)</span>
              <button
                onClick={handleTestPing}
                className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-bold flex items-center gap-1.5 transition-all shadow"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Ping & Sync Hardware Now</span>
              </button>
            </div>
          </div>

          {/* Quick Hardware Guide */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4 text-xs">
            <h4 className="font-bold text-white text-sm flex items-center gap-2">
              <Server className="w-4 h-4 text-cyan-400" />
              Supported Turnstile Hardware
            </h4>
            <div className="space-y-2.5 text-slate-300 leading-relaxed">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="font-bold text-emerald-400 block">ZKTeco SilkID & SpeedFace</span>
                <p className="text-[11px] text-slate-400 mt-0.5">Biometric facial + fingerprint recognition over TCP/IP SDK</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="font-bold text-cyan-400 block">Mifare 13.56MHz RFID Readers</span>
                <p className="text-[11px] text-slate-400 mt-0.5">Contactless wristbands & key-fobs for turnstile unlock</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="font-bold text-amber-400 block">Turnstile Relay Controller</span>
                <p className="text-[11px] text-slate-400 mt-0.5">5V/12V NO-NC trigger on "Granted" status response</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* WhatsApp Business API Tab */}
      {activeTab === 'whatsapp' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="font-bold text-white text-base">Meta WhatsApp Cloud API Configuration</h3>
                <p className="text-slate-400">Official business messaging gateway for receipts & reminders</p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30">
                WEBHOOK VERIFIED
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-semibold text-slate-300 block mb-1">WhatsApp Business Account ID</label>
                <input
                  type="text"
                  value={waConfig.businessId}
                  onChange={(e) => setWaConfig({ ...waConfig, businessId: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Phone Number ID</label>
                <input
                  type="text"
                  value={waConfig.phoneNumberId}
                  onChange={(e) => setWaConfig({ ...waConfig, phoneNumberId: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-300 block mb-1">System User Access Token</label>
              <input
                type="password"
                value={waConfig.authToken}
                onChange={(e) => setWaConfig({ ...waConfig, authToken: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono"
              />
            </div>

            {/* Automation Toggles */}
            <div className="space-y-3 pt-2 border-t border-slate-800">
              <span className="font-bold text-slate-200 block">Automated Dispatch Triggers:</span>

              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
                <div>
                  <span className="font-semibold text-white block">Auto-Dispatch Payment Receipts</span>
                  <span className="text-[11px] text-slate-400">Sends itemized invoice receipt PDF link upon approved billing</span>
                </div>
                <input
                  type="checkbox"
                  checked={waConfig.autoPaymentReceipts}
                  onChange={(e) => setWaConfig({ ...waConfig, autoPaymentReceipts: e.target.checked })}
                  className="w-4 h-4 accent-emerald-500 rounded"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
                <div>
                  <span className="font-semibold text-white block">Auto-Dispatch 7-Day Renewal Reminders</span>
                  <span className="text-[11px] text-slate-400">Sends renewal link with discount code 7 days before pass expiry</span>
                </div>
                <input
                  type="checkbox"
                  checked={waConfig.autoRenewalReminders}
                  onChange={(e) => setWaConfig({ ...waConfig, autoRenewalReminders: e.target.checked })}
                  className="w-4 h-4 accent-emerald-500 rounded"
                />
              </label>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-3 text-xs">
            <h4 className="font-bold text-white text-sm">Cloud Webhook Endpoint</h4>
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 font-mono text-[11px] text-emerald-400 break-all">
              https://api.abcfitness.com/webhooks/whatsapp
            </div>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Receives delivery receipts, read ticks (✓✓), and inbound customer inquiries directly into the Lead CRM pipeline.
            </p>
          </div>
        </div>
      )}

      {/* Payment Gateways Tab */}
      {activeTab === 'payment' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="font-bold text-white text-base">Payment Gateway Orchestration</h3>
                <p className="text-slate-400">Razorpay (UPI / QR) & Stripe (Cards / Apple Pay) routing</p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-teal-500/20 text-teal-400 font-bold border border-teal-500/30">
                SANDBOX ACTIVE
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-semibold text-slate-300 block mb-1">Primary Gateway Route</label>
                <input
                  type="text"
                  readOnly
                  value={payConfig.provider}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Publishable Key</label>
                <input
                  type="text"
                  value={payConfig.publicKey}
                  onChange={(e) => setPayConfig({ ...payConfig, publicKey: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-200 block">Simulate Incoming Payment Webhook</span>
                <span className="text-slate-400 text-[11px]">Simulates a successful card/UPI capture and auto-generates invoice</span>
              </div>
              <button
                onClick={handleTestPaymentWebhook}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow"
              >
                Trigger Test Webhook
              </button>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-3 text-xs">
            <h4 className="font-bold text-white text-sm">Supported Payment Methods</h4>
            <ul className="space-y-2 text-slate-300 text-[11px]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>UPI Dynamic QR Code (GPay, PhonePe, Paytm)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Credit / Debit Cards (Visa, MasterCard, Amex)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Apple Pay & Google Pay One-Tap</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Automated Recurring Mandates (e-NACH / AutoPay)</span>
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* Requirement 13: RBAC Matrix Tab */}
      {activeTab === 'rbac' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
            <div>
              <h3 className="font-bold text-white text-base">Role-Based Access Control (RBAC) Permission Matrix</h3>
              <p className="text-slate-400">Strict separation of duties across Super Admin, Front Desk & Trainers</p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-slate-400 font-semibold">Test as Role:</span>
              <select
                value={currentRole}
                onChange={(e) => setCurrentRole(e.target.value as Role)}
                className="px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-white font-bold"
              >
                <option value="Super Admin">Super Admin</option>
                <option value="Front Desk">Front Desk</option>
                <option value="Trainer">Trainer</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 uppercase text-[11px]">
                  <th className="p-3">Module / Capability</th>
                  <th className="p-3 text-center">Super Admin</th>
                  <th className="p-3 text-center">Front Desk</th>
                  <th className="p-3 text-center">Trainer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 font-medium">
                <tr className="hover:bg-slate-800/40">
                  <td className="p-3 text-white font-semibold">Full Yearly P&L, Revenue Matrix & Financial Summary</td>
                  <td className="p-3 text-center text-emerald-400 font-bold">✓ Full Access</td>
                  <td className="p-3 text-center text-rose-400 font-bold">✗ Restricted</td>
                  <td className="p-3 text-center text-rose-400 font-bold">✗ Restricted</td>
                </tr>
                <tr className="hover:bg-slate-800/40">
                  <td className="p-3 text-white font-semibold">Invoice Approval & Void / Discontinue Workflow</td>
                  <td className="p-3 text-center text-emerald-400 font-bold">✓ Full Access</td>
                  <td className="p-3 text-center text-amber-300 font-bold">Create Only</td>
                  <td className="p-3 text-center text-rose-400 font-bold">✗ Restricted</td>
                </tr>
                <tr className="hover:bg-slate-800/40">
                  <td className="p-3 text-white font-semibold">Live Attendance Desk & Biometric Scanner Punch-in</td>
                  <td className="p-3 text-center text-emerald-400 font-bold">✓ Full Access</td>
                  <td className="p-3 text-center text-emerald-400 font-bold">✓ Full Access</td>
                  <td className="p-3 text-center text-slate-500">Read Only</td>
                </tr>
                <tr className="hover:bg-slate-800/40">
                  <td className="p-3 text-white font-semibold">Lead CRM Pipeline & WhatsApp Prospect Follow-up</td>
                  <td className="p-3 text-center text-emerald-400 font-bold">✓ Full Access</td>
                  <td className="p-3 text-center text-emerald-400 font-bold">✓ Full Access</td>
                  <td className="p-3 text-center text-rose-400 font-bold">✗ Restricted</td>
                </tr>
                <tr className="hover:bg-slate-800/40">
                  <td className="p-3 text-white font-semibold">Workout & Nutrition Diet Plan Builder</td>
                  <td className="p-3 text-center text-emerald-400 font-bold">✓ Full Access</td>
                  <td className="p-3 text-center text-slate-500">Read Only</td>
                  <td className="p-3 text-center text-emerald-400 font-bold">✓ Full Access</td>
                </tr>
                <tr className="hover:bg-slate-800/40">
                  <td className="p-3 text-white font-semibold">Locker Management & Digital PIN Assignments</td>
                  <td className="p-3 text-center text-emerald-400 font-bold">✓ Full Access</td>
                  <td className="p-3 text-center text-emerald-400 font-bold">✓ Full Access</td>
                  <td className="p-3 text-center text-rose-400 font-bold">✗ Restricted</td>
                </tr>
                <tr className="hover:bg-slate-800/40">
                  <td className="p-3 text-white font-semibold">Staff Payroll, Commissions & Shift Scheduling</td>
                  <td className="p-3 text-center text-emerald-400 font-bold">✓ Full Access</td>
                  <td className="p-3 text-center text-rose-400 font-bold">✗ Restricted</td>
                  <td className="p-3 text-center text-rose-400 font-bold">✗ Restricted</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
