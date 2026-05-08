import { Mail, Shield, Zap, Sparkles, ArrowRight, Code, ChevronDown, CheckCircle } from 'lucide-react';

interface WelcomeScreenProps {
  onStart: () => void;
}

export default function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  return (
    <div className="relative -mt-4 sm:-mt-6 lg:-mt-8 -mx-4 sm:-mx-6 lg:-mx-8 min-h-[calc(100vh-2rem)] flex flex-col items-center justify-center overflow-hidden bg-slate-950 px-6 py-24 sm:py-32">
      {/* Dynamic Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-600/20 blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-600/20 blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
        <div className="absolute top-[20%] right-[10%] w-[20%] h-[20%] rounded-full bg-blue-500/10 blur-[80px]" />
      </div>

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

      {/* Content Container */}
      <div className="relative z-10 max-w-5xl mx-auto text-center">
        {/* Animated Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-widest mb-8 animate-fade-in shadow-[0_0_15px_rgba(99,102,241,0.1)]">
          <Sparkles size={14} className="animate-pulse" />
          The Future of Email Management
        </div>

        {/* Hero Title */}
        <h1 className="text-5xl sm:text-7xl font-black text-white tracking-tight leading-[1.1] mb-6 animate-slide-up">
          Reclaim Your Inbox with <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-blue-400 animate-gradient-x">
            AI-Powered Precision
          </span>
        </h1>

        <p className="max-w-2xl mx-auto text-slate-400 text-lg sm:text-xl leading-relaxed mb-12 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          Stop drowning in subscriptions and spam. MailSweep AI uses local LLMs to understand your emails and clean your inbox automatically.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-24 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <button
            onClick={onStart}
            className="group relative px-8 py-4 bg-white text-slate-950 rounded-2xl font-bold text-lg flex items-center gap-2 overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(255,255,255,0.15)]"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            Connect Your Gmail
            <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
          </button>
          <a
            href="https://github.com/Houssam-Dev/mailsweep-ai"
            target="_blank"
            rel="noopener noreferrer"
            className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold text-lg border border-slate-800 flex items-center gap-2 hover:bg-slate-800 transition-all hover:border-slate-700"
          >
            <Code size={20} />
            View Source
          </a>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <FeatureCard
            icon={<Zap className="text-indigo-400" size={24} />}
            title="Auto-Pilot Mode"
            description="Process thousands of emails in minutes with intelligent background scanning."
          />
          <FeatureCard
            icon={<Shield className="text-purple-400" size={24} />}
            title="Privacy First"
            description="All AI analysis happens locally via LM Studio. Your data never leaves your device."
          />
          <FeatureCard
            icon={<Sparkles className="text-blue-400" size={24} />}
            title="Smart Learning"
            description="AI learns from your preferences to suggest rules that keep your inbox clean."
          />
        </div>

        {/* Scroll Indicator */}
        <div className="mt-20 flex flex-col items-center gap-2 animate-bounce-slow text-slate-500">
          <p className="text-[10px] uppercase font-black tracking-widest">Explore Features</p>
          <ChevronDown size={20} />
        </div>
      </div>

      {/* Floating Elements */}
      <FloatingIcon className="top-[20%] left-[15%] text-indigo-500/20" delay={0}>
        <Mail size={48} />
      </FloatingIcon>
      <FloatingIcon className="bottom-[30%] left-[10%] text-purple-500/20" delay={2}>
        <Shield size={64} />
      </FloatingIcon>
      <FloatingIcon className="top-[40%] right-[15%] text-blue-500/20" delay={4}>
        <Zap size={56} />
      </FloatingIcon>
      <FloatingIcon className="bottom-[20%] right-[20%] text-emerald-500/20" delay={1}>
        <CheckCircle size={40} />
      </FloatingIcon>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="group p-8 rounded-3xl bg-slate-900/50 border border-slate-800 backdrop-blur-xl transition-all hover:bg-slate-800/50 hover:border-slate-700 hover:-translate-y-1">
      <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center mb-6 border border-slate-700 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
      <p className="text-slate-400 text-sm leading-relaxed">{description}</p>
    </div>
  );
}

function FloatingIcon({ children, className, delay }: { children: React.ReactNode; className: string; delay: number }) {
  return (
    <div 
      className={`absolute pointer-events-none animate-float ${className}`}
      style={{ animationDelay: `${delay}s` }}
    >
      {children}
    </div>
  );
}
