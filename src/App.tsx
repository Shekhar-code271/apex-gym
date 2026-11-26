import React, { useState } from 'react';
import { GymProvider, useGym } from './context/GymContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { ToastContainer } from './components/common/ToastContainer';
import { QuickPunchModal } from './components/common/QuickPunchModal';
import { WhatsAppQuickModal } from './components/common/WhatsAppQuickModal';
import { DashboardOverview } from './components/dashboard/DashboardOverview';
import { MemberList } from './components/members/MemberList';
import { LiveAttendanceDesk } from './components/attendance/LiveAttendanceDesk';
import { ManageInvoices } from './components/finance/ManageInvoices';
import { TopSummaryCards } from './components/finance/TopSummaryCards';
import { MonthlyBreakdownGrid } from './components/finance/MonthlyBreakdownGrid';
import { CategoryRevenueMatrix } from './components/finance/CategoryRevenueMatrix';
import { LockersModule } from './components/operations/LockersModule';
import { LeadsModule } from './components/operations/LeadsModule';
import { WorkoutsDietModule } from './components/operations/WorkoutsDietModule';
import { POSStoreModule } from './components/operations/POSStoreModule';
import { SocialCampaignsModule } from './components/operations/SocialCampaignsModule';
import { StaffModule } from './components/hr/StaffModule';
import { IntegrationsModule } from './components/settings/IntegrationsModule';
import { TerminalLockScreen } from './components/security/TerminalLockScreen';
import { SecurityPinModal } from './components/security/SecurityPinModal';
import { AuditLogsModule } from './components/security/AuditLogsModule';
import { ShieldAlert } from 'lucide-react';

const MainLayout: React.FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { activeModule, activeSubModule, currentRole } = useGym();

  const renderActiveModule = () => {
    // Role-based Access Control (RBAC) Hard Guard
    if (currentRole === 'Trainer' && (activeModule === 'finance' || activeModule === 'settings' || activeModule === 'hr')) {
      return (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center max-w-lg mx-auto space-y-4 shadow-2xl animate-in zoom-in-95">
          <div className="w-16 h-16 rounded-3xl bg-rose-500/10 text-rose-400 mx-auto flex items-center justify-center border border-rose-500/20">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white">Elevated Access Restricted</h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Your active role is <strong className="text-emerald-400">Trainer</strong>. Financial reports, revenue matrix,
              HR payroll, and hardware settings require Super Admin or Front Desk credentials.
            </p>
          </div>
          <div className="pt-2 text-xs text-slate-500">
            Use the Role Switcher in the top bar to switch to <strong>Super Admin</strong>.
          </div>
        </div>
      );
    }

    switch (activeModule) {
      case 'dashboard':
        return <DashboardOverview />;

      case 'members':
        return <MemberList />;

      case 'attendance':
        return <LiveAttendanceDesk />;

      case 'finance':
        if (activeSubModule === 'summary') return <TopSummaryCards />;
        if (activeSubModule === 'monthly-breakdown') return <MonthlyBreakdownGrid />;
        if (activeSubModule === 'matrix') return <CategoryRevenueMatrix />;
        return <ManageInvoices />;

      case 'operations':
        if (activeSubModule === 'lockers') return <LockersModule />;
        if (activeSubModule === 'leads') return <LeadsModule />;
        if (activeSubModule === 'store') return <POSStoreModule />;
        if (activeSubModule === 'campaigns') return <SocialCampaignsModule />;
        return <WorkoutsDietModule />;

      case 'hr':
        return <StaffModule />;

      case 'settings':
        if (activeSubModule === 'audit') return <AuditLogsModule />;
        return <IntegrationsModule />;

      default:
        return <DashboardOverview />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden gym-bg-overlay text-slate-100 font-sans selection:bg-emerald-500 selection:text-white relative">
      {/* Gym Atmospheric Ambient Depth */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/30 via-transparent to-slate-950/60 pointer-events-none z-0" />

      {/* Persistent Left Sidebar */}
      <Sidebar collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} />

      {/* Main App Column */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative z-10">
        {/* Global Top Bar */}
        <TopBar />

        {/* Dynamic Scrollable Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {renderActiveModule()}
          </div>
        </main>
      </div>

      {/* Global Overlays & Modals */}
      <ToastContainer />
      <QuickPunchModal />
      <WhatsAppQuickModal />
      <TerminalLockScreen />
      <SecurityPinModal />
    </div>
  );
};

export function App() {
  return (
    <GymProvider>
      <MainLayout />
    </GymProvider>
  );
}

export default App;
