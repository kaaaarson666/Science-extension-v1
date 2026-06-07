import React, { useState, useEffect } from 'react';
import { Translation, Appliance, Language, UserProfile } from '../types';
import { Plus, Trash2, Zap, BarChart3, Loader2, Home, Save, Info, Search, Send, Copy, Check, Snowflake, Refrigerator, Tv, Laptop, Lightbulb, Flame, WashingMachine } from 'lucide-react';
import { getApplianceAnalysis, getSuggestedQuestions, chatWithEnergyAdvisor } from '../services/geminiService';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { Card3D } from './Card3D';

const APPLIANCE_TRANSLATIONS: Record<string, Record<Language, string>> = {
  'Air Conditioner': {
    en: 'Air Conditioner',
    zh: '冷氣機 / 空調',
    jp: 'エアコン',
    ko: '에어컨'
  },
  'Refrigerator': {
    en: 'Refrigerator',
    zh: '雪櫃 / 冰箱',
    jp: '冷蔵庫',
    ko: '냉장고'
  },
  'Washing Machine': {
    en: 'Washing Machine',
    zh: '洗衣機',
    jp: '洗濯機',
    ko: '세탁기'
  },
  'Heater': {
    en: 'Water Heater',
    zh: '熱水器 / 電熱水爐',
    jp: '給湯器 / ヒーター',
    ko: '온수기 / 히터'
  },
  'TV': {
    en: 'Television (TV)',
    zh: '電視機',
    jp: 'テレビ',
    ko: '텔레비전'
  },
  'Computer': {
    en: 'Computer / Laptop',
    zh: '電腦 / 筆記型電腦',
    jp: 'パソコン',
    ko: '컴퓨터'
  },
  'Lighting': {
    en: 'Lighting',
    zh: '照明設備',
    jp: '照明器具',
    ko: '조명'
  }
};

const getApplianceIcon = (appType: string) => {
  switch (appType) {
    case 'Air Conditioner':
      return <Snowflake size={20} className="text-cyan-400 group-hover:rotate-12 transition-transform duration-300" />;
    case 'Refrigerator':
      return <Refrigerator size={20} className="text-blue-400 group-hover:scale-110 transition-transform duration-300" />;
    case 'Washing Machine':
      return <WashingMachine size={20} className="text-indigo-400 group-hover:animate-bounce transition-all duration-300" />;
    case 'Heater':
      return <Flame size={20} className="text-orange-400 group-hover:scale-110 transition-transform duration-300" />;
    case 'TV':
      return <Tv size={20} className="text-pink-400 group-hover:scale-110 transition-transform duration-300" />;
    case 'Computer':
      return <Laptop size={20} className="text-emerald-400 group-hover:scale-110 transition-transform duration-300" />;
    case 'Lighting':
      return <Lightbulb size={20} className="text-amber-400 group-hover:-translate-y-0.5 transition-transform duration-300" />;
    default:
      return <Zap size={20} className="text-emerald-400 group-hover:scale-110 transition-transform duration-300" />;
  }
};

interface AppliancesProps {
  t: Translation;
  lang: Language;
  onAddPoints: (pts: number) => void;
  userProfile: UserProfile;
  onUpdateProfile: (p: UserProfile) => void;
  appliances: Appliance[];
  onUpdateAppliances: (a: Appliance[]) => void;
  onRecordEnergyData?: () => void;
}

