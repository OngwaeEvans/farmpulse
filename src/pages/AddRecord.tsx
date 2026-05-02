import React from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Save, AlertCircle, Egg, Hash } from 'lucide-react';
import { db } from '../db/db';
import { GlassCard, Button } from '../components/ui/Components';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { cn } from '../lib/utils';

export function AddRecord({ onNavigate }: { onNavigate?: (page: string) => void }) {
  const { t, theme } = useApp();
  const activeFlocks = useLiveQuery(() => db.flocks.where('status').equals('active').toArray());
  const [selectedFlockId, setSelectedFlockId] = React.useState<string>('');
  
  const [formData, setFormData] = React.useState({
    date: new Date().toISOString().split('T')[0],
    deaths: 0,
    feed: 0,
    eggs: 0
  });

  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (activeFlocks && activeFlocks.length === 1 && !selectedFlockId) {
      setSelectedFlockId(activeFlocks[0].id!.toString());
    }
  }, [activeFlocks, selectedFlockId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFlockId) return;

    setSaving(true);
    try {
      const flockId = parseInt(selectedFlockId);
      
      await db.records.add({
        flockId,
        date: new Date(formData.date),
        deaths: formData.deaths,
        feed: formData.feed,
        water: 0, // Defaulting as not in minimal request
        eggs: formData.eggs,
      });

      const flock = await db.flocks.get(flockId);
      if (flock) {
        await db.flocks.update(flockId, {
          currentCount: Math.max(0, flock.currentCount - formData.deaths)
        });
      }

      // Quick visual feedback before navigating
      setTimeout(() => {
        if (onNavigate) onNavigate('dashboard');
      }, 500);
      
    } catch (err) {
      console.error('Failed to save record:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-12 pb-20">
      <header className="text-center">
        <h1 className={cn("text-5xl font-black mb-2 tracking-tighter uppercase", theme === 'dark' ? "text-white" : "text-slate-900")}>
          {t('addRecord')}
        </h1>
        <p className="text-slate-500 text-sm font-medium tracking-wide">Daily performance and harvest log entry</p>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <form onSubmit={handleSubmit} className="space-y-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] ml-1">{t('selectBatch')}</label>
              <select
                value={selectedFlockId}
                onChange={(e) => setSelectedFlockId(e.target.value)}
                className={cn(
                   "w-full border-2 rounded-2xl px-6 py-4 text-lg font-black tracking-tight focus:outline-none focus:border-emerald-500 transition-all appearance-none",
                   theme === 'dark' ? "bg-white/[0.03] border-white/5 text-white" : "bg-white border-slate-100 text-slate-900 shadow-sm"
                )}
                required
              >
                <option value="" disabled>{t('selectBatch')}...</option>
                {activeFlocks?.map(f => (
                  <option key={f.id} value={f.id} className="bg-slate-900 text-white font-medium">
                    {f.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] ml-1">{t('date')}</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className={cn(
                   "w-full border-2 rounded-2xl px-6 py-4 text-lg font-black tracking-tight focus:outline-none focus:border-emerald-500 transition-all",
                   theme === 'dark' ? "bg-white/[0.03] border-white/5 text-white" : "bg-white border-slate-100 text-slate-900 shadow-sm"
                )}
                required
              />
            </div>
          </div>

          <div className="space-y-8">
              {/* Eggs - Massive Input */}
              <div className="space-y-4">
                <div className="flex justify-center items-center gap-3">
                  <Egg size={16} className="text-amber-500" />
                  <label className="text-xs font-black uppercase text-slate-500 tracking-[0.3em]">{t('eggs')}</label>
                </div>
                <input
                  type="number"
                  min="0"
                  required
                  placeholder="0"
                  value={formData.eggs || ''}
                  onChange={(e) => setFormData({ ...formData, eggs: Math.max(0, parseInt(e.target.value) || 0) })}
                  className={cn(
                    "w-full text-center text-8xl font-black py-12 rounded-[2.5rem] border-2 transition-all focus:outline-none focus:border-amber-500/50 focus:ring-8 focus:ring-amber-500/5",
                    theme === 'dark' ? "bg-white/[0.02] border-white/5 text-white" : "bg-white border-slate-100 text-slate-900 shadow-xl shadow-amber-500/[0.02]"
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-8">
                {/* Feed */}
                <div className="space-y-4">
                  <div className="flex justify-center items-center gap-2">
                    <Hash size={14} className="text-emerald-500" />
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">{t('feed')} (KG)</label>
                  </div>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    placeholder="0.0"
                    value={formData.feed || ''}
                    onChange={(e) => setFormData({ ...formData, feed: Math.max(0, parseFloat(e.target.value) || 0) })}
                    className={cn(
                      "w-full text-center text-4xl font-black py-8 rounded-3xl border-2 transition-all focus:outline-none focus:border-emerald-500/50 focus:ring-8 focus:ring-emerald-500/5",
                      theme === 'dark' ? "bg-white/[0.02] border-white/5 text-white" : "bg-white border-slate-100 text-slate-900 shadow-lg shadow-emerald-500/[0.02]"
                    )}
                  />
                </div>

                {/* Deaths */}
                <div className="space-y-4">
                  <div className="flex justify-center items-center gap-2">
                    <AlertCircle size={14} className="text-rose-500" />
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">{t('mortality')}</label>
                  </div>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="0"
                    value={formData.deaths || ''}
                    onChange={(e) => setFormData({ ...formData, deaths: Math.max(0, parseInt(e.target.value) || 0) })}
                    className={cn(
                      "w-full text-center text-4xl font-black py-8 rounded-3xl border-2 transition-all focus:outline-none focus:border-rose-500/50 focus:ring-8 focus:ring-rose-500/5",
                      theme === 'dark' ? "bg-white/[0.02] border-white/5 text-white" : "bg-white border-slate-100 text-slate-900 shadow-lg shadow-rose-500/[0.02]"
                    )}
                  />
                </div>
              </div>
          </div>

          <div className="pt-6">
            <Button 
              type="submit" 
              className="w-full py-8 text-2xl font-black tracking-widest uppercase shadow-2xl shadow-emerald-500/20 rounded-[1.5rem]" 
              disabled={saving || !selectedFlockId}
            >
              {saving ? 'Processing...' : ( <><Save size={24} className="mr-2" /> {t('saveRecord')}</> )}
            </Button>
            <p className="text-center text-[10px] text-slate-600 font-black uppercase mt-8 tracking-[0.3em]">
              Validated Secure Local Storage Entry
            </p>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
