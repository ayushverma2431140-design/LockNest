/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { useVaultStore } from './store';
import CalculatorLock from './components/CalculatorLock';
import NotesLock from './components/NotesLock';
import WeatherLock from './components/WeatherLock';
import BrowserLock from './components/BrowserLock';
import VaultLock from './components/VaultLock';
import Dashboard from './components/Dashboard';
import RecoveryOverlay from './components/RecoveryOverlay';

export default function App() {
  const { isLocked, stealthMode, fakeAppIcon, showRecovery, setStealthMode } = useVaultStore();

  useEffect(() => {
    if (stealthMode) {
      document.title = fakeAppIcon;
      const link = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
      if (link) {
         if (fakeAppIcon === 'Calculator') {
          link.href = 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🧮</text></svg>';
        } else if (fakeAppIcon === 'Notes') {
          link.href = 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>📝</text></svg>';
        } else if (fakeAppIcon === 'Weather') {
          link.href = 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>☀️</text></svg>';
        } else if (fakeAppIcon === 'Browser') {
          link.href = 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🌐</text></svg>';
        }
      }
    } else {
      document.title = 'Vaulty';
      const link = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
      if (link) {
        link.href = '/vite.svg'; // Default or original icon
      }
    }
  }, [stealthMode, fakeAppIcon]);

  let CurrentLock = VaultLock;
  if (stealthMode) {
    if (fakeAppIcon === 'Calculator') CurrentLock = CalculatorLock;
    else if (fakeAppIcon === 'Notes') CurrentLock = NotesLock;
    else if (fakeAppIcon === 'Weather') CurrentLock = WeatherLock;
    else if (fakeAppIcon === 'Browser') CurrentLock = BrowserLock;
  }

  return (
    <div className="min-h-screen bg-black text-white selection:bg-neon-pink/30 flex justify-center w-full">
      <div className="w-full max-w-md h-[100dvh] relative overflow-hidden bg-[#050510] shadow-2xl shadow-neon-pink/10 sm:border-x sm:border-white/5 mx-auto flex flex-col">
        {isLocked ? <CurrentLock /> : <Dashboard />}
        {isLocked && showRecovery && <RecoveryOverlay />}
      </div>
    </div>
  );
}
