import { DailyRecord } from '../types';

export interface FarmAlert {
  id: string;
  type: 'warning' | 'info' | 'good';
  message: string;
}

export const generateAlerts = (records: DailyRecord[]): FarmAlert[] => {
  const alerts: FarmAlert[] = [];
  
  if (records.length < 2) return alerts;

  // Sort records by date descending
  const sorted = [...records].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  const today = sorted[0];
  const yesterday = sorted[1];

  // 1. Egg Drop > 15%
  if (yesterday.eggs > 0) {
    const eggDrop = ((yesterday.eggs - today.eggs) / yesterday.eggs) * 100;
    if (eggDrop > 15) {
      alerts.push({
        id: 'egg-drop',
        type: 'warning',
        message: 'Egg production dropped sharply compared to yesterday.'
      });
    }
  }

  // 2. Mortality > 1% of flock (or just > 5 birds for simplicity in this demo logic if flock count unknown, but we have flock info elsewhere)
  // Let's say if deaths > 0 and it's increasing
  if (today.deaths > 0) {
     if (today.deaths > yesterday.deaths && today.deaths > 5) {
        alerts.push({
          id: 'mortality-rise',
          type: 'warning',
          message: 'Deaths are increasing. Check flock health immediately.'
        });
     } else if (today.deaths > 10) {
        alerts.push({
          id: 'high-mortality',
          type: 'warning',
          message: 'High number of deaths recorded today.'
        });
     }
  }

  // 3. Feed Increase > 20%
  if (yesterday.feed > 0) {
    const feedIncrease = ((today.feed - yesterday.feed) / yesterday.feed) * 100;
    if (feedIncrease > 20) {
      alerts.push({
        id: 'feed-spike',
        type: 'info',
        message: 'Significant increase in feed consumption observed.'
      });
    }
  }

  // 4. Good News
  if (today.eggs > yesterday.eggs && today.deaths === 0) {
     alerts.push({
       id: 'good-production',
       type: 'good',
       message: 'Production is improving with zero mortality. Keep it up!'
     });
  }

  return alerts;
};
