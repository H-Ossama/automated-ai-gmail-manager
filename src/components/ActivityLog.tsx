import { useState } from 'react';
import { Activity, Trash2, Shield, Zap, Wifi, AlertTriangle, CheckCircle, XCircle, Info } from 'lucide-react';
import type { ActivityEntry } from '../types';

interface ActivityLogProps {
  entries: ActivityEntry[];
  onClear: () => void;
}

const typeConfig: Record<string, { icon: React.ReactNode; color: string; bg: string; border: string }> = {
  delete: { icon: <Trash2 size={16} />, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' },
  rule_created: { icon: <Shield size={16} />, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' },
  scan: { icon: <Zap size={16} />, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200' },
  connect: { icon: <Wifi size={16} />, color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200' },
  error: { icon: <AlertTriangle size={16} />, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' },
  approve: { icon: <CheckCircle size={16} />, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' },
  reject: { icon: <XCircle size={16} />, color: 'text-slate-600', bg: 'bg-slate-50', border: 'border-slate-200' },
  info: { icon: <Info size={16} />, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200' },
};

export default function ActivityLog({ entries, onClear }: ActivityLogProps) {
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (key: string) => {
    setExpandedGroups(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Grouping logic
  const groupedEntries = entries.reduce((acc, entry) => {
    const lastGroup = acc[acc.length - 1];
    const groupKey = `${entry.type}-${entry.action}`;
    
    if (lastGroup && lastGroup.key === groupKey) {
      lastGroup.items.push(entry);
    } else {
      acc.push({
        key: groupKey,
        type: entry.type,
        action: entry.action,
        items: [entry]
      });
    }
    return acc;
  }, [] as { key: string; type: string; action: string; items: ActivityEntry[] }[]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Activity Log</h2>
          <p className="text-slate-500 mt-1">History of all actions performed by MailSweep AI</p>
        </div>
        {entries.length > 0 && (
          <button
            onClick={onClear}
            className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-600 rounded-xl text-sm font-medium hover:bg-slate-200 transition-all focus-ring"
          >
            <Trash2 size={16} />
            Clear Log
          </button>
        )}
      </div>

      {/* Empty State */}
      {entries.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center animate-fade-in">
          <Activity size={48} className="text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-700 mb-2">No Activity Yet</h3>
          <p className="text-slate-400">Start scanning emails to see activity here.</p>
        </div>
      )}

      {/* Entries */}
      {groupedEntries.length > 0 && (
        <div className="space-y-3 animate-fade-in">
          {groupedEntries.map((group) => {
            const config = typeConfig[group.type] || typeConfig.info;
            const isExpanded = expandedGroups[group.key];
            const hasMultiple = group.items.length > 1;
            const latestDate = new Date(group.items[0].timestamp);
            
            return (
              <div key={group.items[0].id} className="group border border-slate-200 rounded-2xl bg-white overflow-hidden transition-all hover:border-slate-300">
                <div 
                  className={`flex items-start gap-3 p-4 transition-colors ${hasMultiple ? 'cursor-pointer hover:bg-slate-50' : ''}`}
                  onClick={() => hasMultiple && toggleGroup(group.key)}
                >
                  <div className={`shrink-0 w-10 h-10 rounded-xl ${config.bg} flex items-center justify-center ${config.color} shadow-sm`}>
                    {config.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 inline-flex items-center gap-2">
                      {group.action}
                      {hasMultiple && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200 uppercase tracking-tight">
                          ×{group.items.length}
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                      {hasMultiple ? `View ${group.items.length} logged events...` : group.items[0].details}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {latestDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {latestDate.toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                </div>

                {hasMultiple && isExpanded && (
                  <div className="px-4 pb-4 border-t border-slate-100 bg-slate-50/50">
                    <div className="mt-3 space-y-2">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Detailed History</p>
                      {group.items.map((item) => (
                        <div key={item.id} className="flex justify-between items-center text-xs py-1.5 border-b border-slate-200/50 last:border-0 hover:bg-slate-200/50 px-2 rounded-lg transition-colors">
                          <span className="text-slate-600 truncate mr-4">{item.details}</span>
                          <span className="text-slate-400 font-mono text-[10px] shrink-0">
                            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Stats */}
      {entries.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Session Statistics</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Scans', count: entries.filter(e => e.type === 'scan').length, color: 'text-blue-600' },
              { label: 'Emails Deleted', count: entries.filter(e => e.type === 'delete').reduce((sum, e) => {
                const match = e.action.match(/(\d+)/);
                return sum + (match ? parseInt(match[1]) : 1);
              }, 0), color: 'text-red-600' },
              { label: 'Rules Created', count: entries.filter(e => e.type === 'rule_created').length, color: 'text-green-600' },
              { label: 'Errors', count: entries.filter(e => e.type === 'error').length, color: 'text-amber-600' },
            ].map(stat => (
              <div key={stat.label} className="text-center p-3 bg-slate-50 rounded-xl">
                <p className={`text-2xl font-bold ${stat.color}`}>{stat.count}</p>
                <p className="text-xs text-slate-500 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
