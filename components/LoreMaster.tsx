import React, { useState, useRef, useEffect } from 'react';
import { generateDMContent, generateLoot, generateNPC } from '../services/geminiService';
import { ChatMessage, Character } from '../types';
import { Send, Sparkles, Gem, User, ScrollText, WifiOff } from 'lucide-react';

interface LoreMasterProps {
  characters: Character[];
  isOnline: boolean;
}

const LoreMaster: React.FC<LoreMasterProps> = ({ characters, isOnline }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: "Greetings, Dungeon Master. I am the Lore Master. I can help generate NPCs, loot, or clarify rules. How may I assist your party today?",
      timestamp: Date.now()
    }
  ]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading || !isOnline) return;

    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const partyContext = `Party: ${characters.map(c => `${c.name} (${c.race} ${c.class} Lvl${c.level})`).join(', ')}`;
    
    const responseText = await generateDMContent(input, partyContext);
    
    const aiMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'model', text: responseText, timestamp: Date.now() };
    setMessages(prev => [...prev, aiMsg]);
    setLoading(false);
  };

  const handleQuickAction = async (type: 'loot' | 'npc' | 'hook') => {
    if (loading || !isOnline) return;
    setLoading(true);
    let prompt = "";
    let label = "";

    switch(type) {
        case 'loot':
            prompt = "Generate a thematic loot drop suitable for the current party level.";
            label = "Generating Loot...";
            break;
        case 'npc':
            prompt = "Create a detailed random NPC that the party might encounter nearby.";
            label = "Summoning NPC...";
            break;
        case 'hook':
            prompt = "Give me 3 plot hooks or encounter ideas for the current party context.";
            label = "Divining Fate...";
            break;
    }

    // Add a temporary "system" message to show action
    setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', text: `[${label}]`, timestamp: Date.now() }]);

    const partyContext = `Party Average Level: ${Math.floor(characters.reduce((acc, c) => acc + c.level, 0) / (characters.length || 1))}`;
    const responseText = await generateDMContent(prompt, partyContext);

    setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'model', text: responseText, timestamp: Date.now() }]);
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 relative">
       {/* Offline Overlay for Quick Actions */}
       {!isOnline && (
          <div className="absolute inset-x-0 top-0 z-10 bg-slate-900/80 p-2 text-center text-xs text-red-400 font-bold border-b border-red-900/50 backdrop-blur-sm">
             <WifiOff size={12} className="inline mr-1"/> Offline Mode: Lore Master is disconnected from the Weave.
          </div>
       )}

      {/* Quick Actions */}
      <div className={`flex gap-2 p-4 bg-slate-800/50 border-b border-slate-700 overflow-x-auto ${!isOnline ? 'opacity-50 pointer-events-none mt-6' : ''}`}>
        <button onClick={() => handleQuickAction('loot')} className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-xs text-white px-3 py-2 rounded-full border border-slate-600 transition-colors whitespace-nowrap">
            <Gem size={14} className="text-purple-400"/> Gen Loot
        </button>
        <button onClick={() => handleQuickAction('npc')} className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-xs text-white px-3 py-2 rounded-full border border-slate-600 transition-colors whitespace-nowrap">
            <User size={14} className="text-emerald-400"/> Gen NPC
        </button>
        <button onClick={() => handleQuickAction('hook')} className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-xs text-white px-3 py-2 rounded-full border border-slate-600 transition-colors whitespace-nowrap">
            <ScrollText size={14} className="text-amber-400"/> Plot Hooks
        </button>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`
              max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed shadow-lg
              ${msg.role === 'user' 
                ? 'bg-amber-700 text-white rounded-tr-sm' 
                : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-tl-sm'}
            `}>
              {msg.role === 'model' && <div className="text-xs font-bold text-amber-500 mb-1 font-cinzel">Lore Master</div>}
              <div className="whitespace-pre-wrap">{msg.text}</div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-800 rounded-2xl p-4 flex items-center gap-2 border border-slate-700">
               <Sparkles size={16} className="text-amber-400 animate-spin" />
               <span className="text-slate-400 text-xs">Consulting the archives...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-slate-800 border-t border-slate-700">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={!isOnline || loading}
            placeholder={isOnline ? "Ask a rule, describe a room..." : "Reconnecting..."}
            className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl py-3 pl-4 pr-12 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 placeholder-slate-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <button 
            onClick={handleSend}
            disabled={loading || !input.trim() || !isOnline}
            className="absolute right-2 top-2 p-1.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 disabled:hover:bg-amber-600 text-white rounded-lg transition-colors"
          >
            {isOnline ? <Send size={18} /> : <WifiOff size={18} />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoreMaster;