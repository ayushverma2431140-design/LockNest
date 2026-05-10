import { useState, useRef, useCallback } from 'react';
import { useVaultStore } from '../store';
import Webcam from 'react-webcam';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { Camera } from 'lucide-react';

const BUTTONS = [
  'AC', '+/-', '%', '÷',
  '7', '8', '9', '×',
  '4', '5', '6', '-',
  '1', '2', '3', '+',
  '0', '.', '='
];

export default function CalculatorLock() {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');
  const [shake, setShake] = useState(false);
  const [intruderFace, setIntruderFace] = useState<string | null>(null);
  const [hiddenEntry, setHiddenEntry] = useState('');
  
  const unlock = useVaultStore((state) => state.unlock);
  const pin = useVaultStore((state) => state.pin);
  const webcamRef = useRef<Webcam>(null);

  const capture = useCallback(() => {
    return webcamRef.current?.getScreenshot();
  }, [webcamRef]);

  const handlePress = (btn: string) => {
    if (intruderFace) return;

    if (btn === 'AC') {
      setDisplay('0');
      setEquation('');
      setHiddenEntry('');
      return;
    }

    if (btn === '=') {
      let img = capture() || null;
      if (!img) {
        // Fallback for camera loading / denied
        img = "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 24 24' fill='none' stroke='%23ff0000' stroke-width='1' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2'/%3E%3Ccircle cx='12' cy='7' r='4'/%3E%3C/svg%3E";
      }

      // Check against hidden entry first, then fallback to display
      const isSuccess = unlock(hiddenEntry, img) || unlock(display, img);
      if (!isSuccess) {
        setShake(true);
        setTimeout(() => setShake(false), 500);
        
        setIntruderFace(img);
        setTimeout(() => {
          setIntruderFace(null);
          setDisplay('0');
          setEquation('');
          setHiddenEntry('');
        }, 2000);
      }
      return;
    }

    setHiddenEntry((prev) => prev + btn);

    // Normal calc behavior simulation
    if (display === 'Error' || (display === '0' && equation === '')) {
      setDisplay(btn);
    } else {
      setDisplay((prev) => (prev + btn).slice(0, 10));
    }
  };

  return (
    <div className="flex flex-col h-full bg-black">
      {/* Hidden webcam for intruder catcher */}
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
            className="absolute inset-x-4 top-20 bottom-4 rounded-3xl z-50 bg-black/90 p-4 border border-red-500/50 shadow-[0_0_50px_rgba(239,68,68,0.5)] flex flex-col items-center justify-center overflow-hidden backdrop-blur-md"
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



      <motion.div 
        className="flex-1 flex flex-col justify-end p-4 sm:p-6"
        animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}}
        transition={{ duration: 0.4 }}
      >
        <div className="text-right text-white/50 text-xl sm:text-2xl h-8 mb-2 font-display">
          {equation}
        </div>
        <div className="text-right text-white text-5xl sm:text-7xl font-display font-light truncate">
          {display}
        </div>
      </motion.div>

      <div className="grid grid-cols-4 gap-3 sm:gap-4 p-4 sm:p-6 pb-6 sm:pb-12">
        {BUTTONS.map((btn, i) => (
          <button
            key={i}
            onClick={() => handlePress(btn)}
            className={cn(
              "h-14 w-14 sm:w-[4.5rem] sm:h-[4.5rem] mx-auto rounded-full text-xl sm:text-2xl flex items-center justify-center transition-all bg-opacity-20 active:bg-opacity-40",
              btn === '0' && "col-span-2 w-full justify-start pl-5 sm:pl-6",
              ['÷', '×', '-', '+', '='].includes(btn) 
                ? "bg-[var(--color-neon-pink)] text-white font-medium shadow-[0_0_15px_rgba(255,42,133,0.3)]"
                : ['AC', '+/-', '%'].includes(btn)
                ? "bg-white/20 text-white"
                : "bg-white/10 text-white backdrop-blur-md"
            )}
          >
            {btn}
          </button>
        ))}
      </div>
    </div>
  );
}
