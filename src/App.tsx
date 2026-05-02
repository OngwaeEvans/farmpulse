/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Flocks } from './pages/Flocks';
import { AddRecord } from './pages/AddRecord';
import { History } from './pages/History';
import { AnimatePresence, motion } from 'motion/react';
import { AppProvider } from './context/AppContext';

export default function App() {
  const [activePage, setActivePage] = React.useState('dashboard');

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard />;
      case 'flocks':
        return <Flocks />;
      case 'add-record':
        return <AddRecord onNavigate={setActivePage} />;
      case 'history':
        return <History />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <AppProvider>
      <Layout activePage={activePage} onPageChange={setActivePage}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activePage}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="w-full"
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </Layout>
    </AppProvider>
  );
}
