export type Role = 'Super Admin' | 'Front Desk' | 'Trainer';

export type ActivityGroup = 'Gym' | 'Yoga' | 'Swimming' | 'Zumba' | 'CrossFit';

export type MemberStatus = 'Active' | 'Expiring Soon' | 'Expired' | 'Pending Dues';

export interface Member {
  id: string;
  memberId: string; // e.g. APX-1001
  biometricId: string; // e.g. BIO-8801
  name: string;
  photo: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  gender: 'Male' | 'Female' | 'Other';
  activityGroup: ActivityGroup;
  joinDate: string; // YYYY-MM-DD
  planName: string;
  planDurationMonths: number;
  expiryDate: string; // YYYY-MM-DD
  status: MemberStatus;
  duesAmount: number; // in INR
  assignedTrainerId?: string;
  assignedTrainerName?: string;
  lockerNumber?: string;
  branchId: string;
  notes?: string;
}

export type InvoiceStatus = 'Pending For Approval' | 'Approved' | 'Discontinued';
export type InvoiceCategory = 'Membership' | 'Store' | 'Personal Training' | 'Registration';

export type PaymentMethod =
  | 'UPI (GPay / PhonePe / Paytm)'
  | 'Credit / Debit Card (POS Swipe)'
  | 'Cash (Front Counter)'
  | 'Net Banking / IMPS';

export interface Invoice {
  id: string; // INV-2026-1081
  date: string; // YYYY-MM-DD
  memberId: string;
  memberName: string;
  contact: string;
  category: InvoiceCategory;
  packageDescription: string;
  basePrice: number; // in INR
  discount: number; // in INR
  pastCredit: number; // in INR
  receivableAmount: number; // in INR (basePrice - discount - pastCredit)
  receivedAmount: number; // in INR
  remainingBalance: number; // in INR
  status: InvoiceStatus;
  trainerId?: string;
  trainerName?: string;
  paymentMethod: PaymentMethod;
  sacCode?: string; // SAC 999723
  cgstAmount?: number;
  sgstAmount?: number;
  paymentRef?: string; // UPI UTR or Card Auth code
  branchId: string;
  notes?: string;
}

export interface AttendanceRecord {
  id: string;
  memberId: string;
  memberName: string;
  phone: string;
  biometricId: string;
  punchTime: string; // YYYY-MM-DD HH:mm:ss
  status: 'Granted' | 'Alert: Expiring' | 'Alert: Expired' | 'Alert: Dues';
  activityGroup: ActivityGroup;
  photo?: string;
  duesAmount?: number;
  expiryDate?: string;
  branchId: string;
}

export interface Locker {
  id: string;
  number: string;
  floor: number;
  status: 'Available' | 'Occupied' | 'Maintenance' | 'Expiring Soon';
  assignedMemberId?: string;
  assignedMemberName?: string;
  pinCode?: string;
  expiryDate?: string;
  branchId: string;
}

export type LeadStatus = 'New Lead' | 'Trial Scheduled' | 'Follow-up' | 'Converted' | 'Lost';

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  interest: ActivityGroup;
  status: LeadStatus;
  trialDate?: string;
  assignedStaffId: string;
  assignedStaffName: string;
  notes: string;
  createdAt: string;
  branchId: string;
}

export interface Staff {
  id: string;
  name: string;
  role: Role;
  phone: string;
  email: string;
  photo: string;
  shift: 'Morning (6AM - 2PM)' | 'Evening (2PM - 10PM)' | 'Full Day';
  salary: number; // in INR per month
  commissionRate: number; // percentage
  assignedMembersCount: number;
  status: 'Active' | 'On Leave';
  branchId: string;
  specialization?: string;
}

export interface Product {
  id: string;
  name: string;
  category: 'Supplements' | 'Apparel' | 'Drinks' | 'Accessories';
  price: number; // in INR
  stock: number;
  sku: string;
  image: string;
  branchId: string;
}

