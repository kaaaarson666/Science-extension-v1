import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Snowflake, Refrigerator, WashingMachine, Flame, Tv, Laptop, Lightbulb, 
  Zap, Trash2, X, Activity, Cpu, Calendar, ShieldCheck
} from 'lucide-react';
import { Appliance, Language } from '../types';

interface ApplianceCardProps {
  app: Appliance;
  lang: string;
  handleDelete: (id: string) => void;
  calculateCost: (kw: number, h: number) => string;
}

const APPLIANCE_SPEC_TRANSLATIONS: Record<string, Record<string, string>> = {
  details: {
    en: 'Technical Specifications',
    zh: '技術規格明細',
    jp: '技術仕様書',
    ko: '기술 사양 명세'
  },
  costTitle: {
    en: 'Energy Calculations',
    zh: '耗能分析估算',
    jp: 'エネルギー見積もり',
    ko: '에너지 비률 추정'
  },
  holdHint: {
    en: 'Hold card for details',
    zh: '長按卡片查看明細',
    jp: '長押しで詳細表示',
    ko: '지속 사양 보기'
  },
  releasing: {
    en: 'Release to cancel',
    zh: '放開以取消',
    jp: '離してキャンセル',
    ko: '놓아서 취소'
  },
  gradeLabel: {
    en: 'Efficiency Class',
    zh: '能源效益級別',
    jp: 'エネルギー効率',
    ko: '에너지 등급'
  },
  monthlyUsage: {
    en: 'Est. Monthly Energy',
    zh: '預估每月用電',
    jp: '月間推定消費',
    ko: '월간 예상 소비'
  },
  annualCarbon: {
    en: 'Est. Annual Carbon',
    zh: '預估年度碳排放',
    jp: '年間推定二酸化炭素',
    ko: '연간 탄소 배출'
  },
  installedYear: {
    en: 'Purchase Year',
    zh: '購入啟用年份',
    jp: '購入設置年',
    ko: '설치 연도'
  },
  powerLabel: {
    en: 'Operational Power',
    zh: '額定電功率',
    jp: '動作電力',
    ko: '정격 출력'
  }
};

