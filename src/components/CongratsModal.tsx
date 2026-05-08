import { useEffect } from 'react';
import { PartyPopper, Trash2, AlertCircle, X } from 'lucide-react';
import confetti from 'canvas-confetti';

interface CongratsModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: {
    deleted: number;
    rulesCreated: number;
    needsApproval: number;
  };
}

export default function CongratsModal({ isOpen, onClose, stats }: CongratsModalProps) {

  useEffect(() => {
    if (isOpen) {
      const duration = 3 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

      const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

      const interval: any = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
      }, 250);

      return () => clearInterval(interval);
    }
  }, [isOpen]);

  if (!isOpen) return null;


  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-fade-in" 
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-zoom-in">
        {/* Header Decor */}
        <div className="h-32 bg-gradient-to-br from-indigo-600 to-violet-700 flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-0 left-0 w-24 h-24 bg-white/20 rounded-full blur-3xl -translate-x-12 -translate-y-12" />
            <div className="absolute bottom-0 right-0 w-32 h-32 bg-white/20 rounded-full blur-3xl translate-x-16 translate-y-16" />
          </div>
          <div className="relative bg-white/20 backdrop-blur-md p-4 rounded-2xl ring-1 ring-white/30 animate-bounce-slow">
            <PartyPopper size={40} className="text-white" />
          </div>
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-black/10 text-white hover:bg-black/20 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-8 text-center">
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Amazing Work!</h2>
          <p className="text-slate-500 mb-8">MailSweep AI has successfully processed your inbox.</p>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="p-4 bg-red-50 rounded-2xl border border-red-100 animate-slide-up" style={{ animationDelay: '100ms' }}>
              <div className="text-2xl font-bold text-red-600 mb-1">{stats.deleted}</div>
              <div className="text-xs font-medium text-red-700 uppercase tracking-wider">Deleted</div>
            </div>
            <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 animate-slide-up" style={{ animationDelay: '200ms' }}>
              <div className="text-2xl font-bold text-indigo-600 mb-1">{stats.rulesCreated}</div>
              <div className="text-xs font-medium text-indigo-700 uppercase tracking-wider">Rules</div>
            </div>
            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 animate-slide-up" style={{ animationDelay: '300ms' }}>
              <div className="text-2xl font-bold text-amber-600 mb-1">{stats.needsApproval}</div>
              <div className="text-xs font-medium text-amber-700 uppercase tracking-wider">Reviews</div>
            </div>
          </div>

          {/* Warning Box */}
          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 mb-8 text-left flex gap-4">
            <AlertCircle className="text-slate-400 shrink-0 mt-0.5" size={20} />
            <div className="text-sm text-slate-600 leading-relaxed">
              <span className="font-semibold text-slate-900">Note:</span> Emails are currently in your Trash. They will be permanently deleted automatically in 30 days, or you can clear them now to free up storage space.
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <button
              onClick={() => window.open('https://mail.google.com/mail/u/0/#trash', '_blank')}
              className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-semibold shadow-lg shadow-red-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Trash2 size={18} />
              Manage Trash in Gmail
            </button>
            
            <button
              onClick={onClose}
              className="w-full px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold transition-all"
            >
              Done, back to Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
