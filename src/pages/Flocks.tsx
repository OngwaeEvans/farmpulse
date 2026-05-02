import React from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Plus, Archive, ExternalLink, Calendar, Calculator, X } from 'lucide-react';
import { db } from '../db/db';
import { GlassCard, Button } from '../components/ui/Components';
import { formatDate, cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';

export function Flocks() {
  const { t, theme } = useApp();
  const flocks = useLiveQuery(() => db.flocks.orderBy('startDate').reverse().toArray());
  const [isAdding, setIsAdding] = React.useState(false);
  const [newFlock, setNewFlock] = React.useState({
    name: '',
    breed: '',
    startDate: new Date().toISOString().split('T')[0],
    initialCount: 0
  });

  const handleAddFlock = async (e: React.FormEvent) => {
    e.preventDefault();
    await db.flocks.add({
      ...newFlock,
      startDate: new Date(newFlock.startDate),
      currentCount: newFlock.initialCount,
      status: 'active'
    });
    setIsAdding(false);
    setNewFlock({ name: '', breed: '', startDate: new Date().toISOString().split('T')[0], initialCount: 0 });
  };

  const archiveFlock = async (id: number) => {
    await db.flocks.update(id, { status: 'archived' });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-20">
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-6"
      >
        <div>
          <h1 className={cn("text-5xl font-black mb-2 tracking-tight", theme === 'dark' ? "text-white" : "text-slate-900")}>
            {t('flocks')}
          </h1>
          <p className="text-slate-500 text-sm font-medium tracking-wide">Manage your poultry batches and production cycles</p>
        </div>
        <Button size="lg" onClick={() => setIsAdding(true)} className="sm:w-auto w-full group">
          <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" /> 
          {t('newBatch')}
        </Button>
      </motion.header>

      {/* Add Flock Modal */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-brand-bg/90 backdrop-blur-md"
              onClick={() => setIsAdding(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-xl"
            >
              <GlassCard className="p-10 shadow-3xl border-white/10 ring-1 ring-white/5">
                <div className="flex justify-between items-start mb-10">
                  <div>
                    <h3 className="text-3xl font-black tracking-tight mb-1">New Production Batch</h3>
                    <p className="text-slate-500 text-sm font-medium">Configure your new flock parameters</p>
                  </div>
                  <Button 
                      variant="ghost" 
                      className="rounded-full w-10 h-10 p-0 flex items-center justify-center" 
                      onClick={() => setIsAdding(false)}
                  >
                      <X size={20} />
                  </Button>
                </div>

                <form onSubmit={handleAddFlock} className="space-y-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Name / Identifier</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Batch H1-2024"
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-2xl px-6 py-4 focus:outline-none focus:border-emerald-500 focus:bg-white/[0.05] transition-all duration-300 text-slate-100 placeholder:text-slate-600 font-medium"
                      value={newFlock.name}
                      onChange={e => setNewFlock({...newFlock, name: e.target.value})}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Breed</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Lohmann Brown"
                        className="w-full bg-white/[0.03] border border-white/[0.08] rounded-2xl px-6 py-4 focus:outline-none focus:border-emerald-500 focus:bg-white/[0.05] transition-all duration-300 text-slate-100 placeholder:text-slate-600 font-medium"
                        value={newFlock.breed}
                        onChange={e => setNewFlock({...newFlock, breed: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Initial Count</label>
                      <input
                        type="number"
                        required
                        min="1"
                        placeholder="0"
                        className="w-full bg-white/[0.03] border border-white/[0.08] rounded-2xl px-6 py-4 focus:outline-none focus:border-emerald-500 focus:bg-white/[0.05] transition-all duration-300 text-slate-100 placeholder:text-slate-600 font-medium"
                        value={newFlock.initialCount || ''}
                        onChange={e => setNewFlock({...newFlock, initialCount: parseInt(e.target.value) || 0})}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Cycle Start Date</label>
                    <input
                      type="date"
                      required
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-2xl px-6 py-4 focus:outline-none focus:border-emerald-500 focus:bg-white/[0.05] transition-all duration-300 text-slate-100 font-medium"
                      value={newFlock.startDate}
                      onChange={e => setNewFlock({...newFlock, startDate: e.target.value})}
                    />
                  </div>

                  <div className="pt-4 flex gap-4">
                    <Button type="button" variant="ghost" className="flex-1" onClick={() => setIsAdding(false)}>Dismiss</Button>
                    <Button type="submit" className="flex-[2]">Initialize Batch</Button>
                  </div>
                </form>
              </GlassCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
        {flocks?.map((flock, i) => (
          <motion.div
            key={flock.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <GlassCard className={cn(
              'group h-full flex flex-col p-10',
              flock.status === 'archived' && 'opacity-60 grayscale-[0.8]'
            )}>
              <div className="flex justify-between items-start mb-10">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className={cn("text-3xl font-black tracking-tight", theme === 'dark' ? "text-white" : "text-slate-900")}>
                      {flock.name}
                    </h3>
                    {flock.status === 'active' ? (
                       <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_15px_#10b981]"></span>
                    ) : (
                        <span className="text-[10px] bg-slate-400/10 px-2.5 py-1 rounded-full uppercase text-slate-500 font-black tracking-widest">Archived</span>
                    )}
                  </div>
                  <p className="text-xs font-black text-slate-500 uppercase tracking-widest">{flock.breed}</p>
                </div>
                {flock.status === 'active' && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => archiveFlock(flock.id!)}
                  >
                    <Archive size={16} />
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-6 mb-10">
                <div className="bg-white/[0.02] border border-white/[0.05] rounded-3xl p-5 text-center flex flex-col justify-center">
                  <p className="text-[10px] text-slate-600 uppercase font-black tracking-widest mb-1.5">Live</p>
                  <p className={cn("text-2xl font-black tracking-tighter", theme === 'dark' ? "text-slate-200" : "text-slate-800")}>{flock.currentCount}</p>
                </div>
                <div className="bg-white/[0.02] border border-white/[0.05] rounded-3xl p-5 text-center flex flex-col justify-center">
                  <p className="text-[10px] text-slate-600 uppercase font-black tracking-widest mb-1.5">Initial</p>
                  <p className={cn("text-2xl font-black tracking-tighter", theme === 'dark' ? "text-slate-200" : "text-slate-800")}>{flock.initialCount}</p>
                </div>
                 <div className="bg-white/[0.02] border border-white/[0.05] rounded-3xl p-5 text-center flex flex-col justify-center">
                  <p className="text-[10px] text-slate-600 uppercase font-black tracking-widest mb-1.5">Age In Days</p>
                  <p className={cn("text-2xl font-black tracking-tighter", theme === 'dark' ? "text-slate-200" : "text-slate-800")}>
                    {Math.floor((Date.now() - new Date(flock.startDate).getTime()) / (1000 * 60 * 60 * 24))}
                  </p>
                </div>
              </div>

              <div className="mt-auto pt-8 border-t border-white/[0.05] flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-slate-500">
                    <Calendar size={16} className="opacity-60" />
                    <span className="text-xs font-bold tracking-tight">{formatDate(flock.startDate)}</span>
                </div>
                <Button variant="secondary" size="sm" className="opacity-0 group-hover:opacity-100 transition-all translate-y-1 group-hover:translate-y-0">
                   Analyze Cycle <ExternalLink size={14} />
                </Button>
              </div>
            </GlassCard>
          </motion.div>
        ))}

        {flocks?.length === 0 && (
          <div className="md:col-span-2 py-32 text-center opacity-60">
            <div className="inline-flex p-10 rounded-[2.5rem] bg-white/[0.02] mb-8 border border-white/[0.05]">
              <Calculator size={64} className="text-slate-700" />
            </div>
            <h3 className="text-2xl font-black mb-2 tracking-tighter uppercase tracking-widest">No Active Production</h3>
            <p className="text-slate-500 font-medium mb-10 max-w-sm mx-auto">Initialize your first batch to begin systemic performance monitoring.</p>
            <Button size="lg" onClick={() => setIsAdding(true)}>Initialize Primary Batch</Button>
          </div>
        )}
      </div>
    </div>
  );
}
