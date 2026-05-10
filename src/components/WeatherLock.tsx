import { useState, useRef, useCallback } from 'react';
import { useVaultStore } from '../store';
import Webcam from 'react-webcam';
import { motion, AnimatePresence } from 'motion/react';
import { CloudRain, Sun, Wind, Cloud, List, MapPin } from 'lucide-react';

export default function WeatherLock() {
  const [pinEntry, setPinEntry] = useState('');
  const [shake, setShake] = useState(false);
  const [intruderFace, setIntruderFace] = useState<string | null>(null);
  
  const unlock = useVaultStore((state) => state.unlock);
  const webcamRef = useRef<Webcam>(null);

  const capture = useCallback(() => {
    return webcamRef.current?.getScreenshot();
  }, [webcamRef]);

  const handleTapDigit = (digit: string) => {
    setPinEntry(prev => {
      const newPin = prev + digit;
      if (newPin.length === 4) {
        verifyPin(newPin);
        return '';
      }
      return newPin;
    });
  };

  const verifyPin = (pinToTry: string) => {
    let img = capture() || null;
    if (!img) {
      img = "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 24 24' fill='none' stroke='%23ff0000' stroke-width='1' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2'/%3E%3Ccircle cx='12' cy='7' r='4'/%3E%3C/svg%3E";
    }

    const isSuccess = unlock(pinToTry, img);
    if (!isSuccess) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      
      setIntruderFace(img);
      setTimeout(() => {
        setIntruderFace(null);
      }, 2000);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#1c3a5e] to-[#4c7a9e] text-white">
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
        className="flex-1 flex flex-col p-6 pt-16"
        animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}}
        transition={{ duration: 0.4 }}
      >
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 mb-1">
            <MapPin size={16} />
            <h1 className="text-2xl font-light">Cupertino</h1>
          </div>
          <p className="text-6xl font-light mt-4">72°</p>
          <p className="mt-2 text-white/80 font-medium">Mostly Clear</p>
          <p className="text-sm font-medium mt-1">H:80° L:59°</p>
        </div>
        
        <div className="mt-8 bg-black/20 rounded-3xl p-4 backdrop-blur-md">
          <p className="text-xs font-semibold mb-4 border-b border-white/20 pb-3 uppercase tracking-wider">
             Tap the forecast to enter PIN
          </p>
          <div className="grid grid-cols-5 gap-y-6">
            {[
              { time: "12 AM", temp: 1, icon: <Sun size={20}/> },
              { time: "1 AM", temp: 2, icon: <Cloud size={20}/> },
              { time: "2 AM", temp: 3, icon: <CloudRain size={20}/> },
              { time: "3 AM", temp: 4, icon: <Wind size={20}/> },
              { time: "4 AM", temp: 5, icon: <Sun size={20}/> },
              { time: "5 AM", temp: 6, icon: <Cloud size={20}/> },
              { time: "6 AM", temp: 7, icon: <CloudRain size={20}/> },
              { time: "7 AM", temp: 8, icon: <Wind size={20}/> },
              { time: "8 AM", temp: 9, icon: <Sun size={20}/> },
              { time: "9 AM", temp: 0, icon: <Cloud size={20}/> }
            ].map((item, i) => (
              <div 
                key={i} 
                className="flex flex-col items-center cursor-pointer active:scale-95 transition-transform"
                onClick={() => handleTapDigit(item.temp.toString())}
              >
                <span className="text-[10px] font-medium text-white/60">{item.time}</span>
                <div className="my-2 text-white/80">{item.icon}</div>
                <span className="text-base font-semibold">{item.temp}°</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
      <div className="h-16 border-t border-white/20 flex items-center justify-between px-6 bg-black/10 backdrop-blur-md">
        <MapPin size={24} className="text-white/80" />
        <div className="flex gap-2">
          <div className="w-2 h-2 rounded-full bg-white" />
          <div className="w-2 h-2 rounded-full bg-white/40" />
        </div>
        <List size={24} className="text-white/80" />
      </div>
    </div>
  );
}
