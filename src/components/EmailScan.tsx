import { useState, useEffect, useRef } from 'react';
import {
  Play, CheckCircle, HelpCircle, AlertTriangle, Trash2, Shield,
  Loader2, Eye, Radio, ShieldCheck, XCircle, ToggleLeft, ToggleRight,
  Terminal
} from 'lucide-react';
import type { EmailMessage, DeletionRule, ApprovalItem, ActivityEntry, AIAnalysisResponse, ScanResult } from '../types';
import { fetchEmails, batchTrashEmails } from '../services/gmail';
import { analyzeEmails } from '../services/lmstudio';
import CongratsModal from './CongratsModal';

interface EmailScanProps {
  gmailConnected: boolean;
  lmStudioConnected: boolean;
  lmStudioUrl: string;
  rules: DeletionRule[];
  confidenceThreshold: number;
  dryRun: boolean;
  onConfidenceThresholdChange: (v: number) => void;
  onDryRunChange: (v: boolean) => void;
  onRulesCreated: (rules: DeletionRule[]) => void;
  onApprovalItems: (items: ApprovalItem[]) => void;
  onActivity: (entry: ActivityEntry) => void;
  onScanComplete: (result: ScanResult) => void;
  selectedModelId?: string;
  totalEmails: number | null;
  onScanStatusChange?: (status: { isRunning: boolean; etaMs: number | null }) => void;
}

const SCAN_STEPS = [
  'Fetching emails from Gmail',
  'Applying existing rules',
  'Analyzing with AI',
  'Processing results',
] as const;

type StepStatus = 'pending' | 'active' | 'done' | 'error';

