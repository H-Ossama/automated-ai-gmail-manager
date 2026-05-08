import { ArrowRight, Cpu, Lock, Mail, Shield, Settings } from 'lucide-react';

interface WelcomeScreenProps {
  onStart: () => void;
}

export default function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  return (
    <div className="min-h-[calc(100vh-2rem)] flex flex-col bg-slate-50">
      {/* Top nav bar */}
      <header className="flex items-center justify-between px-8 py-5 border-b border-slate-200 bg-white">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center">
            <Mail size={18} className="text-white" />
          </div>
          <span className="text-base font-semibold text-slate-900 tracking-tight">MailSweep</span>
        </div>
        <a
          href="https://github.com/Houssam-Dev/mailsweep-ai"
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-slate-500 hover:text-slate-900 transition-colors font-medium"
        >
          GitHub
        </a>
      </header>

      {/* Main content */}
      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-4xl">
          {/* Section label */}
          <div className="flex items-center gap-2 mb-6">
            <div className="w-5 h-px bg-slate-300" />
            <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">Setup</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 tracking-tight leading-tight mb-4">
            Connect your Gmail
          </h1>
          <p className="text-base text-slate-500 leading-relaxed mb-10 max-w-xl">
            MailSweep uses a local AI model to scan and clean your inbox.
            Your emails never leave your machine — everything runs through LM Studio.
          </p>

          {/* CTA */}
          <button
            onClick={onStart}
            className="inline-flex items-center gap-2.5 px-6 py-3 bg-slate-900 text-white rounded-xl text-sm font-medium hover:bg-slate-800 active:scale-[0.98] transition-all"
          >
            Open Settings
            <ArrowRight size={16} />
          </button>

          {/* Requirements cards */}
          <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-5">
            <RequirementCard
              icon={<Mail size={20} />}
              title="Gmail Account"
              detail="You need a Gmail account and a Google Cloud project with the Gmail API enabled."
              status="Required"
            />
            <RequirementCard
              icon={<Cpu size={20} />}
              title="LM Studio"
              detail="Download and run LM Studio. Load any chat model. Keep it running in the background."
              status="Required"
            />
            <RequirementCard
              icon={<Shield size={20} />}
              title="Local & Private"
              detail="Your emails are processed on your own machine. No data is sent to any external server."
              status="Automatic"
            />
          </div>

          {/* Steps */}
          <div className="mt-16 pt-12 border-t border-slate-200">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-8">Getting started in 3 steps</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {[
                {
                  n: '01',
                  title: 'Enter your Gmail Client ID',
                  desc: 'In Settings, paste your Google OAuth Client ID. This connects MailSweep to your Gmail account.',
                },
                {
                  n: '02',
                  title: 'Connect to LM Studio',
                  desc: 'Make sure LM Studio is running with a model loaded. The app auto-detects the connection.',
                },
                {
                  n: '03',
                  title: 'Start scanning',
                  desc: 'Head to the scan page and let MailSweep analyze your inbox. Approve or reject each deletion.',
                },
              ].map((step) => (
                <div key={step.n} className="flex gap-4">
                  <span className="text-3xl font-bold text-slate-200 leading-none shrink-0">{step.n}</span>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800 mb-1.5">{step.title}</h3>
                    <p className="text-sm text-slate-400 leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function RequirementCard({
  icon,
  title,
  detail,
  status,
}: {
  icon: React.ReactNode;
  title: string;
  detail: string;
  status: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5">
      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center mb-4 text-slate-600">
        {icon}
      </div>
      <div className="flex items-center justify-between mb-1.5">
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{status}</span>
      </div>
      <p className="text-sm text-slate-400 leading-relaxed">{detail}</p>
    </div>
  );
}
