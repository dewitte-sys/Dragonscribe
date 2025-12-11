import React, { useState } from 'react';
import { Character, Stats, getMod, formatMod, COMMON_CONDITIONS } from '../types';
import { Sword, ArrowRight, RefreshCw, Plus, Edit2, Save, X, Trash2, Skull, Dices, ShieldAlert, Zap, AlertCircle } from 'lucide-react';

interface InitiativeTrackerProps {
  characters: Character[];
}

interface Combatant extends Character {
  currentInit: number;
  type: 'player' | 'enemy';
}

const InitiativeTracker: React.FC<InitiativeTrackerProps> = ({ characters }) => {
  const [phase, setPhase] = useState<'SETUP' | 'COMBAT'>('SETUP');
  const [combatants, setCombatants] = useState<Combatant[]>([]);
  const [round, setRound] = useState(1);
  const [turnIndex, setTurnIndex] = useState(0);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  
  // Editing State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Combatant>>({});
  
  // Setup State
  const [selectedCharIds, setSelectedCharIds] = useState<Set<string>>(new Set());

  // Log for combat actions (simple toast style)
  const [combatLog, setCombatLog] = useState<string | null>(null);

  const showLog = (msg: string) => {
      setCombatLog(msg);
      setTimeout(() => setCombatLog(null), 3000);
  };

  const toggleSelection = (id: string) => {
      const newSet = new Set(selectedCharIds);
      if(newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      setSelectedCharIds(newSet);
  };

  const initSetup = () => {
    // Select all characters by default
    setSelectedCharIds(new Set(characters.map(c => c.id)));
    setPhase('SETUP');
    setCombatants([]);
  };

  const rollInitiative = () => {
    const newCombatants: Combatant[] = [];
    
    // Add Players
    characters.forEach(c => {
        if(selectedCharIds.has(c.id)) {
            const roll = Math.floor(Math.random() * 20) + 1;
            // Use Dex Mod if Init bonus is 0, otherwise use Init bonus
            const bonus = c.initiative !== 0 ? c.initiative : getMod(c.stats.dex);
            newCombatants.push({
                ...c,
                currentInit: roll + bonus,
                type: 'player'
            });
        }
    });

    // Add 2 Default Enemies if none
    if (newCombatants.every(c => c.type === 'player')) {
        const createEnemy = (id: string, name: string) => ({
            id, name, race: 'Monster', class: 'Enemy', level: 1, 
            hp: 7, maxHp: 7, ac: 13, initiative: 2, notes: '', 
            stats: { str: 8, dex: 14, con: 10, int: 10, wis: 8, cha: 6 },
            speed: 30, passivePerception: 9,
            currentInit: Math.floor(Math.random() * 20) + 1 + 2, type: 'enemy' as const,
            conditions: []
        });
        newCombatants.push(createEnemy('e1', 'Goblin Archer'));
        newCombatants.push(createEnemy('e2', 'Goblin Slasher'));
    }

    setCombatants(newCombatants.sort((a, b) => b.currentInit - a.currentInit));
    setRound(1);
    setTurnIndex(0);
    setPhase('COMBAT');
  };

  const nextTurn = () => {
    if (combatants.length === 0) return;
    if (turnIndex >= combatants.length - 1) {
      setTurnIndex(0);
      setRound(r => r + 1);
    } else {
      setTurnIndex(t => t + 1);
    }
    setExpandedId(null);
  };

  const endCombat = () => {
    if(confirm("End current combat session?")) {
        setCombatants([]);
        setRound(1);
        setTurnIndex(0);
        setEditingId(null);
        setPhase('SETUP');
    }
  };

  const handleAddEnemy = () => {
      const id = Date.now().toString();
      const newEnemy: Combatant = {
          id,
          name: 'New Enemy',
          race: 'Monster',
          class: 'Enemy',
          level: 1,
          hp: 10,
          maxHp: 10,
          ac: 10,
          initiative: 0,
          speed: 30,
          passivePerception: 10,
          stats: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
          notes: '',
          currentInit: Math.floor(Math.random() * 20) + 1,
          type: 'enemy',
          conditions: []
      };
      
      const newList = [...combatants, newEnemy].sort((a, b) => b.currentInit - a.currentInit);
      setCombatants(newList);
      
      const newIndex = newList.findIndex(c => c.id === combatants[turnIndex]?.id);
      if (newIndex !== -1) setTurnIndex(newIndex);
      
      handleEdit(newEnemy);
  };

  const handleEdit = (c: Combatant) => {
      setEditingId(c.id);
      setEditForm({...c, conditions: c.conditions || []});
  };

  const handleSave = () => {
      if (!editingId || !editForm) return;

      if (editForm.type === 'enemy' && (editForm.hp || 0) <= 0) {
          handleDelete(editingId);
          setEditingId(null);
          return;
      }

      const updatedList = combatants.map(c => c.id === editingId ? { ...c, ...editForm } as Combatant : c);
      updatedList.sort((a, b) => b.currentInit - a.currentInit);

      setCombatants(updatedList);
      
      const currentTurnId = combatants[turnIndex]?.id;
      const newIndex = updatedList.findIndex(c => c.id === currentTurnId);
      if (newIndex !== -1) setTurnIndex(newIndex);
      else setTurnIndex(0);

      setEditingId(null);
  };

  const handleDelete = (id: string) => {
      const idxToRemove = combatants.findIndex(c => c.id === id);
      const newList = combatants.filter(c => c.id !== id);
      setCombatants(newList);

      if (idxToRemove < turnIndex) {
          setTurnIndex(turnIndex - 1);
      } else if (idxToRemove === turnIndex) {
          if (turnIndex >= newList.length) {
              setTurnIndex(0);
              setRound(r => r + 1);
          }
      }
      setEditingId(null);
  };

  const toggleCondition = (condition: string) => {
      if(!editForm) return;
      const current = editForm.conditions || [];
      const newConditions = current.includes(condition) 
        ? current.filter(c => c !== condition)
        : [...current, condition];
      setEditForm({ ...editForm, conditions: newConditions });
  };

  const rollSave = (c: Combatant, stat: keyof Stats) => {
      const mod = getMod(c.stats[stat]);
      const roll = Math.floor(Math.random() * 20) + 1;
      const total = roll + mod;
      showLog(`${c.name} rolls ${stat.toUpperCase()} Save: ${roll} ${formatMod(c.stats[stat])} = ${total}`);
  };

  // Phase 1: Setup
  if (phase === 'SETUP') {
      return (
        <div className="flex flex-col items-center justify-center h-full p-8 text-center space-y-6">
            <Sword size={64} className="text-slate-700" />
            <div>
                <h2 className="text-2xl font-cinzel text-slate-300">Prepare for Battle</h2>
                <p className="text-slate-500 text-sm">Select party members to include</p>
            </div>
            
            <div className="w-full max-w-xs space-y-2 bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                {characters.map(c => (
                    <button 
                        key={c.id}
                        onClick={() => toggleSelection(c.id)}
                        className={`w-full flex justify-between items-center p-3 rounded-lg border transition-all ${selectedCharIds.has(c.id) ? 'bg-amber-900/30 border-amber-500/50 text-amber-100' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
                    >
                        <span className="font-bold">{c.name}</span>
                        <span className="text-xs">{selectedCharIds.has(c.id) ? 'Ready' : 'Sitting Out'}</span>
                    </button>
                ))}
            </div>

            <button 
                onClick={rollInitiative}
                className="bg-red-600 hover:bg-red-500 text-white px-8 py-3 rounded-xl font-bold font-cinzel tracking-wider shadow-lg shadow-red-900/20 transition-all hover:scale-105 flex items-center gap-2"
            >
                <Dices size={24}/> ROLL INITIATIVE
            </button>
        </div>
      );
  }

  // Phase 2: Combat
  return (
    <div className="flex flex-col h-full p-4 relative">
      {/* Combat Toast */}
      {combatLog && (
          <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 bg-slate-900 border border-amber-500 px-6 py-3 rounded-lg shadow-2xl animate-scale-in">
              <span className="text-amber-400 font-bold text-lg">{combatLog}</span>
          </div>
      )}

      <div className="flex justify-between items-center mb-4 bg-slate-800/50 p-4 rounded-xl border border-slate-700 sticky top-0 z-10 backdrop-blur-md shadow-xl">
        <div className="text-center">
          <div className="text-xs text-slate-400 uppercase tracking-widest">Round</div>
          <div className="text-3xl font-bold font-cinzel text-amber-500">{round}</div>
        </div>
        
        <div className="flex gap-2">
            <button 
            onClick={handleAddEnemy}
            className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-slate-300 p-3 rounded-lg font-bold transition-all border border-slate-600"
            title="Add Reinforcement"
            >
            <Plus size={20} />
            </button>
            <button 
            onClick={nextTurn}
            className="flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-slate-900 px-4 py-3 rounded-lg font-bold transition-all shadow-lg shadow-amber-900/20 active:translate-y-1"
            >
            Next <ArrowRight size={20} />
            </button>
            <button onClick={endCombat} className="p-3 text-slate-500 hover:text-red-400 border border-transparent hover:border-red-900/30 rounded-lg" title="End Combat">
            <RefreshCw size={20} />
            </button>
        </div>
      </div>

      <div className="space-y-3 overflow-y-auto pb-24 pr-1">
        {combatants.map((c, idx) => (
          <div 
            key={c.id} 
            className={`
              flex flex-col rounded-xl border transition-all duration-300 relative overflow-hidden
              ${idx === turnIndex 
                ? 'bg-gradient-to-r from-amber-900/30 to-slate-800 border-amber-500/50 shadow-lg scale-[1.02]' 
                : 'bg-slate-800 border-slate-700 opacity-90'}
            `}
          >
            {editingId === c.id ? (
                // Edit Mode
                <div className="p-4 space-y-3 animate-scale-in bg-slate-900/90">
                    <div className="flex gap-2">
                        <input 
                            className="bg-slate-950 border border-slate-600 rounded p-2 text-white w-full font-bold" 
                            value={editForm.name}
                            onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                        />
                         <input 
                            type="number"
                            className="bg-slate-950 border border-slate-600 rounded p-2 text-amber-500 font-mono w-20 text-center" 
                            value={editForm.currentInit}
                            onChange={(e) => setEditForm({...editForm, currentInit: Number(e.target.value)})}
                        />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                        <input type="number" placeholder="HP" className="bg-slate-950 border border-slate-600 rounded p-2 text-white" value={editForm.hp} onChange={(e) => setEditForm({...editForm, hp: Number(e.target.value)})}/>
                        <input type="number" placeholder="Max" className="bg-slate-950 border border-slate-600 rounded p-2 text-slate-400" value={editForm.maxHp} onChange={(e) => setEditForm({...editForm, maxHp: Number(e.target.value)})}/>
                        <input type="number" placeholder="AC" className="bg-slate-950 border border-slate-600 rounded p-2 text-blue-300" value={editForm.ac} onChange={(e) => setEditForm({...editForm, ac: Number(e.target.value)})}/>
                    </div>
                    
                    {/* Conditions Editor */}
                    <div className="border-t border-slate-700 pt-2">
                        <label className="text-xs text-slate-400 mb-2 block uppercase font-bold">Conditions</label>
                        <div className="flex flex-wrap gap-1">
                             {COMMON_CONDITIONS.map(condition => (
                                <button
                                    key={condition}
                                    onClick={() => toggleCondition(condition)}
                                    className={`px-2 py-1 rounded text-[10px] border font-bold ${
                                        (editForm.conditions || []).includes(condition) 
                                        ? 'bg-red-900/80 border-red-500 text-red-100' 
                                        : 'bg-slate-900 border-slate-700 text-slate-500'
                                    }`}
                                >
                                    {condition}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-700 mt-2">
                        <button onClick={() => handleDelete(c.id)} className="p-2 text-red-400"><Trash2 size={18}/></button>
                        <button onClick={handleSave} className="p-2 bg-emerald-600 text-white rounded"><Save size={18}/></button>
                    </div>
                </div>
            ) : (
                // View Mode
                <div className="flex flex-col">
                    <div className="flex items-center justify-between p-3" onClick={() => setExpandedId(expandedId === c.id ? null : c.id)}>
                        <div className="flex items-center gap-4 flex-1 cursor-pointer">
                            <div className={`
                                flex items-center justify-center w-10 h-10 rounded-full font-bold text-lg shadow-inner shrink-0
                                ${c.type === 'player' ? 'bg-blue-900/50 text-blue-400 border border-blue-800' : 'bg-red-900/50 text-red-400 border border-red-800'}
                            `}>
                                {c.currentInit}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                    <span className={`font-bold text-lg truncate ${idx === turnIndex ? 'text-white' : 'text-slate-400'}`}>
                                    {c.name}
                                    </span>
                                    {idx === turnIndex && (
                                        <span className="text-[10px] bg-amber-500 text-slate-900 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider animate-pulse">
                                        Active
                                        </span>
                                    )}
                                </div>
                                <div className="text-xs text-slate-500 flex flex-wrap gap-4 mt-1 font-mono items-center">
                                    <span className={c.hp < (c.maxHp / 2) ? 'text-red-400 font-bold' : ''}>HP: {c.hp}/{c.maxHp}</span>
                                    <span>AC: {c.ac}</span>
                                    {c.type === 'enemy' && <span>PP: {c.passivePerception}</span>}
                                </div>
                                {/* Conditions Badges */}
                                {c.conditions && c.conditions.length > 0 && (
                                    <div className="flex flex-wrap gap-1 mt-1.5">
                                        {c.conditions.map(cond => (
                                            <span key={cond} className="text-[9px] px-1.5 py-0.5 bg-red-900/60 text-red-200 rounded border border-red-800/60 font-bold flex items-center gap-1">
                                                <AlertCircle size={8} /> {cond}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="flex items-center gap-1">
                            {c.hp <= 0 && <Skull size={20} className="text-slate-600 mr-2" />}
                            <button 
                                onClick={(e) => { e.stopPropagation(); handleEdit(c); }} 
                                className="p-2 text-slate-500 hover:text-amber-400 hover:bg-slate-700 rounded-lg transition-colors"
                            >
                                <Edit2 size={18} />
                            </button>
                        </div>
                    </div>

                    {/* Quick Action Tray (Visible if expanded or active) */}
                    {(expandedId === c.id || idx === turnIndex) && (
                        <div className="bg-slate-900/50 p-2 border-t border-slate-700/50 grid grid-cols-6 gap-1 animate-scale-in">
                           {Object.keys(c.stats).map((key) => (
                               <button 
                                key={key}
                                onClick={() => rollSave(c, key as keyof Stats)}
                                className="flex flex-col items-center p-1 rounded hover:bg-slate-700 transition-colors group"
                                title={`Roll ${key.toUpperCase()} Save`}
                               >
                                   <span className="text-[10px] font-bold text-slate-500 uppercase group-hover:text-amber-400">{key}</span>
                                   <span className="text-xs font-mono text-slate-300">{formatMod(c.stats[key as keyof Stats])}</span>
                               </button>
                           ))}
                           <div className="col-span-6 border-t border-slate-700/50 mt-1 pt-1 flex justify-center">
                                <span className="text-[10px] text-slate-500 italic">Click stat to roll Save</span>
                           </div>
                        </div>
                    )}
                </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default InitiativeTracker;