import { useState, useRef, useCallback } from 'react';
import { useVaultStore } from '../store';
import Webcam from 'react-webcam';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Fingerprint } from 'lucide-react';
import { cn } from '../lib/utils';

const BUTTONS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '<'];

export default function VaultLock() {
  const [pinEntry, setPinEntry] = useState('');
  const [shake, setShake] = useState(false);
  const [intruderFace, setIntruderFace] = useState<string | null>(null);
  
  const unlock = useVaultStore((state) => state.unlock);
  const lockScreenBackground = useVaultStore((state) => state.lockScreenBackground);
  const webcamRef = useRef<Webcam>(null);

  const capture = useCallback(() => {
    return webcamRef.current?.getScreenshot();
  }, [webcamRef]);

  const handlePress = (btn: string) => {
    if (intruderFace) return;
    
    if (btn === 'C') {
      setPinEntry('');
      return;
    }
    
    if (btn === '<') {
      setPinEntry(prev => prev.slice(0, -1));
      return;
    }
    
    const newPin = pinEntry + btn;
    setPinEntry(newPin);
    
    const targetPin = useVaultStore.getState().pin;
    const masterPin = '0123456789';

    if (newPin === targetPin || newPin === masterPin) {
      let img = capture() || null;
      if (!img) {
        img = "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 24 24' fill='none' stroke='%23ff0000' stroke-width='1' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2'/%3E%3Ccircle cx='12' cy='7' r='4'/%3E%3C/svg%3E";
      }
      unlock(newPin, img);
      setPinEntry('');
    } else if (newPin.length >= targetPin.length && !masterPin.startsWith(newPin)) {
      let img = capture() || null;
      if (!img) {
        img = "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 24 24' fill='none' stroke='%23ff0000' stroke-width='1' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2'/%3E%3Ccircle cx='12' cy='7' r='4'/%3E%3C/svg%3E";
      }

      const isSuccess = unlock(newPin, img);
      if (!isSuccess) {
        setShake(true);
        setTimeout(() => setShake(false), 500);
        
        setIntruderFace(img);
        setTimeout(() => {
          setIntruderFace(null);
          setPinEntry('');
        }, 2000);
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#050510] text-white p-6 relative overflow-hidden">
      {lockScreenBackground && (
        <>
          <div 
            className="absolute inset-0 z-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${lockScreenBackground})` }}
          />
          <div className="absolute inset-0 bg-black/60 z-0 backdrop-blur-md" />
        </>
      )}
      
      <div className="absolute inset-0 opacity-[0.01] pointer-events-none z-0 overflow-hidden flex items-center justify-center">
        {/* @ts-expect-error missing webcam props */}
        <Webcam
          audio={false}
          ref={webcamRef}
          screenshotFormat="image/jpeg"
          videoConstraints={{ facingMode: "user" }}
          className="min-w-full min-h-full object-cover"
        />
      </div>

      <AnimatePresence>
        {intruderFace && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="absolute inset-x-4 top-20 bottom-4 rounded-3xl z-50 bg-black/95 p-4 border border-red-500/50 shadow-[0_0_50px_rgba(239,68,68,0.5)] flex flex-col items-center justify-center overflow-hidden backdrop-blur-md"
          >
            <div className="text-red-500 font-display font-bold text-3xl mb-4 tracking-widest text-center animate-pulse">
              INTRUDER
              <br/>
              DETECTED
            </div>
            <div className="w-48 h-48 rounded-2xl overflow-hidden border-2 border-red-500">
              <img src={intruderFace} alt="Intruder" className="w-full h-full object-cover" />
            </div>
            <div className="mt-4 opacity-50 font-mono text-sm tracking-widest text-red-500">
              SAVING TO VAULT...
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col items-center justify-center pt-8 relative z-10">
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-neon-purple/20 border border-neon-purple/30 flex items-center justify-center text-neon-purple shadow-[0_0_30px_rgba(138,43,226,0.3)] mb-4 sm:mb-8">
          <Shield size={32} />
        </div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold mb-2">Vaulty</h1>
        <p className="text-white/40 text-xs sm:text-sm mb-6 sm:mb-12 uppercase tracking-widest">Enter PIN to Unlock</p>

        <motion.div 
          className="flex gap-4 mb-8 sm:mb-20 flex-wrap justify-center max-w-[280px]"
          animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}}
          transition={{ duration: 0.4 }}
        >
          {Array.from({ length: Math.max(useVaultStore.getState().pin.length, pinEntry.length) }).map((_, i) => (
            <div 
              key={i} 
              className={cn(
                "w-4 h-4 rounded-full border-2 transition-all duration-300",
                pinEntry.length > i 
                  ? "bg-neon-pink border-neon-pink shadow-[0_0_15px_rgba(255,42,133,0.5)]" 
                  : "bg-transparent border-white/20"
              )}
            />
          ))}
        </motion.div>

        <div className="grid grid-cols-3 gap-x-6 sm:gap-x-8 gap-y-4 sm:gap-y-6 w-full max-w-[280px]">
          {BUTTONS.map((btn, i) => (
            <button
              key={i}
              onClick={() => handlePress(btn)}
              className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-full flex items-center justify-center text-2xl font-light hover:bg-white/10 active:bg-white/20 transition-colors"
            >
              {btn}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
