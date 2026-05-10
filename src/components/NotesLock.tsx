import React, { useState, useRef, useCallback } from 'react';
import { useVaultStore } from '../store';
import Webcam from 'react-webcam';
import { motion, AnimatePresence } from 'motion/react';
import { Share, MoreHorizontal, PenSquare, ChevronLeft } from 'lucide-react';

export default function NotesLock() {
  const [content, setContent] = useState('');
  const [shake, setShake] = useState(false);
  const [intruderFace, setIntruderFace] = useState<string | null>(null);
  
  const unlock = useVaultStore((state) => state.unlock);
  const webcamRef = useRef<Webcam>(null);

  const capture = useCallback(() => {
    return webcamRef.current?.getScreenshot();
  }, [webcamRef]);

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && content.trim().length >= 4) {
      e.preventDefault();
      
      const pinToTry = content.trim().split('\n').pop()?.trim(); // trying the last line
      if (!pinToTry) return;
      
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
          setContent('');
        }, 2000);
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#1c1c1e] text-white">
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
        className="flex-1 flex flex-col"
        animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}}
        transition={{ duration: 0.4 }}
      >
        <div className="flex items-center justify-between p-4 pt-12">
          <div className="flex items-center text-[#ffd60a] font-medium">
            <ChevronLeft size={24} className="mr-1" />
            <span className="text-lg">Folders</span>
          </div>
          <div className="flex items-center gap-6 text-[#ffd60a]">
            <Share size={22} className="cursor-pointer" />
            <MoreHorizontal size={22} className="cursor-pointer" />
          </div>
        </div>

        <div className="px-5 pt-2 pb-6 flex-1 flex flex-col">
          <textarea
            autoFocus
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyPress}
            className="w-full flex-1 bg-transparent border-none outline-none resize-none text-[17px] leading-relaxed font-sans placeholder-white/30"
            placeholder="Start typing..."
          />
        </div>
      </motion.div>
    </div>
  );
}
