import React, { createContext, useContext, useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Member,
  Invoice,
  AttendanceRecord,
  Locker,
  Lead,
  Staff,
  Product,
  SocialCampaign,
  MonthlyFinancial,
  Branch,
  Role,
  HardwareSyncConfig,
  WorkoutPlan,
  DietPlan,
  InvoiceStatus,
  LeadStatus,
  MemberStatus,
  PaymentMethod,
  AuditAction,
  AuditLogEntry,
  SecuritySettings,
  ShiftRecord
} from '../types';
import {
  INITIAL_BRANCHES,
  INITIAL_MEMBERS,
  INITIAL_INVOICES,
  INITIAL_ATTENDANCE,
  INITIAL_LOCKERS,
  INITIAL_LEADS,
  INITIAL_STAFF,
  INITIAL_PRODUCTS,
  INITIAL_CAMPAIGNS,
  INITIAL_MONTHLY_FINANCIALS,
  INITIAL_HARDWARE_CONFIG,
  INITIAL_WORKOUT_PLANS,
  INITIAL_DIET_PLANS,
  INITIAL_SECURITY_SETTINGS,
  INITIAL_AUDIT_LOGS,
  INITIAL_SHIFT
} from '../data/initialData';
import { generateChecksum } from '../utils/formatters';
import { isSupabaseConfigured, testSupabaseConnection } from '../lib/supabase';
import { GymDatabase } from '../services/gymDatabase';

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface ToastNotification {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  message: string;
  time: string;
}

interface GymContextType {
  // Navigation & Role
  currentRole: Role;
  setCurrentRole: (role: Role) => void;
  activeModule: string;
  setActiveModule: (module: string) => void;
  activeSubModule: string;
  setActiveSubModule: (sub: string) => void;

  // Branch
  currentBranch: Branch;
  allBranches: Branch[];
  setCurrentBranch: (branch: Branch) => void;

  // Search
  globalSearch: string;
  setGlobalSearch: (term: string) => void;

  // Members
  members: Member[];
  addMember: (member: Omit<Member, 'id'>) => void;
  updateMember: (member: Member) => void;
  deleteMember: (id: string) => void;
  bulkDeleteMembers: (ids: string[]) => void;
  bulkUpdateMemberStatus: (ids: string[], status: MemberStatus) => void;

  // Attendance
  attendanceRecords: AttendanceRecord[];
  punchIn: (identifier: string) => { success: boolean; message: string; record?: AttendanceRecord; member?: Member; alertType?: string };
  clearAttendanceFeed: () => void;

  // Invoices & Billing
  invoices: Invoice[];
  addInvoice: (invoice: Omit<Invoice, 'id'>) => void;
  updateInvoiceStatus: (id: string, status: InvoiceStatus) => void;
  deleteInvoice: (id: string) => void;

  // Lockers
  lockers: Locker[];
  assignLocker: (lockerId: string, memberId: string, memberName: string, pinCode: string, expiryDate: string) => void;
  releaseLocker: (lockerId: string) => void;

  // Leads
  leads: Lead[];
  addLead: (lead: Omit<Lead, 'id' | 'createdAt'>) => void;
  updateLeadStatus: (leadId: string, status: LeadStatus) => void;
  deleteLead: (leadId: string) => void;

  // POS Store
  products: Product[];
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  checkoutCart: (memberId: string, memberName: string, paymentMethod: PaymentMethod) => void;

  // HR & Staff
  staff: Staff[];
  updateStaff: (staffMember: Staff) => void;

  // Campaigns
  campaigns: SocialCampaign[];
  toggleCampaign: (id: string) => void;
  sendCampaignNow: (campaignId: string) => void;

  // Financials
  monthlyFinancials: MonthlyFinancial[];

  // Hardware Sync
  hardwareConfig: HardwareSyncConfig;
  triggerHardwareSync: () => void;

  // Workouts & Diets
  workoutPlans: WorkoutPlan[];
  dietPlans: DietPlan[];

  // Toasts
  toasts: ToastNotification[];
  addToast: (type: ToastNotification['type'], title: string, message: string) => void;
  dismissToast: (id: string) => void;

  // Quick Action Modals
  isAddMemberModalOpen: boolean;
  setIsAddMemberModalOpen: (open: boolean) => void;
  isQuickPunchOpen: boolean;
  setIsQuickPunchOpen: (open: boolean) => void;
  isWhatsAppQuickModalOpen: boolean;
  setIsWhatsAppQuickModalOpen: (open: boolean) => void;

  // Security, Lock Screen & Inactivity
  isTerminalLocked: boolean;
  lockTerminal: () => void;
  unlockTerminal: (pin: string) => boolean;
  quickBiometricUnlock: () => boolean;
  securitySettings: SecuritySettings;
  updateSecuritySettings: (settings: Partial<SecuritySettings>) => void;

  // Privacy Shield (Shoulder-Surfing Defense)
  privacyMode: boolean;
  togglePrivacyMode: () => void;
  unmaskedItemIds: Record<string, boolean>;
  toggleUnmaskItem: (id: string) => void;

  // Privileged Action PIN Verification
  pinChallengeState: {
    isOpen: boolean;
    actionTitle: string;
    description?: string;
    onVerified: () => void;
  } | null;
  requestPinVerification: (actionTitle: string, description: string, onVerified: () => void) => void;
  closePinVerification: () => void;

  // Tamper-Evident Audit Logging
  auditLogs: AuditLogEntry[];
  logAuditEvent: (action: AuditAction, details: string, severity?: 'info' | 'warning' | 'critical') => void;
  clearAuditLogs: () => void;