const Appliances: React.FC<AppliancesProps> = ({ 
  t, lang, onAddPoints, 
  userProfile, onUpdateProfile,
  appliances, onUpdateAppliances,
  onRecordEnergyData
}) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [localProfile, setLocalProfile] = useState<UserProfile>(userProfile);

  // Chat State
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([]);
  const [chatHistory, setChatHistory] = useState<{role: 'user'|'ai', content: string}[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatting, setIsChatting] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!analysis) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(analysis).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }).catch(() => {
          fallbackCopyToClipboard(analysis);
        });
      } else {
        fallbackCopyToClipboard(analysis);
      }
    } catch (err) {
      fallbackCopyToClipboard(analysis);
    }
  };

  const fallbackCopyToClipboard = (text: string) => {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.top = "0";
    textArea.style.left = "0";
    textArea.style.position = "fixed";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Fallback copy failed', err);
    }
    document.body.removeChild(textArea);
  };

  // Appliance Form State
  const [type, setType] = useState('Air Conditioner');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [power, setPower] = useState('');
  const [hours, setHours] = useState('');
  const [year, setYear] = useState('2020');
  const [grade, setGrade] = useState('1');

  const [showSaveSuccess, setShowSaveSuccess] = useState(false);
  const [showAddSuccess, setShowAddSuccess] = useState(false);
  const [applianceError, setApplianceError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setLocalProfile(userProfile);
  }, [userProfile]);

  const [profileError, setProfileError] = useState<string | null>(null);

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!localProfile.householdSize || localProfile.householdSize <= 0) {
      setProfileError("Please enter a valid household size.");
      return;
    }
    if (!localProfile.apartmentSize || localProfile.apartmentSize <= 0) {
      setProfileError("Please enter a valid apartment size.");
      return;
    }
    if (localProfile.monthlyBill === undefined || localProfile.monthlyBill === null || localProfile.monthlyBill < 0) {
      setProfileError("Please enter a valid monthly bill.");
      return;
    }
    if (!localProfile.electricityPlan || localProfile.electricityPlan.trim() === '') {
      setProfileError("Please enter your electricity plan.");
      return;
    }
    setProfileError(null);
    onUpdateProfile(localProfile);
    onAddPoints(10);
    setShowSaveSuccess(true);
    setTimeout(() => setShowSaveSuccess(false), 3000);
  };

  const handleAddAppliance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brand.trim()) {
      setApplianceError("Please enter a brand.");
      return;
    }
    
    let powerValue = Number(power);
    if (isNaN(powerValue) || powerValue <= 0) {
      setApplianceError("Please enter a valid positive number for power.");
      return;
    }
    
    // Auto-convert Watts to kW if the value is unusually high for kW (e.g., > 50)
    if (powerValue > 50) {
      powerValue = powerValue / 1000;
    }

    const hoursValue = Number(hours);
    if (isNaN(hoursValue) || hoursValue <= 0 || hoursValue > 24) {
      setApplianceError("Please enter valid daily usage hours (0-24).");
      return;
    }
    
    setApplianceError(null);
    const newAppliance: Appliance = {
      id: Date.now().toString(),
      type, brand, model, power: powerValue, dailyUsage: hoursValue, purchaseYear: Number(year), efficiencyGrade: grade
    };
    onUpdateAppliances([...appliances, newAppliance]);
    onAddPoints(20);
    setBrand(''); setModel(''); setPower(''); setHours('');
    setShowAddSuccess(true);
    setTimeout(() => setShowAddSuccess(false), 3000);
  };

  const handleDelete = (id: string) => {
    onUpdateAppliances(appliances.filter(a => a.id !== id));
  };

  const handleAnalyze = async () => {
    if (appliances.length === 0) return;
    setLoading(true);
    setAnalysis(null);
    setChatHistory([]);
    setSuggestedQuestions([]);
    
    const result = await getApplianceAnalysis(appliances, localProfile, lang);
    setAnalysis(result);
    onAddPoints(50);
    if (onRecordEnergyData) {
      onRecordEnergyData();
    }
    
    // Fetch suggested questions based on the analysis
    const questions = await getSuggestedQuestions(result, lang);
    setSuggestedQuestions(questions);
    
    setLoading(false);
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isChatting) return;
    
    const userMsg = text.trim();
    setChatInput('');
    setChatHistory(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsChatting(true);
    
    const response = await chatWithEnergyAdvisor(userMsg, localProfile, appliances, lang);
    
    setChatHistory(prev => [...prev, { role: 'ai', content: response.text }]);
    setIsChatting(false);
    setSuggestedQuestions([]); // Hide suggestions after first question
  };

  const calculateCost = (kw: number, h: number) => {
    // kw * hours * 30 days * rate
    return (kw * h * 30 * 1.2).toFixed(1);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };

  const filteredAppliances = appliances.filter(app => 
    app.brand.toLowerCase().includes(searchQuery.toLowerCase()) || 
    app.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (app.model && app.model.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12"
    >
      
      {/* Left Column: Forms */}
      <div className="lg:col-span-5 space-y-8">
        
        {/* Household Profile Card */}
        <motion.div variants={itemVariants} className="bg-[#111827] rounded-2xl shadow-sm border border-white/15 p-8">
           <div className="flex items-center gap-4 mb-8">
            <div className="bg-[#0d1117] p-3 rounded-xl text-[#f0fdf4] border border-white/10">
              <Home size={24}/>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-[#f0fdf4] tracking-tight">{t.householdInfo}</h2>
              <p className="text-[#9ca3af] text-xs font-medium uppercase tracking-wider">Global Stats</p>
            </div>
           </div>
           
           <form onSubmit={handleProfileSave} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-xs font-medium text-[#9ca3af] uppercase tracking-wider ml-1">{t.members}</label>
                   <input 
                     type="number" className="w-full bg-[#0d1117] border border-white/10 p-3 rounded-xl focus:border-[#4ade80]/50 focus:ring-2 focus:ring-[#4ade80]/20 outline-none transition-all font-medium text-[#f0fdf4]" 
                     value={localProfile.householdSize || ''}
                     onChange={e => setLocalProfile({...localProfile, householdSize: e.target.value === '' ? 0 : Number(e.target.value)})}
                   />
                </div>
                <div className="space-y-2">
                   <label className="text-xs font-medium text-[#9ca3af] uppercase tracking-wider ml-1">{t.houseArea}</label>
                   <div className="flex gap-2 min-w-0">
                     <input 
                       type="number" className="flex-1 min-w-0 bg-[#0d1117] border border-white/10 p-3 rounded-xl focus:border-[#4ade80]/50 focus:ring-2 focus:ring-[#4ade80]/20 outline-none transition-all font-medium text-[#f0fdf4]" 
                       value={localProfile.apartmentSize || ''}
                       onChange={e => setLocalProfile({...localProfile, apartmentSize: e.target.value === '' ? 0 : Number(e.target.value)})}
                     />
                     <select 
                        className="w-24 shrink-0 bg-[#0d1117] border border-white/10 p-3 rounded-xl focus:border-[#4ade80]/50 focus:ring-2 focus:ring-[#4ade80]/20 outline-none transition-all font-medium text-[#f0fdf4]"
                        value={localProfile.apartmentUnit}
                        onChange={e => setLocalProfile({...localProfile, apartmentUnit: e.target.value as 'sqft' | 'sqm'})}
                     >
                        <option value="sqft">SQFT</option>
                        <option value="sqm">SQM</option>
                     </select>
                   </div>
                </div>
              </div>
              <div className="space-y-2">
                  <label className="text-xs font-medium text-[#9ca3af] uppercase tracking-wider ml-1">{t.monthlyBill}</label>
                  <input 
                     type="number" className="w-full bg-[#0d1117] border border-white/10 p-3 rounded-xl focus:border-[#4ade80]/50 focus:ring-2 focus:ring-[#4ade80]/20 outline-none transition-all font-medium text-[#f0fdf4]" 
                     value={localProfile.monthlyBill || ''}
                     onChange={e => setLocalProfile({...localProfile, monthlyBill: e.target.value === '' ? 0 : Number(e.target.value)})}
                   />
              </div>
              <div className="space-y-2">
                  <label className="text-xs font-medium text-[#9ca3af] uppercase tracking-wider ml-1">{t.elecPlan}</label>
                  <select 
                     className="w-full bg-[#0d1117] border border-white/10 p-3 rounded-xl focus:border-[#4ade80]/50 focus:ring-2 focus:ring-[#4ade80]/20 outline-none transition-all font-medium text-[#f0fdf4]" 
                     value={localProfile.electricityPlan}
                     onChange={e => setLocalProfile({...localProfile, electricityPlan: e.target.value})}
                   >
                      <option value="CLP Power">CLP Power (中華電力)</option>
                      <option value="HK Electric">HK Electric (香港電燈)</option>
                   </select>
              </div>

              {profileError && (
                <div className="text-red-400 text-sm font-medium">
                  {profileError}
                </div>
              )}

              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit" 
                className={`w-full text-[#0a1a0f] font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 ${showSaveSuccess ? 'bg-[#4ade80] hover:bg-[#22c55e]' : 'bg-[#f0fdf4] hover:bg-white'}`}
              >
                <Save size={18} /> {showSaveSuccess ? "Saved!" : t.saveProfile}
              </motion.button>
           </form>
        </motion.div>

        {/* Appliance Add Card */}
        <motion.div variants={itemVariants} className="bg-[#111827] rounded-2xl shadow-sm border border-white/15 p-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="bg-[#0d1117] p-3 rounded-xl text-[#4ade80] border border-white/10">
              <Plus size={24} />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-[#f0fdf4] tracking-tight">{t.addAppliance}</h2>
              <p className="text-[#9ca3af] text-xs font-medium uppercase tracking-wider">New Device</p>
            </div>
          </div>
          
          <form onSubmit={handleAddAppliance} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-medium text-[#9ca3af] uppercase tracking-wider ml-1">{t.applianceType}</label>
                <select className="w-full bg-[#0d1117] border border-white/10 p-3 rounded-xl focus:border-[#4ade80]/50 focus:ring-2 focus:ring-[#4ade80]/20 outline-none transition-all font-medium text-[#f0fdf4]" value={type} onChange={e => setType(e.target.value)}>
                  <option value="Air Conditioner">Air Conditioner</option>
                  <option value="Refrigerator">Refrigerator</option>
                  <option value="Washing Machine">Washing Machine</option>
                  <option value="Heater">Water Heater</option>
                  <option value="TV">Television</option>
                  <option value="Computer">Computer</option>
                  <option value="Lighting">Lighting</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-[#9ca3af] uppercase tracking-wider ml-1">{t.brand}</label>
                <input type="text" required className="w-full bg-[#0d1117] border border-white/10 p-3 rounded-xl focus:border-[#4ade80]/50 focus:ring-2 focus:ring-[#4ade80]/20 outline-none transition-all font-medium text-[#f0fdf4] placeholder:text-[#4b5563]" value={brand} onChange={e => setBrand(e.target.value)} placeholder="e.g. Panasonic" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-[#9ca3af] uppercase tracking-wider ml-1">Model Number (Optional)</label>
              <input type="text" className="w-full bg-[#0d1117] border border-white/10 p-3 rounded-xl focus:border-[#4ade80]/50 focus:ring-2 focus:ring-[#4ade80]/20 outline-none transition-all font-medium text-[#f0fdf4] placeholder:text-[#4b5563]" value={model} onChange={e => setModel(e.target.value)} placeholder="e.g. CS-RU18YKA" />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                 <label className="text-xs font-medium text-[#9ca3af] uppercase tracking-wider ml-1">{t.powerKW}</label>
                 <input 
                   type="number" 
                   step="0.01"
                   required 
                   className="w-full bg-[#0d1117] border border-white/10 p-3 rounded-xl focus:border-[#4ade80]/50 focus:ring-2 focus:ring-[#4ade80]/20 outline-none transition-all font-medium text-[#f0fdf4]" 
                   value={power} 
                   onChange={e => setPower(e.target.value)} 
                   placeholder="e.g. 1.2"
                 />
              </div>
              <div className="space-y-2">
                 <label className="text-xs font-medium text-[#9ca3af] uppercase tracking-wider ml-1">{t.dailyHours}</label>
                 <input type="number" required className="w-full bg-[#0d1117] border border-white/10 p-3 rounded-xl focus:border-[#4ade80]/50 focus:ring-2 focus:ring-[#4ade80]/20 outline-none transition-all font-medium text-[#f0fdf4]" value={hours} onChange={e => setHours(e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-medium text-[#9ca3af] uppercase tracking-wider ml-1">{t.purchaseYear}</label>
                <input type="number" required className="w-full bg-[#0d1117] border border-white/10 p-3 rounded-xl focus:border-[#4ade80]/50 focus:ring-2 focus:ring-[#4ade80]/20 outline-none transition-all font-medium text-[#f0fdf4]" value={year} onChange={e => setYear(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-[#9ca3af] uppercase tracking-wider ml-1">{t.grade}</label>
                <select className="w-full bg-[#0d1117] border border-white/10 p-3 rounded-xl focus:border-[#4ade80]/50 focus:ring-2 focus:ring-[#4ade80]/20 outline-none transition-all font-medium text-[#f0fdf4]" value={grade} onChange={e => setGrade(e.target.value)}>
                  <option value="1">Grade 1 (Best)</option>
                  <option value="2">Grade 2</option>
                  <option value="3">Grade 3</option>
                  <option value="4">Grade 4</option>
                  <option value="5">Grade 5</option>
                </select>
              </div>
            </div>

            {applianceError && (
              <div className="text-red-400 text-sm font-medium">
                {applianceError}
              </div>
            )}

            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit" 
              className={`w-full font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 ${
                showAddSuccess 
                  ? 'bg-emerald-500 text-white' 
                  : 'bg-[#4ade80] hover:bg-[#22c55e] text-[#0a1a0f]'
              }`}
            >
              {showAddSuccess ? (
                <>
                  <span>Added! ✅</span>
                </>
              ) : (
                t.addAppliance
              )}
            </motion.button>
          </form>
        </motion.div>
      </div>

      {/* Right Column: Inventory & AI */}
      <div className="lg:col-span-7 space-y-8">
        <motion.div variants={itemVariants} className="bg-[#111827] rounded-2xl shadow-sm border border-white/15 p-8 min-h-[400px]">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-semibold text-[#f0fdf4] tracking-tight">{t.applianceList}</h2>
              <p className="text-[#9ca3af] text-xs font-medium uppercase tracking-wider mt-1">Inventory Overview</p>
            </div>
            <div className="flex items-center gap-4 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9ca3af]" size={16} />
                <input 
                  type="text" 
                  placeholder="Search brand or type..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#0d1117] border border-white/10 pl-9 pr-3 py-2 rounded-xl focus:border-[#4ade80]/50 focus:ring-2 focus:ring-[#4ade80]/20 outline-none transition-all font-medium text-[#f0fdf4] text-sm placeholder:text-[#4b5563]"
                />
              </div>
              <span className="text-xs bg-[#0d1117] border border-white/10 text-[#4ade80] px-3 py-2 rounded-xl font-medium whitespace-nowrap">
                {filteredAppliances.length} Devices
              </span>
            </div>
          </div>

          {appliances.length === 0 ? (
             <motion.div 
               initial={{ opacity: 0, scale: 0.9 }}
               animate={{ opacity: 1, scale: 1 }}
               className="text-center py-20"
             >
               <div className="w-16 h-16 bg-[#0d1117] border border-white/10 rounded-xl flex items-center justify-center mx-auto mb-6">
                <Zap className="text-[#4ade80]" size={32} />
               </div>
               <p className="text-[#9ca3af] font-medium text-sm">No energy data sources found. Add your first appliance.</p>
             </motion.div>
          ) : filteredAppliances.length === 0 ? (
             <motion.div 
               initial={{ opacity: 0, scale: 0.9 }}
               animate={{ opacity: 1, scale: 1 }}
               className="text-center py-20"
             >
               <div className="w-16 h-16 bg-[#0d1117] border border-white/10 rounded-xl flex items-center justify-center mx-auto mb-6">
                <Search className="text-[#9ca3af]" size={32} />
               </div>
               <p className="text-[#9ca3af] font-medium text-sm">No appliances match your search.</p>
             </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <AnimatePresence>
                {filteredAppliances.map(app => (
                  <Card3D
                    key={app.id}
                    glowColor="rgba(16, 185, 129, 0.12)"
                    maxTilt={8}
                    className="h-full"
                  >
                    <div className="group relative bg-slate-950/45 p-6 rounded-[2.3rem] border border-white/5 hover:border-emerald-500/20 transition-all duration-300 h-full flex flex-col justify-between">
                      <button 
                        onClick={() => handleDelete(app.id)} 
                        className="absolute top-4 right-4 text-[#9ca3af] hover:text-rose-400 transition-colors p-1.5 rounded-xl hover:bg-white/5 cursor-pointer z-40"
                      >
                        <Trash2 size={16} />
                      </button>
                      
                      <div>
                        <div className="flex gap-4 items-start mb-6">
                          <div className="p-3 rounded-2xl bg-slate-900 border border-white/5 text-[#4ade80] flex items-center justify-center shrink-0">
                            {getApplianceIcon(app.type)}
                          </div>
                          <div className="min-w-0 pr-6">
                            <h4 className="font-semibold text-[#f1f5f9] text-base truncate">
                              {app.brand} {app.model && <span className="text-xs text-[#9ca3af] font-normal">({app.model})</span>}
                            </h4>
                            <p className="text-[#4ade80] text-[10px] font-bold uppercase tracking-wider mt-0.5">
                              {APPLIANCE_TRANSLATIONS[app.type]?.[lang] || app.type}
                            </p>
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {app.acTimer && (
                                <div className="inline-flex items-center gap-1 text-[10px] font-semibold text-cyan-400 bg-cyan-950/40 border border-cyan-800/30 px-2 py-0.5 rounded-lg">
                                  <Snowflake size={10} className="animate-spin text-cyan-400" style={{ animationDuration: '6s' }} />
                                  Timer: {app.acTimer}h
                                </div>
                              )}
                              {app.ecoModeEnabled && (
                                <div className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400 bg-emerald-950/40 border border-emerald-800/30 px-2 py-0.5 rounded-lg">
                                  <Zap size={10} className="text-emerald-400 animate-pulse" />
                                  Eco Active
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-end justify-between pt-4 border-t border-white/5">
                        <div className="space-y-2">
                          <p className="text-[#9ca3af] text-xs font-semibold">{app.power} kW • {app.dailyUsage}h/day</p>
                          <div className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-slate-900 border border-white/5 text-[#f0fdf4] text-[10px] font-bold tracking-wider">
                            Grade {app.efficiencyGrade}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-display font-extrabold text-2xl text-[#f1f5f9]">${calculateCost(app.power, app.dailyUsage)}</p>
                          <p className="text-[10px] text-[#9ca3af] font-medium uppercase tracking-wider">Monthly Cost</p>
                        </div>
                      </div>
                    </div>
                  </Card3D>
                ))}
              </AnimatePresence>
            </div>
          )}

          {appliances.length > 0 && (
             <motion.button 
               whileHover={{ scale: 1.02 }}
               whileTap={{ scale: 0.98 }}
               onClick={handleAnalyze} 
               disabled={loading}
               className="w-full mt-8 bg-[#f0fdf4] hover:bg-white text-[#0a1a0f] font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
             >
               {loading ? <Loader2 className="animate-spin" size={18} /> : <BarChart3 size={18} />}
               {t.analyzeAppliances}
             </motion.button>
          )}
        </motion.div>

        <AnimatePresence>
          {analysis && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="relative bg-[#111827] p-8 rounded-2xl border border-white/15 overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <Zap size={120} className="text-[#4ade80] fill-current" />
              </div>
              <div className="relative z-10">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                  <h3 className="text-xl font-semibold flex items-center gap-3 tracking-tight text-[#f0fdf4]">
                    <div className="bg-[#0d1117] border border-white/10 p-2 rounded-lg"><Zap size={20} className="text-[#4ade80]" /></div>
                    Smart Insights
                  </h3>
                  <button
                    onClick={handleCopy}
                    className="flex items-center justify-center gap-2 self-start sm:self-auto px-4 py-2 bg-[#0d1117] hover:bg-[#1f2937] border border-white/10 hover:border-[#4ade80]/30 text-[#9ca3af] hover:text-[#4ade80] rounded-xl text-xs font-semibold shadow-md transition-all duration-200 outline-none focus:ring-2 focus:ring-[#4ade80]/20"
                    title="Copy advice to clipboard"
                  >
                    {copied ? (
                      <>
                        <Check size={14} className="text-[#4ade80]" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy size={14} />
                        <span>Copy to Clipboard</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="prose prose-invert max-w-none text-[#9ca3af] font-medium leading-relaxed space-y-4 text-sm markdown-body">
                  <Markdown>{analysis}</Markdown>
                </div>

                {/* Chat Interface */}
                <div className="mt-8 border-t border-white/10 pt-8">
                  <h3 className="text-lg font-semibold text-[#f0fdf4] mb-4">Ask a Follow-up Question</h3>
                  
                  {/* Chat History */}
                  {chatHistory.length > 0 && (
                    <div className="space-y-4 mb-6">
                      {chatHistory.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[85%] p-4 rounded-2xl ${msg.role === 'user' ? 'bg-[#4ade80] text-[#0a1a0f]' : 'bg-[#1f2937] text-[#f0fdf4] border border-white/10'}`}>
                            <div className="prose prose-sm max-w-none text-current">
                              <Markdown>{msg.content}</Markdown>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {/* Suggested Questions */}
                  {suggestedQuestions.length > 0 && chatHistory.length === 0 && (
                    <div className="flex flex-wrap gap-2 mb-6">
                      {suggestedQuestions.map((q, idx) => (
                        <button 
                          key={idx}
                          onClick={() => handleSendMessage(q)}
                          className="bg-[#1f2937] hover:bg-[#374151] text-[#4ade80] border border-[#4ade80]/30 px-4 py-2 rounded-full text-sm font-medium transition-colors text-left"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  )}
                  
                  {/* Chat Input */}
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={chatInput}
                      onChange={e => setChatInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleSendMessage(chatInput)}
                      placeholder="Ask about your appliances or energy usage..."
                      className="flex-1 bg-[#0d1117] border border-white/10 p-4 rounded-xl focus:border-[#4ade80]/50 focus:ring-2 focus:ring-[#4ade80]/20 outline-none transition-all font-medium text-[#f0fdf4] placeholder:text-slate-500"
                      disabled={isChatting}
                    />
                    <button 
                      onClick={() => handleSendMessage(chatInput)}
                      disabled={isChatting || !chatInput.trim()}
                      className="bg-[#4ade80] hover:bg-[#22c55e] text-[#0a1a0f] px-6 rounded-xl font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                      {isChatting ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default Appliances;