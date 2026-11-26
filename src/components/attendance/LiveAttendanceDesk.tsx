import React, { useState, useEffect } from 'react';
import {
  UserCheck,
  Zap,
  Radio,
  AlertTriangle,
  AlertOctagon,
  CheckCircle2,
  Clock,
  RefreshCw,
  MessageCircle,
  Sparkles,
  Wifi,
  Trash2
} from 'lucide-react';
import { useGym } from '../../context/GymContext';
import { AttendanceRecord, Member } from '../../types';
import { formatINR } from '../../utils/formatters';

export const LiveAttendanceDesk: React.FC = () => {
  const {
    attendanceRecords,
    punchIn,
    clearAttendanceFeed,
    members,
    hardwareConfig,
    triggerHardwareSync,
    addToast
  } = useGym();

  const [inputVal, setInputVal] = useState('');
  const [autoSimulation, setAutoSimulation] = useState(false);
  const [lastPunchAlert, setLastPunchAlert] = useState<{
    record: AttendanceRecord;
    member?: Member;
    alertType: string;
  } | null>(null);

  useEffect(() => {
    if (!autoSimulation) return;

    const interval = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * members.length);
      const randomMember = members[randomIndex];
      if (randomMember) {
        const res = punchIn(randomMember.memberId);
        if (res.record) {
          setLastPunchAlert({
            record: res.record,
            member: res.member,
            alertType: res.alertType || 'Granted'
          });
        }
      }
    }, 8000);

    return () => clearInterval(interval);
  }, [autoSimulation, members]);

  const handleManualPunch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;

    const res = punchIn(inputVal);
    if (res.record) {
      setLastPunchAlert({
        record: res.record,
        member: res.member,
        alertType: res.alertType || 'Granted'
      });
    }
    setInputVal('');
  };

  const handleQuickMemberPunch = (member: Member) => {
    const res = punchIn(member.memberId);
    if (res.record) {
      setLastPunchAlert({
        record: res.record,
        member: res.member,
        alertType: res.alertType || 'Granted'
      });
    }
  };

  const sendWhatsAppAlert = (m: Member, alertType: string) => {
    const cleanPhone = m.phone.replace(/\D/g, '');
    let text = `Namaste ${m.name}, check-in recorded at ABC Fitness Bandra (${new Date().toLocaleTimeString('en-IN')}). Have an energized workout!`;
    if (alertType === 'Expired') {
      text = `Namaste ${m.name}, your membership at ABC Fitness has expired. Please visit our front counter to renew your plan! Pay online: https://abcfitness.in/renew`;
    } else if (alertType === 'Dues') {
      text = `Hi ${m.name}, friendly reminder that you have an outstanding installment due of ${formatINR(m.duesAmount)} at ABC Fitness. Pay via UPI: https://abcfitness.in/pay`;
    } else if (alertType === 'Expiring') {
      text = `Hi ${m.name}, your membership at ABC Fitness expires on ${m.expiryDate}. Renew early to lock in your special loyalty discount!`;
    }

    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    addToast('success', 'WhatsApp Initiated', `Opening WhatsApp for ${m.name}`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Console Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-cyan-500/10 text-cyan-400 rounded-2xl border border-cyan-500/30">
            <Radio className="w-6 h-6 animate-pulse text-cyan-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-white tracking-wide">Live Attendance & Entry Desk</h1>
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Real-time eSSL biometric scanner and RFID turnstile punch feed with instant overdue intercepts
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300">
            <Wifi className={`w-3.5 h-3.5 ${hardwareConfig.status === 'Connected' ? 'text-emerald-400' : 'text-amber-400'}`} />
            <span className="font-mono text-[11px]">{hardwareConfig.biometricDeviceIp}:{hardwareConfig.port}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
          </div>

          <button
            onClick={triggerHardwareSync}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all"
            title="Ping Terminal Hardware"
          >
            <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
            <span>Ping Terminal</span>
          </button>

          <button
            onClick={() => setAutoSimulation(!autoSimulation)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 border transition-all ${
              autoSimulation
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 shadow-md shadow-cyan-500/20'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Live Stream: {autoSimulation ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>

      {/* Main Entry Control Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Punch In Terminal */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <h3 className="font-bold text-slate-200 text-sm flex items-center gap-2 uppercase tracking-wider text-xs">
              <Zap className="w-4 h-4 text-cyan-400" />
              Counter & Manual Punch-In
            </h3>

            <form onSubmit={handleManualPunch} className="space-y-3">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Mobile number, Member ID (APX-1001), or BIO ID..."
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  className="w-full pl-3.5 pr-20 py-3 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 font-mono focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all shadow-inner"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1.5 bottom-1.5 px-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg text-xs transition-all flex items-center gap-1 shadow"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Punch In</span>
                </button>
              </div>
              <p className="text-[11px] text-slate-500 leading-tight">
                Simulates RFID card tap, biometric finger scan, or front desk phone lookup.
              </p>
            </form>

            {/* Quick Test Scenarios with Indian Members */}
            <div className="pt-2 border-t border-slate-800/80">
              <span className="text-[11px] font-bold uppercase text-slate-400 tracking-wider block mb-2">
                Simulate Scenario Punch:
              </span>
              <div className="space-y-2">
                {/* Active Member */}
                <button
                  onClick={() => handleQuickMemberPunch(members[0])}
                  className="w-full p-2.5 rounded-xl bg-slate-950 hover:bg-slate-850 border border-slate-800 hover:border-emerald-500/40 text-left transition-all flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <img src={members[0].photo} className="w-7 h-7 rounded-full object-cover" alt="" />
                    <div>
                      <span className="font-semibold text-slate-200 block">{members[0].name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{members[0].memberId}</span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[10px]">
                    Valid / Active
                  </span>
                </button>

                {/* Expiring Soon Member */}
                {members.find((m) => m.status === 'Expiring Soon') && (
                  <button
                    onClick={() =>
                      handleQuickMemberPunch(members.find((m) => m.status === 'Expiring Soon')!)
                    }
                    className="w-full p-2.5 rounded-xl bg-slate-950 hover:bg-slate-850 border border-slate-800 hover:border-amber-500/40 text-left transition-all flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={members.find((m) => m.status === 'Expiring Soon')!.photo}
                        className="w-7 h-7 rounded-full object-cover"
                        alt=""
                      />
                      <div>
                        <span className="font-semibold text-slate-200 block">
                          {members.find((m) => m.status === 'Expiring Soon')!.name}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {members.find((m) => m.status === 'Expiring Soon')!.memberId}
                        </span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold text-[10px]">
                      Expiring Soon
                    </span>
                  </button>
                )}

                {/* Expired Member */}
                {members.find((m) => m.status === 'Expired') && (
                  <button
                    onClick={() =>
                      handleQuickMemberPunch(members.find((m) => m.status === 'Expired')!)
                    }
                    className="w-full p-2.5 rounded-xl bg-slate-950 hover:bg-slate-850 border border-slate-800 hover:border-rose-500/40 text-left transition-all flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={members.find((m) => m.status === 'Expired')!.photo}
                        className="w-7 h-7 rounded-full object-cover"
                        alt=""
                      />
                      <div>
                        <span className="font-semibold text-slate-200 block">
                          {members.find((m) => m.status === 'Expired')!.name}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {members.find((m) => m.status === 'Expired')!.memberId}
                        </span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-bold text-[10px]">
                      Plan Expired
                    </span>
                  </button>
                )}

                {/* Pending Dues Member */}
                {members.find((m) => m.duesAmount > 0) && (
                  <button
                    onClick={() =>
                      handleQuickMemberPunch(members.find((m) => m.duesAmount > 0)!)
                    }
                    className="w-full p-2.5 rounded-xl bg-slate-950 hover:bg-slate-850 border border-slate-800 hover:border-purple-500/40 text-left transition-all flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={members.find((m) => m.duesAmount > 0)!.photo}
                        className="w-7 h-7 rounded-full object-cover"
                        alt=""
                      />
                      <div>
                        <span className="font-semibold text-slate-200 block">
                          {members.find((m) => m.duesAmount > 0)!.name}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {members.find((m) => m.duesAmount > 0)!.memberId}
                        </span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-bold text-[10px] font-mono">
                      Due: {formatINR(members.find((m) => m.duesAmount > 0)!.duesAmount)}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Punch Alert Banner & Feed */}
        <div className="lg:col-span-2 space-y-4">
          {lastPunchAlert && (
            <div
              className={`p-4 rounded-2xl border transition-all duration-300 shadow-xl ${
                lastPunchAlert.alertType === 'Granted'
                  ? 'bg-emerald-950/40 border-emerald-500/60'
                  : lastPunchAlert.alertType === 'Expired'
                  ? 'bg-rose-950/60 border-rose-500 animate-pulse'
                  : 'bg-amber-950/50 border-amber-500/60'
              }`}
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2.5 rounded-xl ${
                      lastPunchAlert.alertType === 'Granted'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : lastPunchAlert.alertType === 'Expired'
                        ? 'bg-rose-500/20 text-rose-400'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {lastPunchAlert.alertType === 'Granted' ? (
                      <CheckCircle2 className="w-6 h-6" />
                    ) : lastPunchAlert.alertType === 'Expired' ? (
                      <AlertOctagon className="w-6 h-6" />
                    ) : (
                      <AlertTriangle className="w-6 h-6" />
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-white">
                        {lastPunchAlert.record.memberName}
                      </span>
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700">
                        {lastPunchAlert.record.memberId}
                      </span>
                    </div>

                    <p
                      className={`text-xs font-semibold mt-0.5 ${
                        lastPunchAlert.alertType === 'Granted'
                          ? 'text-emerald-400'
                          : lastPunchAlert.alertType === 'Expired'
                          ? 'text-rose-400'
                          : 'text-amber-300'
                      }`}
                    >
                      {lastPunchAlert.alertType === 'Granted'
                        ? 'ACCESS GRANTED — Barrier opened'
                        : lastPunchAlert.alertType === 'Expired'
                        ? `ACCESS RESTRICTED: PASS EXPIRED ON ${lastPunchAlert.record.expiryDate}`
                        : lastPunchAlert.alertType === 'Dues'
                        ? `ALERT: OUTSTANDING INSTALLMENT OF ${formatINR(lastPunchAlert.record.duesAmount || 0)} PENDING`
                        : `ALERT: MEMBERSHIP PASS EXPIRING SOON (${lastPunchAlert.record.expiryDate})`}
                    </p>
                  </div>
                </div>

                {lastPunchAlert.member && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() =>
                        sendWhatsAppAlert(lastPunchAlert.member!, lastPunchAlert.alertType)
                      }
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1.5 transition-all shadow"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp Notice</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Real-time Check-in Feed */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
            <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-cyan-400" />
                <h3 className="font-bold text-white text-sm">Real-time Turnstile Feed</h3>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
                  {attendanceRecords.length} records logged
                </span>
              </div>

              <button
                onClick={clearAttendanceFeed}
                className="px-2.5 py-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors text-xs flex items-center gap-1"
                title="Clear Today's Feed"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Feed</span>
              </button>
            </div>

            <div className="divide-y divide-slate-800/60 max-h-[480px] overflow-y-auto">
              {attendanceRecords.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-sm">
                  No check-ins logged yet. Tap biometric RFID card or use manual punch console above.
                </div>
              ) : (
                attendanceRecords.map((item) => {
                  let badge = (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Granted
                    </span>
                  );
                  if (item.status === 'Alert: Expired') {
                    badge = (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center gap-1">
                        <AlertOctagon className="w-3 h-3" />
                        Expired
                      </span>
                    );
                  } else if (item.status === 'Alert: Dues') {
                    badge = (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1 font-mono">
                        <AlertTriangle className="w-3 h-3" />
                        Due: {formatINR(item.duesAmount || 0)}
                      </span>
                    );
                  } else if (item.status === 'Alert: Expiring') {
                    badge = (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Expiring Soon
                      </span>
                    );
                  }

                  return (
                    <div
                      key={item.id}
                      className="p-3.5 hover:bg-slate-800/40 transition-colors flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={item.photo}
                          alt=""
                          className="w-10 h-10 rounded-full object-cover border border-slate-700 shrink-0"
                        />

                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-sm">{item.memberName}</span>
                            <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                              {item.memberId}
                            </span>
                            <span className="px-2 py-0.2 rounded bg-slate-800 text-slate-300 text-[10px] font-medium">
                              {item.activityGroup}
                            </span>
                          </div>

                          <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                            <span className="font-mono text-cyan-400">Punched: {item.punchTime}</span>
                            <span>•</span>
                            <span>BIO: {item.biometricId}</span>
                            <span>•</span>
                            <span>{item.phone}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">{badge}</div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
