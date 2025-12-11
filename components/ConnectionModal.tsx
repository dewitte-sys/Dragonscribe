import React, { useState } from 'react';
import { Wifi, Copy, Check, WifiOff } from 'lucide-react';

interface ConnectionModalProps {
  onHost: () => Promise<string>;
  onJoin: (id: string) => void;
  isOpen: boolean;
  onClose: () => void;
  peerId: string | null;
  isConnected: boolean;
  isOnline: boolean;
}

const ConnectionModal: React.FC<ConnectionModalProps> = ({ 
  onHost, onJoin, isOpen, onClose, peerId, isConnected, isOnline
}) => {
  const [mode, setMode] = useState<'HOST' | 'JOIN'>('HOST');
  const [joinId, setJoinId] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleHost = async () => {
      setLoading(true);
      await onHost();
      setLoading(false);
  };

  const handleCopy = () => {
      if (peerId) {
          navigator.clipboard.writeText(peerId);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
      }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-6 shadow-2xl animate-scale-in">
        <h2 className="text-2xl font-cinzel text-amber-500 mb-6 flex items-center gap-2">
            <Wifi size={24}/> Connection Crystal
        </h2>

        {!isOnline ? (
             <div className="text-center py-8">
                 <WifiOff size={48} className="mx-auto text-slate-700 mb-4" />
                 <h3 className="text-lg font-bold text-slate-300 mb-2">No Connection</h3>
                 <p className="text-slate-500 text-sm mb-6">Multiplayer features require an active internet connection to attune to the Weave.</p>
                 <button 
                    onClick={onClose}
                    className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-colors"
                >
                    Play Offline
                </button>
             </div>
        ) : isConnected ? (
            <div className="text-center space-y-6">
                <div className="bg-emerald-900/30 border border-emerald-500/50 p-4 rounded-xl">
                    <p className="text-emerald-400 font-bold mb-2">Connected to the Weave</p>
                    <p className="text-sm text-slate-400">Your Identity Rune:</p>
                    <div className="flex items-center justify-center gap-3 mt-2">
                        <span className="text-3xl font-mono font-bold text-white tracking-wider">{peerId}</span>
                        <button onClick={handleCopy} className="p-2 hover:bg-slate-800 rounded-lg transition-colors">
                            {copied ? <Check size={20} className="text-emerald-400"/> : <Copy size={20} className="text-slate-400"/>}
                        </button>
                    </div>
                </div>
                <p className="text-sm text-slate-500">
                    Share this rune with your players or DM. They must enter it to link their devices.
                </p>
                <button 
                    onClick={onClose}
                    className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-colors"
                >
                    Return to Game
                </button>
            </div>
        ) : (
            <>
                <div className="flex bg-slate-800 rounded-lg p-1 mb-6">
                    <button 
                        onClick={() => setMode('HOST')}
                        className={`flex-1 py-2 rounded-md text-sm font-bold transition-colors ${mode === 'HOST' ? 'bg-slate-700 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                        Host (DM)
                    </button>
                    <button 
                        onClick={() => setMode('JOIN')}
                        className={`flex-1 py-2 rounded-md text-sm font-bold transition-colors ${mode === 'JOIN' ? 'bg-slate-700 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                        Join (Player)
                    </button>
                </div>

                {mode === 'HOST' ? (
                    <div className="space-y-4">
                        <p className="text-slate-400 text-sm">Create a new session rune. Players will connect to you.</p>
                        <button 
                            onClick={handleHost} 
                            disabled={loading}
                            className="w-full py-3 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-bold transition-colors flex justify-center items-center gap-2"
                        >
                            {loading ? 'Attuning...' : 'Generate Rune'}
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                         <p className="text-slate-400 text-sm">Enter the DM's rune to join their session.</p>
                         <input 
                            value={joinId}
                            onChange={(e) => setJoinId(e.target.value.toUpperCase())}
                            placeholder="Enter 4-char ID"
                            className="w-full bg-slate-950 border border-slate-700 rounded-xl p-4 text-center text-2xl font-mono tracking-widest uppercase focus:border-amber-500 outline-none"
                            maxLength={4}
                         />
                         <button 
                            onClick={() => onJoin(joinId)}
                            disabled={!joinId}
                            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl font-bold transition-colors"
                        >
                            Connect
                        </button>
                    </div>
                )}
                <button onClick={onClose} className="w-full mt-4 py-2 text-slate-500 hover:text-white text-sm">Cancel</button>
            </>
        )}
      </div>
    </div>
  );
};

export default ConnectionModal;