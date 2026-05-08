import {
  LayoutDashboard, ScanSearch, Shield, CheckSquare, Activity, Settings,
  Mail, Cpu, Wifi, WifiOff, Trash2, X
} from 'lucide-react';
import type { Page } from '../types';

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  gmailConnected: boolean;
  lmStudioConnected: boolean;
  pendingApprovals: number;
  isOpen: boolean;
  onClose: () => void;
}

const navItems: { page: Page; label: string; icon: React.ReactNode }[] = [
  { page: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
  { page: 'scan', label: 'Email Scan', icon: <ScanSearch size={20} /> },
  { page: 'rules', label: 'Rules', icon: <Shield size={20} /> },
  { page: 'approval', label: 'Approval Queue', icon: <CheckSquare size={20} /> },
  { page: 'activity', label: 'Activity Log', icon: <Activity size={20} /> },
  { page: 'deleted', label: 'Deleted Emails', icon: <Trash2 size={20} /> },
  { page: 'settings', label: 'Settings', icon: <Settings size={20} /> },
];

export default function Sidebar({
  currentPage, onNavigate, gmailConnected, lmStudioConnected, pendingApprovals, isOpen, onClose
}: SidebarProps) {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`
          flex flex-col bg-slate-900 text-white h-screen transition-transform duration-300 ease-in-out
          fixed inset-y-0 left-0 z-50 w-72 ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:static lg:w-64 lg:!translate-x-0 lg:opacity-100
        `}
        role="navigation"
        aria-label="Main navigation"
      >
        {/* Branding */}
        <div className="p-6 border-b border-slate-800/50 relative">
          <div className="flex items-center gap-4">
            <div className="group relative w-12 h-12 shrink-0">
              <div className="absolute inset-0 bg-indigo-500 rounded-2xl blur-lg opacity-40 group-hover:opacity-60 transition-opacity" />
              <div className="relative w-full h-full bg-gradient-to-br from-indigo-500 to-violet-600 rounded-2xl flex items-center justify-center shadow-2xl ring-1 ring-white/20">
                <Trash2 size={24} className="text-white" />
              </div>
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-black tracking-tight text-white leading-none">MailSweep</h1>
              <div className="flex items-center gap-1.5 mt-1.5">
                <div className="w-1 h-1 rounded-full bg-indigo-400 animate-pulse" />
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">NextGen AI</p>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors focus-ring"
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        {/* Nav links */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Page navigation">
          {navItems.map(({ page, label, icon }) => {
            const isActive = currentPage === page;
            return (
              <button
                key={page}
                onClick={() => onNavigate(page)}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium
                  transition-all duration-200 focus-ring
                  ${isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'}
                `}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className={isActive ? 'text-white' : 'text-slate-400'}>{icon}</span>
                <span>{label}</span>
                {page === 'approval' && pendingApprovals > 0 && (
                  <span className="ml-auto bg-amber-400 text-slate-900 text-xs font-bold px-2 py-0.5 rounded-full leading-none">
                    {pendingApprovals}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Connection indicators */}
        <div className="p-4 border-t border-slate-700/50 space-y-2.5">
          <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Connections</p>
          <div className="flex items-center gap-2.5 text-sm">
            {gmailConnected
              ? <Wifi size={14} className="text-emerald-400 shrink-0" />
              : <WifiOff size={14} className="text-red-400 shrink-0" />}
            <Mail size={14} className="text-slate-500 shrink-0" />
            <span className={`truncate ${gmailConnected ? 'text-emerald-400' : 'text-red-400'}`}>
              Gmail {gmailConnected ? 'Connected' : 'Offline'}
            </span>
          </div>
          <div className="flex items-center gap-2.5 text-sm">
            {lmStudioConnected
              ? <Wifi size={14} className="text-emerald-400 shrink-0" />
              : <WifiOff size={14} className="text-red-400 shrink-0" />}
            <Cpu size={14} className="text-slate-500 shrink-0" />
            <span className={`truncate ${lmStudioConnected ? 'text-emerald-400' : 'text-red-400'}`}>
              LM Studio {lmStudioConnected ? 'Connected' : 'Offline'}
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
