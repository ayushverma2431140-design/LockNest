import { useState, useRef, useCallback } from 'react';
import { useVaultStore } from '../store';
import Webcam from 'react-webcam';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Menu, Home, ChevronLeft, ChevronRight, Lock, Command, RefreshCw, Share } from 'lucide-react';

export default function BrowserLock() {
  const [url, setUrl] = useState('google.com');
  const [inputValue, setInputValue] = useState('google.com');
  const [intruderFace, setIntruderFace] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const unlock = useVaultStore((state) => state.unlock);
  const pin = useVaultStore((state) => state.pin);
  const webcamRef = useRef<Webcam>(null);

  const capture = useCallback(() => {
    return webcamRef.current?.getScreenshot();
  }, [webcamRef]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (intruderFace) return;

    setIsLoading(true);

    setTimeout(() => {
      let img = capture() || null;
      if (!img) {
        img = "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 24 24' fill='none' stroke='%23ff0000' stroke-width='1' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2'/%3E%3Ccircle cx='12' cy='7' r='4'/%3E%3C/svg%3E";
      }

      const isSuccess = unlock(inputValue, img);
      if (!isSuccess) {
        setIsLoading(false);
        setShake(true);
        setTimeout(() => setShake(false), 500);
        
        setIntruderFace(img);
        setTimeout(() => {
          setIntruderFace(null);
          setInputValue(url);
        }, 2000);
      }
    }, 500); // Fake loading spinner
  };

  return (
    <div className="flex flex-col h-full bg-white text-black relative">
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
            className="absolute inset-x-4 top-20 bottom-40 rounded-3xl z-50 bg-black/90 p-4 border border-red-500/50 shadow-[0_0_50px_rgba(239,68,68,0.5)] flex flex-col items-center justify-center overflow-hidden backdrop-blur-md"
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



      {/* Browser Body / Page Content */}
      <div className="flex-1 flex flex-col items-center pt-24 px-6 relative">
        <div className="text-6xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-br from-blue-500 via-red-500 to-yellow-500 mb-8">
          Search
        </div>
        
        <div className="w-full max-w-sm rounded-full border border-gray-300 px-4 py-3 flex items-center gap-3 shadow-sm hover:shadow-md transition-shadow">
          <Search size={20} className="text-gray-400" />
          <input 
            type="text" 
            placeholder="Search the web"
            className="flex-1 outline-none text-black bg-transparent"
            value={inputValue !== url ? inputValue : ''}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleSubmit(e);
              }
            }}
          />
        </div>
      </div>

      {/* Safari-like Bottom Address Bar */}
      <motion.div 
        animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}}
        transition={{ duration: 0.4 }}
        className="w-full bg-gray-100 border-t border-gray-200 pb-8 pt-2 px-4 shadow-[0_-5px_20px_rgba(0,0,0,0.05)] z-40"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="flex items-center gap-2 bg-white rounded-xl py-2 px-3 shadow-sm border border-gray-200">
            <span className="text-gray-400">Aa</span>
            <Lock size={14} className="text-gray-500 ml-1" />
            <input 
              type="text" 
              className="flex-1 outline-none text-center bg-transparent text-black text-sm"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onFocus={() => setInputValue('')}
              onBlur={() => {
                if (!inputValue) setInputValue(url);
              }}
            />
            {isLoading ? (
              <RefreshCw size={16} className="text-gray-400 animate-spin" />
            ) : (
              <button type="submit" className="text-blue-500 p-1">
                <RefreshCw size={16} className="text-gray-600 hover:text-black transition-colors" />
              </button>
            )}
          </div>
          
          {/* Bottom Nav Icons */}
          <div className="flex justify-between items-center px-4 text-gray-500">
            <ChevronLeft size={24} className="opacity-50" />
            <ChevronRight size={24} className="opacity-50" />
            <Share size={24} className="hover:text-blue-500 transition-colors" />
            <Home size={24} className="hover:text-blue-500 transition-colors" />
            <div className="w-6 h-6 rounded-md border-2 border-current flex items-center justify-center font-bold text-xs hover:text-blue-500 transition-colors">
              1
            </div>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
