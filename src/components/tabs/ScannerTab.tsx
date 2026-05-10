import { useState } from 'react';
import { Scanner } from '@yudiel/react-qr-scanner';
import { ExternalLink, Copy, Check, ScanLine } from 'lucide-react';

export default function ScannerTab() {
  const [scannedResult, setScannedResult] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleScan = (result: string) => {
    if (result && result !== scannedResult) {
      setScannedResult(result);
      setCopied(false);
    }
  };

  const handleCopy = () => {
    if (scannedResult) {
      navigator.clipboard.writeText(scannedResult);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const isUrl = (text: string) => {
    try {
      new URL(text);
      return text.startsWith('http://') || text.startsWith('https://');
    } catch {
      return false;
    }
  };

  return (
    <div className="h-full w-full flex flex-col pt-8 pb-32 px-6">
      <h1 className="text-3xl font-display font-bold mb-8 flex items-center gap-3">
        <ScanLine className="text-neon-pink" size={32} />
        Scanner
      </h1>

      <div className="flex-1 flex flex-col gap-6">
        {/* Scanner view */}
        <div className="relative w-full aspect-square bg-black/50 rounded-3xl overflow-hidden border border-white/10 ring-1 ring-white/5 shadow-2xl">
          <Scanner
             onScan={(result) => handleScan(result[0].rawValue)}
             components={{
               tracker: true,
             }}
          />
        </div>

        {/* Result Area */}
        {scannedResult ? (
          <div className="glass-panel p-5 rounded-2xl flex flex-col gap-4 animate-in slide-in-from-bottom-4 fade-in">
            <div>
              <h3 className="text-sm font-medium text-white/50 uppercase tracking-wider mb-2">Scanned Result</h3>
              <p className="text-white/90 break-all">{scannedResult}</p>
            </div>
            
            <div className="flex items-center gap-3 mt-2">
              <button
                onClick={handleCopy}
                className="flex-1 bg-white/10 hover:bg-white/20 text-white p-3 rounded-xl flex items-center justify-center gap-2 transition-colors font-medium text-sm"
              >
                {copied ? <Check size={18} className="text-green-400" /> : <Copy size={18} />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
              
              {isUrl(scannedResult) && (
                <a
                  href={scannedResult}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 bg-neon-pink hover:bg-neon-pink/80 text-white p-3 rounded-xl flex items-center justify-center gap-2 transition-colors font-medium text-sm"
                >
                  <ExternalLink size={18} />
                  Open URL
                </a>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 text-white/20">
              <ScanLine size={32} />
            </div>
            <p className="text-white/40 text-sm max-w-[200px]">
              Point your camera at a QR code to scan it
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
