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


-- =====================================================================
-- APEX GYM SEED DATA INSERTION SCRIPT
-- Populates all initial branches, staff, members, invoices, products, etc.
-- Safe to run repeatedly (uses ON CONFLICT DO NOTHING / UPDATE)
-- =====================================================================

-- 1. Branches
INSERT INTO public.branches (id, name, code, city, state, address, phone, gstin, upi_id)
VALUES
  ('branch-1', 'ABC Fitness Center — Bandra West, Mumbai', 'ABC-BOM', 'Mumbai', 'Maharashtra', '4th Floor, Platinum Square, Linking Road, Bandra West, Mumbai 400050', '+91 (022) 2640-8899', '27AABCA1234F1Z8', 'abcfitness.bandra@hdfcbank'),
  ('branch-2', 'ABC Fitness Club — Indiranagar, Bengaluru', 'ABC-BLR', 'Bengaluru', 'Karnataka', '88, 100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru 560038', '+91 (080) 4120-7766', '29AABCA1234F1Z4', 'abcfitness.blr@icici'),
  ('branch-3', 'ABC Fitness Arena — Cyber City, Gurugram', 'ABC-GGN', 'Gurugram', 'Haryana', 'DLF Cyber City, Building 10-B, Sector 24, Gurugram, Haryana 122002', '+91 (0124) 430-5544', '06AABCA1234F1Z1', 'abcfitness.ggn@axisbank')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, code = EXCLUDED.code, city = EXCLUDED.city, state = EXCLUDED.state, address = EXCLUDED.address, phone = EXCLUDED.phone, gstin = EXCLUDED.gstin, upi_id = EXCLUDED.upi_id;

