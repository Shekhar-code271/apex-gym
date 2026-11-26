# ⚡ APEX GYM OS — Enterprise Gym & Club Management System

**Live Web Application:** [http://localhost:5173/](http://localhost:5173/)  
**Directory:** `d:\Working Projects\apex-gym`  
**Database:** PostgreSQL on [Supabase](https://supabase.com/) (See [Supabase Setup Guide](./supabase/README.md))

A fully functional, high-performance, responsive gym management web application built with **React 19, TypeScript, Vite, Tailwind CSS, and Lucide Icons**. It includes full cloud database synchronization with **Supabase**, Row Level Security (RLS), real-time turnstile event broadcasting, and fallback local state persistence.

---

## 🌟 Key Feature Matrix & Implementation

### 1. Core Layout & Navigation (UI/UX)
- **Persistent Left Sidebar:** Collapsible vertical menu with smooth transition, quick collapse/expand toggle, brand flame icon, dynamic badges (Pending Invoices, Expiring Members, Active Leads), and sub-menus for:
  - **Dashboard Overview**
  - **Live Attendance** (Real-time beacon)
  - **Members** (Directory, Expiring Soon, Pending Dues)
  - **Finance & Invoicing** (Manage Invoices, P&L Summary & Staff Split, Monthly Breakdown Cards, Category Revenue Matrix)
  - **Operations** (Workout & Diet Plans, Locker Management, Inquiry & Lead CRM, POS Store, WhatsApp Campaigns)
  - **HR & Trainers** (Staff Directory, Shifts, Commission tracking)
  - **Settings & APIs** (Hardware Sync, WhatsApp Cloud API, Payment Gateways, RBAC Matrix)

### 2. Global Top Bar
- **Quick Search Bar:** Live instantaneous keyword search ("Search by Name or Number") with pop-up dropdown matching member names, phone numbers, unique member IDs (e.g. `APX-1001`), and biometric IDs (e.g. `BIO-8801`). Includes one-click quick punch-in right from the search preview.
- **Branch / Center Switcher:** Seamless switching between:
  - *ABC Fitness Center (Downtown Main)*
  - *ABC Fitness Club (Westside Plaza)*
  - *ABC Fitness Arena (North Metro)*
- **Quick-Action Toolbar:**
  - WhatsApp Alerts drawer button with dues counter
  - Notifications bell with live urgency badge
  - Quick Add (+) menu: Register Member, Desk Punch-in, Create Invoice, POS Retail Sale
- **Role Switcher & Profile Dropdown:** Interactive one-click role switching between **Super Admin**, **Front Desk**, and **Trainer** to test RBAC live!

### 3. Member Management
- Complete member profiles with avatar photos, phone, email, address, gender, activity group (**Gym, Yoga, Swimming, Zumba, CrossFit**), join dates, and unique **Biometric & Member IDs**.
- **Data Table Standards:** Server-style pagination (10/25/50 per page), keyword search, status filter, activity filter, date-range filters (From – To), and bidirectional column sorting.
- **Bulk Actions:** Multi-select checkboxes to bulk mark Active, Expiring, or Delete selected members.
- **CSV / Excel Export:** One-click download of all filtered member records formatted with comma separation and headers.
- **Member 360 Detail Drawer:** Multi-tab view (Overview & Bio, Invoices History, Attendance Log, Assigned Locker, and one-click Dues Clearance).

### 4. Live Attendance & Entry Desk
- **Real-Time Check-In Feed:** Displays avatar, name, member ID, biometric ID, activity group, and timestamp.
- **Live Stream Toggle:** Auto-simulation mode periodically generates realistic punches so the desk feels alive.
- **Manual Punch-In Console:** Accepts phone number, member ID, or biometric card ID.
- **Instant Intercept Alert Banners:**
  - 🟢 **Entry Granted:** Green glow, confetti celebration, welcome message.
  - 🟡 **Expiring Soon Alert:** Amber warning if plan expires within 5 days.
  - 🔴 **ACCESS RESTRICTED (Expired):** Flashing red siren banner indicating exact expiry date to prevent unauthorized entry.
  - 🟣 **Pending Dues Alert:** Immediate notification of unpaid balance with one-click WhatsApp payment notice.
- **Hardware Sync Status:** Shows connected IP `192.168.1.185:4370` (ZKTeco SilkID Pro) with live **Ping Device** test button.

### 5. Billing & Invoice Management (Manage Invoices)
- **Approval Workflow Tabs:** Separate tabs with live count badges:
  - **Pending For Approval** (Awaiting supervisor sign-off)
  - **Approved** (Completed transactions)
  - **Discontinued** (Voided / cancelled billing records)
- **Financial Columns Tracked:** Invoice ID, Date, Member Name, Contact, Category (Membership / Store / PT / Registration), Package Description, Base Price, Discount, Past Credit, Receivable Amount, Received Amount, Remaining Balance, and Status.
- **Quick Actions Per Row:**
  - 📱 **Direct WhatsApp Receipt Sharing:** Generates an itemized `wa.me` message with full breakdown.
  - 🖨️ **Printable / Downloadable Tax Invoice:** Branded receipt with gym logo, tax/GST registration, invoice table, discount deduction, and authorized signature stamp.
  - ✅ **Approve / Discontinue Buttons:** Instant workflow transition.

### 6. Yearly Totals & Category Revenue Matrix
- **Top Summary Cards:** Annual **Total Collection**, **Total Expense**, **Total Remaining Dues**, and **Net Profit / Loss** with a dynamic **Staff / Trainer attribution filter dropdown**.
- **Monthly Breakdown Grid:** 12 individual cards (Jan through Dec 2026) showing Collection, Expense, Remaining Dues, Net Profit, and **Performance Ranking badges (#1 Top, #2, #3, etc.)**.
- **Category Revenue Matrix:** Month-by-month table breaking down revenue across:
  - New Membership (Basic & PT)
  - Renewed Membership (Basic & PT)
  - Upgraded Membership (Basic & PT)
  - POS Store Sales
  - Registration Fees
  - Monthly Totals & Grand Annual Row with CSV Export.

### 7. Operations & Engagement
- **Locker Management:** Interactive 24-locker visual grid across Floor 1 & Floor 2. Track Available, Occupied, Expiring Soon, and Maintenance lockers. Assign member with digital PIN or release.
- **Inquiry & Lead CRM:** 5-stage Kanban pipeline (*New Lead, Trial Scheduled, Follow-up, Converted, Lost*) with direct WhatsApp trial follow-up links.
- **Workout & Diet Plans:** Hypertrophy & functional workout splits with exercise sets/reps/rest tables, plus nutrition blueprints with daily calorie & macro targets (Protein, Carbs, Fats).
- **POS Retail Store:** Supplement catalog (Whey, Creatine, BCAAs, Gym Apparel, Shaker Bottles, Drinks) with real-time stock deduction, cart register, and instant invoice checkout.
- **Automated Social / WhatsApp Campaigns:** 7-Day Renewal notices, Due Payment reminders, Birthday treats, and 14-day Inactivity nudges with dynamic placeholder tags (`{memberName}`, `{duesAmount}`, etc.).

### 8. Role-Based Access Control (RBAC) & Integrations
- **Role Permissions:**
  - **Super Admin:** Unrestricted access to P&L, Revenue Matrix, staff salaries, and approval overrides.
  - **Front Desk:** Access to live attendance desk, walk-in inquiries, member directory, and basic billing.
  - **Trainer:** Access restricted to assigned client roster and workout/diet programs.
- **Hardware & API Gateways:**
  - Biometric TCP/IP terminal simulation (`192.168.1.185:4370`).
  - WhatsApp Cloud API configuration with automated receipt dispatch triggers.
  - Stripe & Razorpay sandbox checkout simulator with webhook listener.

---

## 🚀 Running the Project

```bash
cd "d:\Working Projects\apex-gym"
npm run dev -- --host
```

Open [http://localhost:5173/](http://localhost:5173/) in any modern web browser.
