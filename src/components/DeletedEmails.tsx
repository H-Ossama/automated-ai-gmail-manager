import { Trash2, AlertTriangle, ExternalLink, Calendar, Search } from 'lucide-react';
import type { DeletedEmailItem } from '../types';
import { useState } from 'react';

interface DeletedEmailsProps {
  items: DeletedEmailItem[];
}

export default function DeletedEmails({ items }: DeletedEmailsProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = items.filter(
    (item) =>
      item.email.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.email.from.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Deleted Emails</h2>
          <p className="text-slate-500 mt-1">Historically deleted emails by AI. Click to view in Gmail Trash.</p>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-4">
        <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={24} />
        <div>
          <h3 className="font-semibold text-amber-800">Note: Gmail Trash Policy</h3>
          <p className="text-amber-700 text-sm mt-1">
            Emails remain in your Gmail Trash for 30 days before being permanently deleted by Google. You can restore them directly from Gmail during this period.
          </p>
        </div>
      </div>

      {items.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-3 sm:p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search deleted emails by subject or sender..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>
        </div>
      )}

      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trash2 className="text-slate-400" size={32} />
          </div>
          <h3 className="text-lg font-semibold text-slate-900">No deleted emails found</h3>
          <p className="text-slate-500 mt-1">
            {searchTerm ? 'Try adjusting your search terms.' : 'Emails deleted by the AI will appear here.'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <ul className="divide-y divide-slate-200">
            {filteredItems.map((item) => (
              <li key={item.id} className="p-4 sm:p-5 hover:bg-slate-50 transition-colors group">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-100 text-red-700 text-xs font-semibold">
                        Deleted
                      </span>
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Calendar size={12} />
                        {new Date(item.deletedAt).toLocaleString()}
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-slate-900 truncate">
                      {item.email.subject || '(No Subject)'}
                    </h4>
                    <p className="text-sm text-slate-600 truncate mt-0.5">{item.email.from}</p>
                    <p className="text-xs text-slate-400 line-clamp-2 mt-1">{item.email.snippet}</p>
                  </div>

                  <a
                    href={`https://mail.google.com/mail/u/0/#trash/${item.email.threadId || item.email.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium"
                  >
                    <span className="hidden sm:inline">View in Gmail Trash</span>
                    <ExternalLink size={18} />
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
