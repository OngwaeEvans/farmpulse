import React from 'react';
import { motion } from 'motion/react';
import { LayoutDashboard, Bird, PlusCircle, History, Menu, X, Languages, Sun, Moon } from 'lucide-react';
import { cn } from '../lib/utils';
import { useApp } from '../context/AppContext';

interface NavItemProps {
  icon: React.ElementType;
  label: string;
  active?: boolean;
  onClick: () => void;
  key?: React.Key;
}

function NavItem({ icon: Icon, label, active, onClick }: NavItemProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 group cursor-pointer relative overflow-hidden',
        active 
          ? 'bg-emerald-500/10 text-emerald-400 font-bold' 
          : 'text-slate-500 hover:text-slate-200 hover:bg-white/[0.05]'
      )}
    >
      {active && (
        <motion.div 
          layoutId="active-pill"
          className="absolute left-0 w-1 h-6 bg-emerald-500 rounded-r-full"
        />
      )}
      <Icon size={20} className={cn('transition-all duration-300', active ? 'scale-110' : 'group-hover:scale-110')} />
      <span className="text-sm tracking-tight">{label}</span>
    </button>
  );
}

interface LayoutProps {
  children: React.ReactNode;
  activePage: string;
  onPageChange: (page: string) => void;
}

export function Layout({ children, activePage, onPageChange }: LayoutProps) {
  const [isSidebarOpen, setSidebarOpen] = React.useState(false);
  const { t, language, setLanguage, theme, setTheme } = useApp();

  const navItems = [
    { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard },
    { id: 'flocks', label: t('flocks'), icon: Bird },
    { id: 'add-record', label: t('addRecord'), icon: PlusCircle },
    { id: 'history', label: t('history'), icon: History },
  ];

  return (
    <div className={cn(
      "min-h-screen flex flex-col md:flex-row transition-all duration-500",
      theme === 'dark' ? "bg-brand-bg text-slate-300" : "bg-slate-50 text-slate-900"
    )}>
      {/* Mobile Header */}
      <div className={cn(
        "md:hidden flex items-center justify-between p-5 backdrop-blur-xl border-b sticky top-0 z-50",
        theme === 'dark' ? "bg-white/[0.02] border-white/5" : "bg-white/80 border-slate-200"
      )}>
        <h1 className="text-2xl font-black tracking-tighter flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Bird className="text-white" size={20} />
          </div>
          FarmPulse
        </h1>
        <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-2 text-slate-500 hover:text-slate-200">
          {isSidebarOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={cn(
        'fixed md:sticky top-0 h-screen w-72 p-8 border-r backdrop-blur-3xl z-40 transition-all duration-500 ease-in-out flex flex-col',
        theme === 'dark' ? "bg-white/[0.02] border-white/5" : "bg-white/80 border-slate-200",
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      )}>
        <div className="hidden md:flex items-center gap-4 mb-20 px-1">
           <div className="w-11 h-11 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-xl shadow-emerald-500/20">
            <Bird className="text-white" size={22} />
          </div>
          <h1 className={cn("font-black text-2xl tracking-tighter", theme === 'dark' ? "text-white" : "text-slate-900")}>
            FarmPulse
          </h1>
        </div>

        <nav className="flex-1 space-y-3">
          {navItems.map((item) => (
            <NavItem
              key={item.id}
              icon={item.icon}
              label={item.label}
              active={activePage === item.id}
              onClick={() => {
                onPageChange(item.id);
                setSidebarOpen(false);
              }}
            />
          ))}
        </nav>

        <div className="mt-auto space-y-4 pt-6">
          <div className="flex items-center gap-2 px-2">
            <button 
              onClick={() => setLanguage(language === 'en' ? 'sw' : 'en')}
              className="flex-1 flex items-center justify-center gap-2 p-2 rounded-xl bg-white/5 border border-white/10 text-xs font-bold text-slate-400 hover:text-emerald-400 transition-colors"
            >
              <Languages size={14} />
              {t('languageName')}
            </button>
            <button 
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-emerald-400 transition-colors"
            >
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          </div>

          <div className={cn(
            "rounded-xl p-4 transition-colors",
            theme === 'dark' ? "bg-slate-800/40 border border-white/5" : "bg-slate-200/50 border border-slate-300"
          )}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest leading-none">Database</span>
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]"></div>
            </div>
            <p className="text-[11px] text-slate-400 leading-tight">Dexie sync active. App is available offline.</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 w-full relative overflow-y-auto">
        <div className="p-6 md:p-12 min-h-screen">
          {/* Background blobs for immersive feel (dark mode only) */}
          {theme === 'dark' && (
            <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10 bg-[#07090f]">
              <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-emerald-500/10 rounded-full blur-[150px]"></div>
              <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-500/10 rounded-full blur-[150px]"></div>
              <div className="absolute top-[20%] left-[20%] w-[30%] h-[30%] bg-purple-500/5 rounded-full blur-[100px]"></div>
            </div>
          )}
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
