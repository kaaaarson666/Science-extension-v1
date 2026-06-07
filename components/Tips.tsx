import React, { useState, useRef, useEffect } from 'react';
import { Translation, UserProfile, Language, Appliance, ChatMessage } from '../types';
import { chatWithEnergyAdvisor } from '../services/geminiService';
import { Sparkles, Send, User, Bot, Loader2, Snowflake, BarChart3, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';

interface TipsProps {
  t: Translation;
  userProfile: UserProfile;
  appliances: Appliance[];
  lang: Language;
  onTriggerAIAction?: (action: { name: string; args: any }) => void;
}

const Tips: React.FC<TipsProps> = ({ t, userProfile, appliances, lang, onTriggerAIAction }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initial welcome message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([{
        role: 'model',
        text: t.chatWelcome,
        timestamp: Date.now()
      }]);
    }
  }, [t.chatWelcome]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e?: React.FormEvent, textOverride?: string) => {
    e?.preventDefault();
    const textToSend = textOverride || input;
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = { role: 'user', text: textToSend, timestamp: Date.now() };
    
    // Capture current history before adding new messages
    const currentHistory = [...messages];
    
    setMessages(prev => [...prev, userMsg]);
    if (!textOverride) setInput('');
    setLoading(true);

    try {
      const response = await chatWithEnergyAdvisor(textToSend, userProfile, appliances, lang, currentHistory);
      
      const modelMsg: ChatMessage = {
        role: 'model',
        text: response.text,
        timestamp: Date.now(),
        actionTriggered: response.actionTriggered
      };

      setMessages(prev => [...prev, modelMsg]);

      if (response.actionTriggered && onTriggerAIAction) {
        onTriggerAIAction(response.actionTriggered);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        role: 'model',
        text: "I experienced an error connecting to the intelligence module. Please try again.",
        timestamp: Date.now()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const initialSuggestions = [
    "How can I reduce my electricity bill?",
    "Are my appliances energy efficient?",
    "What is the best temperature for my AC?",
    "Set AC timer for 2 hours",
    "Set monthly budget to $600"
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-4xl mx-auto h-[calc(100vh-200px)] min-h-[500px] font-sans"
    >
      <div className="flex flex-col h-full bg-[#111827] rounded-2xl shadow-xl border border-white/10 overflow-hidden">
        
        {/* Header */}
        <div className="bg-[#0a1a0f] border-b border-white/10 p-6 flex items-center gap-4">
          <div className="bg-[#4ade80]/10 p-3 rounded-xl border border-[#4ade80]/20">
            <Sparkles className="text-[#4ade80]" size={24} />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[#f0fdf4] tracking-tight">{t.tips}</h2>
            <p className="text-[#9ca3af] text-sm">Powered by Google Gemini</p>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0d1117]">
          <AnimatePresence initial={false}>
            {messages.map((msg, idx) => (
              <motion.div 
                key={idx} 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3 }}
                className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                   msg.role === 'user' ? 'bg-[#1f2937]' : 'bg-[#4ade80]/10 text-[#4ade80]'
                }`}>
                  {msg.role === 'user' ? <User size={20} className="text-[#9ca3af]" /> : <Bot size={24} />}
                </div>
                <div className={`max-w-[80%] rounded-2xl p-4 shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-[#4ade80] text-[#0a1a0f] rounded-tr-none' 
                    : 'bg-[#111827] text-[#f0fdf4] border border-white/10 rounded-tl-none'
                }`}>
                  <div className="prose prose-sm max-w-none dark:prose-invert markdown-body">
                    <Markdown>{msg.text}</Markdown>
                  </div>

                  {/* Inline Action Trigger Indicator Card */}
                  {msg.actionTriggered && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9, y: 5 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      className="mt-4 p-4 rounded-xl bg-emerald-950/40 border border-[#4ade80]/30 flex flex-col gap-2"
                    >
                      <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-[#4ade80]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80] animate-pulse" />
                        Smart Integration Completed
                      </div>
                      
                      <div className="flex items-start gap-3 mt-1 text-[#f3f4f6]">
                        <div className="bg-[#4ade80]/10 p-2 rounded-lg border border-[#4ade80]/20 text-[#4ade80] flex-shrink-0">
                          {msg.actionTriggered.name === 'setAcTimer' && <Snowflake size={18} className="animate-spin text-cyan-400" style={{ animationDuration: '6s' }} />}
                          {msg.actionTriggered.name === 'updateEnergyBudget' && <BarChart3 size={18} className="text-emerald-400" />}
                          {msg.actionTriggered.name === 'toggleEcoMode' && <Zap size={18} className="text-amber-400" />}
                          {msg.actionTriggered.name === 'recordHabitCheckIn' && <Sparkles size={18} className="text-emerald-400" />}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-semibold text-white">
                            {msg.actionTriggered.name === 'setAcTimer' && 'Air Conditioner Timer Configured'}
                            {msg.actionTriggered.name === 'updateEnergyBudget' && 'Target Savings Budget Revised'}
                            {msg.actionTriggered.name === 'toggleEcoMode' && `Eco-Savings Mode ${msg.actionTriggered.args.enabled ? 'Activated' : 'Deactivated'}`}
                            {msg.actionTriggered.name === 'recordHabitCheckIn' && 'Eco-Friendly Habit Logged'}
                          </h4>
                          <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                            {msg.actionTriggered.name === 'setAcTimer' && `The system registered an auto-shutoff timer for ${msg.actionTriggered.args.hours} hours on your Air Conditioner.`}
                            {msg.actionTriggered.name === 'updateEnergyBudget' && `Modified monthly plan baseline energy spending limit target to $${msg.actionTriggered.args.monthlyLimit} HKD.`}
                            {msg.actionTriggered.name === 'toggleEcoMode' && `Applied energy optimization state configurations to your virtual appliances.`}
                            {msg.actionTriggered.name === 'recordHabitCheckIn' && `Logged check-in for habit: "${msg.actionTriggered.args.habitName}".`}
                          </p>
                          
                          <div className="inline-flex items-center gap-1 mt-2.5 text-[10px] bg-emerald-500/10 text-emerald-300 px-2 py-0.5 rounded-md border border-emerald-500/20 font-medium font-mono">
                            🎖️ Level Reward: +{
                              msg.actionTriggered.name === 'setAcTimer' ? '5' :
                              msg.actionTriggered.name === 'updateEnergyBudget' ? '10' :
                              msg.actionTriggered.name === 'toggleEcoMode' ? '5' :
                              msg.actionTriggered.args.pointsAwarded || '15'
                            } XP applied!
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            ))}
            {loading && (
               <motion.div 
                 initial={{ opacity: 0, y: 10 }}
                 animate={{ opacity: 1, y: 0 }}
                 exit={{ opacity: 0, scale: 0.9 }}
                 className="flex items-start gap-3"
               >
                 <div className="w-10 h-10 rounded-full bg-[#4ade80]/10 text-[#4ade80] flex items-center justify-center">
                   <Bot size={24} />
                 </div>
                 <div className="bg-[#111827] p-4 rounded-2xl rounded-tl-none border border-white/10 flex items-center gap-2">
                   <Loader2 className="animate-spin text-[#4ade80]" size={16} />
                   <span className="text-sm text-[#9ca3af]">{t.generating}</span>
                 </div>
               </motion.div>
            )}
          </AnimatePresence>
          
          {/* Initial Suggestions */}
          {messages.length === 1 && !loading && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-wrap gap-2 mt-4 ml-14"
            >
              {initialSuggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(undefined, suggestion)}
                  className="bg-[#1f2937] hover:bg-[#374151] text-[#4ade80] border border-[#4ade80]/30 px-4 py-2 rounded-full text-xs font-medium transition-colors text-left"
                >
                  {suggestion}
                </button>
              ))}
            </motion.div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-[#111827] border-t border-white/10">
          <form onSubmit={handleSend} className="relative">
            <input
              type="text"
              className="w-full bg-[#0a1a0f] border border-white/10 rounded-xl pl-6 pr-14 py-3.5 focus:outline-none focus:ring-1 focus:ring-[#4ade80] focus:border-[#4ade80] transition-all text-[#f0fdf4] placeholder:text-[#9ca3af]/50 text-sm"
              placeholder={t.chatPlaceholder}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
            />
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="submit" 
              disabled={loading || !input.trim()}
              className="absolute right-2 top-2 p-2 bg-[#4ade80] text-[#0a1a0f] rounded-lg hover:bg-[#22c55e] disabled:opacity-50 disabled:hover:bg-[#4ade80] transition-all shadow-lg shadow-[#4ade80]/20"
            >
              <Send size={18} />
            </motion.button>
          </form>
        </div>
      </div>
    </motion.div>
  );
};

export default Tips;
