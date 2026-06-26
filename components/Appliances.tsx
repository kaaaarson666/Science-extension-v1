import React, { useState, useEffect } from 'react';
import { Translation, Appliance, Language, UserProfile } from '../types';
import { Plus, Trash2, Zap, BarChart3, Loader2, Home, Save, Info, Search, Send, Copy, Check, Snowflake, Refrigerator, Tv, Laptop, Lightbulb, Flame, WashingMachine, Clock, Calendar, Sparkles, Timer } from 'lucide-react';
import { getApplianceAnalysis, getSuggestedQuestions, chatWithEnergyAdvisor } from '../services/geminiService';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { Card3D } from './Card3D';
import { ApplianceCard } from './ApplianceCard';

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

const SMART_SCHEDULE_TRANSLATIONS = {
  en: {
    title: 'Smart Scheduling Hub',
    subtitle: 'Automate efficiency targets. Activating time-triggered rules for your home appliances earns eco points.',
    addRule: 'Create Active Rule',
    ruleList: 'Active Schedules & Eco Rules',
    selectAppliance: 'Select Target Device',
    actionType: 'Trigger Action',
    triggerTime: 'Daily Time Trigger',
    pointsReward: 'Eco Points Reward',
    btnCreate: 'Deploy Active Rule',
    btnFollow: 'Mark as Executed',
    btnFollowed: 'Executed Today! 🎉',
    pointsNotice: 'Follow rules daily to gain energy efficiency points.',
    noRulesTitle: 'No Smart Rules Configured Yet',
    noRulesSub: 'Establish custom timers or triggers to start earning rewards.',
    presetTitle: 'Deploy a Fast Recommendation Rule',
    presetAcOff: 'Turn off AC automatically at 8:00 AM (Eco Savings)',
    presetLightDim: 'Dim lighting to 75% power at 10:30 PM (Sleep Comfort)',
    presetFridgeEco: 'Activate Eco Mode on Refrigerator from 1:00 AM to 5:00 AM',
    ruleDeleted: 'Smart rule deleted successfully.',
    ruleCreated: 'Deployed smart schedule rule! (+10 pts)',
    ruleFollowedMsg: 'Executed schedule rule successfully! Reward: +{pts} Efficiency Pts',
  },
  zh: {
    title: '智慧節電控制排程',
    subtitle: '智能排程省電。設定電器定時和條件規則來自動降低能耗，並賺取高額環保積分。',
    addRule: '新增智慧條件規則',
    ruleList: '已部署之排程與環保規則',
    selectAppliance: '目標電器設備',
    actionType: '觸發動作',
    triggerTime: '每日觸發時間',
    pointsReward: '預期環保積分',
    btnCreate: '部署智慧定時規則',
    btnFollow: '標記今日已執行',
    btnFollowed: '今日已完成! 🎉',
    pointsNotice: '每日落實並點擊執行規則，即可累積能源控制積分。',
    noRulesTitle: '尚未設定任何智慧日程',
    noRulesSub: '為您的日常運作設定自訂計時器或觸發程序，開始賺取回報。',
    presetTitle: '快速部署建議規則',
    presetAcOff: '上午 8:00 自動關閉冷氣機 (高效節能)',
    presetLightDim: '晚上 10:30 將照明設備調暗至 75% 亮度 (舒適助眠)',
    presetFridgeEco: '凌晨 1:00 至 5:00 啟用雪櫃節能運行模式',
    ruleDeleted: '智慧規則已成功移除。',
    ruleCreated: '已成功部署智慧控制規則! (+10 積分)',
    ruleFollowedMsg: '成功落實智慧綠色排程！榮獲 +{pts} 節電效率積分！',
  },
  jp: {
    title: 'スマート予約管理ハブ',
    subtitle: '毎日の運転スケジュールを設定し、タイミングに基づく省エネ規則を実行してポイントを獲得しましょう。',
    addRule: '省エネ動作を新規予約',
    ruleList: '稼働中のエコスケジュール一覧',
    selectAppliance: '対象デバイス選択',
    actionType: '動作トリガー',
    triggerTime: '実行予定時刻',
    pointsReward: '獲得ポイント報酬',
    btnCreate: 'スマート規則を展開',
    btnFollow: '実行を記録する',
    btnFollowed: '本日実行済み! 🎉',
    pointsNotice: '規則を実行すると、高効率の習慣ポイントが毎日上乗せされます。',
    noRulesTitle: '設定されたスケジュールはありません',
    noRulesSub: 'カスタムタイマーまたはトリガーを設定して、効率報酬の獲得を開始します。',
    presetTitle: 'おすすめ設定からワンタップ追加',
    presetAcOff: '午前 8:00 にエアコンを自動でオフ (出勤前節電)',
    presetLightDim: '午後 10:30 に照明器具を 75% に減光 (睡眠導入)',
    presetFridgeEco: '午前 1:00 から 5:00 まで冷蔵庫を省エネ運転',
    ruleDeleted: 'スマート予約規則を削除しました。',
    ruleCreated: 'スマート規則を設定しました! (+10 pts)',
    ruleFollowedMsg: 'スケジュールの実行が確認されました！ +{pts} 効率ポイント獲得！',
  },
  ko: {
    title: '스마트 스케줄링 패널',
    subtitle: '에너지 절약의 자동화. 가전제품을 위한 맞춤형 타이머 규칙을 이행하여 에코 성능 등급 평전을 획득하십시오.',
    addRule: '스마트 동작 규칙 추가',
    ruleList: '현재 활성화된 절력 통제 규칙',
    selectAppliance: '적용 가전제품 선택',
    actionType: '자동 작동 행위',
    triggerTime: '일일 작동 정밀시간',
    pointsReward: '예상 획득 포인트',
    btnCreate: '일정 통제 규칙 구축',
    btnFollow: '실천 이행 기록',
    btnFollowed: '오늘 실천 완료! 🎉',
    pointsNotice: '매일 규칙을 따를 때마다 녹색 실천 등급 보상이 연동됩니다.',
    noRulesTitle: '할당된 스마트 가이드가 없습니다',
    noRulesSub: '기기별 자동 절전 제어 주기를 구성하여 칭호 보상을 누려보세요.',
    presetTitle: '추천 가이드 신속 탑재',
    presetAcOff: '오전 8:00에 에어컨 자동 전원 종료 (낭비 전력 방지)',
    presetLightDim: '오후 10:30에 조명 조도를 75%로 완화 (수면 편의)',
    presetFridgeEco: '새벽 1:00부터 5:00까지 냉장고 절전 모드로 진입',
    ruleDeleted: '동작 스케줄이 해제되었습니다.',
    ruleCreated: '스마트 절전 스케줄 완료! (+10 pts)',
    ruleFollowedMsg: '녹색 통제 규칙 이행 완료! 부담 완화 및 +{pts} 포인트 누적!',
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

  // Smart Scheduling Hub State
  const [rules, setRules] = useState<any[]>([]);
  const [schedApplianceId, setSchedApplianceId] = useState('');
  const [schedTime, setSchedTime] = useState('08:00');
  const [schedAction, setSchedAction] = useState('Turn Off');
  const [schedPoints, setSchedPoints] = useState('15');
  const [schedRuleText, setSchedRuleText] = useState('');
  const [schedSuccessMsg, setSchedSuccessMsg] = useState<string | null>(null);
  const [schedErrorMsg, setSchedErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const key = `smart_rules_${userProfile.email || 'guest'}`;
    const savedRules = localStorage.getItem(key);
    if (savedRules) {
      try {
        setRules(JSON.parse(savedRules));
      } catch (err) {
        setRules([]);
      }
    } else {
      // Create defaults
      const defaultRules = [
        {
          id: 'default-ac-off',
          applianceId: appliances.find(a => a.type === 'Air Conditioner')?.id || 'any-ac',
          applianceType: 'Air Conditioner',
          ruleText: 'Turn off AC automatically at 8:00 AM (Eco Savings)',
          time: '08:00',
          action: 'Turn Off',
          pointsReward: 15,
          lastFollowedDate: ''
        },
        {
          id: 'default-lights-dim',
          applianceId: appliances.find(a => a.type === 'Lighting')?.id || 'any-lights',
          applianceType: 'Lighting',
          ruleText: 'Dim light bulbs at 10:30 PM (Sleep Comfort)',
          time: '22:30',
          action: 'Eco Mode',
          pointsReward: 10,
          lastFollowedDate: ''
        }
      ];
      setRules(defaultRules);
      localStorage.setItem(key, JSON.stringify(defaultRules));
    }
  }, [userProfile.email, appliances.length]);

  // Set initial selected appliance
  useEffect(() => {
    if (appliances.length > 0 && !schedApplianceId) {
      setSchedApplianceId(appliances[0].id);
    }
  }, [appliances, schedApplianceId]);

  const saveRulesToLocalStorage = (updatedRules: any[]) => {
    const key = `smart_rules_${userProfile.email || 'guest'}`;
    localStorage.setItem(key, JSON.stringify(updatedRules));
    setRules(updatedRules);
  };

  const handleCreateRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedApplianceId) {
      setSchedErrorMsg("Please select a target appliance.");
      return;
    }

    const targetApp = appliances.find(a => a.id === schedApplianceId);
    if (!targetApp) {
      setSchedErrorMsg("Selected appliance not found.");
      return;
    }

    const actionLabel = schedAction;
    const ruleTime = schedTime;
    const finalRuleText = schedRuleText.trim() || `${actionLabel} at ${ruleTime}`;
    const pts = parseInt(schedPoints) || 15;

    const newRule = {
      id: Date.now().toString(),
      applianceId: schedApplianceId,
      applianceType: targetApp.type,
      ruleText: finalRuleText,
      time: ruleTime,
      action: actionLabel,
      pointsReward: pts,
      lastFollowedDate: ''
    };

    const nextRules = [...rules, newRule];
    saveRulesToLocalStorage(nextRules);

    onAddPoints(10);
    setSchedRuleText('');
    setSchedSuccessMsg((SMART_SCHEDULE_TRANSLATIONS[lang] || SMART_SCHEDULE_TRANSLATIONS.en).ruleCreated);
    setSchedErrorMsg(null);
    setTimeout(() => setSchedSuccessMsg(null), 4000);
  };

  const handleFollowRule = (ruleId: string) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const rule = rules.find(r => r.id === ruleId);
    if (!rule) return;

    if (rule.lastFollowedDate === todayStr) {
      return; // already followed today
    }

    const updated = rules.map(r => {
      if (r.id === ruleId) {
        return { ...r, lastFollowedDate: todayStr };
      }
      return r;
    });

    saveRulesToLocalStorage(updated);
    const reward = rule.pointsReward || 15;
    onAddPoints(reward);

    const translateBlock = SMART_SCHEDULE_TRANSLATIONS[lang] || SMART_SCHEDULE_TRANSLATIONS.en;
    const msg = translateBlock.ruleFollowedMsg.replace('{pts}', String(reward));
    setSchedSuccessMsg(msg);
    setTimeout(() => setSchedSuccessMsg(null), 5000);
  };

  const handleDeleteRule = (ruleId: string) => {
    const updated = rules.filter(r => r.id !== ruleId);
    saveRulesToLocalStorage(updated);
    setSchedSuccessMsg((SMART_SCHEDULE_TRANSLATIONS[lang] || SMART_SCHEDULE_TRANSLATIONS.en).ruleDeleted);
    setTimeout(() => setSchedSuccessMsg(null), 3000);
  };

  const handleDeployPreset = (presetType: 'ac' | 'lights' | 'fridge') => {
    let presetRule: any = null;
    const trans = SMART_SCHEDULE_TRANSLATIONS[lang] || SMART_SCHEDULE_TRANSLATIONS.en;

    if (presetType === 'ac') {
      const acApp = appliances.find(a => a.type === 'Air Conditioner');
      presetRule = {
        id: `preset-ac-${Date.now()}`,
        applianceId: acApp?.id || 'any-ac',
        applianceType: 'Air Conditioner',
        ruleText: trans.presetAcOff,
        time: '08:00',
        action: 'Turn Off',
        pointsReward: 15,
        lastFollowedDate: ''
      };
    } else if (presetType === 'lights') {
      const lightApp = appliances.find(a => a.type === 'Lighting');
      presetRule = {
        id: `preset-lights-${Date.now()}`,
        applianceId: lightApp?.id || 'any-lights',
        applianceType: 'Lighting',
        ruleText: trans.presetLightDim,
        time: '22:30',
        action: 'Eco Mode',
        pointsReward: 10,
        lastFollowedDate: ''
      };
    } else if (presetType === 'fridge') {
      const fridgeApp = appliances.find(a => a.type === 'Refrigerator');
      presetRule = {
        id: `preset-fridge-${Date.now()}`,
        applianceId: fridgeApp?.id || 'any-fridge',
        applianceType: 'Refrigerator',
        ruleText: trans.presetFridgeEco,
        time: '01:00',
        action: 'Eco Mode',
        pointsReward: 15,
        lastFollowedDate: ''
      };
    }

    if (presetRule) {
      if (rules.some(r => r.ruleText === presetRule.ruleText)) {
        setSchedErrorMsg("This rule has already been deployed.");
        setTimeout(() => setSchedErrorMsg(null), 3000);
        return;
      }
      const nextRules = [...rules, presetRule];
      saveRulesToLocalStorage(nextRules);
      onAddPoints(10);
      setSchedSuccessMsg(trans.ruleCreated);
      setTimeout(() => setSchedSuccessMsg(null), 4000);
    }
  };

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
    setAnalysis(''); // Start empty to register the panel quickly
    setChatHistory([]);
    setSuggestedQuestions([]);
    
    try {
      const result = await getApplianceAnalysis(appliances, localProfile, lang, (incrementalText) => {
        setAnalysis(incrementalText);
      });
      setAnalysis(result);
      onAddPoints(50);
      if (onRecordEnergyData) {
        onRecordEnergyData();
      }
      
      // Fetch suggested questions based on the analysis
      const questions = await getSuggestedQuestions(result, lang);
      setSuggestedQuestions(questions);
    } catch (err) {
      console.error(err);
      setAnalysis("An unexpected error occurred during analysis.");
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isChatting) return;
    
    const userMsg = text.trim();
    setChatInput('');
    setChatHistory(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsChatting(true);
    
    let aiMessageIndex = -1;

    try {
      const response = await chatWithEnergyAdvisor(
        userMsg,
        localProfile,
        appliances,
        lang,
        undefined,
        (incrementalText) => {
          setChatHistory(prev => {
            const next = [...prev];
            if (aiMessageIndex === -1) {
              next.push({ role: 'ai', content: incrementalText });
              aiMessageIndex = next.length - 1;
            } else {
              next[aiMessageIndex] = { ...next[aiMessageIndex], content: incrementalText };
            }
            return next;
          });
        }
      );
      
      setChatHistory(prev => {
        const next = [...prev];
        if (aiMessageIndex !== -1) {
          next[aiMessageIndex] = { role: 'ai', content: response.text };
        } else {
          next.push({ role: 'ai', content: response.text });
        }
        return next;
      });
    } catch (err) {
      console.error(err);
      setChatHistory(prev => [...prev, { role: 'ai', content: "An error occurred." }]);
    } finally {
      setIsChatting(false);
      setSuggestedQuestions([]); // Hide suggestions after first question
    }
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
                     className="w-full bg-[#0d1117] border border-white/10 p-3 rounded-xl focus:border-theme-accent/50 focus:ring-2 focus:ring-theme-accent/20 outline-none transition-all font-medium text-[#f0fdf4]" 
                     value={localProfile.electricityPlan}
                     onChange={e => setLocalProfile({...localProfile, electricityPlan: e.target.value})}
                   >
                      <option value="CLP Power">CLP Power (中華電力)</option>
                      <option value="HK Electric">HK Electric (香港電燈)</option>
                   </select>
              </div>

              {/* Eco-Themes Selector */}
              <div className="space-y-3">
                <label className="text-xs font-medium text-[#9ca3af] uppercase tracking-wider ml-1">
                  {lang === 'zh' ? "節能生態主題" : "Eco-Theme Accent"}
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'Forest Green', labelKey: 'Forest Green', bgGrad: 'from-emerald-500 to-lime-400', labelZh: '森林綠' },
                    { id: 'Ocean Blue', labelKey: 'Ocean Blue', bgGrad: 'from-sky-500 to-blue-500', labelZh: '海洋藍' },
                    { id: 'Solar Yellow', labelKey: 'Solar Yellow', bgGrad: 'from-amber-400 to-orange-500', labelZh: '日光黃' }
                  ].map((preset) => {
                    const isSelected = localProfile.theme === preset.id || (!localProfile.theme && preset.id === 'Forest Green');
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setLocalProfile({ ...localProfile, theme: preset.id as any })}
                        className={`relative flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-center cursor-pointer ${
                          isSelected 
                            ? 'bg-[#0d1117] border-theme-accent ring-2 ring-theme-accent/20 shadow-lg shadow-theme-accent/5' 
                            : 'bg-[#0d1117]/40 border-white/10 hover:border-white/20 hover:bg-[#0d1117]/80'
                        }`}
                      >
                        {/* Glow Gradient Swatch */}
                        <div className={`w-7 h-7 rounded-full mb-1.5 bg-gradient-to-tr ${preset.bgGrad} shadow-md shrink-0 flex items-center justify-center`}>
                          {isSelected && (
                            <svg className="w-3.5 h-3.5 text-slate-900 stroke-[3]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </div>
                        <span className="text-[10px] font-bold text-[#f0fdf4] truncate max-w-full">
                          {lang === 'zh' ? preset.labelZh : preset.labelKey}
                        </span>
                      </button>
                    );
                  })}
                </div>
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
                className={`w-full text-slate-950 font-black py-3 rounded-xl transition-all flex items-center justify-center gap-2 ${showSaveSuccess ? 'bg-emerald-400 hover:bg-emerald-300' : 'bg-theme-accent hover:bg-theme-accent-hover'}`}
              >
                <Save size={18} /> {showSaveSuccess ? (lang === 'zh' ? "存檔成功！" : "Saved!") : t.saveProfile}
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
                    <ApplianceCard
                      app={app}
                      lang={lang}
                      handleDelete={handleDelete}
                      calculateCost={calculateCost}
                    />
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

      {/* Smart Scheduling Hub Section */}
      <motion.div
        variants={itemVariants}
        className="lg:col-span-12 bg-[#111827] rounded-3xl p-8 border border-white/10 relative overflow-hidden space-y-8"
      >
        {/* Glow decoration */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-85 h-85 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          {/* Header row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-white/10 pb-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-500/10 text-[#4ade80] border border-emerald-500/20 rounded-2xl animate-pulse">
                <Timer size={26} />
              </div>
              <div>
                <h3 className="text-2xl font-black text-[#f0fdf4] tracking-tight">
                  {(SMART_SCHEDULE_TRANSLATIONS[lang] || SMART_SCHEDULE_TRANSLATIONS.en).title}
                </h3>
                <p className="text-[#9ca3af] text-sm font-medium mt-1">
                  {(SMART_SCHEDULE_TRANSLATIONS[lang] || SMART_SCHEDULE_TRANSLATIONS.en).subtitle}
                </p>
              </div>
            </div>

            {/* Quick point notifications / status feedback banner style */}
            <div className="bg-[#0b131c] border border-slate-800/60 px-4 py-2.5 rounded-2xl flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
              <span className="text-xs font-bold text-slate-300">
                {(SMART_SCHEDULE_TRANSLATIONS[lang] || SMART_SCHEDULE_TRANSLATIONS.en).pointsNotice}
              </span>
            </div>
          </div>

          {/* Success / Error Toast banners */}
          <AnimatePresence>
            {schedSuccessMsg && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-6 p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold rounded-2xl flex items-center gap-3 text-sm"
              >
                <Sparkles size={18} className="animate-spin text-emerald-400 font-bold animate-pulse" style={{ animationDuration: '4s' }} />
                <span>{schedSuccessMsg}</span>
              </motion.div>
            )}
            {schedErrorMsg && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-6 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 font-bold rounded-2xl flex items-center gap-3 text-sm"
              >
                <Info size={18} />
                <span>{schedErrorMsg}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 mt-8">
            {/* Create Rule Form (xl:col-span-5) */}
            <div className="xl:col-span-5 bg-slate-950/40 p-6 rounded-2xl border border-white/5 space-y-6">
              <h4 className="text-lg font-bold text-white flex items-center gap-2">
                <Plus size={18} className="text-emerald-400" />
                {(SMART_SCHEDULE_TRANSLATIONS[lang] || SMART_SCHEDULE_TRANSLATIONS.en).addRule}
              </h4>

              <form onSubmit={handleCreateRule} className="space-y-4">
                {/* 1. Appliance selection */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-[#9ca3af] uppercase tracking-wider">
                    {(SMART_SCHEDULE_TRANSLATIONS[lang] || SMART_SCHEDULE_TRANSLATIONS.en).selectAppliance}
                  </label>
                  {appliances.length === 0 ? (
                    <div className="p-3 bg-[#0d1117] border border-white/5 rounded-xl text-[#9ca3af] text-xs">
                      No active appliances found. Please add appliances first.
                    </div>
                  ) : (
                    <select
                      className="w-full bg-[#0d1117] border border-white/10 p-3 rounded-xl focus:border-[#4ade80]/50 focus:ring-2 focus:ring-[#4ade80]/20 outline-none transition-all font-medium text-[#f0fdf4]"
                      value={schedApplianceId}
                      onChange={e => setSchedApplianceId(e.target.value)}
                    >
                      {appliances.map(app => (
                        <option key={app.id} value={app.id}>
                          {app.brand} {app.model || ''} ({APPLIANCE_TRANSLATIONS[app.type]?.[lang] || app.type})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* 2. Custom text label */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-[#9ca3af] uppercase tracking-wider">
                    Rule Actions Caption
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full bg-[#0d1117] border border-white/10 p-3 rounded-xl focus:border-[#4ade80]/50 focus:ring-2 focus:ring-[#4ade80]/20 outline-none transition-all font-medium text-[#f0fdf4] placeholder:text-slate-500 text-sm"
                    value={schedRuleText}
                    onChange={e => setSchedRuleText(e.target.value)}
                    placeholder="e.g., Turn off Air Conditioner at 8 AM"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* 3. Time trigger */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[#9ca3af] uppercase tracking-wider">
                      {(SMART_SCHEDULE_TRANSLATIONS[lang] || SMART_SCHEDULE_TRANSLATIONS.en).triggerTime}
                    </label>
                    <input
                      type="time"
                      className="w-full bg-[#0d1117] border border-white/10 p-3 rounded-xl focus:border-[#4ade80]/50 focus:ring-2 focus:ring-[#4ade80]/20 outline-none transition-all font-medium text-[#f0fdf4]"
                      value={schedTime}
                      onChange={e => setSchedTime(e.target.value)}
                    />
                  </div>

                  {/* 4. Action */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[#9ca3af] uppercase tracking-wider">
                      {(SMART_SCHEDULE_TRANSLATIONS[lang] || SMART_SCHEDULE_TRANSLATIONS.en).actionType}
                    </label>
                    <select
                      className="w-full bg-[#0d1117] border border-white/10 p-3 rounded-xl focus:border-[#4ade80]/50 focus:ring-2 focus:ring-[#4ade80]/20 outline-none transition-all font-medium text-[#f0fdf4]"
                      value={schedAction}
                      onChange={e => setSchedAction(e.target.value)}
                    >
                      <option value="Turn Off">Turn Off</option>
                      <option value="Eco Mode">Eco Mode</option>
                      <option value="Dim to 75%">Dim to 75%</option>
                      <option value="Custom Schedule">Custom Timer</option>
                    </select>
                  </div>
                </div>

                {/* 5. Points Reward selector */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-[#9ca3af] uppercase tracking-wider">
                    {(SMART_SCHEDULE_TRANSLATIONS[lang] || SMART_SCHEDULE_TRANSLATIONS.en).pointsReward}
                  </label>
                  <select
                    className="w-full bg-[#0d1117] border border-white/10 p-3 rounded-xl focus:border-[#4ade80]/50 focus:ring-2 focus:ring-[#4ade80]/20 outline-none transition-all font-medium text-[#f0fdf4]"
                    value={schedPoints}
                    onChange={e => setSchedPoints(e.target.value)}
                  >
                    <option value="10">10 Pts (Convenience target)</option>
                    <option value="15">15 Pts (Recommended)</option>
                    <option value="20">20 Pts (High Efficiency)</option>
                    <option value="25">25 Pts (Optimal Conservation)</option>
                  </select>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={appliances.length === 0}
                  className="w-full font-bold py-3.5 px-4 rounded-xl transition-all flex items-center justify-center gap-2 bg-[#4ade80] hover:bg-[#22c55e] text-[#0a1a0f] disabled:opacity-50 disabled:cursor-not-allowed text-sm shadow-md cursor-pointer"
                >
                  <Plus size={16} />
                  {(SMART_SCHEDULE_TRANSLATIONS[lang] || SMART_SCHEDULE_TRANSLATIONS.en).btnCreate}
                </motion.button>
              </form>
            </div>

            {/* Rule List (xl:col-span-7) */}
            <div className="xl:col-span-7 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <h4 className="text-lg font-bold text-white flex items-center gap-2">
                  <Clock size={18} className="text-teal-400 animate-spin" style={{ animationDuration: '10s' }} />
                  {(SMART_SCHEDULE_TRANSLATIONS[lang] || SMART_SCHEDULE_TRANSLATIONS.en).ruleList}
                  <span className="text-xs font-black bg-slate-900 border border-white/5 text-emerald-400 px-2 py-0.5 rounded-lg ml-auto">
                    {rules.length} Schedules
                  </span>
                </h4>

                {rules.length === 0 ? (
                  <div className="text-center py-12 bg-slate-900/15 border border-white/5 rounded-2xl flex flex-col items-center justify-center space-y-3">
                    <Clock size={32} className="text-slate-600 animate-pulse" />
                    <h5 className="text-sm font-semibold text-slate-300">
                      {(SMART_SCHEDULE_TRANSLATIONS[lang] || SMART_SCHEDULE_TRANSLATIONS.en).noRulesTitle}
                    </h5>
                    <p className="text-xs text-slate-500 max-w-sm">
                      {(SMART_SCHEDULE_TRANSLATIONS[lang] || SMART_SCHEDULE_TRANSLATIONS.en).noRulesSub}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3.5 max-h-[310px] overflow-y-auto pr-1">
                    {rules.map((rule, index) => {
                      const todayStr = new Date().toISOString().split('T')[0];
                      const isExecuted = rule.lastFollowedDate === todayStr;
                      const associatedApp = appliances.find(a => a.id === rule.applianceId);

                      return (
                        <div
                          key={rule.id + index}
                          className="bg-[#0d121c]/70 hover:bg-[#121927]/80 p-4 rounded-xl border border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all duration-200"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {/* Device specific icon */}
                            <div className="p-2.5 bg-slate-900 border border-white/10 rounded-xl text-emerald-400 flex items-center justify-center shrink-0">
                              {getApplianceIcon(rule.applianceType || 'Air Conditioner')}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-slate-200 truncate">
                                {rule.ruleText}
                              </p>
                              <div className="flex flex-wrap gap-2 items-center mt-1">
                                <span className="inline-flex items-center gap-1 text-[10px] bg-[#1a2e3b] border border-cyan-800/20 text-cyan-400 px-2 py-0.5 rounded-md font-semibold">
                                  <Clock size={10} />
                                  {rule.time}
                                </span>
                                <span className="inline-flex items-center text-[10px] bg-[#132c25] border border-emerald-800/20 text-[#4ade80] px-2 py-0.5 rounded-md font-bold uppercase tracking-wide">
                                  {rule.action}
                                </span>
                                {associatedApp && (
                                  <span className="text-[10px] text-slate-500 font-semibold italic">
                                    Target: {associatedApp.brand}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 w-full sm:w-auto shrink-0 justify-end sm:justify-start">
                            {/* Points badge */}
                            <span className="text-xs font-black text-emerald-400 bg-emerald-500/5 border border-emerald-500/10 px-2.5 py-1.5 rounded-lg whitespace-nowrap">
                              +{rule.pointsReward} Pts
                            </span>

                            {/* Mark executed button */}
                            {isExecuted ? (
                              <button
                                disabled
                                className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#132c25] text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5 w-full sm:w-auto cursor-not-allowed"
                              >
                                <Check size={12} className="text-emerald-400 shrink-0" />
                                <span>{(SMART_SCHEDULE_TRANSLATIONS[lang] || SMART_SCHEDULE_TRANSLATIONS.en).btnFollowed}</span>
                              </button>
                            ) : (
                              <motion.button
                                whileHover={{ scale: 1.03 }}
                                whileTap={{ scale: 0.97 }}
                                onClick={() => handleFollowRule(rule.id)}
                                className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white text-slate-900 hover:bg-emerald-400 hover:text-slate-950 flex items-center gap-1.5 transition-colors w-full sm:w-auto shadow-sm cursor-pointer"
                              >
                                <Sparkles size={12} className="shrink-0" />
                                <span>{(SMART_SCHEDULE_TRANSLATIONS[lang] || SMART_SCHEDULE_TRANSLATIONS.en).btnFollow}</span>
                              </motion.button>
                            )}

                            {/* Delete Button */}
                            <button
                              onClick={() => handleDeleteRule(rule.id)}
                              className="text-[#9ca3af] hover:text-rose-400 transition-colors p-2 rounded-lg hover:bg-white/5 cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Fast Presets Box */}
              <div className="bg-slate-950/20 p-5 rounded-2xl border border-white/5 space-y-3 pt-4 border-t border-slate-800/45">
                <h5 className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Sparkles size={11} className="text-emerald-400" />
                  {(SMART_SCHEDULE_TRANSLATIONS[lang] || SMART_SCHEDULE_TRANSLATIONS.en).presetTitle}
                </h5>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => handleDeployPreset('ac')}
                    className="p-3 text-left bg-cyan-950/15 hover:bg-cyan-950/30 border border-cyan-800/20 rounded-xl transition-all flex flex-col justify-between h-20 text-xs font-medium cursor-pointer"
                  >
                    <div className="flex items-center gap-1 text-cyan-400">
                      <Snowflake size={12} />
                      <span className="font-bold tracking-tight">AC Rule preset</span>
                    </div>
                    <span className="text-slate-300 text-[10px] leading-snug line-clamp-2">
                      {(SMART_SCHEDULE_TRANSLATIONS[lang] || SMART_SCHEDULE_TRANSLATIONS.en).presetAcOff}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeployPreset('lights')}
                    className="p-3 text-left bg-amber-950/15 hover:bg-amber-950/30 border border-amber-800/20 rounded-xl transition-all flex flex-col justify-between h-20 text-xs font-medium cursor-pointer"
                  >
                    <div className="flex items-center gap-1 text-amber-400">
                      <Lightbulb size={12} />
                      <span className="font-bold tracking-tight">Lighting preset</span>
                    </div>
                    <span className="text-slate-300 text-[10px] leading-snug line-clamp-2">
                      {(SMART_SCHEDULE_TRANSLATIONS[lang] || SMART_SCHEDULE_TRANSLATIONS.en).presetLightDim}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeployPreset('fridge')}
                    className="p-3 text-left bg-emerald-950/15 hover:bg-emerald-950/30 border border-emerald-800/20 rounded-xl transition-all flex flex-col justify-between h-20 text-xs font-medium cursor-pointer"
                  >
                    <div className="flex items-center gap-1 text-[#4ade80]">
                      <Refrigerator size={12} />
                      <span className="font-bold tracking-tight">Fridge eco cycle</span>
                    </div>
                    <span className="text-slate-300 text-[10px] leading-snug line-clamp-2">
                      {(SMART_SCHEDULE_TRANSLATIONS[lang] || SMART_SCHEDULE_TRANSLATIONS.en).presetFridgeEco}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Appliances;