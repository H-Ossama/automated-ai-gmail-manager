import { CheckCircle, Shield, Trash2, Eye, Clock, ExternalLink, MailMinus, Info } from 'lucide-react';
import type { ApprovalItem, DeletionRule } from '../types';
import { trashEmail, unsubscribeFromEmail } from '../services/gmail';

interface ApprovalQueueProps {
  items: ApprovalItem[];
  gmailConnected: boolean;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onApproveAll: () => void;
  onRejectAll: () => void;
  onAddRule: (rule: DeletionRule) => void;
}

export default function ApprovalQueue({ 
  items, gmailConnected, onApprove, onReject, onApproveAll, onRejectAll, onAddRule
}: ApprovalQueueProps) {
  const handleApprove = async (item: ApprovalItem) => {
    if (!gmailConnected) return;
    const success = await trashEmail(item.email.id);
    if (success) {
      onApprove(item.id);
    }
  };

  const handleApproveAndRule = async (item: ApprovalItem) => {
    await handleApprove(item);
    onAddRule({
      id: String(crypto.randomUUID()),
      type: 'sender',
      pattern: item.email.fromEmail,
      action: 'DELETE',
      reason: `Auto-created from approval: ${item.aiReason}`,
      enabled: true,
      createdAt: new Date().toISOString(),
      source: 'user',
    });
  };

  const handleUnsubscribe = async (item: ApprovalItem) => {
    if (!gmailConnected) return;
    const success = await unsubscribeFromEmail(item.email.id);
    if (success) {
      // We don't necessarily want to remove it from the queue yet, 
      // as they might still want to delete the individual email.
      // But we can show a notification or log it.
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Approval Queue</h2>
          <p className="text-slate-500 mt-1">
            Review emails the AI wasn&apos;t sure about. Approve to delete, reject to keep.
          </p>
        </div>
        {items.length > 1 && (
          <div className="flex gap-2">
            <button
              onClick={onApproveAll}
              disabled={!gmailConnected}
              className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded-xl text-sm font-medium hover:bg-red-200 transition-all disabled:opacity-50"
            >
              <Trash2 size={16} />
              Delete All
            </button>
            <button
              onClick={onRejectAll}
              className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-xl text-sm font-medium hover:bg-green-200 transition-all"
            >
              <Shield size={16} />
              Keep All
            </button>
          </div>
        )}
      </div>

      {/* Empty State */}
      {items.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <CheckCircle size={48} className="text-green-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-700 mb-2">All Clear!</h3>
          <p className="text-slate-400">No emails pending review. Scan your inbox to find new emails to review.</p>
        </div>
      )}

      {/* Items */}
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-all">
            <div className="flex items-start gap-4">
              {/* Confidence indicator */}
              <div className={`shrink-0 w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold ${
                item.confidence >= 70 ? 'bg-amber-100 text-amber-700' :
                item.confidence >= 50 ? 'bg-orange-100 text-orange-700' :
                'bg-yellow-100 text-yellow-700'
              }`}>
                {item.confidence}%
              </div>

              {/* Email details */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="text-sm font-semibold text-slate-900 truncate">
                    {item.email.subject || '(No Subject)'}
                  </h4>
                  <a
                    href={`https://mail.google.com/mail/u/0/#all/${item.email.threadId || item.email.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-500 hover:text-indigo-700 p-1 rounded transition-colors"
                    title="Open in Gmail"
                  >
                    <ExternalLink size={14} />
                  </a>
                  <span className="text-xs text-slate-400 shrink-0 ml-auto">
                    {new Date(item.timestamp).toLocaleDateString()}
                  </span>
                </div>
                
                {/* Summary Section */}
                {item.email.summary && (
                  <div className="bg-indigo-50/50 border border-indigo-100/50 rounded-lg px-3 py-1.5 mb-2 flex items-center gap-2">
                    <Info size={14} className="text-indigo-500" />
                    <span className="text-xs font-semibold text-indigo-700">AI Summary:</span>
                    <span className="text-xs text-indigo-800 italic">{item.email.summary}</span>
                  </div>
                )}

                <p className="text-sm text-slate-600 mb-1">
                  From: <span className="font-medium">{item.email.from}</span>
                </p>
                <p className="text-xs text-slate-400 line-clamp-2 mb-2">
                  {item.email.snippet || 'No preview available'}
                </p>
                <div className="flex items-center gap-2">
                  <Eye size={14} className="text-slate-400" />
                  <p className="text-xs text-slate-500 italic">
                    AI reason: {item.aiReason}
                  </p>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  {item.email.labelIds.map(label => (
                    <span key={label} className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md">
                      {label}
                    </span>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="shrink-0 flex flex-col gap-2">
                <button
                  onClick={() => handleApprove(item)}
                  disabled={!gmailConnected}
                  className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-700 rounded-xl text-sm font-medium hover:bg-red-100 transition-all disabled:opacity-50 border border-red-200"
                  title="Delete this email"
                >
                  <Trash2 size={16} />
                  Delete
                </button>
                <button
                  onClick={() => handleApproveAndRule(item)}
                  disabled={!gmailConnected}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-50 text-purple-700 rounded-xl text-sm font-medium hover:bg-purple-100 transition-all disabled:opacity-50 border border-purple-200"
                  title="Delete and create a rule for this sender"
                >
                  <Trash2 size={16} />
                  Delete + Rule
                </button>
                <button
                  onClick={() => onReject(item.id)}
                  className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-xl text-sm font-medium hover:bg-green-100 transition-all border border-green-200"
                  title="Keep this email"
                >
                  <Shield size={16} />
                  Keep
                </button>
                {item.email.unsubscribeUrl && (
                  <button
                    onClick={() => handleUnsubscribe(item)}
                    disabled={!gmailConnected}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-xl text-sm font-medium hover:bg-blue-100 transition-all border border-blue-200"
                    title="Unsubscribe from this newsletter"
                  >
                    <MailMinus size={16} />
                    Unsubscribe
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Info */}
      {items.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-start gap-3">
          <Clock size={18} className="text-blue-500 shrink-0 mt-0.5" />
          <div className="text-sm text-blue-700">
            <strong>Tip:</strong> Use &quot;Delete + Rule&quot; to automatically create a deletion rule for similar emails in the future.
            This prevents the AI from being unsure about the same sender again.
          </div>
        </div>
      )}
    </div>
  );
}
