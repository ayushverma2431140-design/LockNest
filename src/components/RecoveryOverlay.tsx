import { useState } from 'react';
import { useVaultStore } from '../store';
import { motion } from 'motion/react';
import { HelpCircle, KeyRound, X } from 'lucide-react';

export default function RecoveryOverlay() {
  const { securityQuestion, unlockWithAnswer, setShowRecovery } = useVaultStore();
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const success = unlockWithAnswer(answer);
    if (!success) {
      setError(true);
      setTimeout(() => setError(false), 500);
      setAnswer('');
    }
  };

  return (
    <div className="absolute inset-0 z-[100] bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-white font-sans">
      <button 
        onClick={() => setShowRecovery(false)}
        className="absolute top-6 right-6 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
      >
        <X size={20} />
      </button>

      <div className="w-16 h-16 rounded-full bg-neon-green/20 flex items-center justify-center text-neon-green mb-6 shadow-[0_0_30px_rgba(74,222,128,0.3)]">
        <KeyRound size={32} />
      </div>

      <h2 className="text-2xl font-display font-bold mb-2">Forgot PIN?</h2>
      <p className="text-white/50 text-center mb-8 max-w-xs">
        Answer your security question to unlock the vault.
      </p>

      <div className="w-full max-w-sm bg-white/5 border border-white/10 rounded-2xl p-6">
        <div className="flex items-start gap-3 mb-6">
          <HelpCircle size={20} className="text-neon-green shrink-0 mt-0.5" />
          <p className="font-medium leading-tight">{securityQuestion}</p>
        </div>

        <form onSubmit={handleSubmit}>
          <motion.div
            animate={error ? { x: [-10, 10, -10, 10, 0] } : {}}
            transition={{ duration: 0.4 }}
          >
            <input
              type="text"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Your answer"
              autoFocus
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 outline-none text-white focus:border-neon-green/50 focus:ring-1 focus:ring-neon-green/50 transition-all mb-4"
            />
          </motion.div>
          <button 
            type="submit"
            className="w-full bg-neon-green text-black font-semibold py-3 rounded-xl hover:bg-[#3bce7b] transition-colors"
          >
            Unlock Vault
          </button>
        </form>
      </div>
    </div>
  );
}
