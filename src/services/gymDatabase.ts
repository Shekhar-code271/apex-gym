import { getSupabaseClient } from '../lib/supabase';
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
  WorkoutPlan,
  DietPlan,
  AuditLogEntry,
  ShiftRecord,
  SecuritySettings,
  HardwareSyncConfig
} from '../types';

// =====================================================================
// MEMBER MAPPERS
// =====================================================================
export function mapMemberFromDb(row: any): Member {
  return {
    id: row.id,
    memberId: row.member_id,
    biometricId: row.biometric_id,
    name: row.name,
    photo: row.photo || '',
    phone: row.phone,
    email: row.email,
    address: row.address || '',
    city: row.city || '',
    gender: row.gender,
    activityGroup: row.activity_group,
    joinDate: row.join_date ? row.join_date.substring(0, 10) : '',
    planName: row.plan_name,
    planDurationMonths: Number(row.plan_duration_months) || 1,
    expiryDate: row.expiry_date ? row.expiry_date.substring(0, 10) : '',
    status: row.status,
    duesAmount: Number(row.dues_amount) || 0,
    assignedTrainerId: row.assigned_trainer_id || undefined,
    assignedTrainerName: row.assigned_trainer_name || undefined,
    lockerNumber: row.locker_number || undefined,
    branchId: row.branch_id,
    notes: row.notes || undefined,
  };
}

export function mapMemberToDb(m: Member | Omit<Member, 'id'>, id?: string): any {
  return {
    id: (m as Member).id || id,
    member_id: m.memberId,
    biometric_id: m.biometricId,
    name: m.name,
    photo: m.photo || null,
    phone: m.phone,
    email: m.email,
    address: m.address || null,
    city: m.city || null,
    gender: m.gender,
    activity_group: m.activityGroup,
    join_date: m.joinDate,
    plan_name: m.planName,
    plan_duration_months: m.planDurationMonths,
    expiry_date: m.expiryDate,
    status: m.status,
    dues_amount: m.duesAmount,
    assigned_trainer_id: m.assignedTrainerId || null,
    assigned_trainer_name: m.assignedTrainerName || null,
    locker_number: m.lockerNumber || null,
    branch_id: m.branchId,
    notes: m.notes || null,
  };
}

// =====================================================================
// INVOICE MAPPERS
// =====================================================================
export function mapInvoiceFromDb(row: any): Invoice {
  return {
    id: row.id,
    date: row.date ? row.date.substring(0, 10) : '',
    memberId: row.member_id,
    memberName: row.member_name,
    contact: row.contact,
    category: row.category,
    packageDescription: row.package_description,
    basePrice: Number(row.base_price) || 0,
    discount: Number(row.discount) || 0,
    pastCredit: Number(row.past_credit) || 0,
    receivableAmount: Number(row.receivable_amount) || 0,
    receivedAmount: Number(row.received_amount) || 0,
    remainingBalance: Number(row.remaining_balance) || 0,
    status: row.status,
    trainerId: row.trainer_id || undefined,
    trainerName: row.trainer_name || undefined,
    paymentMethod: row.payment_method,
    sacCode: row.sac_code || 'SAC 999723',
    cgstAmount: Number(row.cgst_amount) || 0,
    sgstAmount: Number(row.sgst_amount) || 0,
    paymentRef: row.payment_ref || undefined,
    branchId: row.branch_id,
    notes: row.notes || undefined,
  };
}

export function mapInvoiceToDb(inv: Invoice | Omit<Invoice, 'id'>, id?: string): any {
  return {
    id: (inv as Invoice).id || id,
    date: inv.date,
    member_id: inv.memberId,
    member_name: inv.memberName,
    contact: inv.contact,
    category: inv.category,
    package_description: inv.packageDescription,
    base_price: inv.basePrice,
    discount: inv.discount,
    past_credit: inv.pastCredit,
    receivable_amount: inv.receivableAmount,
    received_amount: inv.receivedAmount,
    remaining_balance: inv.remainingBalance,
    status: inv.status,
    trainer_id: inv.trainerId || null,
    trainer_name: inv.trainerName || null,
    payment_method: inv.paymentMethod,
    sac_code: inv.sacCode || 'SAC 999723',
    cgst_amount: inv.cgstAmount || 0,
    sgst_amount: inv.sgstAmount || 0,
    payment_ref: inv.paymentRef || null,
    branch_id: inv.branchId,
    notes: inv.notes || null,
  };
}

