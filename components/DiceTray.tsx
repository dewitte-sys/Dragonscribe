import React, { useState } from 'react';
import { RollResult, NetworkMessage } from '../types';
import { Box, Hexagon, Triangle, Octagon, Pentagon, Diamond } from 'lucide-react';

interface DiceTrayProps {
  addLog: (log: RollResult) => void;
  broadcast?: (msg: NetworkMessage) => void;
  myId?: string;
}

const DiceTray: React.FC<DiceTrayProps> = ({ addLog, broadcast, myId }) => {
  const [lastRoll, setLastRoll] = useState<number | null>(null);
  const [animating, setAnimating] = useState(false);

  const rollDie = (sides: number, label: string) => {
    setAnimating(true);
    setLastRoll(null);
    
    // Simulate animation time
    setTimeout(() => {
      const result = Math.floor(Math.random() * sides) + 1;
      setLastRoll(result);
      setAnimating(false);
      
      const log: RollResult = {
        id: Date.now().toString(),
        die: `d${sides}`,
        value: result,
        timestamp: Date.now(),
        label,
        rollerName: 'You'
      };

      addLog(log);

      if (broadcast) {
          broadcast({
              type: 'ROLL',
              senderId: myId || 'Unknown',
              senderName: 'Player', // In a real app, user would set their name
              payload: log,
              timestamp: Date.now()
          });
      }
    }, 500);
  };

  const DieButton = ({ sides, icon: Icon, color }: { sides: number, icon: any, color: string }) => (
    <button
      onClick={() => rollDie(sides, `d${sides}`)}
      className={`flex flex-col items-center justify-center p-4 rounded-xl bg-slate-800 hover:bg-slate-700 transition-all active:scale-95 border border-slate-700 hover:border-${color}-500 group`}
    >
      <div className={`text-${color}-400 group-hover:text-${color}-300 mb-2 transition-transform ${animating ? 'animate-roll' : ''}`}>
        <Icon size={40} strokeWidth={1.5} />
      </div>
      <span className="font-cinzel font-bold text-slate-300">d{sides}</span>
    </button>
  );

  return (
    <div className="flex flex-col h-full p-6 space-y-8">
      <div className="flex-1 flex flex-col items-center justify-center min-h-[200px] bg-slate-900/50 rounded-2xl border-2 border-dashed border-slate-700 relative overflow-hidden">
        {animating && (
           <div className="text-4xl font-bold text-amber-500 animate-pulse">Rolling...</div>
        )}
        {!animating && lastRoll !== null && (
          <div className="text-center scale-in-center">
            <div className="text-8xl font-black text-transparent bg-clip-text bg-gradient-to-br from-amber-300 to-amber-600 drop-shadow-lg font-cinzel">
              {lastRoll}
            </div>
            <div className="text-slate-400 mt-2 font-medium">Result</div>
          </div>
        )}
        {!animating && lastRoll === null && (
          <div className="text-slate-600 italic">Select a die to roll fate</div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4">
        <DieButton sides={4} icon={Triangle} color="emerald" />
        <DieButton sides={6} icon={Box} color="blue" />
        <DieButton sides={8} icon={Diamond} color="purple" />
        <DieButton sides={10} icon={Pentagon} color="pink" />
        <DieButton sides={12} icon={Hexagon} color="red" />
        <DieButton sides={20} icon={Octagon} color="amber" />
      </div>
    </div>
  );
};

export default DiceTray;