import React, { useState, useEffect, useRef } from 'react';
import { GameTab, Character, RollResult, NetworkMessage } from './types';
import DiceTray from './components/DiceTray';
import PartyManager from './components/PartyManager';
import InitiativeTracker from './components/InitiativeTracker';
import LoreMaster from './components/LoreMaster';
import ConnectionModal from './components/ConnectionModal';
import { Users, Dices, BrainCircuit, Swords, Scroll, Wifi, X, WifiOff } from 'lucide-react';
import { P2PManager } from './services/p2p';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<GameTab>(GameTab.PARTY);
  const [logs, setLogs] = useState<RollResult[]>([]);
  const [characters, setCharacters] = useState<Character[]>([
    { 
        id: '1', name: 'Grom', race: 'Orc', class: 'Barbarian', level: 3, hp: 32, maxHp: 32, ac: 14, initiative: 0, speed: 40, passivePerception: 12,
        stats: { str: 16, dex: 14, con: 16, int: 8, wis: 10, cha: 12 },
        notes: 'Hates elves. Carries a Greataxe.' 
    },
    { 
        id: '2', name: 'Elara', race: 'Elf', class: 'Wizard', level: 3, hp: 18, maxHp: 18, ac: 12, initiative: 0, speed: 30, passivePerception: 14,
        stats: { str: 8, dex: 14, con: 12, int: 18, wis: 14, cha: 10 },
        notes: 'Seeking ancient scrolls. Has a owl familiar.' 
    }
  ]);

  // Networking State
  const [p2p, setP2p] = useState<P2PManager | null>(null);
  const [showConnectionModal, setShowConnectionModal] = useState(false);
  const [connectionId, setConnectionId] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [mapOverlay, setMapOverlay] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  
  // Offline State
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => {
        setIsOnline(true);
        showNotification("Connection restored!");
    };
    const handleOffline = () => {
        setIsOnline(false);
        showNotification("Connection lost. Entering Offline Mode.");
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const addLog = (log: RollResult) => {
    setLogs(prev => [log, ...prev].slice(0, 50)); 
  };

  const showNotification = (msg: string) => {
      setNotification(msg);
      setTimeout(() => setNotification(null), 4000);
  };

  // Initialize P2P on mount (lazy init via modal usually, but setup handlers here)
  useEffect(() => {
      const manager = new P2PManager((data: NetworkMessage) => {
          // Handle Incoming Data
          switch(data.type) {
              case 'ROLL':
                  const roll = data.payload as RollResult;
                  addLog({ ...roll, rollerName: "Party Member" }); 
                  showNotification(`Dice Roll: ${roll.value} (${roll.die})`);
                  break;
              case 'LOOT':
                  const itemName = data.payload.name;
                  const charId = data.payload.targetCharId;
                  const charName = characters.find(c => c.id === charId)?.name || 'Someone';
                  showNotification(`Received Item: ${itemName} for ${charName}`);
                  addLog({ id: Date.now().toString(), die: 'LOOT', value: 0, timestamp: Date.now(), label: `Loot: ${itemName}` });
                  break;
              case 'MAP':
                  setMapOverlay(data.payload.url);
                  showNotification("The DM has revealed a map!");
                  break;
          }
      });
      setP2p(manager);
      return () => manager.destroy();
  }, []); // Run once

  const handleHost = async () => {
      if(!p2p || !isOnline) return '';
      const id = await p2p.init();
      setConnectionId(id);
      setIsConnected(true);
      return id;
  };

  const handleJoin = (id: string) => {
      if(!p2p || !isOnline) return;
      p2p.init().then(() => {
        p2p.connectTo(id);
        setConnectionId(p2p.id); // My ID
        setIsConnected(true);
        setShowConnectionModal(false);
        showNotification("Connected to Session!");
      });
  };

  const broadcast = (msg: NetworkMessage) => {
      if(isConnected && isOnline) {
         p2p?.broadcast(msg);
      }
  };

  const NavItem = ({ tab, icon: Icon, label }: { tab: GameTab, icon: any, label: string }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`
        flex flex-col items-center justify-center w-full py-3 transition-colors duration-200
        ${activeTab === tab 
          ? 'text-amber-500 bg-slate-800 border-t-2 border-amber-500' 
          : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/50 border-t-2 border-transparent'}
      `}
    >
      <Icon size={24} className="mb-1" />
      <span className="text-[10px] font-bold uppercase tracking-wide">{label}</span>
    </button>
  );

  return (
    <div className="flex flex-col h-screen max-w-lg mx-auto bg-slate-950 shadow-2xl overflow-hidden border-x border-slate-800 relative">
      {/* Map Overlay */}
      {mapOverlay && (
          <div className="absolute inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-4">
              <button onClick={() => setMapOverlay(null)} className="absolute top-4 right-4 p-2 bg-slate-800 rounded-full text-white"><X /></button>
              <img src={mapOverlay} alt="Shared Map" className="max-w-full max-h-[80vh] rounded shadow-2xl border-2 border-amber-500/50" />
              <p className="mt-4 text-slate-400 font-cinzel">Shared Map</p>
          </div>
      )}

      {/* Notification Toast */}
      {notification && (
          <div className="absolute top-20 left-1/2 -translate-x-1/2 z-40 bg-slate-800/90 border border-amber-500/50 px-4 py-2 rounded-full shadow-xl animate-scale-in flex items-center gap-2 whitespace-nowrap">
              <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-amber-500' : 'bg-red-500'} animate-pulse`}></div>
              <span className="text-amber-100 text-sm font-medium">{notification}</span>
          </div>
      )}

      {/* Connection Modal */}
      <ConnectionModal 
        isOpen={showConnectionModal} 
        onClose={() => setShowConnectionModal(false)}
        onHost={handleHost}
        onJoin={handleJoin}
        peerId={connectionId}
        isConnected={isConnected}
        isOnline={isOnline}
      />

      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 p-4 flex items-center justify-between relative">
        <div className="w-8">
            {!isOnline && <WifiOff size={20} className="text-red-500" />}
        </div>
        <h1 className="text-2xl font-cinzel font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-600">
          DragonScribe
        </h1>
        <button onClick={() => setShowConnectionModal(true)} className={`p-2 rounded-full transition-colors ${isConnected ? 'text-emerald-400 bg-emerald-900/20' : 'text-slate-500 hover:bg-slate-800'}`}>
             <Wifi size={20} />
             {isConnected && <span className="absolute top-3 right-3 w-2 h-2 bg-emerald-500 rounded-full"></span>}
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden relative bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')]">
          {/* We render ALL tabs and hide them with CSS to preserve state (Input history, Combat state, etc.) */}
          <div className={`h-full ${activeTab === GameTab.PARTY ? 'block' : 'hidden'}`}>
             <PartyManager characters={characters} setCharacters={setCharacters} broadcast={isConnected ? broadcast : undefined} myId={connectionId || undefined}/>
          </div>

          <div className={`h-full ${activeTab === GameTab.INITIATIVE ? 'block' : 'hidden'}`}>
             <InitiativeTracker characters={characters} />
          </div>

          <div className={`h-full ${activeTab === GameTab.DICE ? 'block' : 'hidden'}`}>
             <div className="h-full flex flex-col">
                <div className="flex-1">
                  <DiceTray addLog={addLog} broadcast={isConnected ? broadcast : undefined} myId={connectionId || undefined} />
                </div>
                <div className="h-48 bg-slate-900 border-t border-slate-800 overflow-y-auto p-4">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <Scroll size={12}/> Game Log
                  </h3>
                  <div className="space-y-2">
                    {logs.map((log) => (
                      <div key={log.id} className="flex justify-between items-center text-sm p-2 bg-slate-800 rounded border border-slate-700/50">
                        <span className="text-slate-400 font-mono w-16">{log.die === 'LOOT' ? '🎁' : log.die}</span>
                        {log.die === 'LOOT' ? (
                            <span className="text-purple-400 font-bold flex-1 text-center">{log.label}</span>
                        ) : (
                            <div className="flex items-baseline gap-2">
                                <span className="text-xs text-slate-500">{log.rollerName || 'You'}</span>
                                <span className="font-bold text-amber-500 text-lg">{log.value}</span>
                            </div>
                        )}
                        <span className="text-xs text-slate-600 w-12 text-right">{new Date(log.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      </div>
                    ))}
                    {logs.length === 0 && <div className="text-xs text-slate-600 text-center py-4">No events yet</div>}
                  </div>
                </div>
             </div>
          </div>

          <div className={`h-full ${activeTab === GameTab.AI_DM ? 'block' : 'hidden'}`}>
             <LoreMaster characters={characters} isOnline={isOnline} />
          </div>
      </main>

      {/* Navigation */}
      <nav className="flex bg-slate-900 border-t border-slate-800 z-10">
        <NavItem tab={GameTab.PARTY} icon={Users} label="Party" />
        <NavItem tab={GameTab.INITIATIVE} icon={Swords} label="Combat" />
        <NavItem tab={GameTab.DICE} icon={Dices} label="Dice" />
        <NavItem tab={GameTab.AI_DM} icon={BrainCircuit} label="AI DM" />
      </nav>
    </div>
  );
};

export default App;