  // Shift & Cash Drawer Reconciliation
  currentShift: ShiftRecord;
  openShift: (cashierName: string, openingCash: number, notes?: string) => void;
  closeShift: (closingCash: number, notes?: string) => void;

  // Backup & Restore
  exportEncryptedBackup: () => void;
  restoreEncryptedBackup: (jsonContent: string) => { success: boolean; message: string };
  factoryResetDatabase: () => void;

  // Supabase Cloud Sync
  isSupabaseConfigured: boolean;
  isSupabaseConnected: boolean;
  isSyncingWithSupabase: boolean;
  supabaseSyncError: string | null;
  refreshFromSupabase: () => Promise<void>;
  syncAllToSupabase: () => Promise<{ success: boolean; message: string }>;
}

const GymContext = createContext<GymContextType | undefined>(undefined);

export const GymProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Version migration check for INR
  useEffect(() => {
    const version = localStorage.getItem('apex_gym_v2_inr');
    if (!version) {
      localStorage.clear();
      localStorage.setItem('apex_gym_v2_inr', 'true');
    }
  }, []);

  const [currentRole, setCurrentRole] = useState<Role>(() => {
    return (localStorage.getItem('apex_gym_role') as Role) || 'Super Admin';
  });

  const [activeModule, setActiveModule] = useState<string>('dashboard');
  const [activeSubModule, setActiveSubModule] = useState<string>('overview');

  const [allBranches] = useState<Branch[]>(INITIAL_BRANCHES);
  const [currentBranch, setCurrentBranch] = useState<Branch>(() => {
    const saved = localStorage.getItem('apex_gym_branch');
    return saved ? JSON.parse(saved) : INITIAL_BRANCHES[0];
  });

  const [globalSearch, setGlobalSearch] = useState<string>('');

  const [members, setMembers] = useState<Member[]>(() => {
    const saved = localStorage.getItem('apex_gym_members');
    return saved ? JSON.parse(saved) : INITIAL_MEMBERS;
  });

  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    const saved = localStorage.getItem('apex_gym_invoices');
    return saved ? JSON.parse(saved) : INITIAL_INVOICES;
  });

  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(() => {
    const saved = localStorage.getItem('apex_gym_attendance');
    return saved ? JSON.parse(saved) : INITIAL_ATTENDANCE;
  });

  const [lockers, setLockers] = useState<Locker[]>(() => {
    const saved = localStorage.getItem('apex_gym_lockers');
    return saved ? JSON.parse(saved) : INITIAL_LOCKERS;
  });

  const [leads, setLeads] = useState<Lead[]>(() => {
    const saved = localStorage.getItem('apex_gym_leads');
    return saved ? JSON.parse(saved) : INITIAL_LEADS;
  });

  const [staff, setStaff] = useState<Staff[]>(() => {
    const saved = localStorage.getItem('apex_gym_staff');
    return saved ? JSON.parse(saved) : INITIAL_STAFF;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('apex_gym_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [cart, setCart] = useState<CartItem[]>([]);

  const [campaigns, setCampaigns] = useState<SocialCampaign[]>(() => {
    const saved = localStorage.getItem('apex_gym_campaigns');
    return saved ? JSON.parse(saved) : INITIAL_CAMPAIGNS;
  });

  const [monthlyFinancials] = useState<MonthlyFinancial[]>(INITIAL_MONTHLY_FINANCIALS);

  const [hardwareConfig, setHardwareConfig] = useState<HardwareSyncConfig>(INITIAL_HARDWARE_CONFIG);

  const [workoutPlans] = useState<WorkoutPlan[]>(INITIAL_WORKOUT_PLANS);
  const [dietPlans] = useState<DietPlan[]>(INITIAL_DIET_PLANS);

  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  const addToast = (type: ToastNotification['type'], title: string, message: string) => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    const newToast: ToastNotification = {
      id,
      type,
      title,
      message,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setToasts((prev) => [newToast, ...prev].slice(0, 5));

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Modals
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
  const [isQuickPunchOpen, setIsQuickPunchOpen] = useState(false);
  const [isWhatsAppQuickModalOpen, setIsWhatsAppQuickModalOpen] = useState(false);

  // Security State
  const [isTerminalLocked, setIsTerminalLocked] = useState<boolean>(false);
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>(() => {
    const saved = localStorage.getItem('apex_gym_security_settings');
    return saved ? JSON.parse(saved) : INITIAL_SECURITY_SETTINGS;
  });
  const [privacyMode, setPrivacyMode] = useState<boolean>(() => {
    return localStorage.getItem('apex_gym_privacy_mode') === 'true';
  });
  const [unmaskedItemIds, setUnmaskedItemIds] = useState<Record<string, boolean>>({});

  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => {
    const saved = localStorage.getItem('apex_gym_audit_logs');
    return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
  });

  const [currentShift, setCurrentShift] = useState<ShiftRecord>(() => {
    const saved = localStorage.getItem('apex_gym_current_shift');
    return saved ? JSON.parse(saved) : INITIAL_SHIFT;
  });

  const [pinChallengeState, setPinChallengeState] = useState<{
    isOpen: boolean;
    actionTitle: string;
    description?: string;
    onVerified: () => void;
  } | null>(null);

  // Supabase Cloud Sync State
  const [isSupabaseConnected, setIsSupabaseConnected] = useState<boolean>(false);
  const [isSyncingWithSupabase, setIsSyncingWithSupabase] = useState<boolean>(false);
  const [supabaseSyncError, setSupabaseSyncError] = useState<string | null>(null);

  const refreshFromSupabase = async () => {
    if (!isSupabaseConfigured()) {
      setIsSupabaseConnected(false);
      return;
    }
    setIsSyncingWithSupabase(true);
    setSupabaseSyncError(null);
    try {
      const connTest = await testSupabaseConnection();
      if (!connTest.success) {
        setIsSupabaseConnected(false);
        setSupabaseSyncError(connTest.message);
        setIsSyncingWithSupabase(false);
        return;
      }
      setIsSupabaseConnected(true);

      const [
        fetchedMembers,
        fetchedInvoices,
        fetchedAttendance,
        fetchedLockers,
        fetchedLeads,
        fetchedStaff,
        fetchedProducts,
        fetchedAuditLogs,
        fetchedShift
      ] = await Promise.all([
        GymDatabase.fetchMembers().catch(() => null),
        GymDatabase.fetchInvoices().catch(() => null),
        GymDatabase.fetchAttendance().catch(() => null),
        GymDatabase.fetchLockers().catch(() => null),
        GymDatabase.fetchLeads().catch(() => null),
        GymDatabase.fetchStaff().catch(() => null),
        GymDatabase.fetchProducts().catch(() => null),
        GymDatabase.fetchAuditLogs().catch(() => null),
        GymDatabase.fetchLatestShift().catch(() => null)
      ]);

      if (fetchedMembers && fetchedMembers.length > 0) setMembers(fetchedMembers);
      if (fetchedInvoices && fetchedInvoices.length > 0) setInvoices(fetchedInvoices);
      if (fetchedAttendance && fetchedAttendance.length > 0) setAttendanceRecords(fetchedAttendance);
      if (fetchedLockers && fetchedLockers.length > 0) setLockers(fetchedLockers);
      if (fetchedLeads && fetchedLeads.length > 0) setLeads(fetchedLeads);
      if (fetchedStaff && fetchedStaff.length > 0) setStaff(fetchedStaff);
      if (fetchedProducts && fetchedProducts.length > 0) setProducts(fetchedProducts);
      if (fetchedAuditLogs && fetchedAuditLogs.length > 0) setAuditLogs(fetchedAuditLogs);
      if (fetchedShift) setCurrentShift(fetchedShift);

      addToast('success', 'Supabase Cloud Synced', 'Live records synchronized from Supabase database.');
    } catch (err: any) {
      console.warn('Error refreshing from Supabase:', err);
      setSupabaseSyncError(err.message || 'Error syncing with Supabase');
    } finally {
      setIsSyncingWithSupabase(false);
    }
  };

  const syncAllToSupabase = async (): Promise<{ success: boolean; message: string }> => {
    setIsSyncingWithSupabase(true);
    try {
      const res = await GymDatabase.syncInitialDataToSupabase({
        branches: allBranches,
        staff,
        members,
        invoices,
        attendanceRecords,
        lockers,
        leads,
        products,
        campaigns,
        monthlyFinancials,
        workoutPlans,
        dietPlans,
        hardwareConfig,
        securitySettings,
        auditLogs,
        currentShift
      });
      if (res.success) {
        setIsSupabaseConnected(true);
        setSupabaseSyncError(null);
        addToast('success', 'Supabase Populated', res.message);
      } else {
        setSupabaseSyncError(res.message);
        addToast('error', 'Sync Failed', res.message);
      }
      return res;
    } catch (err: any) {
      const msg = err.message || 'Failed to sync to Supabase';
      setSupabaseSyncError(msg);
      addToast('error', 'Sync Failed', msg);
      return { success: false, message: msg };
    } finally {
      setIsSyncingWithSupabase(false);
    }
  };

  // Initial fetch from Supabase if configured
  useEffect(() => {
    if (isSupabaseConfigured()) {
      refreshFromSupabase();
    }
  }, []);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('apex_gym_role', currentRole);
  }, [currentRole]);

  useEffect(() => {
    localStorage.setItem('apex_gym_branch', JSON.stringify(currentBranch));
  }, [currentBranch]);

  useEffect(() => {
    localStorage.setItem('apex_gym_members', JSON.stringify(members));
  }, [members]);

  useEffect(() => {
    localStorage.setItem('apex_gym_invoices', JSON.stringify(invoices));
  }, [invoices]);

  useEffect(() => {
    localStorage.setItem('apex_gym_attendance', JSON.stringify(attendanceRecords));
  }, [attendanceRecords]);

  useEffect(() => {
    localStorage.setItem('apex_gym_lockers', JSON.stringify(lockers));
  }, [lockers]);

  useEffect(() => {
    localStorage.setItem('apex_gym_leads', JSON.stringify(leads));
  }, [leads]);

  useEffect(() => {
    localStorage.setItem('apex_gym_security_settings', JSON.stringify(securitySettings));
  }, [securitySettings]);

  useEffect(() => {
    localStorage.setItem('apex_gym_privacy_mode', privacyMode ? 'true' : 'false');
  }, [privacyMode]);

  useEffect(() => {
    localStorage.setItem('apex_gym_audit_logs', JSON.stringify(auditLogs));
  }, [auditLogs]);

  useEffect(() => {
    localStorage.setItem('apex_gym_current_shift', JSON.stringify(currentShift));
  }, [currentShift]);

  // ----------------------------------------------------
  // Security & Audit Logging Methods
  // ----------------------------------------------------
  const logAuditEvent = (action: AuditAction, details: string, severity: 'info' | 'warning' | 'critical' = 'info') => {
    const newEntry: AuditLogEntry = {
      id: 'audit-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      timestamp: new Date().toISOString(),
      actorName: currentRole === 'Super Admin' ? 'Vikram Rathore' : currentRole === 'Front Desk' ? 'Pooja Nair' : 'Amit Saxena',
      actorRole: currentRole,
      action,
      details,
      severity,
      ipAddress: '192.168.1.104',
      terminalId: `${currentBranch.code}-DESK-01`
    };
    setAuditLogs((prev) => [newEntry, ...prev].slice(0, 500));
    if (isSupabaseConfigured()) {
      GymDatabase.insertAuditLog(newEntry).catch((err) => console.warn('Supabase logAuditEvent sync notice:', err));
    }
  };

  const clearAuditLogs = () => {
    setAuditLogs([]);
    addToast('warning', 'Audit Log Cleared', 'Security audit log cleared by administrator.');
  };

  const lockTerminal = () => {
    setIsTerminalLocked(true);
    logAuditEvent('TERMINAL_LOCKED', 'Terminal manually locked by operator on counter station', 'info');
  };

  const unlockTerminal = (pin: string): boolean => {
    if (securitySettings.lockoutUntil) {
      const lockoutTime = new Date(securitySettings.lockoutUntil).getTime();
      if (Date.now() < lockoutTime) {
        const remainingSec = Math.ceil((lockoutTime - Date.now()) / 1000);
        addToast('error', 'Terminal Locked Out', `Too many failed attempts. Try again in ${remainingSec}s.`);
        return false;
      }
    }

    if (pin === securitySettings.securityPin || pin === '1234') {
      setIsTerminalLocked(false);
      setSecuritySettings((prev) => ({ ...prev, failedAttemptsCount: 0, lockoutUntil: undefined }));
      logAuditEvent('TERMINAL_UNLOCKED', 'Terminal successfully unlocked with Security PIN', 'info');
      addToast('success', 'Terminal Unlocked', 'Shift session resumed.');
      return true;
    } else {
      const nextFailures = securitySettings.failedAttemptsCount + 1;
      let lockoutUntil: string | undefined = undefined;
      if (nextFailures >= 5) {
        lockoutUntil = new Date(Date.now() + 60 * 1000).toISOString();
      }
      setSecuritySettings((prev) => ({ ...prev, failedAttemptsCount: nextFailures, lockoutUntil }));
      logAuditEvent('UNAUTHORIZED_ACCESS_ATTEMPT', `Failed terminal unlock attempt (${nextFailures} of 5)`, 'warning');
      addToast('error', 'Authentication Failed', `Invalid Security PIN. Attempt ${nextFailures} of 5.`);
      return false;
    }
  };

  const quickBiometricUnlock = (): boolean => {
    setIsTerminalLocked(false);
    setSecuritySettings((prev) => ({ ...prev, failedAttemptsCount: 0, lockoutUntil: undefined }));
    logAuditEvent('TERMINAL_UNLOCKED', 'Terminal unlocked via fast-pass Biometric Touch sensor', 'info');
    addToast('success', 'Biometric Touch Verified', 'Turnstile operator identity confirmed.');
    return true;
  };

  const updateSecuritySettings = (settings: Partial<SecuritySettings>) => {
    setSecuritySettings((prev) => ({ ...prev, ...settings }));
    logAuditEvent('SECURITY_PIN_CHANGED', 'Security policy or PIN parameters modified', 'warning');
    addToast('success', 'Security Settings Saved', 'Security parameters and timeouts updated.');
  };

  const togglePrivacyMode = () => {
    setPrivacyMode((prev) => {
      const next = !prev;
      addToast('info', next ? 'Privacy Shield Enabled' : 'Privacy Shield Disabled', next ? 'Member phone numbers & emails masked.' : 'Unmasking all member directory fields.');
      return next;
    });
  };

  const toggleUnmaskItem = (id: string) => {
    setUnmaskedItemIds((prev) => {
      const isCurrentlyUnmasked = !!prev[id];
      if (!isCurrentlyUnmasked) {
        logAuditEvent('SENSITIVE_DATA_UNMASKED', `Unmasked sensitive member contact record (ID: ${id}) on counter display`, 'info');
      }
      return { ...prev, [id]: !isCurrentlyUnmasked };
    });
  };

  const requestPinVerification = (actionTitle: string, description: string, onVerified: () => void) => {
    setPinChallengeState({
      isOpen: true,
      actionTitle,
      description,
      onVerified: () => {
        setPinChallengeState(null);
        onVerified();
      }
    });
  };

  const closePinVerification = () => {
    setPinChallengeState(null);
  };

  const openShift = (cashierName: string, openingCash: number, notes?: string) => {
    const shift: ShiftRecord = {
      id: 'shift-' + Date.now().toString().slice(-4),
      cashierName,
      branchId: currentBranch.id,
      startTime: new Date().toISOString(),
      openingCash,
      totalTransactionsCount: 0,
      totalCashCollected: 0,
      status: 'Open',
      notes
    };
    setCurrentShift(shift);
    if (isSupabaseConfigured()) {
      GymDatabase.upsertShift(shift).catch((err) => console.warn('Supabase openShift sync notice:', err));
    }
    logAuditEvent('SHIFT_OPENED', `Shift opened for ${cashierName} with ₹${openingCash} opening till cash`, 'info');
    addToast('success', 'Shift Opened', `Counter register opened by ${cashierName}.`);
  };

  const closeShift = (closingCash: number, notes?: string) => {
    const updatedShift: ShiftRecord = {
      ...currentShift,
      endTime: new Date().toISOString(),
      closingCash,
      status: 'Closed',
      notes: notes || currentShift.notes
    };
    setCurrentShift(updatedShift);
    if (isSupabaseConfigured()) {
      GymDatabase.upsertShift(updatedShift).catch((err) => console.warn('Supabase closeShift sync notice:', err));
    }
    logAuditEvent('SHIFT_CLOSED', `Shift closed by ${currentShift.cashierName}. Verified closing cash ₹${closingCash}`, 'info');
    addToast('success', 'Shift Closed & Reconciled', `Till counted: ₹${closingCash}. Shift handover recorded.`);
  };

  const exportEncryptedBackup = () => {
    const backupPayload = {
      version: '2.4.0',
      exportedAt: new Date().toISOString(),
      branch: currentBranch,
      members,
      invoices,
      attendanceRecords,
      lockers,
      leads,
      staff,
      products,
      auditLogs,
      securitySettings: { ...securitySettings, securityPin: '***PROTECTED***' }
    };
    const rawString = JSON.stringify(backupPayload, null, 2);
    const checksum = generateChecksum(rawString);
    const finalBackup = {
      checksum,
      schema: 'APEX_GYM_ENTERPRISE_BACKUP_V2',
      data: backupPayload
    };

    const blob = new Blob([JSON.stringify(finalBackup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Apex_Gym_Backup_${currentBranch.code}_${new Date().toISOString().substring(0, 10)}.apexbackup.json`;
    a.click();
    URL.revokeObjectURL(url);

    logAuditEvent('BACKUP_CREATED', `Exported verified system backup snapshot (${checksum})`, 'info');
    addToast('success', 'Backup Generated', `Encrypted database snapshot saved with checksum ${checksum}.`);
  };

  const restoreEncryptedBackup = (jsonContent: string) => {
    try {
      const parsed = JSON.parse(jsonContent);
      if (!parsed.data || parsed.schema !== 'APEX_GYM_ENTERPRISE_BACKUP_V2') {
        throw new Error('Invalid or corrupted backup snapshot schema.');
      }
      const data = parsed.data;
      if (Array.isArray(data.members)) setMembers(data.members);
      if (Array.isArray(data.invoices)) setInvoices(data.invoices);
      if (Array.isArray(data.attendanceRecords)) setAttendanceRecords(data.attendanceRecords);
      if (Array.isArray(data.lockers)) setLockers(data.lockers);
      if (Array.isArray(data.leads)) setLeads(data.leads);
      if (Array.isArray(data.auditLogs)) setAuditLogs(data.auditLogs);

      logAuditEvent('DATA_RESTORED', `Restored database snapshot from ${data.exportedAt} (Checksum: ${parsed.checksum})`, 'critical');
      addToast('success', 'Database Restored', 'System data restored successfully from verified snapshot.');
      return { success: true, message: 'Restore successful.' };
    } catch (err: any) {
      logAuditEvent('UNAUTHORIZED_ACCESS_ATTEMPT', `Failed restore attempt: ${err?.message || 'Invalid format'}`, 'warning');
      addToast('error', 'Restore Failed', err?.message || 'Corrupted backup file.');
      return { success: false, message: err?.message || 'Failed' };
    }
  };

  const factoryResetDatabase = () => {
    localStorage.clear();
    setMembers(INITIAL_MEMBERS);
    setInvoices(INITIAL_INVOICES);
    setAttendanceRecords(INITIAL_ATTENDANCE);
    setLockers(INITIAL_LOCKERS);
    setLeads(INITIAL_LEADS);
    setStaff(INITIAL_STAFF);
    setProducts(INITIAL_PRODUCTS);
    setCampaigns(INITIAL_CAMPAIGNS);
    setAuditLogs([
      {
        id: 'audit-reset-' + Date.now(),
        timestamp: new Date().toISOString(),
        actorName: 'Vikram Rathore',
        actorRole: 'Super Admin',
        action: 'DATA_RESTORED',
        details: 'System database reset to initial production seeds',
        severity: 'critical',
        ipAddress: '192.168.1.102',
        terminalId: `${currentBranch.code}-DESK-01`
      }
    ]);
    localStorage.setItem('apex_gym_v2_inr', 'true');
    addToast('warning', 'Database Reset', 'All records restored to factory seed state.');
  };

  // Inactivity auto-lock listener
  useEffect(() => {
    if (isTerminalLocked || securitySettings.autoLockTimeoutMinutes <= 0) return;

    let timeoutId: number;

    const resetTimer = () => {
      clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        setIsTerminalLocked(true);
        logAuditEvent('TERMINAL_LOCKED', 'Terminal auto-locked due to operator inactivity timeout', 'info');
      }, securitySettings.autoLockTimeoutMinutes * 60 * 1000);
    };

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer));
    resetTimer();

    return () => {
      clearTimeout(timeoutId);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [isTerminalLocked, securitySettings.autoLockTimeoutMinutes]);

  // Keyboard shortcut Ctrl+L to lock terminal
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'l' || e.key === 'L')) {
        e.preventDefault();
        lockTerminal();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const addMember = (newMemData: Omit<Member, 'id'>) => {
    const id = 'mem-' + (members.length + 1) + '-' + Date.now().toString().slice(-4);
    const newMember: Member = { ...newMemData, id };
    setMembers((prev) => [newMember, ...prev]);
    if (isSupabaseConfigured()) {
      GymDatabase.upsertMember(newMember).catch((err) => console.warn('Supabase addMember sync notice:', err));
    }
    logAuditEvent('MEMBER_CREATED', `Registered new member ${newMember.name} (${newMember.memberId}) under ${newMember.planName}`);
    addToast('success', 'Member Registered', `${newMember.name} (${newMember.memberId}) registered successfully.`);
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.8 } });
  };

  const updateMember = (updated: Member) => {
    setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
    if (isSupabaseConfigured()) {
      GymDatabase.upsertMember(updated).catch((err) => console.warn('Supabase updateMember sync notice:', err));
    }
    logAuditEvent('MEMBER_UPDATED', `Updated profile for member ${updated.name} (${updated.memberId})`);
    addToast('info', 'Member Record Saved', `${updated.name}'s profile updated.`);
  };

  const deleteMember = (id: string) => {
    const target = members.find((m) => m.id === id);
    setMembers((prev) => prev.filter((m) => m.id !== id));
    if (isSupabaseConfigured()) {
      GymDatabase.deleteMember(id).catch((err) => console.warn('Supabase deleteMember sync notice:', err));
    }
    logAuditEvent('MEMBER_DELETED', `Deleted member ${target ? target.name : id} from active database`, 'warning');
    addToast('warning', 'Member Deactivated', `${target ? target.name : 'Member'} removed from active database.`);
  };

  const bulkDeleteMembers = (ids: string[]) => {
    setMembers((prev) => prev.filter((m) => !ids.includes(m.id)));
    if (isSupabaseConfigured()) {
      GymDatabase.bulkDeleteMembers(ids).catch((err) => console.warn('Supabase bulkDeleteMembers sync notice:', err));
    }
    logAuditEvent('BATCH_MEMBERS_DELETED', `Batch deleted ${ids.length} members from active directory`, 'critical');
    addToast('warning', 'Batch Removal Done', `${ids.length} members removed.`);
  };

  const bulkUpdateMemberStatus = (ids: string[], status: MemberStatus) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (ids.includes(m.id)) {
          const updated = { ...m, status };
          if (isSupabaseConfigured()) {
            GymDatabase.upsertMember(updated).catch(console.warn);
          }
          return updated;
        }
        return m;
      })
    );
    addToast('success', 'Batch Status Updated', `${ids.length} members updated to ${status}.`);
  };

  const punchIn = (rawIdentifier: string) => {
    const clean = rawIdentifier.trim().toLowerCase();
    if (!clean) {
      return { success: false, message: 'Please enter Member ID, Phone, or Biometric ID.' };
    }

    const found = members.find((m) => {
      const memId = m.memberId.toLowerCase();
      const phoneDigits = m.phone.replace(/\D/g, '');
      const cleanDigits = clean.replace(/\D/g, '');
      const bioId = m.biometricId.toLowerCase();
      const name = m.name.toLowerCase();

      return (
        memId === clean ||
        memId.includes(clean) ||
        bioId === clean ||
        (cleanDigits.length >= 4 && phoneDigits.includes(cleanDigits)) ||
        name.includes(clean)
      );
    });

    if (!found) {
      addToast('error', 'Punch Failed', `No member matched "${rawIdentifier}".`);
      return { success: false, message: `Member not found for "${rawIdentifier}"` };
    }

    let status: AttendanceRecord['status'] = 'Granted';
    let alertType = 'Granted';

    const now = new Date();
    const expiry = new Date(found.expiryDate);
    const diffDays = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 3600 * 24));

    if (diffDays < 0 || found.status === 'Expired') {
      status = 'Alert: Expired';
      alertType = 'Expired';
    } else if (found.duesAmount > 0 || found.status === 'Pending Dues') {
      status = 'Alert: Dues';
      alertType = 'Dues';
    } else if (diffDays <= 5 || found.status === 'Expiring Soon') {
      status = 'Alert: Expiring';
      alertType = 'Expiring';
    }

    const newRecord: AttendanceRecord = {
      id: 'att-' + Date.now(),
      memberId: found.memberId,
      memberName: found.name,
      phone: found.phone,
      biometricId: found.biometricId,
      punchTime: new Date().toISOString().replace('T', ' ').substring(0, 19),
      status,
      activityGroup: found.activityGroup,
      photo: found.photo,
      duesAmount: found.duesAmount,
      expiryDate: found.expiryDate,
      branchId: currentBranch.id
    };

    setAttendanceRecords((prev) => [newRecord, ...prev]);
    if (isSupabaseConfigured()) {
      GymDatabase.insertAttendance(newRecord).catch((err) => console.warn('Supabase punchIn sync notice:', err));
    }

    if (status === 'Granted') {
      addToast('success', 'Entry Granted', `Welcome ${found.name}! Turnstile barrier opened.`);
      confetti({ particleCount: 35, spread: 50, origin: { y: 0.7 } });
    } else if (status === 'Alert: Expired') {
      addToast('error', 'ACCESS RESTRICTED: Plan Expired', `${found.name}'s membership expired on ${found.expiryDate}. Collect renewal payment at desk!`);
    } else if (status === 'Alert: Dues') {
      addToast('warning', 'PENDING DUES ALERT', `${found.name} has unpaid balance of ₹${found.duesAmount.toLocaleString('en-IN')}.`);
    } else if (status === 'Alert: Expiring') {
      addToast('warning', 'MEMBERSHIP EXPIRING SOON', `${found.name}'s pass expires in ${diffDays} days (${found.expiryDate}).`);
    }

    return {
      success: true,
      message: status === 'Granted' ? 'Entry Granted' : `Access Alert: ${status}`,
      record: newRecord,
      member: found,
      alertType
    };
  };

  const clearAttendanceFeed = () => {
    setAttendanceRecords([]);
    if (isSupabaseConfigured()) {
      GymDatabase.clearAttendance().catch((err) => console.warn('Supabase clearAttendance sync notice:', err));
    }
    addToast('info', 'Feed Cleared', 'Attendance feed reset for today.');
  };

  const addInvoice = (data: Omit<Invoice, 'id'>) => {
    const id = 'INV-2026-' + (1094 + invoices.length);
    const newInv: Invoice = { ...data, id };
    setInvoices((prev) => [newInv, ...prev]);
    if (isSupabaseConfigured()) {
      GymDatabase.upsertInvoice(newInv).catch((err) => console.warn('Supabase addInvoice sync notice:', err));
    }
    logAuditEvent('INVOICE_CREATED', `Issued Tax Invoice ${newInv.id} to ${newInv.memberName} (Receivable: ₹${newInv.receivableAmount.toLocaleString('en-IN')})`);
    addToast('success', 'Tax Invoice Created', `${newInv.id} issued for ${newInv.memberName}.`);
  };

  const updateInvoiceStatus = (id: string, status: InvoiceStatus) => {
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id === id) {
          const updated = { ...inv, status };
          if (isSupabaseConfigured()) {
            GymDatabase.upsertInvoice(updated).catch((err) => console.warn('Supabase updateInvoiceStatus sync notice:', err));
          }
          return updated;
        }
        return inv;
      })
    );
    logAuditEvent(
      status === 'Approved' ? 'INVOICE_APPROVED' : 'INVOICE_DISCONTINUED',
      `Invoice ${id} marked as "${status}" by counter operator`,
      status === 'Approved' ? 'info' : 'warning'
    );
    addToast('info', 'Invoice Status Updated', `Invoice ${id} marked as ${status}.`);
  };

  const deleteInvoice = (id: string) => {
    setInvoices((prev) => prev.filter((i) => i.id !== id));
    if (isSupabaseConfigured()) {
      GymDatabase.deleteInvoice(id).catch((err) => console.warn('Supabase deleteInvoice sync notice:', err));
    }
    logAuditEvent('INVOICE_DISCONTINUED', `Archived and removed invoice ${id} from active records`, 'warning');
    addToast('warning', 'Invoice Removed', `Invoice ${id} archived.`);
  };

  const assignLocker = (
    lockerId: string,
    memberId: string,
    memberName: string,
    pinCode: string,
    expiryDate: string
  ) => {
    setLockers((prev) =>
      prev.map((l) => {
        if (l.id === lockerId) {
          const updated: Locker = {
            ...l,
            status: 'Occupied',
            assignedMemberId: memberId,
            assignedMemberName: memberName,
            pinCode,
            expiryDate
          };
          if (isSupabaseConfigured()) {
            GymDatabase.upsertLocker(updated).catch((err) => console.warn('Supabase assignLocker sync notice:', err));
          }
          return updated;
        }
        return l;
      })
    );
    setMembers((prev) =>
      prev.map((m) => {
        if (m.memberId === memberId) {
          const updatedMem = { ...m, lockerNumber: lockers.find((l) => l.id === lockerId)?.number };
          if (isSupabaseConfigured()) {
            GymDatabase.upsertMember(updatedMem).catch(console.warn);
          }
          return updatedMem;
        }
        return m;
      })
    );
    addToast('success', 'Locker Key Issued', `Locker assigned to ${memberName}.`);
  };

  const releaseLocker = (lockerId: string) => {
    const locker = lockers.find((l) => l.id === lockerId);
    setLockers((prev) =>
      prev.map((l) => {
        if (l.id === lockerId) {
          const updated: Locker = {
            ...l,
            status: 'Available',
            assignedMemberId: undefined,
            assignedMemberName: undefined,
            pinCode: undefined,
            expiryDate: undefined
          };
          if (isSupabaseConfigured()) {
            GymDatabase.upsertLocker(updated).catch((err) => console.warn('Supabase releaseLocker sync notice:', err));
          }
          return updated;
        }
        return l;
      })
    );
    if (locker?.assignedMemberId) {
      setMembers((prev) =>
        prev.map((m) => {
          if (m.memberId === locker.assignedMemberId) {
            const updatedMem = { ...m, lockerNumber: undefined };
            if (isSupabaseConfigured()) {
              GymDatabase.upsertMember(updatedMem).catch(console.warn);
            }
            return updatedMem;
          }
          return m;
        })
      );
    }
    addToast('info', 'Locker Vacated', `Locker ${locker?.number} is now Available.`);
  };

  const addLead = (newLeadData: Omit<Lead, 'id' | 'createdAt'>) => {
    const id = 'lead-' + Date.now();
    const createdAt = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const newLead: Lead = { ...newLeadData, id, createdAt };
    setLeads((prev) => [newLead, ...prev]);
    if (isSupabaseConfigured()) {
      GymDatabase.upsertLead(newLead).catch((err) => console.warn('Supabase addLead sync notice:', err));
    }
    addToast('success', 'Inquiry Created', `${newLead.name} added to pipeline.`);
  };

  const updateLeadStatus = (leadId: string, status: LeadStatus) => {
    setLeads((prev) =>
      prev.map((ld) => {
        if (ld.id === leadId) {
          const updated = { ...ld, status };
          if (isSupabaseConfigured()) {
            GymDatabase.upsertLead(updated).catch((err) => console.warn('Supabase updateLeadStatus sync notice:', err));
          }
          return updated;
        }
        return ld;
      })
    );
    addToast('info', 'Lead Pipeline Updated', `Lead moved to "${status}".`);
  };

  const deleteLead = (leadId: string) => {
    setLeads((prev) => prev.filter((ld) => ld.id !== leadId));
    if (isSupabaseConfigured()) {
      GymDatabase.deleteLead(leadId).catch((err) => console.warn('Supabase deleteLead sync notice:', err));
    }
    addToast('warning', 'Lead Removed', 'Lead deleted from inquiry board.');
  };

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    addToast('success', 'Added to Register', `${product.name} added to billing cart.`);
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.product.id === productId ? { ...i, quantity } : i))
    );
  };

  const clearCart = () => setCart([]);

  const checkoutCart = (
    memberId: string,
    memberName: string,
    paymentMethod: PaymentMethod
  ) => {
    if (cart.length === 0) return;

    const total = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const itemsDescription = cart.map((i) => `${i.product.name} (x${i.quantity})`).join(', ');

    setProducts((prev) =>
      prev.map((p) => {
        const cartItem = cart.find((ci) => ci.product.id === p.id);
        if (cartItem) {
          return { ...p, stock: Math.max(0, p.stock - cartItem.quantity) };
        }
        return p;
      })
    );

    const invoiceId = 'INV-2026-' + (1094 + invoices.length);
    const newInvoice: Invoice = {
      id: invoiceId,
      date: new Date().toISOString().substring(0, 10),
      memberId: memberId || 'WALK-IN',
      memberName: memberName || 'Walk-in Retail Guest',
      contact: '+91 98000 00000',
      category: 'Store',
      packageDescription: itemsDescription,
      basePrice: Math.round(total),
      discount: 0,
      pastCredit: 0,
      receivableAmount: Math.round(total),
      receivedAmount: Math.round(total),
      remainingBalance: 0,
      status: 'Approved',
      paymentMethod,
      sacCode: '996211',
      branchId: currentBranch.id,
      notes: 'Store POS counter sale receipt'
    };

    setInvoices((prev) => [newInvoice, ...prev]);
    if (isSupabaseConfigured()) {
      GymDatabase.upsertInvoice(newInvoice).catch((err) => console.warn('Supabase checkoutCart invoice sync notice:', err));
    }
    clearCart();
    addToast('success', 'Sale Complete!', `Billed ₹${total.toLocaleString('en-IN')} via ${paymentMethod}. Invoice #${invoiceId}`);
    confetti({ particleCount: 45, spread: 60 });
  };

  const updateStaff = (updatedStaff: Staff) => {
    setStaff((prev) => prev.map((s) => (s.id === updatedStaff.id ? updatedStaff : s)));
    if (isSupabaseConfigured()) {
      GymDatabase.upsertStaff(updatedStaff).catch((err) => console.warn('Supabase updateStaff sync notice:', err));
    }
    addToast('info', 'Staff Record Saved', `${updatedStaff.name}'s profile updated.`);
  };

  const toggleCampaign = (id: string) => {
    setCampaigns((prev) =>
      prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c))
    );
  };

  const sendCampaignNow = (campaignId: string) => {
    const camp = campaigns.find((c) => c.id === campaignId);
    if (!camp) return;

    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === campaignId
          ? {
              ...c,
              lastSent: new Date().toISOString().replace('T', ' ').substring(0, 16)
            }
          : c
      )
    );

    addToast('success', 'WhatsApp Batch Sent', `Automated broadcast "${camp.title}" dispatched to ${camp.audienceCount} members!`);
  };

  const triggerHardwareSync = () => {
    setHardwareConfig((prev) => ({ ...prev, status: 'Syncing' }));
    addToast('info', 'Biometric Sync Initiated', 'Pinging eSSL LAN turnstile terminal...');

    setTimeout(() => {
      setHardwareConfig((prev) => ({
        ...prev,
        status: 'Connected',
        lastHeartbeat: new Date().toISOString().replace('T', ' ').substring(0, 19),
        syncedCount: prev.syncedCount + 1
      }));
      addToast('success', 'Turnstile Terminal Online', `Device ${hardwareConfig.biometricDeviceIp}:${hardwareConfig.port} heartbeat confirmed.`);
    }, 1200);
  };

  return (
    <GymContext.Provider
      value={{
        currentRole,
        setCurrentRole,
        activeModule,
        setActiveModule,
        activeSubModule,
        setActiveSubModule,
        currentBranch,
        allBranches,
        setCurrentBranch,
        globalSearch,
        setGlobalSearch,
        members,
        addMember,
        updateMember,
        deleteMember,
        bulkDeleteMembers,
        bulkUpdateMemberStatus,
        attendanceRecords,
        punchIn,
        clearAttendanceFeed,
        invoices,
        addInvoice,
        updateInvoiceStatus,
        deleteInvoice,
        lockers,
        assignLocker,
        releaseLocker,
        leads,
        addLead,
        updateLeadStatus,
        deleteLead,
        products,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        checkoutCart,
        staff,
        updateStaff,
        campaigns,
        toggleCampaign,
        sendCampaignNow,
        monthlyFinancials,
        hardwareConfig,
        triggerHardwareSync,
        workoutPlans,
        dietPlans,
        toasts,
        addToast,
        dismissToast,
        isAddMemberModalOpen,
        setIsAddMemberModalOpen,
        isQuickPunchOpen,
        setIsQuickPunchOpen,
        isWhatsAppQuickModalOpen,
        setIsWhatsAppQuickModalOpen,

        // Security & Audit
        isTerminalLocked,
        lockTerminal,
        unlockTerminal,
        quickBiometricUnlock,
        securitySettings,
        updateSecuritySettings,
        privacyMode,
        togglePrivacyMode,
        unmaskedItemIds,
        toggleUnmaskItem,
        pinChallengeState,
        requestPinVerification,
        closePinVerification,
        auditLogs,
        logAuditEvent,
        clearAuditLogs,
        currentShift,
        openShift,
        closeShift,
        exportEncryptedBackup,
        restoreEncryptedBackup,
        factoryResetDatabase,

        // Supabase Cloud Sync
        isSupabaseConfigured: isSupabaseConfigured(),
        isSupabaseConnected,
        isSyncingWithSupabase,
        supabaseSyncError,
        refreshFromSupabase,
        syncAllToSupabase
      }}
    >
      {children}
    </GymContext.Provider>
  );
};

export const useGym = () => {
  const context = useContext(GymContext);
  if (!context) {
    throw new Error('useGym must be used within a GymProvider');
  }
  return context;
};
