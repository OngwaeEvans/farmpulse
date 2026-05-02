import { differenceInDays } from 'date-fns';
import { DailyRecord, Flock } from '../types';

export const calculateFlockAge = (startDate: Date): number => {
  return differenceInDays(new Date(), startDate);
};

export const calculateMortalityRate = (mortality: number, totalBirds: number): number => {
  if (totalBirds === 0) return 0;
  return (mortality / totalBirds) * 100;
};

export const calculateCumulativeMortality = (records: DailyRecord[], initialCount: number): number => {
  const totalDeaths = records.reduce((sum, record) => sum + record.deaths, 0);
  return (totalDeaths / initialCount) * 100;
};

export const calculateFCR = (totalFeed: number, totalWeightGain: number): number => {
  if (totalWeightGain === 0) return 0;
  return totalFeed / totalWeightGain;
};

export const calculateFeedPerBird = (feed: number, birdCount: number): number => {
  if (birdCount === 0) return 0;
  return (feed * 1000) / birdCount; // in grams
};

export const getLifecycleStage = (ageInDays: number) => {
  if (ageInDays < 150) {
    return {
      stage: 'Early Stage',
      description: 'Your flock is in the initial development and early laying phase.',
      color: 'text-blue-400'
    };
  }
  if (ageInDays < 300) {
    return {
      stage: 'Peak Production',
      description: 'The flock is at its most productive period. Ensure optimal nutrition.',
      color: 'text-emerald-400'
    };
  }
  return {
    stage: 'Decline Stage',
    description: 'Natural production decline. Consider transition or replacement planning.',
    color: 'text-amber-400'
  };
};

export const calculateEfficiency = (eggs: number, feed: number, feedCost: number) => {
  if (eggs === 0) return { feedPerEgg: 0, costPerEgg: 0 };
  const feedPerEgg = feed / eggs;
  const costPerEgg = feedPerEgg * feedCost;
  return { feedPerEgg, costPerEgg };
};
