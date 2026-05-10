import { useState, useRef } from 'react';
import { useVaultStore, IntruderCapture } from '../../store';
import { ShieldAlert, KeyRound, Ghost, Trash2, X, HelpCircle, RotateCcw, Image as ImageIcon, Download } from 'lucide-react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';
import JSZip from 'jszip';

export default function SettingsTab() {
  const { pin, setPin, lock, intruders, clearIntruders, stealthMode, setStealthMode, fakeAppIcon, setFakeAppIcon, securityQuestion, securityAnswer, setSecurityQuestion, resetVault, lockScreenBackground, setLockScreenBackground } = useVaultStore();
  const [showPinInput, setShowPinInput] = useState(false);
  const bgInputRef = useRef<HTMLInputElement>(null);
  const [newPin, setNewPin] = useState('');
  const [showSecurityQuestionInput, setShowSecurityQuestionInput] = useState(false);
  const [newQuestion, setNewQuestion] = useState(securityQuestion);
  const [newAnswer, setNewAnswer] = useState(securityAnswer);
  const [previewIntruder, setPreviewIntruder] = useState<IntruderCapture | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleUpdatePin = () => {
    if (newPin.length > 0) {
      setPin(newPin);
      setShowPinInput(false);
      setNewPin('');
    }
  };

  const handleUpdateSecurityQuestion = () => {
    if (newQuestion.length > 0 && newAnswer.length > 0) {
      setSecurityQuestion(newQuestion, newAnswer);
      setShowSecurityQuestionInput(false);
    }
  };

  const handleResetVault = () => {
    resetVault();
    setShowResetConfirm(false);
  };

  const handleExportIntruders = async () => {
    try {
      const zip = new JSZip();
      
      // Create a folder for images
      const imgFolder = zip.folder("images");
      
      // Create log data
      const logs = intruders.map(intruder => {
        // Extract base64 part
        if (intruder.imageSrc && intruder.imageSrc.includes(',')) {
          const base64Data = intruder.imageSrc.split(',')[1];
          const fileName = `intruder_${intruder.date}_${intruder.id}.jpg`;
          imgFolder?.file(fileName, base64Data, {base64: true});
        }
        
        return {
          id: intruder.id,
          date: format(intruder.date, 'yyyy-MM-dd HH:mm:ss'),
          codeAttempted: intruder.codeAttempted,
          hasImage: !!intruder.imageSrc
        };
      });
      
      // Add log json
      zip.file("intruder_logs.json", JSON.stringify(logs, null, 2));
      
      // Generate zip and download
      const content = await zip.generateAsync({type: "blob"});
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = `intruder_export_${format(new Date(), 'yyyyMMdd_HHmmss')}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Failed to export intruders", e);
    }
  };

  return (
    <div className="h-full w-full flex flex-col pt-8 pb-32 px-6">
      <h1 className="text-3xl font-display font-bold mb-8">Settings</h1>

      <div className="space-y-6">
        
        {/* Security Section */}
        <div className="glass-panel rounded-3xl p-5 space-y-4">
          <h2 className="text-sm font-semibold tracking-wider text-white/40 uppercase mb-2">Security</h2>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-neon-blue">
                <KeyRound size={20} />
              </div>
              <div>
                <p className="font-medium">Change PIN</p>
                <p className="text-xs text-white/50">Current: ****</p>
              </div>
            </div>
            <button 
              onClick={() => setShowPinInput(!showPinInput)}
              className="text-neon-blue text-sm font-medium px-3 py-1 bg-neon-blue/10 rounded-full"
            >
              Update
            </button>
          </div>

          {showPinInput && (
            <div className="flex gap-2 pt-2 border-t border-white/10 mt-2">
              <input 
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                placeholder="New PIN"
                className="flex-1 bg-black/40 rounded-xl px-4 py-2 outline-none text-white focus:ring-1 focus:ring-neon-blue"
              />
              <button onClick={handleUpdatePin} className="bg-neon-blue text-black font-semibold px-4 rounded-xl">
                Save
              </button>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-neon-purple">
                 <Ghost size={20} />
               </div>
               <div>
                 <p className="font-medium">Stealth Mode</p>
                 <p className="text-xs text-white/50">Hide app icon globally</p>
               </div>
            </div>
            <button 
              onClick={() => setStealthMode(!stealthMode)}
              className={`w-12 h-6 rounded-full relative transition-colors ${stealthMode ? 'bg-neon-purple' : 'bg-white/10'}`}
            >
              <motion.div 
                animate={{ x: stealthMode ? 24 : 2 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className="w-5 h-5 bg-white rounded-full absolute top-0.5 shadow-sm" 
              />
            </button>
          </div>

          {stealthMode && (
            <div className="pt-2 border-t border-white/10 animate-in fade-in slide-in-from-top-2">
              <p className="text-sm font-medium mb-3">Disguise App As:</p>
              <div className="flex gap-2">
                {['Calculator', 'Notes', 'Weather', 'Browser'].map((app) => (
                  <button
                    key={app}
                    onClick={() => setFakeAppIcon(app as any)}
                    className={`flex-1 py-2 rounded-xl text-sm font-medium border transition-colors ${
                      fakeAppIcon === app 
                        ? 'border-neon-purple bg-neon-purple/10 text-white' 
                        : 'border-white/10 bg-white/5 text-white/50 hover:bg-white/10'
                    }`}
                  >
                    {app}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-neon-green">
                <HelpCircle size={20} />
              </div>
              <div>
                <p className="font-medium">Password Reset</p>
                <p className="text-xs text-white/50">Setup security question</p>
              </div>
            </div>
            <button 
              onClick={() => setShowSecurityQuestionInput(!showSecurityQuestionInput)}
              className="text-neon-green text-sm font-medium px-3 py-1 bg-neon-green/10 rounded-full"
            >
              Update
            </button>
          </div>

          {showSecurityQuestionInput && (
            <div className="flex flex-col gap-2 pt-2 border-t border-white/10 mt-2">
              <input 
                type="text"
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                placeholder="Security Question"
                className="bg-black/40 rounded-xl px-4 py-2 outline-none text-white focus:ring-1 focus:ring-neon-green"
              />
              <div className="flex gap-2">
                <input 
                  type="text"
                  value={newAnswer}
                  onChange={(e) => setNewAnswer(e.target.value)}
                  placeholder="Answer"
                  className="flex-1 bg-black/40 rounded-xl px-4 py-2 outline-none text-white focus:ring-1 focus:ring-neon-green"
                />
                <button onClick={handleUpdateSecurityQuestion} className="bg-neon-green text-black font-semibold px-4 rounded-xl">
                  Save
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Personalization Section */}
        <div className="glass-panel rounded-3xl p-5 space-y-4">
          <h2 className="text-sm font-semibold tracking-wider text-white/40 uppercase mb-2">Personalization</h2>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-neon-blue">
                <ImageIcon size={20} />
              </div>
              <div>
                <p className="font-medium">Lock Screen</p>
                <p className="text-xs text-white/50">Custom background image</p>
              </div>
            </div>
            
            <div className="flex gap-2">
               {lockScreenBackground && (
                 <button 
                   onClick={() => setLockScreenBackground(null)} 
                   className="w-8 h-8 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center hover:bg-red-500/20 transition-colors"
                 >
                   <Trash2 size={16} />
                 </button>
               )}
               <button 
                 onClick={() => bgInputRef.current?.click()}
                 className="text-neon-blue text-sm font-medium px-3 py-1 bg-neon-blue/10 rounded-full hover:bg-neon-blue/20 transition-colors"
               >
                 Upload
               </button>
               <input 
                 type="file" 
                 ref={bgInputRef} 
                 className="hidden" 
                 accept="image/*"
                 onChange={(e) => {
                   const file = e.target.files?.[0];
                   if (file) {
                     const reader = new FileReader();
                     reader.onload = (ev) => {
                       if (ev.target?.result && typeof ev.target.result === 'string') {
                         setLockScreenBackground(ev.target.result);
                       }
                     };
                     reader.readAsDataURL(file);
                   }
                   e.target.value = ''; // trigger onChange for same file uploads
                 }}
               />
            </div>
         </div>
        </div>

        {/* Intruder Catcher Section */}
        <div className="glass-panel rounded-3xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold tracking-wider text-neon-pink uppercase flex items-center gap-2">
              <ShieldAlert size={16} /> Intruder Alert
            </h2>
            {intruders.length > 0 && (
              <div className="flex items-center gap-3">
                <button onClick={handleExportIntruders} className="text-white/40 hover:text-white transition-colors flex items-center gap-1.5 text-xs font-medium" title="Export logs and images">
                  <Download size={16}/> Export
                </button>
                <button onClick={clearIntruders} className="text-white/40 hover:text-white transition-colors" title="Clear intruders">
                  <Trash2 size={16}/>
                </button>
              </div>
            )}
          </div>
          
          {intruders.length === 0 ? (
            <p className="text-sm text-white/40">No unauthorized code attempts.</p>
          ) : (
            <div className="space-y-3">
              {intruders.map(intruder => (
                <div 
                  key={intruder.id} 
                  onClick={() => setPreviewIntruder(intruder)}
                  className="flex gap-3 bg-white/5 p-3 rounded-2xl border border-red-500/20 cursor-pointer hover:bg-white/10 transition-colors"
                >
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-black flex-shrink-0">
                    <img src={intruder.imageSrc} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-white/90">Failed Attempt</p>
                    <p className="text-xs text-neon-pink font-mono mt-0.5">Code tried: {intruder.codeAttempted}</p>
                    <p className="text-[10px] text-white/40 mt-1">{format(intruder.date, 'MMM d, yyyy • h:mm:ss a')}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Danger Zone Section */}
        <div className="glass-panel rounded-3xl p-5 border-red-500/20">
          <h2 className="text-sm font-semibold tracking-wider text-red-500 uppercase mb-2">Danger Zone</h2>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center text-red-500">
                <RotateCcw size={20} />
              </div>
              <div>
                <p className="font-medium text-red-400">Reset Vault</p>
                <p className="text-xs text-white/50">Delete all data & reset settings</p>
              </div>
            </div>
            <button 
              onClick={() => setShowResetConfirm(true)}
              className="text-white text-sm font-medium px-3 py-1 bg-red-500 rounded-full hover:bg-red-600 transition-colors"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Generic App Settings */}
        <button 
          onClick={lock}
          className="w-full py-4 rounded-3xl bg-white/5 text-white/80 font-semibold border border-white/10 active:scale-95 transition-transform"
        >
          Lock Vault Now
        </button>

      </div>

      <AnimatePresence>
        {showResetConfirm && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowResetConfirm(false)}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex flex-col items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm flex flex-col glass-panel rounded-3xl p-6 border-red-500/30"
            >
              <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center text-red-500 mx-auto mb-4">
                <ShieldAlert size={32} />
              </div>
              <h3 className="text-xl font-bold text-center mb-2">Factory Reset</h3>
              <p className="text-center text-white/60 mb-6 text-sm">
                This will permanently delete all your files, folders, intruder captures, and reset your PIN and security question. This action cannot be undone.
              </p>
              
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 py-3 rounded-xl bg-white/10 text-white font-medium hover:bg-white/20 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleResetVault}
                  className="flex-1 py-3 rounded-xl bg-red-500 text-white font-bold hover:bg-red-600 transition-colors"
                >
                  Confirm Reset
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {previewIntruder && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewIntruder(null)}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex flex-col items-center justify-center p-6"
          >
            <button 
              onClick={() => setPreviewIntruder(null)}
              className="absolute top-6 right-6 w-10 h-10 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors z-[101]"
            >
              <X size={20} />
            </button>
            
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm flex flex-col items-center"
            >
              <div className="w-full aspect-[3/4] rounded-3xl overflow-hidden border-2 border-red-500/50 shadow-[0_0_40px_rgba(239,68,68,0.3)] bg-black mb-6">
                <img src={previewIntruder.imageSrc} className="w-full h-full object-cover" />
              </div>
              
              <div className="text-center w-full glass-panel rounded-2xl p-5 border-red-500/20 space-y-2">
                <h3 className="text-xl font-display font-bold text-red-500 uppercase tracking-widest">
                  Intruder Detected
                </h3>
                <div className="bg-black/50 rounded-xl py-3 mt-4 border border-white/5">
                  <p className="text-sm text-white/50 mb-1">Attempted Code</p>
                  <p className="text-2xl font-mono text-neon-pink tracking-[0.2em]">
                    {previewIntruder.codeAttempted}
                  </p>
                </div>
                <div className="bg-black/50 rounded-xl py-3 border border-white/5">
                  <p className="text-sm text-white/50 mb-1">Exact Time</p>
                  <p className="text-white font-mono">
                    {format(previewIntruder.date, 'MMMM d, yyyy')}
                  </p>
                  <p className="text-lg text-white font-mono mt-0.5">
                    {format(previewIntruder.date, 'h:mm:ss a')}
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
