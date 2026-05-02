import React from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { TrendingUp, Users, Skull, Egg, Calendar, Hash, AlertCircle, Info, CheckCircle } from 'lucide-react';
import { db } from '../db/db';
import { GlassCard, Button } from '../components/ui/Components';
import { calculateCumulativeMortality, calculateFlockAge, getLifecycleStage, calculateEfficiency } from '../services/poultryMath';
import { generateAlerts } from '../services/insightsService';
import { formatDate, cn } from '../lib/utils';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';

export function Dashboard() {
  const { t, theme } = useApp();
  
  // Queries
  const activeFlocks = useLiveQuery(() => db.flocks.where('status').equals('active').toArray());
  const settings = useLiveQuery(() => db.settings.get('current'));
  
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const statsData = useLiveQuery(async () => {
    const allRecentRecords = await db.records.where('date').aboveOrEqual(sevenDaysAgo).toArray();
    
    // Today's Aggregate (all flocks)
    const todayRecords = allRecentRecords.filter(r => new Date(r.date).getTime() >= todayStart.getTime());
    const todaySum = {
      eggs: todayRecords.reduce((sum, r) => sum + (r.eggs || 0), 0),
      feed: todayRecords.reduce((sum, r) => sum + (r.feed || 0), 0),
      deaths: todayRecords.reduce((sum, r) => sum + (r.deaths || 0), 0),
    };

    // 7 Day Aggregate
    const sevenDaySum = {
      eggs: allRecentRecords.reduce((sum, r) => sum + (r.eggs || 0), 0),
      feed: allRecentRecords.reduce((sum, r) => sum + (r.feed || 0), 0),
      deaths: allRecentRecords.reduce((sum, r) => sum + (r.deaths || 0), 0),
    };

    // Alerts
    const alerts = generateAlerts(allRecentRecords);

    return { todaySum, sevenDaySum, alerts };
  });

  const { todaySum, sevenDaySum, alerts } = statsData || { 
    todaySum: { eggs: 0, feed: 0, deaths: 0 }, 
    sevenDaySum: { eggs: 0, feed: 0, deaths: 0 },
    alerts: []
  };

  const eggPrice = settings?.eggPrice || 0.5;
  const feedCost = settings?.feedCost || 1.2;
  const profitToday = (todaySum.eggs * eggPrice) - (todaySum.feed * feedCost);
  const profitWeekly = (sevenDaySum.eggs * eggPrice) - (sevenDaySum.feed * feedCost);

  // Lifecycle & Efficiency calculations for the first active flock (standard for this view)
  const primaryFlock = activeFlocks?.[0];
  const ageInDays = primaryFlock ? calculateFlockAge(new Date(primaryFlock.startDate)) : 0;
  const lifecycle = getLifecycleStage(ageInDays);
  const efficiency = calculateEfficiency(sevenDaySum.eggs, sevenDaySum.feed, feedCost);
  const feedPerEggGrams = efficiency.feedPerEgg * 1000;
  const isInefficient = feedPerEggGrams > 140;

  if (activeFlocks && activeFlocks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
        <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mb-6 border border-emerald-500/20">
          <Hash className="text-emerald-500" size={32} />
        </div>
        <h2 className={cn("text-2xl font-bold mb-2", theme === 'dark' ? "text-white" : "text-slate-900")}>
          No Records Yet
        </h2>
        <p className="text-slate-400 max-w-sm mb-8">
          Start by adding today's data or create a batch in 'My Flocks'.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-20">
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-end"
      >
        <div>
          <h1 className={cn("text-5xl font-black mb-2 tracking-tight", theme === 'dark' ? "text-white" : "text-slate-900")}>
            {t('overview')}
          </h1>
          <p className="text-slate-500 text-sm font-medium tracking-wide flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Batch #2024-ALPHA • Layer Poultry Unit
          </p>
        </div>
        <div className="hidden sm:block text-right">
          <p className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] mb-2">Market Rates</p>
          <div className="flex gap-6 text-xs font-bold text-slate-400">
            <div className="flex flex-col items-end">
              <span className="text-[10px] uppercase text-slate-600 mb-0.5">Egg</span>
              <span className="text-emerald-500">${eggPrice.toFixed(2)}</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[10px] uppercase text-slate-600 mb-0.5">Feed</span>
              <span className="text-emerald-500">${feedCost.toFixed(2)}/kg</span>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Alerts Section */}
      {alerts.length > 0 && (
        <motion.section 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
           <h2 className="text-[10px] font-black uppercase text-slate-600 tracking-widest px-1">Insights & Intelligence</h2>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {alerts.map((alert, i) => (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + (i * 0.1) }}
                >
                  <GlassCard className={cn(
                    "flex items-center gap-5 p-5 border-l-4",
                    alert.type === 'warning' ? "border-l-rose-500 bg-rose-500/[0.03]" : 
                    alert.type === 'good' ? "border-l-emerald-500 bg-emerald-500/[0.03]" : 
                    "border-l-blue-500 bg-blue-500/[0.03]"
                  )}>
                    <div className={cn(
                      "p-2.5 rounded-xl",
                      alert.type === 'warning' ? "bg-rose-500/10 text-rose-500" : 
                      alert.type === 'good' ? "bg-emerald-500/10 text-emerald-500" : 
                      "bg-blue-500/10 text-blue-500"
                    )}>
                      {alert.type === 'warning' ? <AlertCircle size={20} /> : 
                       alert.type === 'good' ? <CheckCircle size={20} /> : 
                       <Info size={20} />}
                    </div>
                    <p className={cn("text-sm font-semibold tracking-tight", theme === 'dark' ? "text-slate-200" : "text-slate-800")}>
                      {alert.message}
                    </p>
                  </GlassCard>
                </motion.div>
              ))}
           </div>
        </motion.section>
      )}

      {/* Today's Summary Section */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="space-y-5"
      >
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[10px] font-black uppercase text-slate-600 tracking-widest">Global Performance • Today</h2>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Live Pulse</span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <GlassCard className="md:col-span-1 border-emerald-500/20 bg-emerald-500/[0.02] flex flex-col justify-between min-h-[180px] p-8">
            <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.1em] mb-3">Today's P&L</p>
              <h3 className={cn("text-4xl font-black tracking-tighter", profitToday >= 0 ? "text-emerald-500" : "text-rose-500")}>
                ${profitToday.toFixed(2)}
              </h3>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-black text-slate-600 uppercase tracking-widest">
              <TrendingUp size={14} className="text-emerald-500" />
              Calculated Realtime
            </div>
          </GlassCard>

          <GlassCard className="flex flex-col justify-between min-h-[180px] p-8">
            <div className="flex justify-between items-start">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.1em]">Collected Eggs</p>
              <Egg size={18} className="text-amber-400 opacity-60" />
            </div>
            <h3 className={cn("text-6xl font-black tracking-tighter", theme === 'dark' ? "text-white" : "text-slate-900")}>
              {todaySum.eggs}
            </h3>
          </GlassCard>

          <GlassCard className="flex flex-col justify-between min-h-[180px] p-8">
            <div className="flex justify-between items-start">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.1em]">Feed Intake</p>
              <Hash size={18} className="text-emerald-400 opacity-60" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <h3 className={cn("text-6xl font-black tracking-tighter", theme === 'dark' ? "text-white" : "text-slate-900")}>{todaySum.feed}</h3>
              <span className="text-xs font-black text-slate-600 uppercase">kg</span>
            </div>
          </GlassCard>

          <GlassCard className="flex flex-col justify-between min-h-[180px] p-8">
             <div className="flex justify-between items-start">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.1em]">Mortality</p>
              <Skull size={18} className="text-rose-500 opacity-60" />
            </div>
            <h3 className={cn("text-6xl font-black tracking-tighter", theme === 'dark' ? "text-white" : "text-slate-900")}>
              {todaySum.deaths}
            </h3>
          </GlassCard>
        </div>
      </motion.section>

      {/* Flock Status & Efficiency Section */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="space-y-5"
      >
        <h2 className="text-[10px] font-black uppercase text-slate-600 tracking-widest px-1">Health & Lifecycle Metrics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <GlassCard className="flex flex-col justify-between p-10">
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.1em] mb-1">Current Lifecycle</p>
                <h3 className={cn("text-3xl font-black tracking-tight", lifecycle.color)}>{lifecycle.stage}</h3>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 border border-blue-500/10">
                <Calendar size={24} />
              </div>
            </div>
            <p className="text-sm text-slate-400 font-medium leading-relaxed max-w-sm">
              {lifecycle.description}
            </p>
            <div className="mt-8 flex items-center gap-4">
              <div className="bg-white/5 h-1.5 flex-1 rounded-full overflow-hidden">
                <div 
                  className={cn("h-full rounded-full transition-all duration-1000", lifecycle.color.replace('text', 'bg'))}
                  style={{ width: `${Math.min(100, (ageInDays / 500) * 100)}%` }}
                ></div>
              </div>
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                Day {ageInDays}
              </span>
            </div>
          </GlassCard>

          <GlassCard className={cn(
            "flex flex-col justify-between p-10 border-l-4",
            isInefficient ? "border-l-rose-500 bg-rose-500/[0.01]" : "border-l-emerald-500 bg-emerald-500/[0.01]"
          )}>
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.1em] mb-1">Conversion Efficiency</p>
                <h3 className={cn("text-3xl font-black tracking-tight", theme === 'dark' ? "text-white" : "text-slate-900")}>
                  {feedPerEggGrams.toFixed(0)}g <span className="text-xs font-bold text-slate-600 uppercase ml-1">per unit</span>
                </h3>
              </div>
              <div className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center border",
                isInefficient ? "bg-rose-500/10 text-rose-500 border-rose-500/10" : "bg-emerald-500/10 text-emerald-500 border-emerald-500/10"
              )}>
                <TrendingUp size={24} />
              </div>
            </div>
            <div>
              <p className={cn(
                "text-sm font-bold mb-2 tracking-tight",
                isInefficient ? "text-rose-500" : "text-emerald-500"
              )}>
                {isInefficient ? "Feed usage is higher than expected." : "Feed efficiency is within optimal range."}
              </p>
              <div className="flex items-center justify-between pt-4 border-t border-white/[0.05]">
                <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Average Cost/Egg</span>
                <span className="text-sm font-black text-emerald-500">${efficiency.costPerEgg.toFixed(2)}</span>
              </div>
            </div>
          </GlassCard>
        </div>
      </motion.section>

      {/* 7 Day Stats Section */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="space-y-5"
      >
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[10px] font-black uppercase text-slate-600 tracking-widest">7-Day Rolling Aggregates</h2>
          <div className="text-right">
             <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em]">Net Profit: ${profitWeekly.toFixed(2)}</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <GlassCard className="flex items-center gap-6 p-8">
            <div className="w-16 h-16 rounded-3xl bg-amber-500/10 flex items-center justify-center text-amber-500 border border-amber-500/10 shadow-inner">
              <Egg size={28} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Harvest</p>
              <p className={cn("text-4xl font-black tracking-tighter", theme === 'dark' ? "text-white" : "text-slate-900")}>{sevenDaySum.eggs}</p>
            </div>
          </GlassCard>

          <GlassCard className="flex items-center gap-6 p-8">
            <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/10 shadow-inner">
              <Hash size={28} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Input</p>
              <p className={cn("text-4xl font-black tracking-tighter", theme === 'dark' ? "text-white" : "text-slate-900")}>{sevenDaySum.feed}kg</p>
            </div>
          </GlassCard>

          <GlassCard className="flex items-center gap-6 p-8">
            <div className="w-16 h-16 rounded-3xl bg-rose-500/10 flex items-center justify-center text-rose-500 border border-rose-500/10 shadow-inner">
              <Skull size={28} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Loss</p>
              <p className={cn("text-4xl font-black tracking-tighter", theme === 'dark' ? "text-white" : "text-slate-900")}>{sevenDaySum.deaths}</p>
            </div>
          </GlassCard>
        </div>
      </motion.section>

      {todaySum.eggs === 0 && todaySum.feed === 0 && (
         <motion.div
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           transition={{ delay: 0.8 }}
         >
           <GlassCard className="border-dashed border-2 dark:border-white/[0.05] border-slate-200 py-16 flex flex-col items-center justify-center text-center opacity-60">
              <div className="w-14 h-14 rounded-full bg-slate-500/10 flex items-center justify-center mb-5">
                <Calendar size={24} className="text-slate-500" />
              </div>
              <p className="text-slate-500 font-bold tracking-tight uppercase text-xs">No records initialized for the current session.</p>
              <p className="text-slate-600 text-[10px] mt-1 font-medium tracking-wide">Enter Today's harvest to populate insights.</p>
           </GlassCard>
         </motion.div>
      )}
    </div>
  );
}

