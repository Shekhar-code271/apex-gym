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
  EyeOff
} from 'lucide-react';
import { useGym } from '../../context/GymContext';
import { Role } from '../../types';

export const IntegrationsModule: React.FC = () => {
  const { hardwareConfig, triggerHardwareSync, currentRole, setCurrentRole, setActiveSubModule, requestPinVerification, logAuditEvent, addToast } = useGym();

  const [activeTab, setActiveTab] = useState<'hardware' | 'whatsapp' | 'payment' | 'rbac'>('hardware');
  const [revealedSecrets, setRevealedSecrets] = useState<Record<string, boolean>>({});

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