-- 2. Staff
INSERT INTO public.staff (id, name, role, phone, email, photo, shift, salary, commission_rate, assigned_members_count, status, branch_id, specialization)
VALUES
  ('staff-1', 'Vikram Rathore', 'Super Admin', '+91 98201 10001', 'vikram.rathore@abcfitness.in', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250', 'Full Day', 85000, 0, 0, 'Active', 'branch-1', 'General Manager & Club Operations'),
  ('staff-2', 'Pooja Nair', 'Front Desk', '+91 98201 10002', 'pooja.nair@abcfitness.in', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=250', 'Morning (6AM - 2PM)', 34000, 2, 0, 'Active', 'branch-1', 'Front Desk Supervisor & Member Success'),
  ('staff-3', 'Rohit Verma', 'Front Desk', '+91 98201 10003', 'rohit.verma@abcfitness.in', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=250', 'Evening (2PM - 10PM)', 30000, 2, 0, 'Active', 'branch-1', 'Guest Relations & Billing Counter'),
  ('staff-4', 'Amit Saxena', 'Trainer', '+91 98201 10004', 'amit.saxena@abcfitness.in', 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?auto=format&fit=crop&q=80&w=250', 'Morning (6AM - 2PM)', 52000, 20, 18, 'Active', 'branch-1', 'Hypertrophy, Strength & Powerlifting (CSCS)'),
  ('staff-5', 'Simran Kaur', 'Trainer', '+91 98201 10005', 'simran.kaur@abcfitness.in', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=250', 'Evening (2PM - 10PM)', 48000, 20, 14, 'Active', 'branch-1', 'Hatha Yoga, Pilates & Mobility Coach'),
  ('staff-6', 'Rahul Deshmukh', 'Trainer', '+91 98201 10006', 'rahul.deshmukh@abcfitness.in', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250', 'Morning (6AM - 2PM)', 46000, 18, 12, 'Active', 'branch-1', 'CrossFit L2 & Functional Conditioning')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, role = EXCLUDED.role, phone = EXCLUDED.phone, email = EXCLUDED.email, photo = EXCLUDED.photo, shift = EXCLUDED.shift, salary = EXCLUDED.salary, commission_rate = EXCLUDED.commission_rate, assigned_members_count = EXCLUDED.assigned_members_count, status = EXCLUDED.status, branch_id = EXCLUDED.branch_id, specialization = EXCLUDED.specialization;

-- 3. Members
INSERT INTO public.members (id, member_id, biometric_id, name, photo, phone, email, address, city, gender, activity_group, join_date, plan_name, plan_duration_months, expiry_date, status, dues_amount, assigned_trainer_id, assigned_trainer_name, locker_number, branch_id, notes)
VALUES
  ('mem-1', 'APX-1001', 'BIO-8801', 'Rohan Sharma', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=250', '+91 98201 45678', 'rohan.sharma@gmail.com', 'Flat 402, Sea Green Apts, Perry Cross Road, Bandra West', 'Mumbai', 'Male', 'Gym', '2026-01-15', 'Annual Elite Strength Pass (36 PT Sessions)', 12, '2027-01-15', 'Active', 0, 'staff-4', 'Amit Saxena', 'L-101', 'branch-1', 'Regular morning lifter (6:30 AM). Focus on compound lifts & progressive overload.'),
  ('mem-2', 'APX-1002', 'BIO-8802', 'Ananya Iyer', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=250', '+91 98202 56789', 'ananya.iyer@yahoo.co.in', '12-B, Silver Beach Estate, Juhu Tara Road', 'Mumbai', 'Female', 'Yoga', '2026-02-10', 'Quarterly Mind & Body Yoga Pass', 3, '2026-11-28', 'Expiring Soon', 0, 'staff-5', 'Simran Kaur', 'L-204', 'branch-1', 'Renewing to Annual Pass next week; requested early bird discount.'),
  ('mem-3', 'APX-1003', 'BIO-8803', 'Kabir Mehta', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=250', '+91 98203 67890', 'kabir.mehta@outlook.com', '701, Raheja Atlantis, Worli Naka', 'Mumbai', 'Male', 'CrossFit', '2025-10-01', 'Monthly Unlimited HIIT & Conditioning', 1, '2026-11-15', 'Expired', 3500, 'staff-6', 'Rahul Deshmukh', 'L-108', 'branch-1', 'Payment declined on UPI auto-debit; please clear pending ₹3,500 at reception counter.'),
  ('mem-4', 'APX-1004', 'BIO-8804', 'Priya Patel', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=250', '+91 98204 78901', 'priya.patel@tataconsultancy.com', '304, Emerald Court, Powai Lake View', 'Mumbai', 'Female', 'Swimming', '2026-06-01', 'Semi-Annual Aquatic Pool Pass + Locker', 6, '2026-12-01', 'Pending Dues', 4500, NULL, NULL, 'L-210', 'branch-1', '2nd installment of ₹4,500 due by 5th Dec. GPay link shared.'),
  ('mem-5', 'APX-1005', 'BIO-8805', 'Arjun Kapoor', 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=250', '+91 98205 89012', 'arjun.k@techinnovate.io', 'B-14, Green Acre Villas, Pali Hill, Bandra', 'Mumbai', 'Male', 'Gym', '2026-03-20', 'Annual Prime Workout Membership', 12, '2027-03-20', 'Active', 0, 'staff-4', 'Amit Saxena', 'L-103', 'branch-1', NULL),
  ('mem-6', 'APX-1006', 'BIO-8806', 'Sneha Reddy', 'https://images.unsplash.com/photo-1534751516642-a171ef25faab?auto=format&fit=crop&q=80&w=250', '+91 98206 90123', 'sneha.reddy@gmail.com', '502, Oberoi Sky City, Borivali East', 'Mumbai', 'Female', 'Zumba', '2026-05-15', 'Quarterly Dance Cardio & Zumba Pass', 3, '2026-11-29', 'Expiring Soon', 0, NULL, NULL, 'L-208', 'branch-1', NULL),
  ('mem-7', 'APX-1007', 'BIO-8807', 'Vikramaditya Singhania', 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=250', '+91 98207 01234', 'singhania.v@capitalventures.in', '1802, Lodha Bellissimo, Mahalaxmi', 'Mumbai', 'Male', 'Gym', '2026-04-10', 'Semi-Annual Heavy Iron Strength', 6, '2026-10-10', 'Expired', 6200, 'staff-4', 'Amit Saxena', NULL, 'branch-1', NULL),
  ('mem-8', 'APX-1008', 'BIO-8808', 'Neha Verma', 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&q=80&w=250', '+91 98208 12345', 'neha.verma@fashionstudio.com', 'Bungalow 7, Union Park, Khar West', 'Mumbai', 'Female', 'Yoga', '2026-01-05', 'Annual All-Access VIP (All Activities)', 12, '2027-01-05', 'Active', 0, 'staff-5', 'Simran Kaur', 'L-201', 'branch-1', NULL),
  ('mem-9', 'APX-1009', 'BIO-8809', 'Tariq Merchant', 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&q=80&w=250', '+91 98209 23456', 'tariq.m@merchantexports.com', '110, Hiranandani Gardens, Powai', 'Mumbai', 'Male', 'CrossFit', '2026-08-01', 'Quarterly Athletic Performance', 3, '2026-12-15', 'Pending Dues', 2200, 'staff-6', 'Rahul Deshmukh', 'L-112', 'branch-1', NULL),
  ('mem-10', 'APX-1010', 'BIO-8810', 'Divya Krishnan', 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&q=80&w=250', '+91 98210 34567', 'divya.krishnan@infosys.com', '45, Koramangala 4th Block', 'Bengaluru', 'Female', 'Swimming', '2026-07-15', 'Annual Hydro & Wellness Pass', 12, '2027-07-15', 'Active', 0, NULL, NULL, 'L-215', 'branch-2', NULL)
ON CONFLICT (id) DO UPDATE SET member_id = EXCLUDED.member_id, biometric_id = EXCLUDED.biometric_id, name = EXCLUDED.name, photo = EXCLUDED.photo, phone = EXCLUDED.phone, email = EXCLUDED.email, address = EXCLUDED.address, city = EXCLUDED.city, gender = EXCLUDED.gender, activity_group = EXCLUDED.activity_group, join_date = EXCLUDED.join_date, plan_name = EXCLUDED.plan_name, plan_duration_months = EXCLUDED.plan_duration_months, expiry_date = EXCLUDED.expiry_date, status = EXCLUDED.status, dues_amount = EXCLUDED.dues_amount, assigned_trainer_id = EXCLUDED.assigned_trainer_id, assigned_trainer_name = EXCLUDED.assigned_trainer_name, locker_number = EXCLUDED.locker_number, branch_id = EXCLUDED.branch_id, notes = EXCLUDED.notes;

-- 4. Invoices
INSERT INTO public.invoices (id, date, member_id, member_name, contact, category, package_description, base_price, discount, past_credit, receivable_amount, received_amount, remaining_balance, status, trainer_id, trainer_name, payment_method, sac_code, cgst_amount, sgst_amount, payment_ref, branch_id, notes)
VALUES
  ('INV-2026-1081', '2026-11-25', 'APX-1001', 'Rohan Sharma', '+91 98201 45678', 'Membership', 'Annual Elite Strength Pass + 36 PT Sessions', 38000, 3000, 0, 35000, 35000, 0, 'Approved', 'staff-4', 'Amit Saxena', 'UPI (GPay / PhonePe / Paytm)', '999723', 2669, 2669, 'UPI-UTR-328910481920', 'branch-1', 'Paid via GPay UPI scanner at front desk counter'),
  ('INV-2026-1082', '2026-11-24', 'APX-1004', 'Priya Patel', '+91 98204 78901', 'Membership', 'Semi-Annual Aquatic Pool Pass + Premium Locker', 17500, 1000, 0, 16500, 12000, 4500, 'Approved', NULL, NULL, 'Credit / Debit Card (POS Swipe)', '999723', 1258, 1258, 'HDFC-POS-AUTH-881902', 'branch-1', 'Balance ₹4,500 due by 5th Dec (installment 2/2)'),
  ('INV-2026-1083', '2026-11-26', 'APX-1002', 'Ananya Iyer', '+91 98202 56789', 'Membership', 'Renewal: Quarterly Mind & Body Pass', 9500, 500, 0, 9000, 9000, 0, 'Pending For Approval', 'staff-5', 'Simran Kaur', 'Cash (Front Counter)', '999723', 686, 686, NULL, 'branch-1', 'Cash collected by Pooja at desk; pending manager sign-off'),
  ('INV-2026-1084', '2026-11-26', 'APX-1005', 'Arjun Kapoor', '+91 98205 89012', 'Store', 'Whey Isolate 5lb (₹6,499) + Creatine 250g (₹1,199)', 7698, 498, 0, 7200, 7200, 0, 'Approved', NULL, NULL, 'UPI (GPay / PhonePe / Paytm)', '996211', NULL, NULL, 'PAYTM-UPI-7718920192', 'branch-1', 'POS Store supplement retail purchase'),
  ('INV-2026-1085', '2026-11-23', 'APX-1003', 'Kabir Mehta', '+91 98203 67890', 'Personal Training', '12-Session Functional HIIT Conditioning Pack', 15000, 1500, 0, 13500, 10000, 3500, 'Pending For Approval', 'staff-6', 'Rahul Deshmukh', 'Net Banking / IMPS', '999723', NULL, NULL, NULL, 'branch-1', 'NEFT transfer reference pending bank clearance'),
  ('INV-2026-1086', '2026-11-20', 'APX-1009', 'Tariq Merchant', '+91 98209 23456', 'Membership', 'Quarterly Athletic Performance Pass', 11000, 500, 500, 10000, 7800, 2200, 'Approved', 'staff-6', 'Rahul Deshmukh', 'Cash (Front Counter)', '999723', NULL, NULL, NULL, 'branch-1', 'Past referral discount ₹500 adjusted'),
  ('INV-2026-1087', '2026-11-18', 'APX-1007', 'Vikramaditya Singhania', '+91 98207 01234', 'Membership', 'Semi-Annual Heavy Iron Strength Pass (Voided)', 16000, 0, 0, 16000, 9800, 6200, 'Discontinued', 'staff-4', 'Amit Saxena', 'Credit / Debit Card (POS Swipe)', '999723', NULL, NULL, NULL, 'branch-1', 'Member relocated to London; transaction cancelled after fee audit'),
  ('INV-2026-1088', '2026-11-15', 'APX-1008', 'Neha Verma', '+91 98208 12345', 'Membership', 'Annual All-Access VIP Pass (All Centers in India)', 45000, 3000, 0, 42000, 42000, 0, 'Approved', 'staff-5', 'Simran Kaur', 'Credit / Debit Card (POS Swipe)', '999723', 3203, 3203, 'ICICI-POS-AUTH-901824', 'branch-1', NULL),
  ('INV-2026-1089', '2026-11-14', 'APX-1010', 'Divya Krishnan', '+91 98210 34567', 'Registration', 'New Member Enrollment & Health Assessment Fee', 2000, 0, 0, 2000, 2000, 0, 'Approved', NULL, NULL, 'UPI (GPay / PhonePe / Paytm)', '999723', NULL, NULL, NULL, 'branch-2', NULL),
  ('INV-2026-1090', '2026-11-12', 'APX-1006', 'Sneha Reddy', '+91 98206 90123', 'Store', 'Apex DryFit Gym T-shirt + Steel Shaker Bottle', 1398, 98, 0, 1300, 1300, 0, 'Approved', NULL, NULL, 'UPI (GPay / PhonePe / Paytm)', '996211', NULL, NULL, NULL, 'branch-1', NULL)
ON CONFLICT (id) DO NOTHING;

-- 5. Attendance Records
INSERT INTO public.attendance_records (id, member_id, member_name, phone, biometric_id, punch_time, status, activity_group, photo, dues_amount, expiry_date, branch_id)
VALUES
  ('att-1', 'APX-1001', 'Rohan Sharma', '+91 98201 45678', 'BIO-8801', '2026-11-26 19:45:12', 'Granted', 'Gym', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=250', NULL, NULL, 'branch-1'),
  ('att-2', 'APX-1002', 'Ananya Iyer', '+91 98202 56789', 'BIO-8802', '2026-11-26 19:30:45', 'Alert: Expiring', 'Yoga', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=250', NULL, '2026-11-28', 'branch-1'),
  ('att-3', 'APX-1004', 'Priya Patel', '+91 98204 78901', 'BIO-8804', '2026-11-26 19:12:08', 'Alert: Dues', 'Swimming', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=250', 4500, NULL, 'branch-1'),
  ('att-4', 'APX-1005', 'Arjun Kapoor', '+91 98205 89012', 'BIO-8805', '2026-11-26 18:48:22', 'Granted', 'Gym', 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=250', NULL, NULL, 'branch-1'),
  ('att-5', 'APX-1003', 'Kabir Mehta', '+91 98203 67890', 'BIO-8803', '2026-11-26 18:05:19', 'Alert: Expired', 'CrossFit', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=250', 3500, '2026-11-15', 'branch-1')
ON CONFLICT (id) DO NOTHING;

-- 6. Lockers
INSERT INTO public.lockers (id, number, floor, status, assigned_member_id, assigned_member_name, pin_code, expiry_date, branch_id)
VALUES
  ('lck-1', 'L-101', 1, 'Occupied', 'APX-1001', 'Rohan Sharma', '4921', '2027-01-15', 'branch-1'),
  ('lck-2', 'L-102', 1, 'Available', NULL, NULL, NULL, NULL, 'branch-1'),
  ('lck-3', 'L-103', 1, 'Occupied', 'APX-1005', 'Arjun Kapoor', '8114', '2027-03-20', 'branch-1'),
  ('lck-4', 'L-104', 1, 'Available', NULL, NULL, NULL, NULL, 'branch-1'),
  ('lck-5', 'L-105', 1, 'Available', NULL, NULL, NULL, NULL, 'branch-1'),
  ('lck-6', 'L-106', 1, 'Maintenance', NULL, NULL, NULL, NULL, 'branch-1'),
  ('lck-7', 'L-107', 1, 'Available', NULL, NULL, NULL, NULL, 'branch-1'),
  ('lck-8', 'L-108', 1, 'Expiring Soon', 'APX-1003', 'Kabir Mehta', '3109', '2026-11-29', 'branch-1'),
  ('lck-9', 'L-109', 1, 'Available', NULL, NULL, NULL, NULL, 'branch-1'),
  ('lck-10', 'L-110', 1, 'Occupied', 'APX-1009', 'Tariq Merchant', '7721', '2026-12-15', 'branch-1'),
  ('lck-11', 'L-111', 1, 'Available', NULL, NULL, NULL, NULL, 'branch-1'),
  ('lck-12', 'L-112', 1, 'Occupied', 'APX-1009', 'Tariq Merchant', '9002', '2026-12-15', 'branch-1'),
  ('lck-13', 'L-201', 2, 'Occupied', 'APX-1008', 'Neha Verma', '2019', '2027-01-05', 'branch-1'),
  ('lck-14', 'L-202', 2, 'Available', NULL, NULL, NULL, NULL, 'branch-1'),
  ('lck-15', 'L-203', 2, 'Available', NULL, NULL, NULL, NULL, 'branch-1'),
  ('lck-16', 'L-204', 2, 'Expiring Soon', 'APX-1002', 'Ananya Iyer', '6741', '2026-11-28', 'branch-1'),
  ('lck-17', 'L-205', 2, 'Available', NULL, NULL, NULL, NULL, 'branch-1'),
  ('lck-18', 'L-206', 2, 'Maintenance', NULL, NULL, NULL, NULL, 'branch-1'),
  ('lck-19', 'L-207', 2, 'Available', NULL, NULL, NULL, NULL, 'branch-1'),
  ('lck-20', 'L-208', 2, 'Occupied', 'APX-1006', 'Sneha Reddy', '4452', '2026-11-29', 'branch-1'),
  ('lck-21', 'L-209', 2, 'Available', NULL, NULL, NULL, NULL, 'branch-1'),
  ('lck-22', 'L-210', 2, 'Occupied', 'APX-1004', 'Priya Patel', '1198', '2026-12-01', 'branch-1'),
  ('lck-23', 'L-211', 2, 'Available', NULL, NULL, NULL, NULL, 'branch-1'),
  ('lck-24', 'L-212', 2, 'Available', NULL, NULL, NULL, NULL, 'branch-1')
ON CONFLICT (id) DO UPDATE SET number = EXCLUDED.number, floor = EXCLUDED.floor, status = EXCLUDED.status, assigned_member_id = EXCLUDED.assigned_member_id, assigned_member_name = EXCLUDED.assigned_member_name, pin_code = EXCLUDED.pin_code, expiry_date = EXCLUDED.expiry_date, branch_id = EXCLUDED.branch_id;

-- 7. Leads
INSERT INTO public.leads (id, name, phone, email, interest, status, trial_date, assigned_staff_id, assigned_staff_name, notes, created_at, branch_id)
VALUES
  ('lead-1', 'Karan Mehra', '+91 98331 99011', 'karan.mehra@tcs.com', 'Gym', 'New Lead', NULL, 'staff-2', 'Pooja Nair', 'Inquired on WhatsApp for annual corporate discount (TCS employee).', '2026-11-26 09:30', 'branch-1'),
  ('lead-2', 'Meera Chawla', '+91 98331 99012', 'meera.chawla@gmail.com', 'Yoga', 'Trial Scheduled', '2026-11-27 18:00', 'staff-5', 'Simran Kaur', 'Booked evening Hatha Yoga trial with Simran.', '2026-11-25 14:15', 'branch-1'),
  ('lead-3', 'Sameer Joshi', '+91 98331 99013', 'sameer.joshi@hdfcbank.com', 'CrossFit', 'Follow-up', '2026-11-24 07:00', 'staff-3', 'Rohit Verma', 'Attended free morning trial; loved facility. Needs fee split for 6-month pass.', '2026-11-23 11:20', 'branch-1'),
  ('lead-4', 'Alia Fernandes', '+91 98331 99014', 'alia.fernandes@designstudio.in', 'Swimming', 'Converted', NULL, 'staff-2', 'Pooja Nair', 'Enrolled for 12-Month Aquatic Membership (APX-1010). Paid via UPI.', '2026-11-21 16:40', 'branch-1'),
  ('lead-5', 'Nikhil Rane', '+91 98331 99015', 'nikhil.rane@startup.co', 'Zumba', 'Lost', NULL, 'staff-3', 'Rohit Verma', 'Shifted work location to Navi Mumbai; distance too far.', '2026-11-19 10:00', 'branch-1')
ON CONFLICT (id) DO NOTHING;

-- 8. Products
INSERT INTO public.products (id, name, category, price, stock, sku, image, branch_id)
VALUES
  ('prod-1', 'Optimum Nutrition Gold Standard 100% Whey Isolate (5 lbs)', 'Supplements', 6499, 24, 'SUPP-ON-WHEY-5L', 'https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?auto=format&fit=crop&q=80&w=250', 'branch-1'),
  ('prod-2', 'MuscleBlaze Creatine Monohydrate Micronized (250g)', 'Supplements', 1199, 45, 'SUPP-MB-CREA-250', 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&q=80&w=250', 'branch-1'),
  ('prod-3', 'Xtend BCAA Amino Energy Recovery Powder (30 Servings)', 'Supplements', 1899, 18, 'SUPP-XTEND-BCAA', 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=250', 'branch-1'),
  ('prod-4', 'Apex Pro Seamless DryFit Training T-Shirt', 'Apparel', 899, 35, 'APP-TEE-BLK', 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=250', 'branch-1'),
  ('prod-5', 'Apex Heavy Duty Padded Powerlifting Wrist Straps', 'Accessories', 499, 60, 'ACC-STRAP-01', 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&q=80&w=250', 'branch-1'),
  ('prod-6', 'Fast&Up Reload Hydration & Electrolyte Drink (Pack of 20)', 'Drinks', 349, 80, 'DRK-FASTUP-RELOAD', 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&q=80&w=250', 'branch-1')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, category = EXCLUDED.category, price = EXCLUDED.price, stock = EXCLUDED.stock, sku = EXCLUDED.sku, image = EXCLUDED.image, branch_id = EXCLUDED.branch_id;

-- 9. Campaigns
INSERT INTO public.social_campaigns (id, title, trigger_type, template_text, active, audience_count, last_sent)
VALUES
  ('camp-1', 'Membership Renewal Alert (7-Day Notice)', 'Renewal Reminder', 'Namaste {memberName}! Your {planName} at ABC Fitness Bandra expires on {expiryDate}. Renew before expiry to lock in special rate! Pay via UPI / Card: https://abcfitness.in/renew', TRUE, 14, '2026-11-25 10:00'),
  ('camp-2', 'Pending Dues Clearing Reminder', 'Due Payment', 'Hi {memberName}, your account at ABC Fitness has an outstanding balance of ₹{duesAmount}. Please clear it at reception counter or scan this UPI QR link: https://abcfitness.in/pay', TRUE, 4, '2026-11-24 16:30'),
  ('camp-3', 'Happy Birthday Workout Treat', 'Birthday', 'Happy Birthday {memberName}! 🎉 Enjoy a complimentary protein shake at our juice bar and bring a friend for free workout this week! Team ABC Fitness.', TRUE, 3, '2026-11-20 09:00'),
  ('camp-4', 'We Miss You! Inactive 14+ Days Nudge', 'Inactivity', 'Hey {memberName}, we noticed you haven''t checked in for 14 days! Consistency is key to your transformation. Book a complimentary refresher session with your coach today!', TRUE, 8, '2026-11-22 11:45')
ON CONFLICT (id) DO NOTHING;

-- 10. Monthly Financials
INSERT INTO public.monthly_financials (month, month_num, new_membership_basic, new_membership_pt, renewed_basic, renewed_pt, upgraded_basic, upgraded_pt, store_sales, registration_fees, total_collection, total_expense, remaining_dues, net_profit_loss, rank)
VALUES
  ('January 2026', 1, 850000, 520000, 620000, 410000, 140000, 220000, 180000, 95000, 3035000, 1420000, 185000, 1615000, 1),
  ('February 2026', 2, 740000, 480000, 650000, 390000, 120000, 190000, 165000, 85000, 2820000, 1390000, 160000, 1430000, 3),
  ('March 2026', 3, 790000, 510000, 710000, 430000, 150000, 230000, 195000, 90000, 3105000, 1440000, 140000, 1665000, 2),
  ('April 2026', 4, 680000, 450000, 690000, 400000, 110000, 180000, 170000, 80000, 2760000, 1380000, 175000, 1380000, 4),
  ('May 2026', 5, 640000, 420000, 660000, 380000, 100000, 170000, 155000, 75000, 2600000, 1360000, 190000, 1240000, 6),
  ('June 2026', 6, 690000, 460000, 630000, 360000, 115000, 175000, 180000, 85000, 2695000, 1370000, 165000, 1325000, 5),
  ('July 2026', 7, 590000, 390000, 610000, 330000, 90000, 140000, 145000, 70000, 2365000, 1340000, 210000, 1025000, 10),
  ('August 2026', 8, 620000, 410000, 630000, 340000, 95000, 150000, 155000, 75000, 2475000, 1350000, 180000, 1125000, 8),
  ('September 2026', 9, 660000, 440000, 650000, 370000, 110000, 175000, 170000, 80000, 2655000, 1370000, 155000, 1285000, 7),
  ('October 2026', 10, 610000, 400000, 620000, 350000, 95000, 160000, 160000, 75000, 2470000, 1360000, 195000, 1110000, 9),
  ('November 2026', 11, 720000, 490000, 700000, 410000, 135000, 210000, 210000, 95000, 2970000, 1410000, 165000, 1560000, 4),
  ('December 2026', 12, 560000, 380000, 580000, 310000, 80000, 130000, 150000, 65000, 2255000, 1320000, 230000, 935000, 11)
ON CONFLICT (month) DO NOTHING;

-- 11. Workout Plans
INSERT INTO public.workout_plans (id, name, goal, level, days_per_week, exercises, assigned_members_count)
VALUES
  ('wp-1', 'Push / Pull / Legs Hypertrophy Blueprint', 'Hypertrophy', 'Intermediate', 5, '[{"day":"Day 1: Push (Chest, Delts, Triceps)","exercise":"Incline Barbell Bench Press","sets":"4","reps":"8-10","rest":"90s"},{"day":"Day 1: Push (Chest, Delts, Triceps)","exercise":"Seated Dumbbell Overhead Press","sets":"3","reps":"10-12","rest":"60s"},{"day":"Day 1: Push (Chest, Delts, Triceps)","exercise":"Cable Chest Flyes + Tricep Pushdown","sets":"4","reps":"12-15","rest":"45s"},{"day":"Day 2: Pull (Back, Biceps, Rear Delts)","exercise":"Barbell Deadlifts & Lat Pulldowns","sets":"4","reps":"6-8","rest":"120s"},{"day":"Day 2: Pull (Back, Biceps, Rear Delts)","exercise":"Incline Dumbbell Bicep Curls","sets":"3","reps":"12","rest":"45s"},{"day":"Day 3: Legs & Core","exercise":"Barbell Back Squat + Romanian Deadlifts","sets":"4","reps":"8-10","rest":"120s"}]'::jsonb, 24),
  ('wp-2', 'Metabolic Functional Shred & HIIT', 'Weight Loss', 'Beginner', 4, '[{"day":"Day 1: Full Body Circuit","exercise":"Kettlebell Swings & Box Jumps","sets":"5","reps":"45s on / 15s off","rest":"60s"},{"day":"Day 2: Cardio & Core","exercise":"Concept2 Rowing Intervals + Plank Hold","sets":"4","reps":"500m","rest":"90s"},{"day":"Day 3: Agility & Conditioning","exercise":"Battle Ropes & Medicine Ball Slams","sets":"4","reps":"30s max","rest":"45s"}]'::jsonb, 16)
ON CONFLICT (id) DO NOTHING;

-- 12. Diet Plans
INSERT INTO public.diet_plans (id, name, calorie_target, protein_grams, carbs_grams, fats_grams, meals, assigned_members_count)
VALUES
  ('dp-1', 'High-Protein Indian Muscle Growth (2800 kcal)', 2800, 195, 320, 75, '[{"time":"08:00 AM - Breakfast","title":"Oats, Eggs & Almonds","items":"5 egg whites, 2 whole eggs bhurji, 80g rolled oats with almond milk, banana & 10 almonds"},{"time":"01:00 PM - Lunch","title":"Grilled Chicken / Paneer with Brown Rice","items":"220g grilled chicken breast (or 180g low-fat paneer), 1 bowl dal tadka, 1.5 cup brown rice, green salad & curd"},{"time":"05:30 PM - Pre/Post Workout","title":"Whey Protein Shake & Sattu / Banana","items":"1 scoop Whey Isolate in water, 1 large Robusta banana, 2 multigrain toast with peanut butter"},{"time":"08:30 PM - Dinner","title":"Soya / Chicken Tikka & Multigrain Rotis","items":"200g chicken tikka or soya chunks curry, 2 multigrain rotis, bowl of sautéed vegetables & cucumber raita"}]'::jsonb, 22),
  ('dp-2', 'Clean Indian Fat Shred & Lean Tone (1900 kcal)', 1900, 160, 165, 52, '[{"time":"08:30 AM - Breakfast","title":"Moong Dal Chilla & Curd","items":"2 moong dal paneer chillas with mint chutney, 1 glass warm lemon water with chia seeds"},{"time":"01:30 PM - Lunch","title":"Lean Soya / Chicken Breast & Mixed Greens","items":"180g lean chicken breast or tofu, 1 cup yellow dal, 1 multigrain roti, large fresh salad"},{"time":"05:00 PM - Evening Snack","title":"Roasted Makhana & Green Tea","items":"30g roasted makhana with black pepper, 1 cup green tea, 4 walnut halves"},{"time":"08:00 PM - Dinner","title":"Paneer / Fish Tikka & Stir-Fry Greens","items":"160g tandoori paneer or steamed fish, sautéed capsicum, beans & cabbage with olive oil"}]'::jsonb, 18)
ON CONFLICT (id) DO NOTHING;

-- 13. Hardware Sync Config
INSERT INTO public.hardware_sync_config (id, biometric_device_ip, port, status, last_heartbeat, device_model, synced_count, auto_sync_interval_sec)
VALUES
  ('default', '192.168.1.185', 4370, 'Connected', '2026-11-26 20:00:15', 'eSSL SilkID Pro / Dual RFID turnstile terminal', 1240, 5)
ON CONFLICT (id) DO NOTHING;

-- 14. Security Settings
INSERT INTO public.security_settings (id, security_pin, auto_lock_timeout_minutes, privacy_mode_enabled, require_pin_for_deletion, require_pin_for_financial_approval, require_pin_for_data_export, failed_attempts_count, lockout_until)
VALUES
  ('default', '1234', 5, FALSE, TRUE, TRUE, TRUE, 0, NULL)
ON CONFLICT (id) DO NOTHING;

-- 15. Audit Logs
INSERT INTO public.audit_logs (id, timestamp, actor_name, actor_role, action, details, severity, ip_address, terminal_id)
VALUES
  ('audit-101', '2026-11-26T16:40:08.352Z', 'Vikram Rathore', 'Super Admin', 'USER_LOGIN', 'Master operator authenticated on Counter Station #1 via encrypted credential token', 'info', '192.168.1.102', 'COUNTER-STATION-01'),
  ('audit-102', '2026-11-26T17:10:08.355Z', 'Pooja Nair', 'Front Desk', 'SHIFT_OPENED', 'Shift #401 opened with starting cash balance ₹5,000 in counter till', 'info', '192.168.1.105', 'DESK-POS-02'),
  ('audit-103', '2026-11-26T17:40:08.355Z', 'Pooja Nair', 'Front Desk', 'INVOICE_APPROVED', 'Approved Tax Invoice INV-2026-1082 (Rohan Sharma) for ₹35,000 via UPI (HDFC VPA)', 'info', '192.168.1.105', 'DESK-POS-02'),
  ('audit-104', '2026-11-26T18:10:08.355Z', 'Security Subsystem', 'Super Admin', 'UNAUTHORIZED_ACCESS_ATTEMPT', 'Invalid Security PIN entered (Attempt 1 of 5) on Member Delete action', 'warning', '192.168.1.105', 'DESK-POS-02'),
  ('audit-105', '2026-11-26T18:28:08.355Z', 'Pooja Nair', 'Front Desk', 'DUES_CLEARED', 'Recorded installment payment of ₹4,500 for Kabir Mehta (APX-1003)', 'info', '192.168.1.105', 'DESK-POS-02')
ON CONFLICT (id) DO NOTHING;

-- 16. Shift Record
INSERT INTO public.shifts (id, cashier_name, branch_id, start_time, end_time, opening_cash, closing_cash, total_transactions_count, total_cash_collected, status, notes)
VALUES
  ('shift-401', 'Pooja Nair', 'branch-1', '2026-11-26T14:40:08.355Z', NULL, 5000, NULL, 12, 7800, 'Open', 'Morning shift counter float verified with branch manager')
ON CONFLICT (id) DO NOTHING;
