import React from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db';
import { GlassCard } from '../components/ui/Components';
import { formatDate, cn } from '../lib/utils';
import { Skull, Egg, Droplet, Hash } from 'lucide-react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';

export function History() {
  const { t, theme } = useApp();
  const records = useLiveQuery(() => db.records.orderBy('date').reverse().toArray());
  const flocks = useLiveQuery(() => db.flocks.toArray());

  const getFlockName = (id: number) => {
    return flocks?.find(f => f.id === id)?.name || 'Unknown Flock';
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-20">
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className={cn("text-5xl font-black mb-2 tracking-tight", theme === 'dark' ? "text-white" : "text-slate-900")}>
          {t('history')}
        </h1>
        <p className="text-slate-500 text-sm font-medium tracking-wide">Comprehensive harvest logs and historical performance</p>
      </motion.header>

      <div className="space-y-4">
        {records?.length === 0 && (
          <GlassCard className="text-center py-24 border-dashed">
             <p className="text-slate-500 font-bold uppercase text-xs tracking-widest">{t('noRecords')}</p>
          </GlassCard>
        )}
        
        {records?.map((record, i) => (
          <motion.div
            key={record.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(0.5, i * 0.05) }}
          >
            <GlassCard className="grid grid-cols-1 md:grid-cols-5 gap-8 items-center p-8">
              <div className="md:col-span-1">
                <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-1">{formatDate(record.date)}</p>
                <p className="text-sm text-emerald-500 font-bold tracking-tight">{getFlockName(record.flockId)}</p>
              </div>
              
              <div className="md:col-span-3 grid grid-cols-2 sm:grid-cols-4 gap-6">
                <div className="flex flex-col">
                  <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                    <Egg size={10} className="text-amber-400" />
                    {t('eggs')}
                  </span>
                  <span className={cn("text-xl font-black tracking-tight", theme === 'dark' ? 'text-white' : 'text-slate-900')}>
                    {record.eggs}
                  </span>
                </div>

                <div className="flex flex-col">
                  <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                    <Hash size={10} className="text-emerald-400" />
                    {t('feed')}
                  </span>
                  <span className={cn("text-xl font-black tracking-tight", theme === 'dark' ? 'text-white' : 'text-slate-900')}>
                    {record.feed}<span className="text-[10px] text-slate-500 ml-0.5">kg</span>
                  </span>
                </div>

                <div className="flex flex-col">
                  <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                    <Skull size={10} className="text-rose-500" />
                    Loss
                  </span>
                  <span className={cn("text-xl font-black tracking-tight", theme === 'dark' ? 'text-white' : 'text-slate-900')}>
                    {record.deaths}
                  </span>
                </div>
                
                <div className="flex flex-col">
                  <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                    <Droplet size={10} className="text-blue-400" />
                    {t('water')}
                  </span>
                  <span className={cn("text-xl font-black tracking-tight", theme === 'dark' ? 'text-white' : 'text-slate-900')}>
                    {record.water}<span className="text-[10px] text-slate-500 ml-0.5">L</span>
                  </span>
                </div>
              </div>

              <div className="md:col-span-1 flex justify-end">
                  {record.notes ? (
                      <span className="text-[11px] text-slate-500 font-medium italic border-l-2 border-white/5 pl-4 max-w-[150px] truncate">
                          "{record.notes}"
                      </span>
                  ) : (
                    <span className="text-[10px] text-slate-700 font-black uppercase tracking-[0.2em]">No Notes</span>
                  )}
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
