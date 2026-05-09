import { useState, useEffect, useCallback } from 'react';
import { Menu } from 'lucide-react';
import type { Page, DeletionRule, ApprovalItem, ActivityEntry, ScanResult, DeletedEmailItem, LMStudioModel } from './types';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import EmailScan from './components/EmailScan';
import RulesManager from './components/RulesManager';
import ApprovalQueue from './components/ApprovalQueue';
import ActivityLog from './components/ActivityLog';
import Settings from './components/Settings';
import DeletedEmails from './components/DeletedEmails';
import WelcomeScreen from "./components/WelcomeScreen";
import { getTrashCount } from './services/gmail';

const STORAGE_KEYS = {
  gmailClientId: 'mailsweep_gmail_client_id',
  lmStudioUrl: 'mailsweep_lmstudio_url',
  selectedModelId: 'mailsweep_selected_model_id',
  gmailToken: 'mailsweep_gmail_token',
  rules: 'mailsweep_rules',
  approvalQueue: 'mailsweep_approval_queue',
  activityLog: 'mailsweep_activity_log',
  totalScanned: 'mailsweep_total_scanned',
  totalDeleted: 'mailsweep_total_deleted',
  confidenceThreshold: 'mailsweep_confidence_threshold',
  dryRun: 'mailsweep_dry_run',
  deletedEmails: 'mailsweep_deleted_emails',
};

function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function saveToStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
}

