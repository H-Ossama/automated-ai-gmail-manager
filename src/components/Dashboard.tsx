import { Mail, Trash2, ShieldCheck, HelpCircle, ArrowRight, Zap, AlertTriangle, RefreshCw, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import type { Page, ActivityEntry, DeletionRule, ApprovalItem } from '../types';

interface DashboardProps {
  totalScanned: number;
  totalDeleted: number;
  actualTrashCount?: number | null;
  totalEmails: number | null;
  totalRules: number;
  pendingApprovals: number;
  gmailConnected: boolean;
  lmStudioConnected: boolean;
  recentActivity: ActivityEntry[];
  rules: DeletionRule[];
  approvalQueue: ApprovalItem[];
  scanStatus?: { isRunning: boolean; etaMs: number | null };
  onNavigate: (page: Page) => void;
  onRefresh: () => Promise<void>;
}

export default function Dashboard({
  totalScanned,
  totalDeleted,
  actualTrashCount,
  totalEmails,
  totalRules,
  pendingApprovals,
  gmailConnected,
  lmStudioConnected,
  recentActivity,
  rules,
  approvalQueue,
  scanStatus,
  onNavigate,
  onRefresh,
}: DashboardProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await onRefresh();
    setTimeout(() => setIsRefreshing(false), 500); // Small delay for visual feedback
  };

  const readyToScan = gmailConnected && lmStudioConnected;
  const deleteRules = rules.filter(r => r.action === 'DELETE' && r.enabled).length;
  const keepRules = rules.filter(r => r.action === 'KEEP' && r.enabled).length;

  return (
    <div className="min-h-[calc(100vh-2rem)] flex flex-col bg-slate-50">
      {/* Top nav bar */}
      <header className="flex items-center justify-between px-8 py-5 border-b border-slate-200 bg-white">
        <div className="flex items-center gap-3">
          <img src="/icon.png" alt="MailSweep" className="w-9 h-9 object-cover rounded-xl" />
          <span className="text-base font-semibold text-slate-900 tracking-tight">MailSweep</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-500 font-medium">Dashboard</span>
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <RefreshCw size={18} className={isRefreshing ? 'animate-spin' : ''} />
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 px-6 py-10 overflow-auto">
        <div className="w-full max-w-5xl mx-auto space-y-10">
          {/* Section label */}
          <div className="flex items-center gap-2">
            <div className="w-5 h-px bg-slate-300" />
            <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">Dashboard</span>
          </div>

          {/* Headline */}
          <div>
            <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 tracking-tight leading-tight mb-3">
              System Overview
            </h2>
            <p className="text-base text-slate-500 leading-relaxed max-w-xl">
              Monitor your AI-powered email automation and manage your inbox cleaning process.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {gmailConnected && (
              <button
                onClick={handleRefresh}
                disabled={isRefreshing}
                className={`group flex items-center gap-2 px-5 py-3 bg-white border border-slate-200 text-slate-700 rounded-2xl text-sm font-bold hover:border-indigo-200 hover:text-indigo-600 transition-all shadow-sm hover:shadow-md disabled:opacity-50 ${isRefreshing ? 'opacity-75' : ''}`}
              >
                <RefreshCw size={18} className={`${isRefreshing ? 'animate-spin' : ''} group-hover:rotate-180 transition-transform duration-500`} />
                {isRefreshing ? 'Syncing...' : 'Synchronize'}
              </button>
)}
          </div>

          {/* Scan Status Banner */}
          {scanStatus?.isRunning && (
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 flex items-start gap-4">
              <Zap className="text-blue-500 shrink-0 mt-0.5" size={24} />
              <div className="flex-1">
                <h3 className="font-semibold text-blue-800">Auto-Pilot is Active</h3>
                <p className="text-blue-700 text-sm mt-1">
                  Currently processing emails in the background. 
                  {scanStatus.etaMs !== null && scanStatus.etaMs >= 0 ? ` ETA: ${formatEta(scanStatus.etaMs)}` : ' ETA: Calculating...'}
                </p>
              </div>
              <button
                onClick={() => onNavigate('scan')}
                className="text-sm font-medium text-blue-800 hover:text-blue-900 flex items-center gap-1 shrink-0"
            >
              View Progress <ArrowRight size={14} />
              </button>
            </div>
          )}

          {/* Connection Warning */}
          {!readyToScan && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-4">
              <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={24} />
              <div className="flex-1">
                <h3 className="font-semibold text-amber-800">Setup Required</h3>
                <p className="text-amber-700 text-sm mt-1">
                  {!gmailConnected && !lmStudioConnected && 'Connect both Gmail and LM Studio to start cleaning your inbox.'}
                  {!gmailConnected && lmStudioConnected && 'Connect your Gmail account to start scanning emails.'}
                  {gmailConnected && !lmStudioConnected && 'Connect to LM Studio to enable AI-powered email analysis.'}
                </p>
                <button
                  onClick={() => onNavigate('settings')}
                  className="mt-3 text-sm font-medium text-amber-800 hover:text-amber-900 flex items-center gap-1"
                >
                  Go to Settings <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          icon={<Mail className="text-purple-500" size={24} />}
          label="Total Emails"
          value={totalEmails ?? 0}
          color="purple"
          subtitle={totalEmails === null ? 'Connect Gmail to view' : 'In your account'}
        />
        <StatCard
          icon={<Mail className="text-blue-500" size={24} />}
          label="Emails Scanned"
          value={totalScanned}
          color="blue"
        />
        <StatCard
          icon={<Trash2 className="text-red-500" size={24} />}
          label="Emails In Trash"
          value={actualTrashCount ?? totalDeleted}
          color="red"
          subtitle={`By App: ${totalDeleted}`}
        />
        <StatCard
          icon={<ShieldCheck className="text-green-500" size={24} />}
          label="Active Rules"
          value={totalRules}
          color="green"
          subtitle={`${deleteRules} delete · ${keepRules} keep`}
        />
        <StatCard
          icon={<HelpCircle className="text-amber-500" size={24} />}
          label="Pending Review"
          value={pendingApprovals}
          color="amber"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <ActionButton
              icon={<Zap size={18} />}
              label="Start Email Scan"
              description="Scan your inbox with AI analysis"
              onClick={() => onNavigate('scan')}
              disabled={!readyToScan}
              primary
            />
            <ActionButton
              icon={<ShieldCheck size={18} />}
              label="Manage Rules"
              description="View and edit deletion rules"
              onClick={() => onNavigate('rules')}
            />
            {pendingApprovals > 0 && (
              <ActionButton
                icon={<HelpCircle size={18} />}
                label={`Review ${pendingApprovals} Pending Email${pendingApprovals > 1 ? 's' : ''}`}
                description="Approve or reject uncertain deletions"
                onClick={() => onNavigate('approval')}
                primary
              />
            )}
            <ActionButton
              icon={<ExternalLink size={18} className="text-red-500" />}
              label="View Trash in Gmail"
              description={`Manage your ${actualTrashCount ?? '...'} trashed items`}
              onClick={() => window.open('https://mail.google.com/mail/u/0/#trash', '_blank')}
              disabled={!gmailConnected}
            />
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-900">Recent Activity</h3>
            {recentActivity.length > 0 && (
              <button
                onClick={() => onNavigate('activity')}
                className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
              >
                View All
              </button>
            )}
          </div>
          {recentActivity.length === 0 ? (
            <p className="text-slate-400 text-sm py-8 text-center">No activity yet. Start scanning to see results.</p>
          ) : (
            <div className="space-y-3">
              {recentActivity.slice(0, 5).map((entry) => (
                <ActivityItem key={entry.id} entry={entry} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Approval Queue Preview */}
      {approvalQueue.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-900">Awaiting Your Review</h3>
            <button
              onClick={() => onNavigate('approval')}
              className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
            >
              Review All <ArrowRight size={14} />
            </button>
          </div>
          <div className="space-y-2">
            {approvalQueue.slice(0, 3).map((item) => (
              <div key={item.id} className="flex items-center gap-3 p-3 bg-amber-50 rounded-xl">
                <HelpCircle size={18} className="text-amber-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{item.email.subject || '(No Subject)'}</p>
                  <p className="text-xs text-slate-500 truncate">From: {item.email.from}</p>
                </div>
                <span className="text-xs text-amber-600 font-medium bg-amber-100 px-2 py-1 rounded-lg">
                  {item.confidence}% confidence
                </span>
              </div>
            ))}
            {approvalQueue.length > 3 && (
              <p className="text-sm text-slate-400 text-center pt-2">
                + {approvalQueue.length - 3} more items
              </p>
            )}
          </div>
        </div>
      )}

      {/* Inbox Health Section */}
      <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl border border-slate-200 p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Inbox Health</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <HealthMetric
            label="Automation Rate"
            value={totalScanned > 0 ? ((totalDeleted / totalScanned) * 100).toFixed(1) : '0'}
            unit="%"
            status={totalScanned > 0 ? (totalDeleted / totalScanned > 0.3 ? 'high' : 'normal') : 'idle'}
            description="Emails cleaned by rules"
          />
          <HealthMetric
            label="Rules Coverage"
            value={rules.length}
            unit={rules.length === 1 ? 'rule' : 'rules'}
            status={rules.length > 5 ? 'excellent' : rules.length > 0 ? 'good' : 'warning'}
            description="Active automation rules"
          />
          <HealthMetric
            label="Inbox Efficiency"
            value={readyToScan ? '100' : '50'}
            unit="%"
            status={readyToScan ? 'ready' : 'warning'}
            description={readyToScan ? 'System ready' : 'Setup incomplete'}
          />
        </div>
      </div>

      {/* Tips & Suggestions */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Tips & Best Practices</h3>
        <div className="space-y-3">
          {!readyToScan && (
            <TipCard
              icon={<AlertTriangle className="text-amber-500" size={18} />}
              title="Complete Your Setup"
              description="Connect both Gmail and LM Studio to unlock the full power of MailSweep AI"
              action="Go to Settings"
              onClick={() => onNavigate('settings')}
            />
          )}
          {readyToScan && totalScanned === 0 && (
            <TipCard
              icon={<Zap className="text-blue-500" size={18} />}
              title="Ready to Clean?"
              description="You've successfully set up MailSweep. Start your first email scan to see it in action."
              action="Start Scanning"
              onClick={() => onNavigate('scan')}
              primary
            />
          )}
          <TipCard
            icon={<ShieldCheck className="text-green-500" size={18} />}
            title="Enable AI Learning"
            description="The more you scan, the better MailSweep gets at understanding your preferences."
          />
          <TipCard
            icon={<Mail className="text-purple-500" size={18} />}
            title="Use Dry Run First"
            description="Test your rules with dry run mode enabled before letting MailSweep delete emails."
          />
        </div>
      </div>

      {/* Help & Resources */}
          <div className="bg-indigo-50 rounded-2xl border border-indigo-200 p-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center shrink-0">
                <HelpCircle className="text-indigo-600" size={22} />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-indigo-900 mb-2">Need Help?</h3>
                <p className="text-indigo-700 text-sm mb-4">
                  Learn how to get the most out of MailSweep with our documentation and guides.
                </p>
                <a
                  href="https://github.com/H-Ossama/automated-ai-gmail-manager"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium text-sm"
                >
                  View Documentation <ExternalLink size={14} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function formatEta(ms: number) {
  if (ms < 0) return 'Calculating...';
  const totalSeconds = Math.floor(ms / 1000);
  const m = Math.floor(totalSeconds / 60);
  const h = Math.floor(m / 60);
  if (h > 0) return `~${h}h ${m % 60}m`;
  if (m > 0) return `~${m}m`;
  return `~${totalSeconds}s`;
}

function StatCard({ icon, label, value, color, subtitle }: {
  icon: React.ReactNode; label: string; value: number; color: string; subtitle?: string;
}) {
  const bgColors: Record<string, string> = {
    blue: 'bg-blue-50', red: 'bg-red-50', green: 'bg-green-50', amber: 'bg-amber-50', purple: 'bg-purple-50',
  };
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 ${bgColors[color]} rounded-xl flex items-center justify-center`}>
          {icon}
        </div>
        <span className="text-sm text-slate-500">{label}</span>
      </div>
      <p className="text-3xl font-bold text-slate-900">{value.toLocaleString()}</p>
      {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
    </div>
  );
}

function ActionButton({ icon, label, description, onClick, disabled, primary }: {
  icon: React.ReactNode; label: string; description: string;
  onClick: () => void; disabled?: boolean; primary?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full flex items-center gap-3 p-4 rounded-xl border transition-all ${
        disabled
          ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
          : primary
            ? 'bg-indigo-50 border-indigo-200 hover:bg-indigo-100 text-indigo-900'
            : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
      }`}
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
        disabled ? 'bg-slate-200' : primary ? 'bg-indigo-100' : 'bg-white'
      }`}>
        {icon}
      </div>
      <div className="text-left">
        <p className="font-medium text-sm">{label}</p>
        <p className="text-xs opacity-60">{description}</p>
      </div>
      <ArrowRight size={16} className="ml-auto opacity-40" />
    </button>
  );
}

function ActivityItem({ entry }: { entry: ActivityEntry }) {
  const typeConfig: Record<string, { color: string; bg: string }> = {
    delete: { color: 'text-red-600', bg: 'bg-red-100' },
    rule_created: { color: 'text-green-600', bg: 'bg-green-100' },
    scan: { color: 'text-blue-600', bg: 'bg-blue-100' },
    connect: { color: 'text-purple-600', bg: 'bg-purple-100' },
    error: { color: 'text-red-600', bg: 'bg-red-100' },
    approve: { color: 'text-green-600', bg: 'bg-green-100' },
    reject: { color: 'text-slate-600', bg: 'bg-slate-100' },
    info: { color: 'text-blue-600', bg: 'bg-blue-100' },
  };
  const config = typeConfig[entry.type] || typeConfig.info;
  const time = new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="flex items-start gap-3">
      <div className={`w-2 h-2 rounded-full mt-2 ${config.bg}`} />
      <div className="flex-1 min-w-0">
        <p className="text-sm text-slate-700">{entry.action}</p>
        <p className="text-xs text-slate-400 truncate">{entry.details}</p>
      </div>
      <span className="text-xs text-slate-400 shrink-0">{time}</span>
    </div>
  );
}

function HealthMetric({ label, value, unit, status, description }: {
  label: string; value: string | number; unit: string; status: string; description: string;
}) {
  const statusColors: Record<string, string> = {
    excellent: 'bg-emerald-50 border-emerald-200',
    good: 'bg-green-50 border-green-200',
    normal: 'bg-blue-50 border-blue-200',
    high: 'bg-orange-50 border-orange-200',
    ready: 'bg-green-50 border-green-200',
    warning: 'bg-amber-50 border-amber-200',
    idle: 'bg-slate-50 border-slate-200',
  };
  return (
    <div className={`rounded-xl border p-4 ${statusColors[status] || statusColors.idle}`}>
      <p className="text-xs text-slate-500 font-medium uppercase tracking-wide mb-1">{label}</p>
      <p className="text-2xl font-bold text-slate-900">{value} <span className="text-sm">{unit}</span></p>
      <p className="text-xs text-slate-600 mt-2">{description}</p>
    </div>
  );
}

function TipCard({ icon, title, description, action, onClick, primary }: {
  icon: React.ReactNode; title: string; description: string;
  action?: string; onClick?: () => void; primary?: boolean;
}) {
  return (
    <div className={`p-4 rounded-xl border flex items-start gap-3 ${
      primary
        ? 'bg-indigo-50 border-indigo-200'
        : 'bg-slate-50 border-slate-200'
    }`}>
      <div className="shrink-0 mt-0.5">{icon}</div>
      <div className="flex-1">
        <h4 className="font-semibold text-slate-900 text-sm">{title}</h4>
        <p className="text-slate-600 text-sm mt-1">{description}</p>
        {action && onClick && (
          <button
            onClick={onClick}
            className={`mt-3 text-sm font-medium flex items-center gap-1 ${
              primary
                ? 'text-indigo-600 hover:text-indigo-700'
                : 'text-slate-600 hover:text-slate-700'
            }`}
          >
            {action} <ArrowRight size={14} />
</button>
        )}
      </div>
    </div>
  );
}
