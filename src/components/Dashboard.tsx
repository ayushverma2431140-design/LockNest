import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FolderLock, BookHeart, Sparkles, Settings as SettingsIcon } from 'lucide-react';
import { cn } from '../lib/utils';
import VaultTab from './tabs/VaultTab';
import NotesTab from './tabs/NotesTab';
import MemoriesTab from './tabs/MemoriesTab';
import SettingsTab from './tabs/SettingsTab';

import ScannerTab from './tabs/ScannerTab';
import { QrCode } from 'lucide-react';

const TABS = [
  { id: 'vault', label: 'Vault', icon: FolderLock },
  { id: 'scanner', label: 'Scanner', icon: QrCode },
  { id: 'notes', label: 'Notes', icon: BookHeart },
  { id: 'memories', label: 'Memories', icon: Sparkles },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
];

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('vault');

  return (
    <div className="flex flex-col h-full bg-[#050510]">
      {/* Content Area */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="h-full w-full absolute top-0 left-0"
          >
            {activeTab === 'vault' && <VaultTab />}
            {activeTab === 'scanner' && <ScannerTab />}
            {activeTab === 'notes' && <NotesTab />}
            {activeTab === 'memories' && <MemoriesTab />}
            {activeTab === 'settings' && <SettingsTab />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Floating Bottom Nav */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-[360px] z-50">
        <div className="glass-panel rounded-full flex items-center justify-between px-2 py-2 shadow-2xl">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="relative flex flex-col items-center justify-center w-16 h-12 rounded-full transition-colors"
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTabIndicator"
                    className="absolute inset-0 bg-white/10 rounded-full"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <Icon 
                  size={20} 
                  className={cn(
                    "transition-all z-10",
                    isActive ? "text-[var(--color-neon-pink)] drop-shadow-[0_0_8px_rgba(255,42,133,0.8)]" : "text-white/50"
                  )} 
                />
                <span className={cn(
                  "text-[10px] mt-1 z-10 font-medium transition-all",
                  isActive ? "text-white" : "text-white/40 opacity-0 scale-75"
                )}>
                  {tab.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  );
}