export default function App() {
  /* Navigation */
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  /* Connections */
  const [gmailConnected, setGmailConnected] = useState(() => loadFromStorage(STORAGE_KEYS.gmailToken, null) !== null);
  const [lmStudioConnected, setLmStudioConnected] = useState(false);
  const [availableModels, setAvailableModels] = useState<LMStudioModel[]>([]);
  const [selectedModelId, setSelectedModelId] = useState(() => loadFromStorage(STORAGE_KEYS.selectedModelId, ''));
  const [gmailClientId, setGmailClientId] = useState(() => loadFromStorage(STORAGE_KEYS.gmailClientId, ''));
  const [lmStudioUrl, setLmStudioUrl] = useState(() => loadFromStorage(STORAGE_KEYS.lmStudioUrl, 'http://localhost:1234'));

  /* Data */
  const [rules, setRules] = useState<DeletionRule[]>(() => loadFromStorage(STORAGE_KEYS.rules, []));
  const [approvalQueue, setApprovalQueue] = useState<ApprovalItem[]>(() => loadFromStorage(STORAGE_KEYS.approvalQueue, []));
  const [activityLog, setActivityLog] = useState<ActivityEntry[]>(() => loadFromStorage(STORAGE_KEYS.activityLog, []));
  const [totalScanned, setTotalScanned] = useState(() => loadFromStorage(STORAGE_KEYS.totalScanned, 0));
  const [totalDeleted, setTotalDeleted] = useState(() => loadFromStorage(STORAGE_KEYS.totalDeleted, 0));
  const [totalEmails, setTotalEmails] = useState<number | null>(null);
  const [actualTrashCount, setActualTrashCount] = useState<number | null>(null);
  const [deletedEmails, setDeletedEmails] = useState<DeletedEmailItem[]>(() => loadFromStorage(STORAGE_KEYS.deletedEmails, []));
  const [scanStatus, setScanStatus] = useState<{ isRunning: boolean; etaMs: number | null }>({ isRunning: false, etaMs: null });

  /* Scan settings */
  const [confidenceThreshold, setConfidenceThreshold] = useState(() => loadFromStorage(STORAGE_KEYS.confidenceThreshold, 80));
  const [dryRun, setDryRun] = useState(() => loadFromStorage(STORAGE_KEYS.dryRun, false));

  /* Persist */
  useEffect(() => { saveToStorage(STORAGE_KEYS.gmailClientId, gmailClientId); }, [gmailClientId]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.lmStudioUrl, lmStudioUrl); }, [lmStudioUrl]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.selectedModelId, selectedModelId); }, [selectedModelId]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.rules, rules); }, [rules]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.approvalQueue, approvalQueue); }, [approvalQueue]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.activityLog, activityLog); }, [activityLog]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.totalScanned, totalScanned); }, [totalScanned]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.totalDeleted, totalDeleted); }, [totalDeleted]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.confidenceThreshold, confidenceThreshold); }, [confidenceThreshold]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.dryRun, dryRun); }, [dryRun]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.deletedEmails, deletedEmails); }, [deletedEmails]);

  /* Gmail auto-init */
  useEffect(() => {
    if (gmailClientId && gmailClientId.trim() !== '') {
      import('./services/gmail').then(({ initializeGmailClient, setAccessToken, getEmailProfile }) => {
        initializeGmailClient(gmailClientId).then(async () => {
          const savedToken = loadFromStorage(STORAGE_KEYS.gmailToken, '');
          if (savedToken) {
            setAccessToken(savedToken);
            try {
              const profile = await getEmailProfile();
              setTotalEmails(profile.messagesTotal);
              setGmailConnected(true);
              getTrashCount().then(c => setActualTrashCount(c));
            } catch (err) {
              console.warn('Stored Gmail token is invalid or expired');
              setGmailConnected(false);
              localStorage.removeItem(STORAGE_KEYS.gmailToken);
            }
          }
        }).catch(err => {
          console.error('Failed to init Gmail client for ID:', gmailClientId, err);
        });
      });
    }
  }, [gmailClientId]);

  /* LM Studio auto-connect */
  useEffect(() => {
    if (lmStudioUrl) {
      import('./services/lmstudio').then(({ testConnection }) => {
        // Debounce slightly to ensure proxy is ready
        const timer = setTimeout(() => {
          testConnection(lmStudioUrl).then(result => {
            if (result.connected) {
              setLmStudioConnected(true);
              setAvailableModels(result.models);
              if (!selectedModelId && result.models.length > 0) {
                setSelectedModelId(result.models[0].id);
              }
            }
          }).catch(() => {
            setLmStudioConnected(false);
          });
        }, 1000);
        return () => clearTimeout(timer);
      });
    }
  }, [lmStudioUrl]);

  /* Helpers */
  const addActivity = useCallback((entry: ActivityEntry) => {
    setActivityLog(prev => [entry, ...prev].slice(0, 200));
  }, []);

  const handleNavigate = useCallback((page: Page) => {
    setCurrentPage(page);
    // Only auto-close sidebar on mobile/tablet (below lg breakpoint)
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  }, []);

  /* Rules */
  const handleAddRule = useCallback((rule: DeletionRule) => {
    setRules(prev => [...prev, rule]);
    addActivity({
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      action: 'New rule created',
      details: `${rule.action}: ${rule.type}="${rule.pattern}"`,
      type: 'rule_created',
    });
  }, [addActivity]);

  const handleRulesCreated = useCallback((newRules: DeletionRule[]) => {
    setRules(prev => [...prev, ...newRules]);
  }, []);

  const handleRemoveRule = useCallback((id: string) => {
    setRules(prev => prev.filter(r => r.id !== id));
  }, []);

  const handleToggleRule = useCallback((id: string) => {
    setRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
  }, []);

  /* Approval queue */
  const handleApprovalItems = useCallback((items: ApprovalItem[]) => {
    setApprovalQueue(prev => [...prev, ...items]);
  }, []);

  const handleApprove = useCallback((id: string) => {
    const item = approvalQueue.find(i => i.id === id);
    if (item) {
      setDeletedEmails(prev => [{ id: crypto.randomUUID(), email: item.email, deletedAt: new Date().toISOString() }, ...prev]);
    }
    setApprovalQueue(prev => prev.filter(i => i.id !== id));
    setTotalDeleted(prev => prev + 1);
    addActivity({
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      action: 'Email deleted (approved)',
      details: 'User approved deletion from queue',
      type: 'approve',
    });
  }, [addActivity, approvalQueue]);

  const handleReject = useCallback((id: string) => {
    setApprovalQueue(prev => prev.filter(item => item.id !== id));
    addActivity({
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      action: 'Email kept (rejected)',
      details: 'User rejected deletion from queue',
      type: 'reject',
    });
  }, [addActivity]);

  const handleApproveAll = useCallback(async () => {
    const count = approvalQueue.length;
    setDeletedEmails(prev => [
      ...approvalQueue.map(item => ({ id: crypto.randomUUID(), email: item.email, deletedAt: new Date().toISOString() })),
      ...prev
    ]);
    setApprovalQueue([]);
    setTotalDeleted(prev => prev + count);
    addActivity({
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      action: `Bulk approved ${count} email${count !== 1 ? 's' : ''}`,
      details: 'All pending emails deleted',
      type: 'approve',
    });
  }, [approvalQueue, addActivity]);

  const handleRejectAll = useCallback(() => {
    const count = approvalQueue.length;
    setApprovalQueue([]);
    addActivity({
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      action: `Bulk rejected ${count} email${count !== 1 ? 's' : ''}`,
      details: 'All pending emails kept',
      type: 'reject',
    });
  }, [approvalQueue.length, addActivity]);

  /* Scan */
  const handleScanComplete = useCallback((result: ScanResult) => {
    setTotalScanned(prev => prev + result.totalScanned);
    setTotalDeleted(prev => prev + result.deleted);
    if (result.deletedEmailsList && result.deletedEmailsList.length > 0) {
      const newDeleted = result.deletedEmailsList.map(email => ({
        id: crypto.randomUUID(),
        email,
        deletedAt: new Date().toISOString(),
      }));
      setDeletedEmails(prev => [...newDeleted, ...prev]);
    }
    
    if (gmailConnected) {
      getTrashCount().then(c => setActualTrashCount(c));
    }
  }, [gmailConnected]);

  const handleRefreshData = useCallback(async () => {
    if (!gmailConnected) return;

    try {
      const { getEmailProfile, getTrashCount } = await import('./services/gmail');
      
      const [profile, trashCount] = await Promise.all([
        getEmailProfile(),
        getTrashCount()
      ]);

      if (profile?.messagesTotal) {
        setTotalEmails(profile.messagesTotal);
      }
      setActualTrashCount(trashCount);

      addActivity({
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        action: 'Manual Sync Complete',
        details: `Refreshed inbox (${profile?.messagesTotal || '...'} emails) and trash stats.`,
        type: 'info',
      });
    } catch (err) {
      console.error('Failed to refresh data:', err);
      addActivity({
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        action: 'Sync Failed',
        details: 'Could not connect to Gmail to refresh stats.',
        type: 'error',
      });
    }
  }, [gmailConnected, addActivity]);


  /* Connection handlers */
  const handleGmailConnected = useCallback(async (token: string, clientId: string) => {
    setGmailConnected(true);
    setGmailClientId(clientId);
    saveToStorage(STORAGE_KEYS.gmailToken, token);
    saveToStorage(STORAGE_KEYS.gmailClientId, clientId);
    try {
      const { getEmailProfile } = await import('./services/gmail');
      const profile = await getEmailProfile();
      setTotalEmails(profile.messagesTotal);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const handleUpdateClientId = useCallback((id: string) => { setGmailClientId(id); }, []);
  const handleUpdateLmStudioUrl = useCallback((url: string) => { setLmStudioUrl(url); }, []);
  const handleUpdateSelectedModel = useCallback((id: string) => { setSelectedModelId(id); }, []);
  const handleLmStudioConnected = useCallback((connected: boolean, models: LMStudioModel[]) => {
    setLmStudioConnected(connected);
    setAvailableModels(models);
    if (connected && models.length > 0 && !selectedModelId) {
      setSelectedModelId(models[0].id);
    }
  }, [selectedModelId]);

  const handleResetAll = useCallback(() => {
    setRules([]);
    setApprovalQueue([]);
    setActivityLog([]);
    setTotalScanned(0);
    setTotalDeleted(0);
    setGmailConnected(false);
    setLmStudioConnected(false);
    setConfidenceThreshold(80);
    setDryRun(false);
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
  }, []);

  const handleClearActivity = useCallback(() => { setActivityLog([]); }, []);

  /* Page router */
  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        if (!gmailConnected) {
          return <WelcomeScreen onStart={() => handleNavigate('settings')} />;
        }
        return (
          <Dashboard
            totalScanned={totalScanned}
            totalDeleted={totalDeleted}
            actualTrashCount={actualTrashCount}
            totalEmails={totalEmails}
            totalRules={rules.filter(r => r.enabled).length}
            pendingApprovals={approvalQueue.length}
            gmailConnected={gmailConnected}
            lmStudioConnected={lmStudioConnected}
            recentActivity={activityLog}
            rules={rules}
            approvalQueue={approvalQueue}
            scanStatus={scanStatus}
            onNavigate={handleNavigate}
            onRefresh={handleRefreshData}
          />
        );
      case 'rules':
        return (
          <RulesManager
            rules={rules}
            onAddRule={handleAddRule}
            onRemoveRule={handleRemoveRule}
            onToggleRule={handleToggleRule}
          />
        );
      case 'approval':
        return (
          <ApprovalQueue
            items={approvalQueue}
            gmailConnected={gmailConnected}
            onApprove={handleApprove}
            onReject={handleReject}
            onApproveAll={handleApproveAll}
            onRejectAll={handleRejectAll}
            onAddRule={handleAddRule}
          />
        );
      case 'activity':
        return (
          <ActivityLog
            entries={activityLog}
            onClear={handleClearActivity}
          />
        );
      case 'deleted':
        return (
          <DeletedEmails items={deletedEmails} />
        );
      case 'settings':
        return (
          <Settings
            gmailClientId={gmailClientId}
            lmStudioUrl={lmStudioUrl}
            gmailConnected={gmailConnected}
            lmStudioConnected={lmStudioConnected}
            availableModels={availableModels}
            selectedModelId={selectedModelId}
            onUpdateClientId={handleUpdateClientId}
            onUpdateLmStudioUrl={handleUpdateLmStudioUrl}
            onUpdateSelectedModel={handleUpdateSelectedModel}
            onGmailConnected={handleGmailConnected}
            onLmStudioConnected={handleLmStudioConnected}
            onActivity={addActivity}
            onResetAll={handleResetAll}
            onNavigate={setCurrentPage}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {gmailConnected && (
        <Sidebar
          currentPage={currentPage}
          onNavigate={handleNavigate}
          gmailConnected={gmailConnected}
          lmStudioConnected={lmStudioConnected}
          pendingApprovals={approvalQueue.length}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
      )}

      <main className="flex-1 min-w-0 flex flex-col">
        {/* Mobile header bar */}
        {gmailConnected && (
          <div className="lg:hidden sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 py-3 flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-1.5 -ml-1.5 rounded-lg hover:bg-slate-100 active:bg-slate-200 transition-colors focus-ring"
              aria-label="Open navigation menu"
            >
              <Menu size={22} className="text-slate-700" />
            </button>
            <span className="font-bold text-slate-900 tracking-tight">MailSweep AI</span>
            {approvalQueue.length > 0 && (
              <span className="ml-auto bg-amber-500 text-white text-xs font-bold px-2.5 py-0.5 rounded-full">
                {approvalQueue.length} pending
              </span>
            )}
          </div>
        )}

        <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-auto">
          <div className="max-w-6xl mx-auto">
            <div style={{ display: currentPage === 'scan' ? 'block' : 'none' }}>
              <EmailScan
                gmailConnected={gmailConnected}
                lmStudioConnected={lmStudioConnected}
                lmStudioUrl={lmStudioUrl}
                rules={rules}
                confidenceThreshold={confidenceThreshold}
                dryRun={dryRun}
                selectedModelId={selectedModelId}
                totalEmails={totalEmails}
                onConfidenceThresholdChange={setConfidenceThreshold}
                onDryRunChange={setDryRun}
                onRulesCreated={handleRulesCreated}
                onApprovalItems={handleApprovalItems}
                onActivity={addActivity}
                onScanComplete={handleScanComplete}
                onScanStatusChange={setScanStatus}
              />
            </div>
            {currentPage !== 'scan' && renderPage()}
          </div>
        </div>
      </main>
    </div>
  );
}
