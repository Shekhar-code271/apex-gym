# Apex Gym - Supabase Cloud Database Setup Guide

This guide walks you through setting up the complete PostgreSQL database for **Apex Gym Management System** on [Supabase](https://supabase.com/).

---

## 🚀 4-Step Quick Setup on Supabase.com

### Step 1: Create a Project on Supabase
1. Log in to your [Supabase Dashboard](https://supabase.com/dashboard/).
2. Click **"New project"**.
3. Select your organization, name your project (e.g. `Apex Gym`), enter a secure database password, and choose your preferred region (e.g., `South Asia (Mumbai)` for India).
4. Click **"Create new project"** and wait ~1-2 minutes for provisioning.

---

### Step 2: Run the Database Migration Script
1. In your Supabase project dashboard, open the **SQL Editor** from the left navigation bar (or press `Ctrl + K` and type `SQL Editor`).
2. Click **"+ New Query"**.
3. Open [`supabase/full_setup.sql`](./full_setup.sql) from this repository, copy its entire contents, and paste it into the SQL Editor.
   *(You can also click the **"Copy Schema SQL"** button directly inside the app's **Settings → Supabase Cloud DB** tab!)*
4. Click the green **"Run"** button (or `Ctrl + Enter`).
5. You should see `Success. No rows returned`. All **16 tables**, indexes, foreign keys, RLS security policies, real-time channels, and initial production seed records are now created!

---

### Step 3: Copy Your Supabase API Credentials
1. In the Supabase dashboard, click the gear icon **Project Settings** at the bottom left.
2. Select **API** (under Configuration).
3. Find and copy:
   - **Project URL** (e.g. `https://your-project-id.supabase.co`)
   - **Project API keys → `anon` `public`** key (e.g. `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`)

---

### Step 4: Connect Apex Gym to Supabase

You can connect in either of two ways:

#### Option A: In-App Settings UI (Instant, No Restart Required)
1. Open the running Apex Gym web application.
2. Click the **"Supabase Setup"** badge in the top bar (or go to **Settings → Supabase Cloud DB**).
3. Paste your **Project URL** and **Anon Key**.
4. Click **"Save & Connect"**.
5. Click **"Test Connection"** to verify that your branches and members are online!

#### Option B: Environment Variables (`.env`)
1. Open `.env` in the root folder of this project:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```
2. Restart your development server:
   ```bash
   npm run dev
   ```

---

## 🗄️ Relational Database Schema (16 Tables)

| Table Name | Description | Key Columns / Constraints |
| :--- | :--- | :--- |
| `branches` | Multi-center club locations | `id (PK)`, `name`, `code (UNIQUE)`, `gstin`, `upi_id` |
| `staff` | Admins, front desk, and fitness trainers | `id (PK)`, `role`, `shift`, `salary`, `branch_id (FK)` |
| `members` | Member profiles, biometric IDs & plans | `id (PK)`, `member_id (UNIQUE)`, `biometric_id`, `dues_amount`, `branch_id (FK)` |
| `invoices` | Tax invoices, GST breakdown & payments | `id (PK)`, `receivable_amount`, `sac_code`, `status`, `payment_method` |
| `attendance_records` | Real-time turnstile punches & alerts | `id (PK)`, `punch_time`, `status`, `biometric_id`, `branch_id (FK)` |
| `lockers` | Locker bay floor allocations & PINs | `id (PK)`, `number`, `status`, `assigned_member_id (FK)` |
| `leads` | Inquiry board & trial follow-up CRM | `id (PK)`, `interest`, `status`, `assigned_staff_id (FK)` |
| `products` | Point-of-Sale (POS) store & supplements | `id (PK)`, `sku (UNIQUE)`, `category`, `price`, `stock` |
| `social_campaigns` | Automated WhatsApp marketing campaigns | `id (PK)`, `trigger_type`, `template_text`, `active` |
| `monthly_financials` | Monthly revenue ledger & P&L matrix | `month (PK)`, `total_collection`, `net_profit_loss`, `rank` |
| `workout_plans` | Structured gym workout splits | `id (PK)`, `goal`, `level`, `days_per_week`, `exercises (JSONB)` |
| `diet_plans` | Macro nutrition targets & meal plans | `id (PK)`, `calorie_target`, `protein_grams`, `meals (JSONB)` |
| `shifts` | Front desk cash drawer shifts & till count | `id (PK)`, `cashier_name`, `opening_cash`, `closing_cash`, `status` |
| `audit_logs` | Tamper-evident system activity audit trail | `id (PK)`, `timestamp`, `action`, `actor_name`, `severity` |
| `security_settings` | Terminal auto-lock timeouts & PIN policy | `id (PK)`, `security_pin`, `auto_lock_timeout_minutes` |
| `hardware_sync_config` | ZKTeco / eSSL LAN turnstile connection | `id (PK)`, `biometric_device_ip`, `port`, `status` |

---

## 🔒 Security & Performance Features Included
- **Row Level Security (RLS)**: Enabled across all 16 tables.
- **Indexes**: Fast search indexes created on `phone`, `email`, `member_id`, `branch_id`, and `punch_time`.
- **Triggers**: Automatic `updated_at` timestamps on row updates.
- **Realtime Replication**: Realtime events enabled on `attendance_records`, `members`, `invoices`, and `lockers` for live updates.
- **Idempotency**: All seed records use `ON CONFLICT DO UPDATE / DO NOTHING` so the script can be safely re-run without errors.
