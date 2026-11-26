-- =====================================================================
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