// =====================================================================
// ATTENDANCE MAPPERS
// =====================================================================
export function mapAttendanceFromDb(row: any): AttendanceRecord {
  return {
    id: row.id,
    memberId: row.member_id,
    memberName: row.member_name,
    phone: row.phone,
    biometricId: row.biometric_id,
    punchTime: row.punch_time ? row.punch_time.replace('T', ' ').substring(0, 19) : '',
    status: row.status,
    activityGroup: row.activity_group,
    photo: row.photo || undefined,
    duesAmount: row.dues_amount ? Number(row.dues_amount) : undefined,
    expiryDate: row.expiry_date ? row.expiry_date.substring(0, 10) : undefined,
    branchId: row.branch_id,
  };
}

export function mapAttendanceToDb(a: AttendanceRecord): any {
  return {
    id: a.id,
    member_id: a.memberId,
    member_name: a.memberName,
    phone: a.phone,
    biometric_id: a.biometricId,
    punch_time: a.punchTime,
    status: a.status,
    activity_group: a.activityGroup,
    photo: a.photo || null,
    dues_amount: a.duesAmount || 0,
    expiry_date: a.expiryDate || null,
    branch_id: a.branchId,
  };
}

// =====================================================================
// LOCKER MAPPERS
// =====================================================================
export function mapLockerFromDb(row: any): Locker {
  return {
    id: row.id,
    number: row.number,
    floor: Number(row.floor) || 1,
    status: row.status,
    assignedMemberId: row.assigned_member_id || undefined,
    assignedMemberName: row.assigned_member_name || undefined,
    pinCode: row.pin_code || undefined,
    expiryDate: row.expiry_date ? row.expiry_date.substring(0, 10) : undefined,
    branchId: row.branch_id,
  };
}

export function mapLockerToDb(l: Locker): any {
  return {
    id: l.id,
    number: l.number,
    floor: l.floor,
    status: l.status,
    assigned_member_id: l.assignedMemberId || null,
    assigned_member_name: l.assignedMemberName || null,
    pin_code: l.pinCode || null,
    expiry_date: l.expiryDate || null,
    branch_id: l.branchId,
  };
}

// =====================================================================
// LEAD MAPPERS
// =====================================================================
export function mapLeadFromDb(row: any): Lead {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    interest: row.interest,
    status: row.status,
    trialDate: row.trial_date ? row.trial_date.substring(0, 10) : undefined,
    assignedStaffId: row.assigned_staff_id || '',
    assignedStaffName: row.assigned_staff_name || '',
    notes: row.notes || '',
    createdAt: row.created_at ? row.created_at.replace('T', ' ').substring(0, 19) : '',
    branchId: row.branch_id,
  };
}

export function mapLeadToDb(ld: Lead): any {
  return {
    id: ld.id,
    name: ld.name,
    phone: ld.phone,
    email: ld.email,
    interest: ld.interest,
    status: ld.status,
    trial_date: ld.trialDate || null,
    assigned_staff_id: ld.assignedStaffId || null,
    assigned_staff_name: ld.assignedStaffName || null,
    notes: ld.notes || null,
    created_at: ld.createdAt || new Date().toISOString(),
    branch_id: ld.branchId,
  };
}

// =====================================================================
// STAFF MAPPERS
// =====================================================================
export function mapStaffFromDb(row: any): Staff {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    phone: row.phone,
    email: row.email,
    photo: row.photo || '',
    shift: row.shift,
    salary: Number(row.salary) || 0,
    commissionRate: Number(row.commission_rate) || 0,
    assignedMembersCount: Number(row.assigned_members_count) || 0,
    status: row.status,
    branchId: row.branch_id,
    specialization: row.specialization || undefined,
  };
}

export function mapStaffToDb(s: Staff): any {
  return {
    id: s.id,
    name: s.name,
    role: s.role,
    phone: s.phone,
    email: s.email,
    photo: s.photo || null,
    shift: s.shift,
    salary: s.salary,
    commission_rate: s.commissionRate,
    assigned_members_count: s.assignedMembersCount,
    status: s.status,
    branch_id: s.branchId,
    specialization: s.specialization || null,
  };
}

