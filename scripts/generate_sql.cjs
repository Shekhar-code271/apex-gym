const fs = require('fs');
const path = require('path');
const jiti = require('jiti')(process.cwd());

const data = jiti('./src/data/initialData.ts');

const escapeSql = (val) => {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') return isNaN(val) ? '0' : val.toString();
  if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
  if (typeof val === 'object') {
    return `'${JSON.stringify(val).replace(/'/g, "''")}'::jsonb`;
  }
  // string
  return `'${val.toString().replace(/'/g, "''")}'`;
};

// 1. Schema SQL
const schemaSql = `-- =====================================================================
-- APEX GYM MANAGEMENT SYSTEM - SUPABASE DATABASE SCHEMA
-- Generated for https://supabase.com/
-- Compatible with PostgreSQL 15+ and Supabase Hosted Platform
-- =====================================================================

-- Enable necessary PostgreSQL extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Set timezone
SET timezone = 'Asia/Kolkata';

-- =====================================================================
-- 1. BRANCHES TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.branches (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    address TEXT NOT NULL,
    phone TEXT NOT NULL,
    gstin TEXT NOT NULL,
    upi_id TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- =====================================================================
-- 2. STAFF TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.staff (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('Super Admin', 'Front Desk', 'Trainer')),
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    photo TEXT,
    shift TEXT NOT NULL,
    salary NUMERIC(12, 2) NOT NULL DEFAULT 0,
    commission_rate NUMERIC(5, 2) NOT NULL DEFAULT 0,
    assigned_members_count INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'On Leave')),
    branch_id TEXT NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
    specialization TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- =====================================================================
-- 3. MEMBERS TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.members (
    id TEXT PRIMARY KEY,
    member_id TEXT NOT NULL UNIQUE,
    biometric_id TEXT NOT NULL,
    name TEXT NOT NULL,
    photo TEXT,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    address TEXT,
    city TEXT,
    gender TEXT NOT NULL CHECK (gender IN ('Male', 'Female', 'Other')),
    activity_group TEXT NOT NULL CHECK (activity_group IN ('Gym', 'Yoga', 'Swimming', 'Zumba', 'CrossFit')),
    join_date DATE NOT NULL,
    plan_name TEXT NOT NULL,
    plan_duration_months INTEGER NOT NULL DEFAULT 1,
    expiry_date DATE NOT NULL,
    status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Expiring Soon', 'Expired', 'Pending Dues')),
    dues_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
    assigned_trainer_id TEXT REFERENCES public.staff(id) ON DELETE SET NULL,
    assigned_trainer_name TEXT,
    locker_number TEXT,
    branch_id TEXT NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- =====================================================================
-- 4. INVOICES TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.invoices (
    id TEXT PRIMARY KEY,
    date DATE NOT NULL,
    member_id TEXT NOT NULL,
    member_name TEXT NOT NULL,
    contact TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('Membership', 'Store', 'Personal Training', 'Registration')),
    package_description TEXT NOT NULL,
    base_price NUMERIC(12, 2) NOT NULL DEFAULT 0,
    discount NUMERIC(12, 2) NOT NULL DEFAULT 0,
    past_credit NUMERIC(12, 2) NOT NULL DEFAULT 0,
    receivable_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
    received_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
    remaining_balance NUMERIC(12, 2) NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Approved' CHECK (status IN ('Pending For Approval', 'Approved', 'Discontinued')),
    trainer_id TEXT REFERENCES public.staff(id) ON DELETE SET NULL,
    trainer_name TEXT,
    payment_method TEXT NOT NULL,
    sac_code TEXT DEFAULT 'SAC 999723',
    cgst_amount NUMERIC(12, 2) DEFAULT 0,
    sgst_amount NUMERIC(12, 2) DEFAULT 0,
    payment_ref TEXT,
    branch_id TEXT NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- =====================================================================
-- 5. ATTENDANCE RECORDS TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.attendance_records (
    id TEXT PRIMARY KEY,
    member_id TEXT NOT NULL,
    member_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    biometric_id TEXT NOT NULL,
    punch_time TIMESTAMPTZ NOT NULL,
    status TEXT NOT NULL,
    activity_group TEXT NOT NULL,
    photo TEXT,
    dues_amount NUMERIC(12, 2) DEFAULT 0,
    expiry_date DATE,
    branch_id TEXT NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- =====================================================================
-- 6. LOCKERS TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.lockers (
    id TEXT PRIMARY KEY,
    number TEXT NOT NULL,
    floor INTEGER NOT NULL DEFAULT 1,
    status TEXT NOT NULL CHECK (status IN ('Available', 'Occupied', 'Maintenance', 'Expiring Soon')),
    assigned_member_id TEXT REFERENCES public.members(member_id) ON DELETE SET NULL,
    assigned_member_name TEXT,
    pin_code TEXT,
    expiry_date DATE,
    branch_id TEXT NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- =====================================================================
-- 7. LEADS TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.leads (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    interest TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('New Lead', 'Trial Scheduled', 'Follow-up', 'Converted', 'Lost')),
    trial_date DATE,
    assigned_staff_id TEXT REFERENCES public.staff(id) ON DELETE SET NULL,
    assigned_staff_name TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    branch_id TEXT NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- =====================================================================
-- 8. PRODUCTS TABLE (POS STORE)
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('Supplements', 'Apparel', 'Drinks', 'Accessories')),
    price NUMERIC(12, 2) NOT NULL DEFAULT 0,
    stock INTEGER NOT NULL DEFAULT 0,
    sku TEXT NOT NULL UNIQUE,
    image TEXT,
    branch_id TEXT NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- =====================================================================
-- 9. SOCIAL CAMPAIGNS TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.social_campaigns (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    trigger_type TEXT NOT NULL,
    template_text TEXT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT true,
    audience_count INTEGER NOT NULL DEFAULT 0,
    last_sent TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- =====================================================================
-- 10. MONTHLY FINANCIALS TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.monthly_financials (
    month TEXT PRIMARY KEY,
    month_num INTEGER NOT NULL,
    new_membership_basic NUMERIC(12, 2) NOT NULL DEFAULT 0,
    new_membership_pt NUMERIC(12, 2) NOT NULL DEFAULT 0,
    renewed_basic NUMERIC(12, 2) NOT NULL DEFAULT 0,
    renewed_pt NUMERIC(12, 2) NOT NULL DEFAULT 0,
    upgraded_basic NUMERIC(12, 2) NOT NULL DEFAULT 0,
    upgraded_pt NUMERIC(12, 2) NOT NULL DEFAULT 0,
    store_sales NUMERIC(12, 2) NOT NULL DEFAULT 0,
    registration_fees NUMERIC(12, 2) NOT NULL DEFAULT 0,
    total_collection NUMERIC(12, 2) NOT NULL DEFAULT 0,
    total_expense NUMERIC(12, 2) NOT NULL DEFAULT 0,
    remaining_dues NUMERIC(12, 2) NOT NULL DEFAULT 0,
    net_profit_loss NUMERIC(12, 2) NOT NULL DEFAULT 0,
    rank INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- =====================================================================
-- 11. WORKOUT PLANS TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.workout_plans (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    goal TEXT NOT NULL,
    level TEXT NOT NULL,
    days_per_week INTEGER NOT NULL DEFAULT 3,
    exercises JSONB NOT NULL DEFAULT '[]'::jsonb,
    assigned_members_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- =====================================================================
-- 12. DIET PLANS TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.diet_plans (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    calorie_target INTEGER NOT NULL,
    protein_grams INTEGER NOT NULL,
    carbs_grams INTEGER NOT NULL,
    fats_grams INTEGER NOT NULL,
    meals JSONB NOT NULL DEFAULT '[]'::jsonb,
    assigned_members_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- =====================================================================
-- 13. HARDWARE SYNC CONFIG TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.hardware_sync_config (
    id TEXT PRIMARY KEY DEFAULT 'default',
    biometric_device_ip TEXT NOT NULL,
    port INTEGER NOT NULL DEFAULT 4370,
    status TEXT NOT NULL DEFAULT 'Connected',
    last_heartbeat TIMESTAMPTZ,
    device_model TEXT NOT NULL,
    synced_count INTEGER NOT NULL DEFAULT 0,
    auto_sync_interval_sec INTEGER NOT NULL DEFAULT 30,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- =====================================================================
-- 14. SECURITY SETTINGS TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.security_settings (
    id TEXT PRIMARY KEY DEFAULT 'default',
    security_pin TEXT NOT NULL DEFAULT '1234',
    auto_lock_timeout_minutes INTEGER NOT NULL DEFAULT 5,
    privacy_mode_enabled BOOLEAN NOT NULL DEFAULT false,
    require_pin_for_deletion BOOLEAN NOT NULL DEFAULT true,
    require_pin_for_financial_approval BOOLEAN NOT NULL DEFAULT true,
    require_pin_for_data_export BOOLEAN NOT NULL DEFAULT true,
    failed_attempts_count INTEGER NOT NULL DEFAULT 0,
    lockout_until TIMESTAMPTZ,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- =====================================================================
-- 15. AUDIT LOGS TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id TEXT PRIMARY KEY,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc'::text, NOW()),
    actor_name TEXT NOT NULL,
    actor_role TEXT NOT NULL,
    action TEXT NOT NULL,
    details TEXT NOT NULL,
    severity TEXT NOT NULL DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'critical')),
    ip_address TEXT,
    terminal_id TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- =====================================================================
-- 16. SHIFTS TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.shifts (
    id TEXT PRIMARY KEY,
    cashier_name TEXT NOT NULL,
    branch_id TEXT NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ,
    opening_cash NUMERIC(12, 2) NOT NULL DEFAULT 0,
    closing_cash NUMERIC(12, 2),
    total_transactions_count INTEGER NOT NULL DEFAULT 0,
    total_cash_collected NUMERIC(12, 2) NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'Closed')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- =====================================================================
-- PERFORMANCE INDEXES
-- =====================================================================
CREATE INDEX IF NOT EXISTS idx_members_branch_id ON public.members(branch_id);
CREATE INDEX IF NOT EXISTS idx_members_status ON public.members(status);
CREATE INDEX IF NOT EXISTS idx_members_phone ON public.members(phone);
CREATE INDEX IF NOT EXISTS idx_members_member_id ON public.members(member_id);
CREATE INDEX IF NOT EXISTS idx_members_biometric_id ON public.members(biometric_id);

CREATE INDEX IF NOT EXISTS idx_invoices_branch_id ON public.invoices(branch_id);
CREATE INDEX IF NOT EXISTS idx_invoices_member_id ON public.invoices(member_id);
CREATE INDEX IF NOT EXISTS idx_invoices_date ON public.invoices(date);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON public.invoices(status);

CREATE INDEX IF NOT EXISTS idx_attendance_branch_id ON public.attendance_records(branch_id);
CREATE INDEX IF NOT EXISTS idx_attendance_member_id ON public.attendance_records(member_id);
CREATE INDEX IF NOT EXISTS idx_attendance_punch_time ON public.attendance_records(punch_time DESC);

CREATE INDEX IF NOT EXISTS idx_lockers_branch_id ON public.lockers(branch_id);
CREATE INDEX IF NOT EXISTS idx_lockers_status ON public.lockers(status);

CREATE INDEX IF NOT EXISTS idx_leads_branch_id ON public.leads(branch_id);
CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads(status);

CREATE INDEX IF NOT EXISTS idx_products_branch_id ON public.products(branch_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON public.audit_logs(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON public.audit_logs(action);

-- =====================================================================
-- AUTOMATIC updated_at TRIGGER FUNCTION
-- =====================================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc'::text, NOW());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply triggers
DO $$
DECLARE
    tbl text;
BEGIN
    FOREACH tbl IN ARRAY ARRAY['branches', 'staff', 'members', 'invoices', 'lockers', 'leads', 'products', 'social_campaigns', 'monthly_financials', 'workout_plans', 'diet_plans', 'hardware_sync_config', 'security_settings', 'shifts']
    LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS set_updated_at ON public.%I;', tbl);
        EXECUTE format('CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();', tbl);
    END LOOP;
END;
$$;

-- =====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Enables security while permitting access for the web app frontend
-- =====================================================================
DO $$
DECLARE
    tbl text;
BEGIN
    FOREACH tbl IN ARRAY ARRAY[
        'branches', 'staff', 'members', 'invoices', 'attendance_records',
        'lockers', 'leads', 'products', 'social_campaigns', 'monthly_financials',
        'workout_plans', 'diet_plans', 'hardware_sync_config', 'security_settings',
        'audit_logs', 'shifts'
    ]
    LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
        EXECUTE format('DROP POLICY IF EXISTS "Public full access on %I" ON public.%I;', tbl, tbl);
        EXECUTE format('CREATE POLICY "Public full access on %I" ON public.%I FOR ALL USING (true) WITH CHECK (true);', tbl, tbl);
    END LOOP;
END;
$$;

-- Grant API roles permission
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO anon, authenticated, service_role;

-- =====================================================================
-- SUPABASE REALTIME REPLICATION (For live turnstile & attendance feeds)
-- =====================================================================
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime' AND tablename = 'attendance_records'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.attendance_records, public.members, public.invoices, public.lockers, public.audit_logs;
    END IF;
EXCEPTION
    WHEN OTHERS THEN
        NULL; -- Realtime publication might not exist in standalone local pg
END;
$$;
`;