const APPLIANCE_LABELS: Record<string, Record<string, string>> = {
  'Air Conditioner': { en: 'Air Conditioner', zh: '冷氣機', jp: 'エアコン', ko: '에어컨' },
  'Refrigerator': { en: 'Refrigerator', zh: '雪櫃', jp: '冷蔵庫', ko: '냉장고' },
  'Washing Machine': { en: 'Washing Machine', zh: '洗衣機', jp: '洗濯機', ko: '세탁기' },
  'Heater': { en: 'Heater', zh: '暖氣機', jp: 'ヒーター', ko: '온풍기' },
  'TV': { en: 'TV', zh: '電視機', jp: 'テレビ', ko: '텔레비전' },
  'Computer': { en: 'Computer', zh: '電腦', jp: 'パソコン', ko: '컴퓨터' },
  'Lighting': { en: 'Lighting', zh: '照明設備', jp: '照明', ko: '조명' }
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

export const ApplianceCard: React.FC<ApplianceCardProps> = ({
  app,
  lang,
  handleDelete,
  calculateCost
}) => {
  const [showDetails, setShowDetails] = useState(false);
  const [isPressing, setIsPressing] = useState(false);
  const [pressProgress, setPressProgress] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Translate helper
  const t = (key: string) => {
    const translation = APPLIANCE_SPEC_TRANSLATIONS[key];
    if (!translation) return key;
    return translation[lang] || translation['en'] || key;
  };

  const startPress = (e: React.PointerEvent<HTMLDivElement>) => {
    // Only capture primary button clicks / touch events
    if (e.button !== 0) return;
    if (showDetails) return;

    setIsPressing(true);
    setPressProgress(0);

    const startTime = Date.now();
    const duration = 650; // Hold for 650ms to activate

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min((elapsed / duration) * 100, 100);
      setPressProgress(pct);

      if (elapsed >= duration) {
        clearInterval(interval);
        triggerDetails();
      }
    }, 16);

    timerRef.current = interval;
  };

  const endPress = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsPressing(false);
    setPressProgress(0);
  };

  const triggerDetails = () => {
    setShowDetails(true);
    setIsPressing(false);
    setPressProgress(0);
    if (navigator.vibrate) {
      navigator.vibrate(45);
    }
  };

  // Pulse hover animations
  const pulseHoverVariant = {
    initial: { scale: 1 },
    hover: {
      scale: [1, 1.012, 1],
      boxShadow: [
        '0 0 15px rgba(16, 185, 129, 0)',
        '0 0 25px rgba(16, 185, 129, 0.15)',
        '0 0 15px rgba(16, 185, 129, 0)'
      ],
      transition: {
        repeat: Infinity,
        duration: 1.8,
        ease: 'easeInOut' as const
      }
    }
  };

  // Calculates estimated details
  const monthlyKwh = (app.power * app.dailyUsage * 30).toFixed(1);
  const annualCarbonKg = (app.power * app.dailyUsage * 365 * 0.49).toFixed(1); // average carbon footprint multiplier
  const typeLabel = APPLIANCE_LABELS[app.type]?.[lang] || app.type;

  return (
    <div className="relative h-full w-full">
      <motion.div
        onPointerDown={startPress}
        onPointerUp={endPress}
        onPointerLeave={() => {
          endPress();
          setIsHovered(false);
        }}
        onMouseEnter={() => setIsHovered(true)}
        className="h-full w-full select-none cursor-pointer relative rounded-[2.3rem] overflow-hidden"
        variants={pulseHoverVariant}
        animate={isHovered && !showDetails ? 'hover' : 'initial'}
      >
        {/* Core Card Content */}
        <div className={`group relative bg-slate-950/45 p-6 rounded-[2.3rem] border border-white/5 ${isHovered ? 'border-theme-accent/20' : ''} transition-all duration-300 h-full flex flex-col justify-between`}>
          
          {/* Delete button (Z-index 40 so it doesn't trigger hold spec) */}
          <button 
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(app.id);
            }} 
            className="absolute top-4 right-4 text-[#9ca3af] hover:text-rose-400 transition-colors p-1.5 rounded-xl hover:bg-white/5 cursor-pointer z-40 outline-none"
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
                  {typeLabel}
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
            <div className="text-right whitespace-nowrap">
              <p className="font-display font-extrabold text-2xl text-[#f1f5f9]">${calculateCost(app.power, app.dailyUsage)}</p>
              <p className="text-[10px] text-[#9ca3af] font-medium uppercase tracking-wider">Monthly Cost</p>
            </div>
          </div>

          {/* Active indicator bar / guidelines */}
          <div className="mt-3.5 flex items-center justify-between text-[10px] font-extrabold text-[#475569] tracking-tight">
            <span>{t('holdHint')}</span>
            {isPressing && (
              <span className="text-emerald-400 animate-pulse">{t('releasing')}</span>
            )}
          </div>
        </div>

        {/* Dynamic Long Press Completion Bar */}
        {isPressing && (
          <div 
            className="absolute top-0 left-0 h-1 bg-gradient-to-r from-emerald-500 to-theme-accent transition-all duration-[16ms] z-50 pointer-events-none" 
            style={{ width: `${pressProgress}%` }} 
          />
        )}
      </motion.div>

      {/* Details Specifications Overlay */}
      <AnimatePresence>
        {showDetails && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 355 }}
            className="absolute inset-0 bg-slate-950/98 backdrop-blur-md rounded-[2.3rem] p-5 text-white flex flex-col justify-between z-30 border border-emerald-500/30 shadow-2xl"
          >
            {/* Top Bar with title */}
            <div className="flex items-center justify-between pointer-events-auto">
              <div className="flex items-center gap-2">
                <Cpu size={14} className="text-theme-accent animate-pulse" />
                <span className="text-[10px] text-theme-accent font-black tracking-widest uppercase">{t('details')}</span>
              </div>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setShowDetails(false);
                }}
                className="p-1 px-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-all cursor-pointer border border-white/5 outline-none"
              >
                <X size={14} />
              </button>
            </div>

            {/* Spec stats container */}
            <div className="grid grid-cols-2 gap-3.5 my-3 text-left">
              
              {/* Power spec */}
              <div className="bg-white/[0.02] border border-white/5 rounded-xl p-2.5">
                <span className="text-[9px] text-[#64748b] font-bold uppercase">{t('powerLabel')}</span>
                <p className="text-sm font-black text-white">{app.power} kW</p>
              </div>

              {/* Efficiency spec */}
              <div className="bg-white/[0.02] border border-white/5 rounded-xl p-2.5">
                <span className="text-[9px] text-[#64748b] font-bold uppercase">{t('gradeLabel')}</span>
                <p className="text-sm font-black text-cyan-400">Class {app.efficiencyGrade}</p>
              </div>

              {/* Monthly Consumption */}
              <div className="bg-white/[0.02] border border-white/5 rounded-xl p-2.5">
                <span className="text-[9px] text-[#64748b] font-bold uppercase">{t('monthlyUsage')}</span>
                <p className="text-sm font-black text-white">{monthlyKwh} kWh</p>
              </div>

              {/* Carbon Footprint */}
              <div className="bg-white/[0.02] border border-white/5 rounded-xl p-2.5">
                <span className="text-[9px] text-[#64748b] font-bold uppercase">{t('annualCarbon')}</span>
                <p className="text-sm font-black text-red-400">{annualCarbonKg} kg</p>
              </div>

              {/* Installation Year */}
              <div className="bg-white/[0.02] border border-white/5 rounded-xl p-2.5 col-span-2 flex items-center justify-between">
                <div>
                  <span className="text-[9px] text-[#64748b] font-bold uppercase">{t('installedYear')}</span>
                  <p className="text-sm font-black text-white">{app.purchaseYear || '2023'}</p>
                </div>
                <div className="p-2 rounded-lg bg-teal-500/10">
                  <Calendar size={14} className="text-teal-400" />
                </div>
              </div>
            </div>

            {/* Calculations and Actions Footer */}
            <div className="pt-2 border-t border-white/5 flex items-center justify-between">
              <div>
                <span className="text-[8px] text-[#64748b] font-bold uppercase tracking-wider">{t('costTitle')}</span>
                <p className="text-[#a7f3d0] font-black text-base">${calculateCost(app.power, app.dailyUsage)} <span className="text-[9px] text-slate-400 font-bold">HKD/Mo</span></p>
              </div>
              <div className="flex gap-1.5">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowDetails(false);
                  }}
                  className="px-4 py-2 bg-theme-accent text-slate-900 rounded-xl text-[10px] font-black uppercase tracking-wider hover:bg-white transition-all cursor-pointer border-none"
                >
                  OK
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
