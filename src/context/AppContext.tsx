import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../db/db';

type Language = 'en' | 'sw';
type Theme = 'dark' | 'light';

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  t: (key: string) => string;
}

const translations = {
  en: {
    dashboard: 'Dashboard',
    flocks: 'My Flocks',
    addRecord: 'Add Record',
    history: 'History',
    morningFarmer: 'Morning, Farmer',
    overview: 'Overview',
    activeBirds: 'Active Birds',
    eggCollection: 'Egg Collection',
    mortalityRate: 'Mortality Rate',
    feedEfficiency: 'Feed Efficiency',
    recentLogs: 'Recent Logs',
    actionRequired: 'Action Required',
    orderFeed: 'Order Feed Now',
    newBatch: 'New Batch',
    saveRecord: 'Save Daily Record',
    mortality: 'Deaths',
    feed: 'Feed (KG)',
    water: 'Water (L)',
    eggs: 'Eggs',
    selectBatch: 'Select Batch',
    date: 'Date',
    notes: 'Observations/Notes',
    settings: 'Settings',
    languageName: 'Swahili',
    noRecords: 'No records found.',
  },
  sw: {
    dashboard: 'Dashibodi',
    flocks: 'Mifugo Yangu',
    addRecord: 'Ongeza Kumbukumbu',
    history: 'Historia',
    morningFarmer: 'Habari, Mkulima',
    overview: 'Maelezo ya Jumla',
    activeBirds: 'Ndege Walio Hai',
    eggCollection: 'Ukusanyaji wa Mayai',
    mortalityRate: 'Kiwango cha Vifo',
    feedEfficiency: 'Ufanisi wa Chakula',
    recentLogs: 'Kumbukumbu za Hivi Karibuni',
    actionRequired: 'Hatua Inahitajika',
    orderFeed: 'Agiza Chakula Sasa',
    newBatch: 'Kundi Jipya',
    saveRecord: 'Hifadhi Kumbukumbu',
    mortality: 'Vifo',
    feed: 'Chakula (KG)',
    water: 'Maji (L)',
    eggs: 'Mayai',
    selectBatch: 'Chagua Kundi',
    date: 'Tarehe',
    notes: 'Maoni / Maelezo',
    settings: 'Mipangilio',
    languageName: 'English',
    noRecords: 'Hakuna rekodi zilizopatikana.',
  }
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('en');
  const [theme, setTheme] = useState<Theme>('dark');
  const [dbError, setDbError] = useState<string | null>(null);

  useEffect(() => {
    // Load settings from Dexie
    const loadSettings = async () => {
      try {
        await db.open();
        const s = await db.settings.get('current');
        if (s) {
          setLanguage(s.language);
          setTheme(s.theme);
        } else {
          await db.settings.add({ id: 'current', language: 'en', theme: 'dark', eggPrice: 0.5, feedCost: 1.2 });
        }

        // Initialize Demo Data if empty
        const count = await db.flocks.count();
        if (count === 0) {
          const flockId = await db.flocks.add({
            name: 'Demo Flock - Alpha',
            breed: 'Lohmann Brown',
            initialCount: 500,
            currentCount: 495,
            startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            status: 'active'
          });

          // Add some records
          const now = new Date();
          for (let i = 0; i < 7; i++) {
            const date = new Date();
            date.setDate(now.getDate() - i);
            await db.records.add({
              flockId: flockId as number,
              date: date.toISOString().split('T')[0],
              eggs: Math.floor(400 + Math.random() * 50),
              feed: Math.floor(110 + Math.random() * 10),
              deaths: i === 3 ? 2 : 0,
              water: 150,
              notes: i === 0 ? 'Optimal production' : ''
            });
          }
        }
      } catch (err: any) {
        console.error('Failed to open database:', err);
        if (err.name === 'SecurityError' || err.message?.includes('denied permission')) {
          setDbError('Database access denied. Please ensure third-party site data is allowed in your browser settings.');
        } else {
          setDbError('Failed to initialize database.');
        }
      }
    };
    loadSettings();
  }, []);

  useEffect(() => {
    // Sync settings to Dexie
    if (db.isOpen()) {
      db.settings.update('current', { language, theme }).catch(() => {});
    }
    
    // Apply theme to document
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [language, theme]);

  const t = (key: string) => {
    return translations[language][key as keyof typeof translations['en']] || key;
  };

  return (
    <AppContext.Provider value={{ language, setLanguage, theme, setTheme, t }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