// 2. Generate Seed SQL
const generateSeedSql = () => {
  let sql = `-- =====================================================================
-- APEX GYM SEED DATA INSERTION SCRIPT
-- Populates all initial branches, staff, members, invoices, products, etc.
-- Safe to run repeatedly (uses ON CONFLICT DO NOTHING / UPDATE)
-- =====================================================================

`;

  // Branches
  sql += `-- 1. Branches\nINSERT INTO public.branches (id, name, code, city, state, address, phone, gstin, upi_id)\nVALUES\n`;
  sql += data.INITIAL_BRANCHES.map(b => 
    `  (${escapeSql(b.id)}, ${escapeSql(b.name)}, ${escapeSql(b.code)}, ${escapeSql(b.city)}, ${escapeSql(b.state)}, ${escapeSql(b.address)}, ${escapeSql(b.phone)}, ${escapeSql(b.gstin)}, ${escapeSql(b.upiId)})`
  ).join(',\n') + `\nON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, code = EXCLUDED.code, city = EXCLUDED.city, state = EXCLUDED.state, address = EXCLUDED.address, phone = EXCLUDED.phone, gstin = EXCLUDED.gstin, upi_id = EXCLUDED.upi_id;\n\n`;

  // Staff
  sql += `-- 2. Staff\nINSERT INTO public.staff (id, name, role, phone, email, photo, shift, salary, commission_rate, assigned_members_count, status, branch_id, specialization)\nVALUES\n`;
  sql += data.INITIAL_STAFF.map(s => 
    `  (${escapeSql(s.id)}, ${escapeSql(s.name)}, ${escapeSql(s.role)}, ${escapeSql(s.phone)}, ${escapeSql(s.email)}, ${escapeSql(s.photo)}, ${escapeSql(s.shift)}, ${escapeSql(s.salary)}, ${escapeSql(s.commissionRate)}, ${escapeSql(s.assignedMembersCount)}, ${escapeSql(s.status)}, ${escapeSql(s.branchId)}, ${escapeSql(s.specialization)})`
  ).join(',\n') + `\nON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, role = EXCLUDED.role, phone = EXCLUDED.phone, email = EXCLUDED.email, photo = EXCLUDED.photo, shift = EXCLUDED.shift, salary = EXCLUDED.salary, commission_rate = EXCLUDED.commission_rate, assigned_members_count = EXCLUDED.assigned_members_count, status = EXCLUDED.status, branch_id = EXCLUDED.branch_id, specialization = EXCLUDED.specialization;\n\n`;

  // Members
  sql += `-- 3. Members\nINSERT INTO public.members (id, member_id, biometric_id, name, photo, phone, email, address, city, gender, activity_group, join_date, plan_name, plan_duration_months, expiry_date, status, dues_amount, assigned_trainer_id, assigned_trainer_name, locker_number, branch_id, notes)\nVALUES\n`;
  sql += data.INITIAL_MEMBERS.map(m => 
    `  (${escapeSql(m.id)}, ${escapeSql(m.memberId)}, ${escapeSql(m.biometricId)}, ${escapeSql(m.name)}, ${escapeSql(m.photo)}, ${escapeSql(m.phone)}, ${escapeSql(m.email)}, ${escapeSql(m.address)}, ${escapeSql(m.city)}, ${escapeSql(m.gender)}, ${escapeSql(m.activityGroup)}, ${escapeSql(m.joinDate)}, ${escapeSql(m.planName)}, ${escapeSql(m.planDurationMonths)}, ${escapeSql(m.expiryDate)}, ${escapeSql(m.status)}, ${escapeSql(m.duesAmount)}, ${escapeSql(m.assignedTrainerId)}, ${escapeSql(m.assignedTrainerName)}, ${escapeSql(m.lockerNumber)}, ${escapeSql(m.branchId)}, ${escapeSql(m.notes)})`
  ).join(',\n') + `\nON CONFLICT (id) DO UPDATE SET member_id = EXCLUDED.member_id, biometric_id = EXCLUDED.biometric_id, name = EXCLUDED.name, photo = EXCLUDED.photo, phone = EXCLUDED.phone, email = EXCLUDED.email, address = EXCLUDED.address, city = EXCLUDED.city, gender = EXCLUDED.gender, activity_group = EXCLUDED.activity_group, join_date = EXCLUDED.join_date, plan_name = EXCLUDED.plan_name, plan_duration_months = EXCLUDED.plan_duration_months, expiry_date = EXCLUDED.expiry_date, status = EXCLUDED.status, dues_amount = EXCLUDED.dues_amount, assigned_trainer_id = EXCLUDED.assigned_trainer_id, assigned_trainer_name = EXCLUDED.assigned_trainer_name, locker_number = EXCLUDED.locker_number, branch_id = EXCLUDED.branch_id, notes = EXCLUDED.notes;\n\n`;

  // Invoices
  sql += `-- 4. Invoices\nINSERT INTO public.invoices (id, date, member_id, member_name, contact, category, package_description, base_price, discount, past_credit, receivable_amount, received_amount, remaining_balance, status, trainer_id, trainer_name, payment_method, sac_code, cgst_amount, sgst_amount, payment_ref, branch_id, notes)\nVALUES\n`;
  sql += data.INITIAL_INVOICES.map(i => 
    `  (${escapeSql(i.id)}, ${escapeSql(i.date)}, ${escapeSql(i.memberId)}, ${escapeSql(i.memberName)}, ${escapeSql(i.contact)}, ${escapeSql(i.category)}, ${escapeSql(i.packageDescription)}, ${escapeSql(i.basePrice)}, ${escapeSql(i.discount)}, ${escapeSql(i.pastCredit)}, ${escapeSql(i.receivableAmount)}, ${escapeSql(i.receivedAmount)}, ${escapeSql(i.remainingBalance)}, ${escapeSql(i.status)}, ${escapeSql(i.trainerId)}, ${escapeSql(i.trainerName)}, ${escapeSql(i.paymentMethod)}, ${escapeSql(i.sacCode)}, ${escapeSql(i.cgstAmount)}, ${escapeSql(i.sgstAmount)}, ${escapeSql(i.paymentRef)}, ${escapeSql(i.branchId)}, ${escapeSql(i.notes)})`
  ).join(',\n') + `\nON CONFLICT (id) DO NOTHING;\n\n`;

  // Attendance Records
  sql += `-- 5. Attendance Records\nINSERT INTO public.attendance_records (id, member_id, member_name, phone, biometric_id, punch_time, status, activity_group, photo, dues_amount, expiry_date, branch_id)\nVALUES\n`;
  sql += data.INITIAL_ATTENDANCE.map(a => 
    `  (${escapeSql(a.id)}, ${escapeSql(a.memberId)}, ${escapeSql(a.memberName)}, ${escapeSql(a.phone)}, ${escapeSql(a.biometricId)}, ${escapeSql(a.punchTime)}, ${escapeSql(a.status)}, ${escapeSql(a.activityGroup)}, ${escapeSql(a.photo)}, ${escapeSql(a.duesAmount)}, ${escapeSql(a.expiryDate)}, ${escapeSql(a.branchId)})`
  ).join(',\n') + `\nON CONFLICT (id) DO NOTHING;\n\n`;

  // Lockers
  sql += `-- 6. Lockers\nINSERT INTO public.lockers (id, number, floor, status, assigned_member_id, assigned_member_name, pin_code, expiry_date, branch_id)\nVALUES\n`;
  sql += data.INITIAL_LOCKERS.map(l => 
    `  (${escapeSql(l.id)}, ${escapeSql(l.number)}, ${escapeSql(l.floor)}, ${escapeSql(l.status)}, ${escapeSql(l.assignedMemberId)}, ${escapeSql(l.assignedMemberName)}, ${escapeSql(l.pinCode)}, ${escapeSql(l.expiryDate)}, ${escapeSql(l.branchId)})`
  ).join(',\n') + `\nON CONFLICT (id) DO UPDATE SET number = EXCLUDED.number, floor = EXCLUDED.floor, status = EXCLUDED.status, assigned_member_id = EXCLUDED.assigned_member_id, assigned_member_name = EXCLUDED.assigned_member_name, pin_code = EXCLUDED.pin_code, expiry_date = EXCLUDED.expiry_date, branch_id = EXCLUDED.branch_id;\n\n`;

  // Leads
  sql += `-- 7. Leads\nINSERT INTO public.leads (id, name, phone, email, interest, status, trial_date, assigned_staff_id, assigned_staff_name, notes, created_at, branch_id)\nVALUES\n`;
  sql += data.INITIAL_LEADS.map(ld => 
    `  (${escapeSql(ld.id)}, ${escapeSql(ld.name)}, ${escapeSql(ld.phone)}, ${escapeSql(ld.email)}, ${escapeSql(ld.interest)}, ${escapeSql(ld.status)}, ${escapeSql(ld.trialDate)}, ${escapeSql(ld.assignedStaffId)}, ${escapeSql(ld.assignedStaffName)}, ${escapeSql(ld.notes)}, ${escapeSql(ld.createdAt)}, ${escapeSql(ld.branchId)})`
  ).join(',\n') + `\nON CONFLICT (id) DO NOTHING;\n\n`;

  // Products
  sql += `-- 8. Products\nINSERT INTO public.products (id, name, category, price, stock, sku, image, branch_id)\nVALUES\n`;
  sql += data.INITIAL_PRODUCTS.map(p => 
    `  (${escapeSql(p.id)}, ${escapeSql(p.name)}, ${escapeSql(p.category)}, ${escapeSql(p.price)}, ${escapeSql(p.stock)}, ${escapeSql(p.sku)}, ${escapeSql(p.image)}, ${escapeSql(p.branchId)})`
  ).join(',\n') + `\nON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, category = EXCLUDED.category, price = EXCLUDED.price, stock = EXCLUDED.stock, sku = EXCLUDED.sku, image = EXCLUDED.image, branch_id = EXCLUDED.branch_id;\n\n`;

  // Social Campaigns
  sql += `-- 9. Campaigns\nINSERT INTO public.social_campaigns (id, title, trigger_type, template_text, active, audience_count, last_sent)\nVALUES\n`;
  sql += data.INITIAL_CAMPAIGNS.map(c => 
    `  (${escapeSql(c.id)}, ${escapeSql(c.title)}, ${escapeSql(c.triggerType)}, ${escapeSql(c.templateText)}, ${escapeSql(c.active)}, ${escapeSql(c.audienceCount)}, ${escapeSql(c.lastSent)})`
  ).join(',\n') + `\nON CONFLICT (id) DO NOTHING;\n\n`;

  // Monthly Financials
  sql += `-- 10. Monthly Financials\nINSERT INTO public.monthly_financials (month, month_num, new_membership_basic, new_membership_pt, renewed_basic, renewed_pt, upgraded_basic, upgraded_pt, store_sales, registration_fees, total_collection, total_expense, remaining_dues, net_profit_loss, rank)\nVALUES\n`;
  sql += data.INITIAL_MONTHLY_FINANCIALS.map(f => 
    `  (${escapeSql(f.month)}, ${escapeSql(f.monthNum)}, ${escapeSql(f.newMembershipBasic)}, ${escapeSql(f.newMembershipPT)}, ${escapeSql(f.renewedBasic)}, ${escapeSql(f.renewedPT)}, ${escapeSql(f.upgradedBasic)}, ${escapeSql(f.upgradedPT)}, ${escapeSql(f.storeSales)}, ${escapeSql(f.registrationFees)}, ${escapeSql(f.totalCollection)}, ${escapeSql(f.totalExpense)}, ${escapeSql(f.remainingDues)}, ${escapeSql(f.netProfitLoss)}, ${escapeSql(f.rank)})`
  ).join(',\n') + `\nON CONFLICT (month) DO NOTHING;\n\n`;

  // Workout Plans
  sql += `-- 11. Workout Plans\nINSERT INTO public.workout_plans (id, name, goal, level, days_per_week, exercises, assigned_members_count)\nVALUES\n`;
  sql += data.INITIAL_WORKOUT_PLANS.map(w => 
    `  (${escapeSql(w.id)}, ${escapeSql(w.name)}, ${escapeSql(w.goal)}, ${escapeSql(w.level)}, ${escapeSql(w.daysPerWeek)}, ${escapeSql(w.exercises)}, ${escapeSql(w.assignedMembersCount)})`
  ).join(',\n') + `\nON CONFLICT (id) DO NOTHING;\n\n`;

  // Diet Plans
  sql += `-- 12. Diet Plans\nINSERT INTO public.diet_plans (id, name, calorie_target, protein_grams, carbs_grams, fats_grams, meals, assigned_members_count)\nVALUES\n`;
  sql += data.INITIAL_DIET_PLANS.map(d => 
    `  (${escapeSql(d.id)}, ${escapeSql(d.name)}, ${escapeSql(d.calorieTarget)}, ${escapeSql(d.proteinGrams)}, ${escapeSql(d.carbsGrams)}, ${escapeSql(d.fatsGrams)}, ${escapeSql(d.meals)}, ${escapeSql(d.assignedMembersCount)})`
  ).join(',\n') + `\nON CONFLICT (id) DO NOTHING;\n\n`;

  // Hardware Config
  sql += `-- 13. Hardware Sync Config\nINSERT INTO public.hardware_sync_config (id, biometric_device_ip, port, status, last_heartbeat, device_model, synced_count, auto_sync_interval_sec)\nVALUES\n`;
  const hw = data.INITIAL_HARDWARE_CONFIG;
  sql += `  ('default', ${escapeSql(hw.biometricDeviceIp)}, ${escapeSql(hw.port)}, ${escapeSql(hw.status)}, ${escapeSql(hw.lastHeartbeat)}, ${escapeSql(hw.deviceModel)}, ${escapeSql(hw.syncedCount)}, ${escapeSql(hw.autoSyncIntervalSec)})\nON CONFLICT (id) DO NOTHING;\n\n`;

  // Security Settings
  sql += `-- 14. Security Settings\nINSERT INTO public.security_settings (id, security_pin, auto_lock_timeout_minutes, privacy_mode_enabled, require_pin_for_deletion, require_pin_for_financial_approval, require_pin_for_data_export, failed_attempts_count, lockout_until)\nVALUES\n`;
  const sec = data.INITIAL_SECURITY_SETTINGS;
  sql += `  ('default', ${escapeSql(sec.securityPin)}, ${escapeSql(sec.autoLockTimeoutMinutes)}, ${escapeSql(sec.privacyModeEnabled)}, ${escapeSql(sec.requirePinForDeletion)}, ${escapeSql(sec.requirePinForFinancialApproval)}, ${escapeSql(sec.requirePinForDataExport)}, ${escapeSql(sec.failedAttemptsCount)}, ${escapeSql(sec.lockoutUntil)})\nON CONFLICT (id) DO NOTHING;\n\n`;

  // Audit Logs
  sql += `-- 15. Audit Logs\nINSERT INTO public.audit_logs (id, timestamp, actor_name, actor_role, action, details, severity, ip_address, terminal_id)\nVALUES\n`;
  sql += data.INITIAL_AUDIT_LOGS.map(l => 
    `  (${escapeSql(l.id)}, ${escapeSql(l.timestamp)}, ${escapeSql(l.actorName)}, ${escapeSql(l.actorRole)}, ${escapeSql(l.action)}, ${escapeSql(l.details)}, ${escapeSql(l.severity)}, ${escapeSql(l.ipAddress)}, ${escapeSql(l.terminalId)})`
  ).join(',\n') + `\nON CONFLICT (id) DO NOTHING;\n\n`;

  // Shifts
  sql += `-- 16. Shift Record\nINSERT INTO public.shifts (id, cashier_name, branch_id, start_time, end_time, opening_cash, closing_cash, total_transactions_count, total_cash_collected, status, notes)\nVALUES\n`;
  const sh = data.INITIAL_SHIFT;
  sql += `  (${escapeSql(sh.id)}, ${escapeSql(sh.cashierName)}, ${escapeSql(sh.branchId)}, ${escapeSql(sh.startTime)}, ${escapeSql(sh.endTime)}, ${escapeSql(sh.openingCash)}, ${escapeSql(sh.closingCash)}, ${escapeSql(sh.totalTransactionsCount)}, ${escapeSql(sh.totalCashCollected)}, ${escapeSql(sh.status)}, ${escapeSql(sh.notes)})\nON CONFLICT (id) DO NOTHING;\n`;

  return sql;
};

// Ensure directories
fs.mkdirSync(path.join(process.cwd(), 'supabase', 'migrations'), { recursive: true });

const seedSql = generateSeedSql();
const fullSql = schemaSql + '\n\n' + seedSql;

fs.writeFileSync(path.join(process.cwd(), 'supabase', 'migrations', '20261126000001_create_schema.sql'), schemaSql);
fs.writeFileSync(path.join(process.cwd(), 'supabase', 'migrations', '20261126000002_seed_data.sql'), seedSql);
fs.writeFileSync(path.join(process.cwd(), 'supabase', 'full_setup.sql'), fullSql);

console.log('Successfully generated Supabase SQL migration files:');
console.log(' - supabase/migrations/20261126000001_create_schema.sql');
console.log(' - supabase/migrations/20261126000002_seed_data.sql');
console.log(' - supabase/full_setup.sql');
console.log('Total full_setup.sql size: ' + Math.round(fullSql.length / 1024) + ' KB');