export interface SocialCampaign {
  id: string;
  title: string;
  triggerType: 'Renewal Reminder' | 'Birthday' | 'Inactivity' | 'Promotional' | 'Due Payment';
  templateText: string;
  active: boolean;
  audienceCount: number;
  lastSent?: string;
}

export interface MonthlyFinancial {
  month: string;
  monthNum: number;
  newMembershipBasic: number; // in INR
  newMembershipPT: number;
  renewedBasic: number;
  renewedPT: number;
  upgradedBasic: number;
  upgradedPT: number;
  storeSales: number;
  registrationFees: number;
  totalCollection: number;
  totalExpense: number;
  remainingDues: number;
  netProfitLoss: number;
  rank: number;
}

export interface HardwareSyncConfig {
  biometricDeviceIp: string;
  port: number;
  status: 'Connected' | 'Disconnected' | 'Syncing';
  lastHeartbeat: string;
  deviceModel: string;
  syncedCount: number;
  autoSyncIntervalSec: number;
}

export interface Branch {
  id: string;
  name: string;
  code: string;
  city: string;
  state: string;
  address: string;
  phone: string;
  gstin: string;
  upiId: string;
}

export interface WorkoutPlan {
  id: string;
  name: string;
  goal: 'Hypertrophy' | 'Weight Loss' | 'Strength & Conditioning' | 'Endurance';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  daysPerWeek: number;
  exercises: { day: string; exercise: string; sets: string; reps: string; rest: string }[];
  assignedMembersCount: number;
}

export interface DietPlan {
  id: string;
  name: string;
  calorieTarget: number;
  proteinGrams: number;
  carbsGrams: number;
  fatsGrams: number;
  meals: { time: string; title: string; items: string }[];
  assignedMembersCount: number;
}

// ----------------------------------------------------
// Security, Audit Trail & Shift Handover Types
// ----------------------------------------------------

export type AuditAction =
  | 'USER_LOGIN'
  | 'TERMINAL_LOCKED'
  | 'TERMINAL_UNLOCKED'
  | 'ROLE_SWITCHED'
  | 'MEMBER_CREATED'
  | 'MEMBER_UPDATED'
  | 'MEMBER_DELETED'
  | 'BATCH_MEMBERS_DELETED'
  | 'INVOICE_CREATED'
  | 'INVOICE_APPROVED'
  | 'INVOICE_DISCONTINUED'
  | 'DUES_CLEARED'
  | 'DATA_EXPORTED'
  | 'DATA_RESTORED'
  | 'BACKUP_CREATED'
  | 'SECURITY_PIN_CHANGED'
  | 'SENSITIVE_DATA_UNMASKED'
  | 'UNAUTHORIZED_ACCESS_ATTEMPT'
  | 'SHIFT_OPENED'
  | 'SHIFT_CLOSED';

export interface AuditLogEntry {
  id: string;
  timestamp: string; // ISO String
  actorName: string;
  actorRole: Role;
  action: AuditAction;
  details: string;
  severity: 'info' | 'warning' | 'critical';
  ipAddress: string;
  terminalId: string;
}

export interface SecuritySettings {
  securityPin: string; // e.g. "1234"
  autoLockTimeoutMinutes: number; // 0 = disabled, 2, 5, 15, 30
  privacyModeEnabled: boolean; // default false
  requirePinForDeletion: boolean;
  requirePinForFinancialApproval: boolean;
  requirePinForDataExport: boolean;
  failedAttemptsCount: number;
  lockoutUntil?: string; // ISO string if locked out
}

export interface ShiftRecord {
  id: string;
  cashierName: string;
  branchId: string;
  startTime: string;
  endTime?: string;
  openingCash: number; // in INR
  closingCash?: number; // in INR
  totalTransactionsCount: number;
  totalCashCollected: number; // in INR
  status: 'Open' | 'Closed';
  notes?: string;
}