// =====================================================================
// PRODUCT MAPPERS
// =====================================================================
export function mapProductFromDb(row: any): Product {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    price: Number(row.price) || 0,
    stock: Number(row.stock) || 0,
    sku: row.sku,
    image: row.image || '',
    branchId: row.branch_id,
  };
}

export function mapProductToDb(p: Product): any {
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    price: p.price,
    stock: p.stock,
    sku: p.sku,
    image: p.image || null,
    branch_id: p.branchId,
  };
}

// =====================================================================
// BRANCH MAPPERS
// =====================================================================
export function mapBranchFromDb(row: any): Branch {
  return {
    id: row.id,
    name: row.name,
    code: row.code,
    city: row.city,
    state: row.state,
    address: row.address,
    phone: row.phone,
    gstin: row.gstin,
    upiId: row.upi_id,
  };
}

export function mapBranchToDb(b: Branch): any {
  return {
    id: b.id,
    name: b.name,
    code: b.code,
    city: b.city,
    state: b.state,
    address: b.address,
    phone: b.phone,
    gstin: b.gstin,
    upi_id: b.upiId,
  };
}

// =====================================================================
// AUDIT LOG MAPPERS
// =====================================================================
export function mapAuditLogFromDb(row: any): AuditLogEntry {
  return {
    id: row.id,
    timestamp: row.timestamp || row.created_at,
    actorName: row.actor_name,
    actorRole: row.actor_role,
    action: row.action,
    details: row.details,
    severity: row.severity,
    ipAddress: row.ip_address || '127.0.0.1',
    terminalId: row.terminal_id || 'LOCAL',
  };
}

export function mapAuditLogToDb(entry: AuditLogEntry): any {
  return {
    id: entry.id,
    timestamp: entry.timestamp,
    actor_name: entry.actorName,
    actor_role: entry.actorRole,
    action: entry.action,
    details: entry.details,
    severity: entry.severity,
    ip_address: entry.ipAddress || null,
    terminal_id: entry.terminalId || null,
  };
}

// =====================================================================
// SHIFT MAPPERS
// =====================================================================
export function mapShiftFromDb(row: any): ShiftRecord {
  return {
    id: row.id,
    cashierName: row.cashier_name,
    branchId: row.branch_id,
    startTime: row.start_time,
    endTime: row.end_time || undefined,
    openingCash: Number(row.opening_cash) || 0,
    closingCash: row.closing_cash !== null ? Number(row.closing_cash) : undefined,
    totalTransactionsCount: Number(row.total_transactions_count) || 0,
    totalCashCollected: Number(row.total_cash_collected) || 0,
    status: row.status,
    notes: row.notes || undefined,
  };
}

export function mapShiftToDb(s: ShiftRecord): any {
  return {
    id: s.id,
    cashier_name: s.cashierName,
    branch_id: s.branchId,
    start_time: s.startTime,
    end_time: s.endTime || null,
    opening_cash: s.openingCash,
    closing_cash: s.closingCash ?? null,
    total_transactions_count: s.totalTransactionsCount,
    total_cash_collected: s.totalCashCollected,
    status: s.status,
    notes: s.notes || null,
  };
}

// =====================================================================
// DATABASE SERVICE API (CRUD & SYNC)
// =====================================================================

