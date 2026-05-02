export interface Flock {
  id?: number;
  name: string;
  breed: string;
  startDate: Date;
  initialCount: number;
  currentCount: number;
  status: 'active' | 'archived';
  notes?: string;
}

export interface FarmSettings {
  id: string; // 'current'
  eggPrice: number;
  feedCost: number;
  language: 'en' | 'sw';
  theme: 'dark' | 'light';
}

export interface DailyRecord {
  id?: number;
  flockId: number;
  date: Date;
  deaths: number;    // Renamed from mortality
  feed: number;      // Renamed from feedAmount
  water: number;
  eggs: number;      // Renamed from eggsCollected
  notes?: string;
}

export interface Expense {
  id?: number;
  flockId: number;
  category: 'feed' | 'vets' | 'labor' | 'other';
  amount: number;
  date: Date;
  description: string;
}