export default function EmailScan({
  gmailConnected, lmStudioConnected, lmStudioUrl, rules,
  confidenceThreshold, dryRun, onConfidenceThresholdChange, onDryRunChange,
  onRulesCreated, onApprovalItems, onActivity, onScanComplete, selectedModelId,
  totalEmails, onScanStatusChange,
}: EmailScanProps) {
  const [maxEmails, setMaxEmails] = useState(50);
  const [autoDelete, setAutoDelete] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const [autoPilot, setAutoPilot] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  /* Pagination & Auto-Pilot state */
  const [pageToken, setPageToken] = useState<string | undefined>(undefined);
  const [isAutoPilotRunning, setIsAutoPilotRunning] = useState(false);

  /* ETA state */
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);
  const [sessionEmailsProcessed, setSessionEmailsProcessed] = useState(0);
  const [sessionDeletedCount, setSessionDeletedCount] = useState(0);
  const [currentScanned, setCurrentScanned] = useState(0);
  const [etaMs, setEtaMs] = useState<number | null>(null);
  const [breatherCountdown, setBreatherCountdown] = useState<number | null>(null);
  const [isBreathing, setIsBreathing] = useState(false);

  /* Session wide stats for Congrats Modal */
  const [sessionStats, setSessionStats] = useState({
    deleted: 0,
    rulesCreated: 0,
    needsApproval: 0
  });
  const [showCongrats, setShowCongrats] = useState(false);

  const isAutoPilotRef = useRef(false);
  const breatherIntervalRef = useRef<number | null>(null);

  /* Terminal logs */
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const terminalRef = useRef<HTMLDivElement>(null);

  const addLog = (msg: string) => {
    const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
    setTerminalLogs(prev => [...prev.slice(-50), `[${timestamp}] ${msg}`]);
  };

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [terminalLogs]);

  /* Sync status to parent */
  useEffect(() => {
    onScanStatusChange?.({ isRunning: isAutoPilotRunning, etaMs });
  }, [isAutoPilotRunning, etaMs, onScanStatusChange]);

  /* Step tracking */
  const [currentStep, setCurrentStep] = useState(-1);
  const [errorStep, setErrorStep] = useState(-1);

  /* Results */
  const [emails, setEmails] = useState<EmailMessage[]>([]);
  const [analysisResult, setAnalysisResult] = useState<AIAnalysisResponse | null>(null);
  const [resultCounts, setResultCounts] = useState({ deleted: 0, kept: 0, unsure: 0, rulesCreated: 0, wouldDelete: 0 });

  const readyToScan = gmailConnected && lmStudioConnected;

  const getStepStatus = (idx: number): StepStatus => {
    if (errorStep === idx) return 'error';
    if (scanComplete) return 'done';
    if (idx < currentStep) return 'done';
    if (idx === currentStep) return 'active';
    return 'pending';
  };

  const resetScanState = () => {
    setScanComplete(false);
    setError(null);
    setCurrentStep(-1);
    setErrorStep(-1);
    setAnalysisResult(null);
    setResultCounts({ deleted: 0, kept: 0, unsure: 0, rulesCreated: 0, wouldDelete: 0 });
  };

  /* ---- Main scan logic ---- */
  const startScan = async () => {
    if (!readyToScan) return;

    setIsScanning(true);
    resetScanState();

    if (!isAutoPilotRunning) {
      setSessionStartTime(Date.now());
      setSessionEmailsProcessed(0);
      setSessionDeletedCount(0);
      setCurrentScanned(0);
      setEtaMs(null);
      setSessionStats({ deleted: 0, rulesCreated: 0, needsApproval: 0 });
    }

    let currentToken = pageToken;
    let isLooping = autoPilot;
    setIsAutoPilotRunning(autoPilot);
    isAutoPilotRef.current = autoPilot;

    const runCycle = async () => {
      // Abort if AutoPilot was toggled off mid-cycle
      if (isLooping && !isAutoPilotRef.current) {
        setIsScanning(false);
        setIsAutoPilotRunning(false);
        addLog('STOPPED: Auto-pilot toggled off');
        return;
      }
      
      setIsBreathing(false);
      // Only reset steps if we are starting a fresh cycle, not midway
      if (!isBreathing) {
        resetScanState();
        setTerminalLogs([]);
      }

      addLog(`Starting scan cycle (max ${maxEmails} emails)${dryRun ? ' [DRY RUN]' : ''}`);
      onActivity({
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      action: 'Email scan started',
      details: `Scanning up to ${maxEmails} emails${dryRun ? ' (dry run)' : ''}`,
      type: 'scan',
    });

    try {
      /* Step 0: Fetch */
      setCurrentStep(0);
      const { emails: fetchedEmails, nextPageToken } = await fetchEmails({
        maxResults: maxEmails,
        pageToken: currentToken,
        query: 'in:inbox',
      });
      setEmails(fetchedEmails);
      setCurrentScanned(fetchedEmails.length);
      currentToken = nextPageToken;
      setPageToken(nextPageToken);
      addLog(`Fetched ${fetchedEmails.length} emails`);

      onActivity({
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        action: 'Emails fetched',
        details: `Retrieved ${fetchedEmails.length} emails`,
        type: 'info',
      });

      if (fetchedEmails.length === 0) {
        setError('No emails found in your inbox.');
        if (!nextPageToken || !isLooping) {
          setIsScanning(false);
          setIsAutoPilotRunning(false);
        } else {
          // If auto-pilot, pause and continue if no emails found (though unlikely unless empty)
          setTimeout(runCycle, 5000);
        }
        return;
      }

      /* Step 1: Apply existing rules */
      setCurrentStep(1);
      const matchedForDeletion: string[] = [];
      const unmatched: EmailMessage[] = [];

      for (const email of fetchedEmails) {
        const deleteMatch = rules
          .filter(r => r.action === 'DELETE' && r.enabled)
          .some(r => matchesRule(email, r));

        if (deleteMatch) {
          matchedForDeletion.push(email.id);
        } else {
          const keepMatch = rules
            .filter(r => r.action === 'KEEP' && r.enabled)
            .some(r => matchesRule(email, r));
          if (!keepMatch) {
            unmatched.push(email);
          }
        }
      }

      /* Auto-delete rule-matched emails */
      if (matchedForDeletion.length > 0 && autoDelete && !dryRun) {
        const result = await batchTrashEmails(matchedForDeletion);
        setSessionDeletedCount(prev => prev + result.success);
        addLog(`Auto-deleted ${result.success} rule-matched emails`);
        onActivity({
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          action: `Auto-deleted ${matchedForDeletion.length} emails`,
          details: 'Matched by existing rules',
          type: 'delete',
        });
      } else if (matchedForDeletion.length > 0 && dryRun) {
        onActivity({
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          action: `[Dry Run] Would delete ${matchedForDeletion.length} emails`,
          details: 'Matched by existing rules (not deleted)',
          type: 'info',
        });
      }

      /* Step 2: AI analysis */
      let aiDeleted = 0;
      let aiKept = 0;
      let aiUnsure = 0;
      let rulesCreatedCount = 0;

      if (unmatched.length > 0) {
        setCurrentStep(2);
        addLog(`Analyzing ${unmatched.length} emails with AI...`);
        const result = await analyzeEmails(lmStudioUrl, unmatched, rules, undefined, selectedModelId);
        addLog(`AI analysis complete: ${result.classifications.filter(c => c.action === 'DELETE').length} delete, ${result.classifications.filter(c => c.action === 'KEEP').length} keep, ${result.classifications.filter(c => c.action === 'UNSURE').length} unsure`);
        setAnalysisResult(result);

        /* Step 3: Process results */
        setCurrentStep(3);

        /* Create rules from AI suggestions */
        if (result.suggestedRules.length > 0) {
          const newRules: DeletionRule[] = result.suggestedRules.map(r => ({
            id: crypto.randomUUID(),
            type: r.type,
            pattern: r.pattern,
            action: r.action,
            reason: r.reason,
            enabled: true,
            createdAt: new Date().toISOString(),
            source: 'ai' as const,
          }));
          onRulesCreated(newRules);
          rulesCreatedCount = newRules.length;

          onActivity({
            id: crypto.randomUUID(),
            timestamp: new Date().toISOString(),
            action: `${newRules.length} new rules created`,
            details: newRules.map(r => `${r.action}: ${r.type}="${r.pattern}"`).join(', '),
            type: 'rule_created',
          });
        }

        /* Classify with confidence threshold */
        const confidentDelete = result.classifications.filter(
          c => c.action === 'DELETE' && c.confidence >= confidenceThreshold
        );
        const belowThreshold = result.classifications.filter(
          c => c.action === 'DELETE' && c.confidence < confidenceThreshold
        );
        const keepClassifications = result.classifications.filter(c => c.action === 'KEEP');
        const unsureClassifications = result.classifications.filter(c => c.action === 'UNSURE');

        /* Auto-delete confident deletions */
        if (confidentDelete.length > 0 && autoDelete && !dryRun) {
          const deleteIds = confidentDelete.map(c => c.emailId);
          const result = await batchTrashEmails(deleteIds);
          setSessionDeletedCount(prev => prev + result.success);
          aiDeleted = result.success;

          onActivity({
            id: crypto.randomUUID(),
            timestamp: new Date().toISOString(),
            action: `AI deleted ${confidentDelete.length} emails`,
            details: confidentDelete.map(c => c.reason).join('; '),
            type: 'delete',
          });
        } else if (confidentDelete.length > 0 && dryRun) {
          aiDeleted = 0; // Not actually deleted
          onActivity({
            id: crypto.randomUUID(),
            timestamp: new Date().toISOString(),
            action: `[Dry Run] Would delete ${confidentDelete.length} emails`,
            details: 'AI classified as DELETE (not deleted)',
            type: 'info',
          });
        }

        aiKept = keepClassifications.length;

        /* Queue items needing approval: UNSURE + below-threshold DELETE */
        const needsApproval = [...belowThreshold, ...unsureClassifications];
        aiUnsure = needsApproval.length;

        if (needsApproval.length > 0) {
          const approvalItems: ApprovalItem[] = needsApproval
            .map(c => {
              const email = unmatched.find(e => e.id === c.emailId);
              if (!email) return undefined;
              return {
                id: crypto.randomUUID(),
                email: { ...email, summary: c.summary },
                aiReason: c.action === 'DELETE'
                  ? `[Below threshold: ${c.confidence}%] ${c.reason}`
                  : c.reason,
                confidence: c.confidence,
                timestamp: new Date().toISOString(),
              } as ApprovalItem;
            })
            .filter((item): item is ApprovalItem => item !== undefined);

          onApprovalItems(approvalItems);

          onActivity({
            id: crypto.randomUUID(),
            timestamp: new Date().toISOString(),
            action: `${approvalItems.length} emails need review`,
            details: 'Added to approval queue',
            type: 'info',
          });
        }

        setResultCounts({
          deleted: dryRun ? 0 : matchedForDeletion.length + aiDeleted,
          kept: aiKept,
          unsure: aiUnsure,
          rulesCreated: rulesCreatedCount,
          wouldDelete: dryRun ? matchedForDeletion.length + confidentDelete.length : 0,
        });

        const actualDeletedEmails = [
          ...matchedForDeletion.map(id => fetchedEmails.find(e => e.id === id)!),
          ...(dryRun ? [] : confidentDelete.map(c => fetchedEmails.find(e => e.id === c.emailId)!)),
        ].filter(Boolean);

        onScanComplete({
          totalScanned: fetchedEmails.length,
          deleted: dryRun ? 0 : matchedForDeletion.length + aiDeleted,
          kept: fetchedEmails.length - matchedForDeletion.length - (dryRun ? 0 : aiDeleted) - aiUnsure,
          unsure: aiUnsure,
          rulesCreated: rulesCreatedCount,
          deletedEmailsList: dryRun ? [] : actualDeletedEmails,
        });

        setSessionStats(prev => ({
          deleted: prev.deleted + (dryRun ? 0 : matchedForDeletion.length + aiDeleted),
          rulesCreated: prev.rulesCreated + rulesCreatedCount,
          needsApproval: prev.needsApproval + aiUnsure
        }));
      } else {
        /* All emails matched existing rules */
        setResultCounts({
          deleted: dryRun ? 0 : matchedForDeletion.length,
          kept: fetchedEmails.length - matchedForDeletion.length,
          unsure: 0,
          rulesCreated: 0,
          wouldDelete: dryRun ? matchedForDeletion.length : 0,
        });

        const actualDeletedEmails = matchedForDeletion.map(id => fetchedEmails.find(e => e.id === id)!).filter(Boolean);

        onScanComplete({
          totalScanned: fetchedEmails.length,
          deleted: dryRun ? 0 : matchedForDeletion.length,
          kept: fetchedEmails.length - matchedForDeletion.length,
          unsure: 0,
          rulesCreated: 0,
          deletedEmailsList: dryRun ? [] : actualDeletedEmails,
        });

        setSessionStats(prev => ({
          ...prev,
          deleted: prev.deleted + (dryRun ? 0 : matchedForDeletion.length),
        }));
      }

      setScanComplete(true);
      addLog(`Cycle complete: ${fetchedEmails.length} emails processed`);

      const now = Date.now();
      const updatedTotalProcessed = sessionEmailsProcessed + fetchedEmails.length;
      setSessionEmailsProcessed(updatedTotalProcessed);

      if (sessionStartTime && totalEmails && totalEmails > 0) {
        const elapsed = now - sessionStartTime;
        const timePerEmail = elapsed / updatedTotalProcessed;
        const remaining = Math.max(0, totalEmails - updatedTotalProcessed);
        setEtaMs(remaining * timePerEmail);
      }

      if (!nextPageToken || !isLooping) {
        setIsScanning(false);
        setIsAutoPilotRunning(false);
        setEtaMs(null);
        // Trigger Congrats Modal
        setShowCongrats(true);
      } else {
        // 15 sec breather before continuing
        addLog('Taking a 15s breather...');
        setIsBreathing(true);
        setBreatherCountdown(15);
        let count = 15;
        breatherIntervalRef.current = window.setInterval(() => {
          if (!isAutoPilotRef.current) {
            window.clearInterval(breatherIntervalRef.current!);
            setBreatherCountdown(null);
            return;
          }
          count -= 1;
          setBreatherCountdown(count);
          if (count <= 0) {
            window.clearInterval(breatherIntervalRef.current!);
            setBreatherCountdown(null);
            resetScanState(); // Reset steps specifically before starting next cycle
            setTimeout(runCycle, 0);
          }
        }, 1000);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'An unknown error occurred';
      setError(message);
      setErrorStep(currentStep);
      addLog(`ERROR: ${message}`);
      onActivity({
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        action: 'Scan error',
        details: message,
        type: 'error',
      });
      setIsScanning(false);
      setIsAutoPilotRunning(false);
    }
  };

  runCycle();
};

const stopAutoPilot = () => {
    isAutoPilotRef.current = false;
    setIsAutoPilotRunning(false);
    setIsScanning(false);
    setEtaMs(null);
    setBreatherCountdown(null);
    if (breatherIntervalRef.current) {
      window.clearInterval(breatherIntervalRef.current);
    }
  };

  const formatEta = (ms: number) => {
    if (ms < 0) return 'Calculating...';
    const totalSeconds = Math.floor(ms / 1000);
    const m = Math.floor(totalSeconds / 60);
    const h = Math.floor(m / 60);
    if (h > 0) return `~${h}h ${m % 60}m remaining`;
    if (m > 0) return `~${m}m remaining`;
    return `~${totalSeconds}s remaining`;
  };

  /* ---- Render ---- */
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Email Scan</h2>
        <p className="text-slate-500 mt-1">Scan your inbox and let AI identify unwanted emails</p>
      </div>

      {/* Connection warning */}
      {!readyToScan && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-4 animate-fade-in">
          <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={22} />
          <div>
            <h3 className="font-semibold text-amber-800">Connections Required</h3>
            <p className="text-amber-700 text-sm mt-1">
              {!gmailConnected && !lmStudioConnected && 'Connect both Gmail and LM Studio in Settings before scanning.'}
              {!gmailConnected && lmStudioConnected && 'Connect your Gmail account to start scanning emails.'}
              {gmailConnected && !lmStudioConnected && 'Connect to LM Studio to enable AI-powered email analysis.'}
            </p>
          </div>
        </div>
      )}

      {/* Scan configuration */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 animate-slide-up">
        <h3 className="text-lg font-semibold text-slate-900 mb-5">Scan Configuration</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Email count */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Maximum Emails to Scan
            </label>
            <select
              value={maxEmails}
              onChange={(e) => setMaxEmails(Number(e.target.value))}
              disabled={isScanning}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl bg-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:opacity-50"
            >
              <option value={20}>20 emails</option>
              <option value={50}>50 emails</option>
              <option value={100}>100 emails</option>
              <option value={200}>200 emails</option>
            </select>
          </div>

          {/* Confidence threshold */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Confidence Threshold: <span className="text-indigo-600 font-bold">{confidenceThreshold}%</span>
            </label>
            <input
              type="range"
              min={50}
              max={100}
              step={5}
              value={confidenceThreshold}
              onChange={(e) => onConfidenceThresholdChange(Number(e.target.value))}
              disabled={isScanning}
              className="w-full mt-2"
            />
            <div className="flex justify-between text-xs text-slate-400 mt-1">
              <span>More aggressive</span>
              <span>More cautious</span>
            </div>
            <p className="text-xs text-slate-400 mt-2">
              AI deletions below this confidence go to your approval queue
            </p>
          </div>

          {/* Delete mode */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Deletion Mode</label>
            <div className="flex items-center gap-2 mt-1">
              <button
                onClick={() => setAutoDelete(true)}
                disabled={isScanning}
                className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  autoDelete
                    ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-300'
                    : 'bg-slate-50 text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                }`}
              >
                Auto-Delete
              </button>
              <button
                onClick={() => setAutoDelete(false)}
                disabled={isScanning}
                className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  !autoDelete
                    ? 'bg-amber-100 text-amber-700 ring-2 ring-amber-300'
                    : 'bg-slate-50 text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                }`}
              >
                Review First
              </button>
            </div>
          </div>

          {/* Mode Toggles */}
          <div className="space-y-4">
            {/* Dry Run Toggle */}
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${dryRun ? 'bg-emerald-100' : 'bg-slate-200'}`}>
                  <Eye size={20} className={dryRun ? 'text-emerald-600' : 'text-slate-500'} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Dry Run</p>
                  <p className="text-xs text-slate-500">Preview deletions without deleting</p>
                </div>
              </div>
              <button
                onClick={() => onDryRunChange(!dryRun)}
                disabled={isScanning}
                className={`transition-all ${dryRun ? 'text-emerald-500' : 'text-slate-400 hover:text-slate-600'}`}
              >
                {dryRun ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
              </button>
            </div>
            <p className="text-xs text-slate-400 -mt-2">
              {dryRun ? 'No emails will be deleted. AI analysis will still run.' : 'When enabled, emails will NOT be deleted.'}
            </p>

            {/* Auto-Pilot Toggle */}
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${autoPilot ? 'bg-blue-100' : 'bg-slate-200'}`}>
                  <Radio size={20} className={autoPilot ? 'text-blue-600' : 'text-slate-500'} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Auto-Pilot</p>
                  <p className="text-xs text-slate-500">Loop through all emails automatically</p>
                </div>
              </div>
              <button
                onClick={() => setAutoPilot(!autoPilot)}
                disabled={isScanning}
                className={`transition-all ${autoPilot ? 'text-blue-500' : 'text-slate-400 hover:text-slate-600'}`}
              >
                {autoPilot ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
              </button>
            </div>
            <p className="text-xs text-slate-400 -mt-2">
              Takes a 5s break between pages to prevent freezing.
            </p>
          </div>
        </div>

        {/* Start button */}
        <div className="mt-6 flex items-center gap-3">
          <button
            onClick={isAutoPilotRunning ? stopAutoPilot : startScan}
            disabled={!readyToScan || (isScanning && !isAutoPilotRunning)}
            className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg focus-ring ${
              isAutoPilotRunning ? 'bg-red-500 hover:bg-red-600 shadow-red-500/25' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/25'
            }`}
          >
            {isScanning && !isAutoPilotRunning ? (
              <><Loader2 size={18} className="animate-spin" /> Scanning...</>
            ) : isAutoPilotRunning ? (
              <><XCircle size={18} /> Stop Auto-Pilot</>
            ) : (
              <><Play size={18} /> Start {autoPilot ? 'Auto-Pilot' : 'Scan'}</>
            )}
          </button>
          {!isScanning && pageToken && (
             <button
             onClick={() => setPageToken(undefined)}
             className="text-xs text-slate-500 hover:text-slate-700 underline"
           >
             Reset Pagination (Start over)
           </button>
          )}
          {dryRun && readyToScan && !isScanning && (
            <span className="text-xs text-emerald-600 font-medium bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
              Dry Run -- no emails will be deleted
            </span>
          )}
        </div>
      </div>

      {/* Step progress */}
      {(isScanning || scanComplete || error) && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 animate-slide-up">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              {scanComplete && !isAutoPilotRunning ? 'Scan Complete' : error ? 'Scan Failed' : 'Scanning Progress'}
            </h3>
            <div className="flex items-center gap-3">
              {(isScanning || isAutoPilotRunning) && (
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-slate-500">
                    Scanned: <span className="font-semibold text-slate-700">{currentScanned}</span>
                  </span>
                  <span className="text-slate-300">|</span>
                  <span className="text-red-500">
                    Deleted: <span className="font-semibold">{sessionDeletedCount}</span>
                  </span>
                  <span className="text-slate-300">|</span>
                  <span className="text-slate-500">
                    Total: <span className="font-semibold text-slate-700">{sessionEmailsProcessed}</span>
                  </span>
                </div>
              )}
              {isAutoPilotRunning && (
                <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${isBreathing ? 'bg-amber-100 text-amber-700 ring-1 ring-amber-200' : 'bg-blue-100 text-blue-700 ring-1 ring-blue-200'}`}>
                  {isBreathing ? 'Breathing' : 'Working'}
                </span>
              )}
              {isAutoPilotRunning && (
                <span className="text-sm font-medium text-slate-500 bg-slate-50 px-3 py-1 rounded-lg border border-slate-200">
                  {etaMs !== null ? `ETA: ${formatEta(etaMs)}` : 'ETA: Calculating...'}
                </span>
              )}
              {scanComplete && !isAutoPilotRunning && <CheckCircle size={22} className="text-emerald-500" />}
              {error && <AlertTriangle size={22} className="text-red-500" />}
            </div>
          </div>

          {/* Mini Terminal */}
          {(isScanning || isAutoPilotRunning || terminalLogs.length > 0) && (
            <div className="mt-4 bg-slate-900 rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-3 py-2 bg-slate-800 border-b border-slate-700">
                <div className="flex items-center gap-2">
                  <Terminal size={14} className="text-slate-400" />
                  <span className="text-xs font-medium text-slate-300">Terminal</span>
                </div>
                <button
                  onClick={() => setTerminalLogs([])}
                  className="text-xs text-slate-500 hover:text-slate-300"
                >
                  Clear
                </button>
              </div>
              <div 
                ref={terminalRef}
                className="p-3 h-32 overflow-y-auto font-mono text-xs leading-relaxed space-y-0.5"
              >
                {terminalLogs.length === 0 ? (
                  <span className="text-slate-500">Waiting for activity...</span>
                ) : (
                  terminalLogs.map((log, idx) => (
                    <div key={idx} className="text-slate-300">
                      <span className="text-slate-500">{log.split(']')[0]}]</span>
                      <span className="text-slate-300">{log.split(']')[1]}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Phase Progress Bar */}
          {isAutoPilotRunning && (
            <div className="mb-6">
              <div className="flex gap-2 h-1.5 mb-2">
                <div className={`flex-1 rounded-full transition-all duration-500 ${!isBreathing ? 'bg-indigo-600' : 'bg-slate-100'}`} />
                <div className={`flex-1 rounded-full transition-all duration-500 ${isBreathing ? 'bg-amber-500' : 'bg-slate-100'}`} />
              </div>
              <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                <span className={!isBreathing ? 'text-indigo-600' : 'text-slate-400'}>1. Working</span>
                <span className={isBreathing ? 'text-amber-500' : 'text-slate-400'}>2. Breathing</span>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {SCAN_STEPS.map((label, idx) => {
              const status = getStepStatus(idx);
              return (
                <div key={idx} className="flex items-center gap-3">
                  <div className={`
                    w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold
                    transition-all duration-300
                    ${status === 'done' ? 'bg-emerald-100 text-emerald-600' : ''}
                    ${status === 'active' ? 'bg-indigo-100 text-indigo-600 ring-2 ring-indigo-300' : ''}
                    ${status === 'error' ? 'bg-red-100 text-red-600' : ''}
                    ${status === 'pending' ? 'bg-slate-100 text-slate-400' : ''}
                  `}>
                    {status === 'done' ? <CheckCircle size={14} /> :
                     status === 'active' ? (isBreathing ? <Loader2 size={14} className="animate-spin" /> : <Loader2 size={14} className="animate-spin" />) :
                     status === 'error' ? <AlertTriangle size={14} /> :
                     idx + 1}
                  </div>
                  <span className={`text-sm font-medium ${
                    status === 'done' ? 'text-emerald-700' :
                    status === 'active' ? 'text-indigo-700' :
                    status === 'error' ? 'text-red-700' :
                    'text-slate-400'
                  }`}>
                    {label}
                  </span>
                  {status === 'active' && (
                    <Radio size={14} className="text-indigo-500 animate-pulse ml-auto" />
                  )}
                </div>
              );
            })}
            
            {/* Infinite Loop Indicator for Auto-Pilot */}
            {isAutoPilotRunning && (
              <div className="flex items-center gap-3 animate-fade-in mt-4 border-t border-slate-100 pt-4">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold transition-all duration-300 ${breatherCountdown !== null ? 'bg-amber-100 text-amber-600 ring-2 ring-amber-300' : 'bg-blue-100 text-blue-600 ring-2 ring-blue-300'}`}>
                  {breatherCountdown !== null ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} className="animate-pulse" />}
                </div>
                <div>
                  <h4 className={`text-sm font-medium ${breatherCountdown !== null ? 'text-amber-700' : 'text-blue-700'}`}>
                    {breatherCountdown !== null ? 'Preparing next batch...' : 'Executing background batch scan...'}
                  </h4>
                  {breatherCountdown !== null ? (
                    <p className="text-xs text-amber-600 mt-0.5">Continuing automatically in {breatherCountdown}s</p>
                  ) : (
                    <p className="text-xs text-blue-600 mt-0.5">Please wait, analyzing your emails chunk by chunk...</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex items-start gap-4 animate-fade-in">
          <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={22} />
          <div className="flex-1">
            <h3 className="font-semibold text-red-800">Scan Error</h3>
            <p className="text-red-700 text-sm mt-1">{error}</p>
          </div>
          <button
            onClick={startScan}
            className="shrink-0 px-4 py-2 bg-red-100 text-red-700 rounded-xl text-sm font-medium hover:bg-red-200 transition-all"
          >
            Retry
          </button>
        </div>
      )}

      {/* Results summary */}
      {analysisResult && scanComplete && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 animate-slide-up">
          <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
            {dryRun ? <Eye size={20} className="text-emerald-500" /> : <ShieldCheck size={20} className="text-indigo-500" />}
            {dryRun ? 'Dry Run Results (simulated)' : 'AI Analysis Results'}
          </h3>

          {/* Count cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            <ResultCard
              icon={dryRun ? <Eye size={20} /> : <Trash2 size={20} />}
              value={dryRun ? resultCounts.wouldDelete : resultCounts.deleted}
              label={dryRun ? 'Would Delete' : 'Deleted'}
              color="red"
            />
            <ResultCard
              icon={<ShieldCheck size={20} />}
              value={resultCounts.kept}
              label="Kept Safe"
              color="green"
            />
            <ResultCard
              icon={<HelpCircle size={20} />}
              value={resultCounts.unsure}
              label="Need Review"
              color="amber"
            />
            <ResultCard
              icon={<Shield size={20} />}
              value={resultCounts.rulesCreated}
              label="Rules Created"
              color="indigo"
            />
          </div>

          {/* Suggested rules */}
          {analysisResult.suggestedRules.length > 0 && (
            <div className="mb-6">
              <h4 className="font-medium text-slate-900 mb-3 flex items-center gap-2">
                <Shield size={16} className="text-indigo-500" />
                New Rules Suggested by AI
              </h4>
              <div className="space-y-2">
                {analysisResult.suggestedRules.map((rule, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl animate-slide-up" style={{ animationDelay: `${idx * 40}ms` }}>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-lg ${
                      rule.action === 'DELETE' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                    }`}>
                      {rule.action}
                    </span>
                    <span className="text-xs font-mono text-slate-500">{rule.type}:</span>
                    <span className="text-sm text-slate-800 font-medium">{rule.pattern}</span>
                    <span className="text-xs text-slate-400 ml-auto hidden sm:inline">{rule.reason}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Classification details */}
          <div>
            <h4 className="font-medium text-slate-900 mb-3">Classification Details</h4>
            <div className="space-y-1.5 max-h-80 overflow-y-auto stagger-children">
              {analysisResult.classifications.map((cls, idx) => {
                const email = emails.find(e => e.id === cls.emailId);
                if (!email) return null;
                const belowThreshold = cls.action === 'DELETE' && cls.confidence < confidenceThreshold;
                return (
                  <div key={idx} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl animate-slide-up">
                    <span className={`shrink-0 w-2 h-2 rounded-full ${
                      cls.action === 'DELETE' ? (belowThreshold ? 'bg-orange-400' : 'bg-red-500') :
                      cls.action === 'KEEP' ? 'bg-emerald-500' : 'bg-amber-500'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {email.subject || '(No Subject)'}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{email.from}</p>
                    </div>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-lg shrink-0 ${
                      cls.action === 'DELETE'
                        ? (belowThreshold ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700')
                        : cls.action === 'KEEP'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-amber-700'
                    }`}>
                      {belowThreshold ? 'LOW' : cls.action} ({cls.confidence}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
      
      {/* Congrats Modal */}
      <CongratsModal 
        isOpen={showCongrats} 
        onClose={() => setShowCongrats(false)} 
        stats={sessionStats}
      />
    </div>
  );
}

/* ---- Sub-components ---- */

function ResultCard({ icon, value, label, color }: {
  icon: React.ReactNode; value: number; label: string; color: string;
}) {
  const styles: Record<string, string> = {
    red: 'bg-red-50 text-red-600',
    green: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    indigo: 'bg-indigo-50 text-indigo-600',
  };
  return (
    <div className={`${styles[color]} rounded-xl p-4 flex items-center gap-3`}>
      {icon}
      <div>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-xs font-medium opacity-80">{label}</p>
      </div>
    </div>
  );
}

/* ---- Rule matching helper ---- */

function matchesRule(email: EmailMessage, rule: DeletionRule): boolean {
  switch (rule.type) {
    case 'sender':
      return email.fromEmail.toLowerCase() === rule.pattern.toLowerCase() ||
             email.from.toLowerCase().includes(rule.pattern.toLowerCase());
    case 'domain': {
      const domain = email.fromEmail.split('@')[1]?.toLowerCase();
      return domain === rule.pattern.toLowerCase();
    }
    case 'subject_keyword':
      return email.subject.toLowerCase().includes(rule.pattern.toLowerCase());
    case 'label':
      return email.labelIds.includes(rule.pattern.toUpperCase());
    default:
      return false;
  }
}
