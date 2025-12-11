import React, { useState } from 'react';
import { Character, NetworkMessage, getMod, formatMod, COMMON_CONDITIONS } from '../types';
import { Heart, Shield, Sword, Plus, Trash2, Edit2, Save, X, Gift, Map, Eye, Zap, Wind, Skull, Brain, Sparkles, MessageCircle, AlertCircle } from 'lucide-react';

interface PartyManagerProps {
  characters: Character[];
  setCharacters: React.Dispatch<React.SetStateAction<Character[]>>;
  broadcast?: (msg: NetworkMessage) => void;
  myId?: string;
}

const PartyManager: React.FC<PartyManagerProps> = ({ characters, setCharacters, broadcast, myId }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Character | null>(null);
  
  const [showItemInput, setShowItemInput] = useState<string | null>(null);
  const [itemInput, setItemInput] = useState('');
  const [showMapInput, setShowMapInput] = useState(false);
  const [mapUrl, setMapUrl] = useState('');

  const handleAddCharacter = () => {
    const newChar: Character = {
      id: Date.now().toString(),
      name: "New Hero",
      race: "Human",
      class: "Fighter",
      level: 1,
      hp: 10,
      maxHp: 10,
      ac: 10,
      initiative: 0,
      speed: 30,
      passivePerception: 10,
      stats: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
      notes: "",
      conditions: []
    };
    setCharacters([...characters, newChar]);
    handleEdit(newChar);
  };

  const handleDelete = (id: string) => {
    if(confirm("Delete this character?")) {
        setCharacters(characters.filter(c => c.id !== id));
        setEditingId(null);
    }
  };

  const handleEdit = (char: Character) => {
    setEditingId(char.id);
    setEditForm({ ...char, conditions: char.conditions || [] });
  };

  const handleSave = () => {
    if (!editingId || !editForm) return;
    setCharacters(characters.map(c => c.id === editingId ? editForm : c));
    setEditingId(null);
    setEditForm(null);
  };

  const updateStat = (stat: keyof typeof editForm.stats, val: string) => {
      if(!editForm) return;
      const num = parseInt(val) || 10;
      setEditForm({
          ...editForm,
          stats: { ...editForm.stats, [stat]: num }
      });
  };

  const toggleCondition = (condition: string) => {
      if(!editForm) return;
      const current = editForm.conditions || [];
      const newConditions = current.includes(condition) 
        ? current.filter(c => c !== condition)
        : [...current, condition];
      setEditForm({ ...editForm, conditions: newConditions });
  };

  const handleGiveItem = (char: Character) => {
    if(!broadcast) return;
    broadcast({
        type: 'LOOT',
        senderId: myId || 'DM',
        senderName: 'DM',
        payload: {
            name: itemInput,
            targetCharId: char.id
        },
        timestamp: Date.now()
    });
    setItemInput('');
    setShowItemInput(null);
  };

  const handleShareMap = () => {
      if(!broadcast || !mapUrl) return;
      broadcast({
          type: 'MAP',
          senderId: myId || 'DM',
          senderName: 'DM',
          payload: { url: mapUrl },
          timestamp: Date.now()
      });
      setMapUrl('');
      setShowMapInput(false);
  };

  // Stat Block Component
  const StatBox = ({ label, val, icon: Icon, color }: { label: string, val: number, icon: any, color: string }) => (
      <div className="flex flex-col items-center bg-slate-900/50 p-2 rounded border border-slate-700">
          <Icon size={14} className={`mb-1 text-${color}-400`}/>
          <span className="text-[10px] text-slate-500 uppercase font-bold">{label}</span>
          <span className="text-lg font-bold text-slate-200">{val}</span>
          <span className="text-xs text-slate-400 bg-slate-800 px-1 rounded">{formatMod(val)}</span>
      </div>
  );

  return (
    <div className="p-4 space-y-6 pb-24">
      {/* DM Tools */}
      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-center">
            <h2 className="text-2xl font-cinzel font-bold text-amber-500">Party</h2>
            <div className="flex gap-2">
                {broadcast && (
                     <button 
                     onClick={() => setShowMapInput(!showMapInput)}
                     className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-2 rounded-lg font-bold transition-colors border border-slate-700"
                   >
                     <Map size={18} className="text-purple-400" /> Map
                   </button>
                )}
                <button 
                onClick={handleAddCharacter}
                className="flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-slate-900 px-4 py-2 rounded-lg font-bold transition-colors"
                >
                <Plus size={18} /> Add
                </button>
            </div>
        </div>

        {showMapInput && (
            <div className="bg-slate-800 p-3 rounded-lg border border-purple-500/50 flex gap-2 animate-scale-in">
                <input 
                    value={mapUrl}
                    onChange={(e) => setMapUrl(e.target.value)}
                    placeholder="Paste Image URL (e.g. from Imgur)"
                    className="flex-1 bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white text-sm"
                />
                <button onClick={handleShareMap} className="bg-purple-600 hover:bg-purple-500 px-4 rounded font-bold text-white text-sm">Share</button>
            </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4">
        {characters.map(char => (
          <div key={char.id} className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden shadow-lg">
             <div className="p-4">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-100">{char.name}</h3>
                    <p className="text-sm text-slate-400">Lvl {char.level} {char.race} {char.class}</p>
                    {/* Conditions Display */}
                    {char.conditions && char.conditions.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                            {char.conditions.map(c => (
                                <span key={c} className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-red-900/40 text-red-200 border border-red-800 uppercase font-bold tracking-wide">
                                    <AlertCircle size={10} /> {c}
                                </span>
                            ))}
                        </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {broadcast && (
                         <button onClick={() => setShowItemInput(showItemInput === char.id ? null : char.id)} className="p-1.5 rounded hover:bg-slate-700 text-slate-400 hover:text-purple-400 transition-colors" title="Give Item">
                            <Gift size={16} />
                         </button>
                    )}
                    <button onClick={() => handleEdit(char)} className="p-1.5 rounded hover:bg-slate-700 text-slate-400 hover:text-amber-400 transition-colors">
                      <Edit2 size={16} />
                    </button>
                  </div>
                </div>

                {showItemInput === char.id && (
                    <div className="mb-4 bg-slate-900 p-2 rounded flex gap-2 animate-scale-in">
                        <input 
                            autoFocus
                            value={itemInput}
                            onChange={(e) => setItemInput(e.target.value)}
                            placeholder="Item name..."
                            className="flex-1 bg-transparent border-b border-slate-600 focus:border-purple-500 outline-none text-sm text-white"
                        />
                        <button onClick={() => handleGiveItem(char)} className="text-xs bg-purple-600 px-2 py-1 rounded text-white font-bold">Send</button>
                    </div>
                )}

                {/* Main Stats Row */}
                <div className="flex justify-between items-center bg-slate-900/40 p-3 rounded-lg border border-slate-700/50 mb-3">
                    <div className="text-center">
                        <div className="text-xs text-slate-500 uppercase">HP</div>
                        <div className="font-bold text-red-400">{char.hp} <span className="text-slate-600 text-xs">/ {char.maxHp}</span></div>
                    </div>
                    <div className="text-center">
                        <div className="text-xs text-slate-500 uppercase">AC</div>
                        <div className="font-bold text-blue-400">{char.ac}</div>
                    </div>
                    <div className="text-center">
                        <div className="text-xs text-slate-500 uppercase">Init</div>
                        <div className="font-bold text-amber-400">{char.initiative >= 0 ? '+' : ''}{char.initiative}</div>
                    </div>
                    <div className="text-center">
                        <div className="text-xs text-slate-500 uppercase">PP</div>
                        <div className="font-bold text-purple-400">{char.passivePerception}</div>
                    </div>
                </div>

                {/* Abilities Grid */}
                <div className="grid grid-cols-6 gap-2">
                    <StatBox label="STR" val={char.stats.str} icon={Sword} color="red" />
                    <StatBox label="DEX" val={char.stats.dex} icon={Wind} color="emerald" />
                    <StatBox label="CON" val={char.stats.con} icon={Heart} color="amber" />
                    <StatBox label="INT" val={char.stats.int} icon={Brain} color="blue" />
                    <StatBox label="WIS" val={char.stats.wis} icon={Eye} color="purple" />
                    <StatBox label="CHA" val={char.stats.cha} icon={MessageCircle} color="pink" />
                </div>
             </div>
             {/* Note Teaser */}
             {char.notes && (
                 <div className="px-4 py-2 bg-slate-900/30 border-t border-slate-700/50 text-xs text-slate-500 italic truncate">
                     "{char.notes}"
                 </div>
             )}
          </div>
        ))}
      </div>

      {/* Full Screen Edit Modal */}
      {editingId && editForm && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4">
            <div className="bg-slate-900 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-slate-700 shadow-2xl flex flex-col">
                <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-800">
                    <h2 className="text-xl font-cinzel text-amber-500">Edit Character</h2>
                    <button onClick={() => {setEditingId(null); setEditForm(null);}}><X className="text-slate-400 hover:text-white"/></button>
                </div>
                
                <div className="p-6 space-y-6">
                    {/* Basic Info */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-xs text-slate-400">Name</label>
                            <input className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white" value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})}/>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs text-slate-400">Class & Level</label>
                            <div className="flex gap-2">
                                <input className="w-2/3 bg-slate-950 border border-slate-700 rounded p-2 text-white" value={editForm.class} onChange={e => setEditForm({...editForm, class: e.target.value})}/>
                                <input type="number" className="w-1/3 bg-slate-950 border border-slate-700 rounded p-2 text-white" value={editForm.level} onChange={e => setEditForm({...editForm, level: Number(e.target.value)})}/>
                            </div>
                        </div>
                         <div className="space-y-1">
                            <label className="text-xs text-slate-400">Race</label>
                            <input className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white" value={editForm.race} onChange={e => setEditForm({...editForm, race: e.target.value})}/>
                        </div>
                    </div>

                    <div className="h-px bg-slate-700/50"></div>

                    {/* Combat Stats */}
                    <div className="grid grid-cols-4 gap-4">
                         <div className="space-y-1">
                            <label className="text-xs text-slate-400">Current HP</label>
                            <input type="number" className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-bold" value={editForm.hp} onChange={e => setEditForm({...editForm, hp: Number(e.target.value)})}/>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs text-slate-400">Max HP</label>
                            <input type="number" className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-slate-400" value={editForm.maxHp} onChange={e => setEditForm({...editForm, maxHp: Number(e.target.value)})}/>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs text-slate-400">AC</label>
                            <input type="number" className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-blue-300 font-bold" value={editForm.ac} onChange={e => setEditForm({...editForm, ac: Number(e.target.value)})}/>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs text-slate-400">Speed</label>
                            <input type="number" className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-slate-300" value={editForm.speed} onChange={e => setEditForm({...editForm, speed: Number(e.target.value)})}/>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-xs text-slate-400">Initiative Bonus</label>
                            <input type="number" className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-amber-400 font-bold" value={editForm.initiative} onChange={e => setEditForm({...editForm, initiative: Number(e.target.value)})}/>
                        </div>
                         <div className="space-y-1">
                            <label className="text-xs text-slate-400">Passive Perception</label>
                            <input type="number" className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-purple-400 font-bold" value={editForm.passivePerception} onChange={e => setEditForm({...editForm, passivePerception: Number(e.target.value)})}/>
                        </div>
                    </div>

                    <div className="h-px bg-slate-700/50"></div>

                    {/* Conditions Selector */}
                    <div>
                        <h4 className="text-sm font-bold text-slate-400 mb-3 uppercase tracking-wider">Conditions</h4>
                        <div className="flex flex-wrap gap-2">
                            {COMMON_CONDITIONS.map(condition => (
                                <button
                                    key={condition}
                                    onClick={() => toggleCondition(condition)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                                        (editForm.conditions || []).includes(condition) 
                                        ? 'bg-red-900/50 border-red-500 text-red-200 shadow-[0_0_10px_rgba(239,68,68,0.3)]' 
                                        : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-600'
                                    }`}
                                >
                                    {condition}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="h-px bg-slate-700/50"></div>

                    {/* Ability Scores */}
                    <div>
                        <h4 className="text-sm font-bold text-slate-400 mb-3 uppercase tracking-wider">Ability Scores</h4>
                        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                            {Object.keys(editForm.stats).map((key) => {
                                const stat = key as keyof typeof editForm.stats;
                                return (
                                    <div key={stat} className="space-y-1 text-center">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase">{stat}</label>
                                        <input 
                                            type="number" 
                                            className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-center text-white font-bold" 
                                            value={editForm.stats[stat]} 
                                            onChange={e => updateStat(stat, e.target.value)}
                                        />
                                        <div className="text-xs text-slate-400">{formatMod(editForm.stats[stat])}</div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                     <div className="h-px bg-slate-700/50"></div>

                     {/* Bio / Notes */}
                     <div className="space-y-1">
                        <label className="text-xs text-slate-400">Bio, Notes & Inventory</label>
                        <textarea 
                            className="w-full h-32 bg-slate-950 border border-slate-700 rounded p-3 text-slate-300 text-sm leading-relaxed" 
                            value={editForm.notes} 
                            onChange={e => setEditForm({...editForm, notes: e.target.value})}
                            placeholder="Character backstory, inventory, or conditions..."
                        />
                    </div>

                </div>

                <div className="p-4 border-t border-slate-700 bg-slate-800 flex justify-between">
                    <button onClick={() => handleDelete(editForm.id)} className="flex items-center gap-2 text-red-400 hover:text-red-300 px-4 py-2"><Trash2 size={18}/> Delete Character</button>
                    <button onClick={handleSave} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2 rounded-lg font-bold shadow-lg"><Save size={18}/> Save Changes</button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default PartyManager;