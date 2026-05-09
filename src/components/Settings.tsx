import { useState } from 'react';
import { Mail, Cpu, CheckCircle, XCircle, Loader2, ExternalLink, RefreshCw, AlertTriangle, Trash2, ArrowRight } from 'lucide-react';
import { initializeGmailClient, requestNewToken, getEmailProfile } from '../services/gmail';
import { testConnection } from '../services/lmstudio';
import type { LMStudioModel, ActivityEntry, Page } from '../types';

interface SettingsProps {
  gmailClientId: string;
  lmStudioUrl: string;
  gmailConnected: boolean;
  lmStudioConnected: boolean;
  availableModels: LMStudioModel[];
  selectedModelId: string;
  onUpdateClientId: (id: string) => void;
  onUpdateLmStudioUrl: (url: string) => void;
  onUpdateSelectedModel: (id: string) => void;
  onGmailConnected: (token: string) => void;
  onLmStudioConnected: (connected: boolean, models: LMStudioModel[]) => void;
  onActivity: (entry: ActivityEntry) => void;
  onResetAll: () => void;
  onNavigate: (page: Page) => void;
}

export default function Settings({
  gmailClientId,
  lmStudioUrl,
  gmailConnected,
  lmStudioConnected,
  availableModels,
  selectedModelId,
  onUpdateClientId,
  onUpdateLmStudioUrl,
  onUpdateSelectedModel,
  onGmailConnected,
  onLmStudioConnected,
  onActivity,
  onResetAll,
  onNavigate,
}: SettingsProps) {
  const [clientIdInput, setClientIdInput] = useState(gmailClientId || '');
  const [lmStudioUrlInput, setLmStudioUrlInput] = useState(lmStudioUrl || '');
  const [gmailLoading, setGmailLoading] = useState(false);
  const [lmStudioLoading, setLmStudioLoading] = useState(false);
  const [gmailProfile, setGmailProfile] = useState<{ emailAddress: string; messagesTotal: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleConnectGmail = async () => {
    if (!clientIdInput.trim()) {
      setError('Please enter your Gmail OAuth Client ID');
      return;
    }
    
    setGmailLoading(true);
    setError(null);
    onUpdateClientId(clientIdInput.trim());

    try {
      await initializeGmailClient(clientIdInput.trim());
      const token = await requestNewToken();
      onGmailConnected(token);

      const profile = await getEmailProfile();
      setGmailProfile(profile);

      onActivity({
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        action: 'Gmail connected',
        details: `Connected as ${profile.emailAddress}`,
        type: 'connect',
      });
    } catch (err: any) {
      setError(err.message || 'Failed to connect to Gmail');
      onActivity({
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        action: 'Gmail connection failed',
        details: err.message || 'Unknown error',
        type: 'error',
      });
    } finally {
      setGmailLoading(false);
    }
  };

  const handleTestLmStudio = async () => {
    if (!lmStudioUrlInput.trim()) {
      setError('Please enter LM Studio URL');
      return;
    }

    setLmStudioLoading(true);
    setError(null);
    const url = lmStudioUrlInput.trim().replace(/\/$/, '');
    onUpdateLmStudioUrl(url);

    try {
      const result = await testConnection(url);
      if (result.connected) {
        onLmStudioConnected(true, result.models);
        onActivity({
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          action: 'LM Studio connected',
          details: `Found ${result.models.length} model(s): ${result.models.map(m => m.id).join(', ')}`,
          type: 'connect',
        });
      } else {
        onLmStudioConnected(false, []);
        setError(`LM Studio connection failed: ${result.error || 'Unknown error'}`);
        onActivity({
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          action: 'LM Studio connection failed',
          details: result.error || 'Unknown error',
          type: 'error',
        });
      }
    } catch (err: any) {
      onLmStudioConnected(false, []);
      setError(err.message || 'Failed to connect to LM Studio');
    } finally {
      setLmStudioLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-2rem)] flex flex-col bg-slate-50">
      {/* Top nav bar */}
      <header className="flex items-center justify-between px-8 py-5 border-b border-slate-200 bg-white">
        <div className="flex items-center gap-3">
          <img src="/icon.png" alt="MailSweep" className="w-9 h-9 object-cover rounded-xl" />
          <span className="text-base font-semibold text-slate-900 tracking-tight">MailSweep</span>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => onNavigate('dashboard')}
            className="text-sm text-slate-500 hover:text-slate-900 transition-colors font-medium"
          >
            Dashboard
          </button>
          <a
            href="https://github.com/H-Ossama/automated-ai-gmail-manager"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-slate-500 hover:text-slate-900 transition-colors font-medium"
          >
            GitHub
          </a>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-4xl">
          {/* Section label */}
          <div className="flex items-center gap-2 mb-6">
            <div className="w-5 h-px bg-slate-300" />
            <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">Settings</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 tracking-tight leading-tight mb-4">
            Configure Connections
          </h1>
          <p className="text-base text-slate-500 leading-relaxed mb-10 max-w-xl">
            Connect your Gmail account and LM Studio to enable AI-powered email management.
            Your emails are processed locally and never leave your machine.
          </p>

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3 mb-8">
              <AlertTriangle size={18} className="text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          )}

          {/* Connection Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            {/* Gmail Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-5">
                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                  <Mail className="text-blue-500" size={24} />
                </div>
                <span className={`flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-full ${
                  gmailConnected ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'
                }`}>
                  {gmailConnected ? <CheckCircle size={14} /> : <XCircle size={14} />}
                  {gmailConnected ? 'Connected' : 'Not Connected'}
                </span>
              </div>

              <h3 className="text-lg font-semibold text-slate-900 mb-2">Gmail Account</h3>
              <p className="text-sm text-slate-500 leading-relaxed mb-5">
                Connect via OAuth 2.0 to scan and manage your emails.
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Google OAuth Client ID
                  </label>
                  <input
                    type="text"
                    value={clientIdInput}
                    onChange={(e) => setClientIdInput(e.target.value)}
                    placeholder="e.g., 123456789-abc.apps.googleusercontent.com"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl bg-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                  />
                </div>

                <button
                  onClick={handleConnectGmail}
                  disabled={gmailLoading || !clientIdInput.trim()}
                  className="flex items-center gap-2.5 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-medium hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {gmailLoading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : gmailConnected ? (
                    <RefreshCw size={16} />
                  ) : (
                    <Mail size={16} />
                  )}
                  {gmailLoading ? 'Connecting...' : gmailConnected ? 'Reconnect Gmail' : 'Connect Gmail'}
                </button>

                {gmailProfile && (
                  <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                    <p className="text-sm font-medium text-green-800">{gmailProfile.emailAddress}</p>
                    <p className="text-xs text-green-600 mt-1">
                      {gmailProfile.messagesTotal.toLocaleString()} messages in mailbox
                    </p>
                  </div>
                )}
              </div>

              <details className="mt-5">
                <summary className="text-sm font-medium text-slate-600 cursor-pointer hover:text-slate-900">
                  Gmail Setup Guide
                </summary>
                <div className="mt-3 p-4 bg-slate-50 rounded-xl space-y-3 text-sm text-slate-600">
                  <ol className="list-decimal list-inside space-y-2">
                    <li>Go to <a href="https://console.cloud.google.com" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">Google Cloud Console</a></li>
                    <li>Create a new project (or select existing)</li>
                    <li>Go to <strong>APIs & Services → Library</strong></li>
                    <li>Search for <strong>&quot;Gmail API&quot;</strong> and enable it</li>
                    <li>Go to <strong>APIs & Services → Credentials</strong></li>
                    <li>Click <strong>&quot;Create Credentials&quot; → &quot;OAuth client ID&quot;</strong></li>
                    <li>Set application type to <strong>&quot;Web application&quot;</strong></li>
                    <li>Add authorized JavaScript origins: <code className="bg-slate-200 px-1 rounded">{window.location.origin}</code></li>
                    <li>Copy the <strong>Client ID</strong> and paste it above</li>
                    <li>Click <strong>Connect Gmail</strong> to authorize</li>
                  </ol>
                </div>
              </details>
            </div>

            {/* LM Studio Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-5">
                <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center">
                  <Cpu className="text-purple-500" size={24} />
                </div>
                <span className={`flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-full ${
                  lmStudioConnected ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'
                }`}>
                  {lmStudioConnected ? <CheckCircle size={14} /> : <XCircle size={14} />}
                  {lmStudioConnected ? 'Connected' : 'Not Connected'}
                </span>
              </div>

              <h3 className="text-lg font-semibold text-slate-900 mb-2">LM Studio</h3>
              <p className="text-sm text-slate-500 leading-relaxed mb-5">
                Connect to your local LM Studio instance for AI-powered email analysis.
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    LM Studio Server URL
                  </label>
                  <input
                    type="text"
                    value={lmStudioUrlInput}
                    onChange={(e) => setLmStudioUrlInput(e.target.value)}
                    placeholder="http://localhost:1234"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl bg-white text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono"
                  />
                </div>

                <button
                  onClick={handleTestLmStudio}
                  disabled={lmStudioLoading || !lmStudioUrlInput.trim()}
                  className="flex items-center gap-2.5 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-medium hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {lmStudioLoading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : lmStudioConnected ? (
                    <RefreshCw size={16} />
                  ) : (
                    <Cpu size={16} />
                  )}
                  {lmStudioLoading ? 'Testing...' : lmStudioConnected ? 'Refresh Models' : 'Test Connection'}
                </button>

                {availableModels.length > 0 && (
                  <div className="space-y-4 animate-fade-in">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Select AI Model
                      </label>
                      <select
                        value={selectedModelId}
                        onChange={(e) => onUpdateSelectedModel(e.target.value)}
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl bg-white text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      >
                        <option value="" disabled>Choose a model...</option>
                        {availableModels.map((model) => (
                          <option key={model.id} value={model.id}>
                            {model.id}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="bg-purple-50 border border-purple-100 rounded-xl p-4">
                      <div className="flex items-center gap-2 text-xs font-semibold text-purple-700 uppercase tracking-widest mb-2">
                        <CheckCircle size={12} />
                        Active Models ({availableModels.length})
                      </div>
                      <div className="space-y-1.5">
                        {availableModels.map((model) => (
                          <div key={model.id} className="flex items-center gap-2 text-sm text-purple-900/70">
                            <span className={`w-1.5 h-1.5 rounded-full ${model.id === selectedModelId ? 'bg-purple-600' : 'bg-slate-300'}`} />
                            <span className={model.id === selectedModelId ? 'font-bold text-purple-900' : 'font-mono'}>
                              {model.id}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <details className="mt-5">
                <summary className="text-sm font-medium text-slate-600 cursor-pointer hover:text-slate-900">
                  LM Studio Setup Guide
                </summary>
                <div className="mt-3 p-4 bg-slate-50 rounded-xl space-y-3 text-sm text-slate-600">
                  <ol className="list-decimal list-inside space-y-2">
                    <li>Download and install <a href="https://lmstudio.ai" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">LM Studio</a></li>
                    <li>Open LM Studio and browse/download a model (e.g., Llama 3, Mistral, Qwen)</li>
                    <li>Load the model in LM Studio</li>
                    <li>Go to the <strong>&quot;Local Server&quot;</strong> tab</li>
                    <li>Click <strong>&quot;Start Server&quot;</strong></li>
                    <li>The server runs on <code className="bg-slate-200 px-1 rounded">http://localhost:1234</code> by default</li>
                    <li>Come back here and click <strong>&quot;Test Connection&quot;</strong></li>
                  </ol>
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mt-3">
                    <p className="text-amber-700">
                      <strong>Tip:</strong> Use a model with good instruction-following capabilities for best results. Models like Llama 3 8B, Mistral 7B, or Qwen 2.5 work well.
                    </p>
                  </div>
                </div>
              </details>
            </div>
          </div>

          {/* Connection Status */}
          <div className="bg-slate-100 rounded-2xl border border-slate-200 p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Connection Status</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className={`flex items-center gap-4 p-4 rounded-xl ${gmailConnected ? 'bg-green-50' : 'bg-white'}`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${gmailConnected ? 'bg-green-100' : 'bg-slate-100'}`}>
                  {gmailConnected ? <CheckCircle className="text-green-600" size={20} /> : <XCircle className="text-slate-400" size={20} />}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{gmailConnected ? 'Gmail Connected' : 'Gmail Not Connected'}</p>
                  <p className="text-xs text-slate-500">{gmailProfile ? gmailProfile.emailAddress : 'Connect your Gmail account'}</p>
                </div>
              </div>
              <div className={`flex items-center gap-4 p-4 rounded-xl ${lmStudioConnected ? 'bg-green-50' : 'bg-white'}`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${lmStudioConnected ? 'bg-green-100' : 'bg-slate-100'}`}>
                  {lmStudioConnected ? <CheckCircle className="text-green-600" size={20} /> : <XCircle className="text-slate-400" size={20} />}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{lmStudioConnected ? 'LM Studio Connected' : 'LM Studio Not Connected'}</p>
                  <p className="text-xs text-slate-500">{availableModels.length > 0 ? `${availableModels.length} models available` : 'Connect to LM Studio'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="mt-8 pt-8 border-t border-slate-200">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-5">Danger Zone</h3>
            <div className="bg-white rounded-2xl border border-red-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-base font-semibold text-red-800">Reset All Data</h4>
                  <p className="text-sm text-red-600 mt-1">This will delete all rules, clear the approval queue, and reset all settings.</p>
                </div>
                <button
                  onClick={() => {
                    if (window.confirm('Are you sure? This will delete all rules, clear the approval queue, and reset all settings.')) {
                      onResetAll();
                    }
                  }}
                  className="flex items-center gap-2 px-5 py-2.5 bg-red-100 text-red-700 rounded-xl text-sm font-medium hover:bg-red-200 transition-all border border-red-200"
                >
                  <Trash2 size={16} />
                  Reset All
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
