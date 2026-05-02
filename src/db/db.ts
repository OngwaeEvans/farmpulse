import Dexie, { type Table } from 'dexie';
import { DailyRecord, Expense, Flock, FarmSettings } from '../types';

export class FarmPulseDB extends Dexie {
  flocks!: Table<Flock>;
  records!: Table<DailyRecord>; // Table name updated to 'records'
  expenses!: Table<Expense>;
  settings!: Table<FarmSettings>;

  constructor() {
    super('FarmPulseDB');
    this.version(2).stores({
      flocks: '++id, name, status, startDate',
      records: '++id, flockId, date, [flockId+date]',
      expenses: '++id, flockId, category, date',
      settings: 'id'
    });
  }
}

export const db = new FarmPulseDB();