export const GymDatabase = {
  // Members
  async fetchMembers(): Promise<Member[] | null> {
    const client = getSupabaseClient();
    if (!client) return null;
    const { data, error } = await client.from('members').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(mapMemberFromDb);
  },

  async upsertMember(member: Member): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;
    const row = mapMemberToDb(member);
    const { error } = await client.from('members').upsert(row);
    if (error) console.error('Failed to upsert member on Supabase:', error);
  },

  async deleteMember(id: string): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;
    const { error } = await client.from('members').delete().eq('id', id);
    if (error) console.error('Failed to delete member on Supabase:', error);
  },

  async bulkDeleteMembers(ids: string[]): Promise<void> {
    const client = getSupabaseClient();
    if (!client || ids.length === 0) return;
    const { error } = await client.from('members').delete().in('id', ids);
    if (error) console.error('Failed to bulk delete members on Supabase:', error);
  },

  // Invoices
  async fetchInvoices(): Promise<Invoice[] | null> {
    const client = getSupabaseClient();
    if (!client) return null;
    const { data, error } = await client.from('invoices').select('*').order('date', { ascending: false });
    if (error) throw error;
    return (data || []).map(mapInvoiceFromDb);
  },

  async upsertInvoice(invoice: Invoice): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;
    const row = mapInvoiceToDb(invoice);
    const { error } = await client.from('invoices').upsert(row);
    if (error) console.error('Failed to upsert invoice on Supabase:', error);
  },

  async deleteInvoice(id: string): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;
    const { error } = await client.from('invoices').delete().eq('id', id);
    if (error) console.error('Failed to delete invoice on Supabase:', error);
  },

  // Attendance
  async fetchAttendance(): Promise<AttendanceRecord[] | null> {
    const client = getSupabaseClient();
    if (!client) return null;
    const { data, error } = await client.from('attendance_records').select('*').order('punch_time', { ascending: false }).limit(200);
    if (error) throw error;
    return (data || []).map(mapAttendanceFromDb);
  },

  async insertAttendance(record: AttendanceRecord): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;
    const row = mapAttendanceToDb(record);
    const { error } = await client.from('attendance_records').insert(row);
    if (error) console.error('Failed to insert attendance on Supabase:', error);
  },

  async clearAttendance(): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;
    const { error } = await client.from('attendance_records').delete().neq('id', '');
    if (error) console.error('Failed to clear attendance on Supabase:', error);
  },

  // Lockers
  async fetchLockers(): Promise<Locker[] | null> {
    const client = getSupabaseClient();
    if (!client) return null;
    const { data, error } = await client.from('lockers').select('*').order('number', { ascending: true });
    if (error) throw error;
    return (data || []).map(mapLockerFromDb);
  },

  async upsertLocker(locker: Locker): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;
    const row = mapLockerToDb(locker);
    const { error } = await client.from('lockers').upsert(row);
    if (error) console.error('Failed to upsert locker on Supabase:', error);
  },

  // Leads
  async fetchLeads(): Promise<Lead[] | null> {
    const client = getSupabaseClient();
    if (!client) return null;
    const { data, error } = await client.from('leads').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(mapLeadFromDb);
  },

  async upsertLead(lead: Lead): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;
    const row = mapLeadToDb(lead);
    const { error } = await client.from('leads').upsert(row);
    if (error) console.error('Failed to upsert lead on Supabase:', error);
  },

  async deleteLead(id: string): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;
    const { error } = await client.from('leads').delete().eq('id', id);
    if (error) console.error('Failed to delete lead on Supabase:', error);
  },

  // Staff
  async fetchStaff(): Promise<Staff[] | null> {
    const client = getSupabaseClient();
    if (!client) return null;
    const { data, error } = await client.from('staff').select('*').order('name', { ascending: true });
    if (error) throw error;
    return (data || []).map(mapStaffFromDb);
  },

  async upsertStaff(staffMember: Staff): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;
    const row = mapStaffToDb(staffMember);
    const { error } = await client.from('staff').upsert(row);
    if (error) console.error('Failed to upsert staff on Supabase:', error);
  },

  // Products
  async fetchProducts(): Promise<Product[] | null> {
    const client = getSupabaseClient();
    if (!client) return null;
    const { data, error } = await client.from('products').select('*').order('name', { ascending: true });
    if (error) throw error;
    return (data || []).map(mapProductFromDb);
  },

  async upsertProduct(product: Product): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;
    const row = mapProductToDb(product);
    const { error } = await client.from('products').upsert(row);
    if (error) console.error('Failed to upsert product on Supabase:', error);
  },

  // Branches
  async fetchBranches(): Promise<Branch[] | null> {
    const client = getSupabaseClient();
    if (!client) return null;
    const { data, error } = await client.from('branches').select('*').order('name', { ascending: true });
    if (error) throw error;
    return (data || []).map(mapBranchFromDb);
  },

  // Audit Logs
  async fetchAuditLogs(): Promise<AuditLogEntry[] | null> {
    const client = getSupabaseClient();
    if (!client) return null;
    const { data, error } = await client.from('audit_logs').select('*').order('timestamp', { ascending: false }).limit(200);
    if (error) throw error;
    return (data || []).map(mapAuditLogFromDb);
  },

  async insertAuditLog(log: AuditLogEntry): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;
    const row = mapAuditLogToDb(log);
    const { error } = await client.from('audit_logs').insert(row);
    if (error) console.error('Failed to insert audit log on Supabase:', error);
  },

  // Shifts
  async fetchLatestShift(): Promise<ShiftRecord | null> {
    const client = getSupabaseClient();
    if (!client) return null;
    const { data, error } = await client.from('shifts').select('*').order('start_time', { ascending: false }).limit(1).maybeSingle();
    if (error) throw error;
    return data ? mapShiftFromDb(data) : null;
  },

  async upsertShift(shift: ShiftRecord): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;
    const row = mapShiftToDb(shift);
    const { error } = await client.from('shifts').upsert(row);
    if (error) console.error('Failed to upsert shift on Supabase:', error);
  },

  // Complete Seed/Sync from Local Data to Supabase Cloud
  async syncInitialDataToSupabase(payload: {
    branches: Branch[];
    staff: Staff[];
    members: Member[];
    invoices: Invoice[];
    attendanceRecords: AttendanceRecord[];
    lockers: Locker[];
    leads: Lead[];
    products: Product[];
    campaigns: SocialCampaign[];
    monthlyFinancials: MonthlyFinancial[];
    workoutPlans: WorkoutPlan[];
    dietPlans: DietPlan[];
    hardwareConfig: HardwareSyncConfig;
    securitySettings: SecuritySettings;
    auditLogs: AuditLogEntry[];
    currentShift: ShiftRecord;
  }): Promise<{ success: boolean; message: string; details?: any }> {
    const client = getSupabaseClient();
    if (!client) {
      return { success: false, message: 'Supabase client is not configured.' };
    }

    try {
      // 1. Branches
      const branchRows = payload.branches.map(mapBranchToDb);
      const { error: err1 } = await client.from('branches').upsert(branchRows);
      if (err1) throw new Error(`Branches error: ${err1.message}`);

      // 2. Staff
      const staffRows = payload.staff.map(mapStaffToDb);
      const { error: err2 } = await client.from('staff').upsert(staffRows);
      if (err2) throw new Error(`Staff error: ${err2.message}`);

      // 3. Members
      const memberRows = payload.members.map((m) => mapMemberToDb(m));
      const { error: err3 } = await client.from('members').upsert(memberRows);
      if (err3) throw new Error(`Members error: ${err3.message}`);

      // 4. Invoices
      const invoiceRows = payload.invoices.map((i) => mapInvoiceToDb(i));
      const { error: err4 } = await client.from('invoices').upsert(invoiceRows);
      if (err4) throw new Error(`Invoices error: ${err4.message}`);

      // 5. Lockers
      const lockerRows = payload.lockers.map(mapLockerToDb);
      const { error: err5 } = await client.from('lockers').upsert(lockerRows);
      if (err5) throw new Error(`Lockers error: ${err5.message}`);

      // 6. Leads
      const leadRows = payload.leads.map(mapLeadToDb);
      const { error: err6 } = await client.from('leads').upsert(leadRows);
      if (err6) throw new Error(`Leads error: ${err6.message}`);

      // 7. Products
      const productRows = payload.products.map(mapProductToDb);
      const { error: err7 } = await client.from('products').upsert(productRows);
      if (err7) throw new Error(`Products error: ${err7.message}`);

      // 8. Attendance
      if (payload.attendanceRecords.length > 0) {
        const attRows = payload.attendanceRecords.map(mapAttendanceToDb);
        const { error: err8 } = await client.from('attendance_records').upsert(attRows);
        if (err8) console.warn('Attendance sync notice:', err8.message);
      }

      // 9. Audit Logs
      if (payload.auditLogs.length > 0) {
        const auditRows = payload.auditLogs.map(mapAuditLogToDb);
        const { error: err9 } = await client.from('audit_logs').upsert(auditRows);
        if (err9) console.warn('Audit logs sync notice:', err9.message);
      }

      // 10. Shift
      const shiftRow = mapShiftToDb(payload.currentShift);
      const { error: err10 } = await client.from('shifts').upsert(shiftRow);
      if (err10) console.warn('Shift sync notice:', err10.message);

      return {
        success: true,
        message: 'All local gym records and branches were successfully synchronized to Supabase!',
      };
    } catch (err: any) {
      return {
        success: false,
        message: err.message || 'Error occurred while syncing data to Supabase.',
      };
    }
  },
};
