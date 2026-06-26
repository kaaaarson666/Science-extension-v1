import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Zap, Sparkles, Droplets, Sun, 
  Clock, Check, Lightbulb, ShieldAlert, Award
} from 'lucide-react';
import { UserStats, Badge } from '../types';

export interface EcoTip {
  id: string;
  icon: 'zap' | 'droplets' | 'sun' | 'clock' | 'lightbulb' | 'shield';
  title: { en: string; zh: string };
  description: { en: string; zh: string };
  actionText: { en: string; zh: string };
  successMsg: { en: string; zh: string };
  rewardPoints: number;
}

const ECO_TIPS: EcoTip[] = [
  {
    id: 'unplug_vampires',
    icon: 'zap',
    title: { 
      en: 'Defeat Active Vampire Draw', 
      zh: '瓦解待機「吸血鬼」用電' 
    },
    description: { 
      en: 'Inactive appliance chargers, micro-clocks, and standby televisions consume up to 10% of household energy. Unplug three unused electronic devices from their wall sockets today!',
      zh: '未拔掉的充電器、微波爐時鐘和待機電視，佔家庭總用電量多達 10%。今天拔掉三個沒在使用的電器插頭吧！' 
    },
    actionText: { 
      en: 'Done, unplugged them!', 
      zh: '已完成，全部拔掉！' 
    },
    successMsg: { 
      en: 'Excellent! You saved standby energy and earned +15 Pts!', 
      zh: '太棒了！您成功切斷待機虛耗，獲得 +15 經驗積分！' 
    },
    rewardPoints: 15
  },
  {
    id: 'cold_wash',
    icon: 'droplets',
    title: { 
      en: 'Cold Wash Laundry Magic', 
      zh: '低溫冷水洗滌乾淨又節能' 
    },
    description: { 
      en: 'Over 90% of a washing machine\'s energy goes entirely to heating the water. Slide the selector to cold water (30°C) today to save 75% electricity on your next washing cycle!',
      zh: '洗衣機高達 90% 的用電量用於將水加熱。今天洗衣服時將溫度旋鈕調至冷水模式（30°C），可立即節省 75% 電量！' 
    },
    actionText: { 
      en: 'I\'ll wash in cold water!', 
      zh: '得令，今天用冷水洗！' 
    },
    successMsg: { 
      en: 'Splendid! Your laundry is clean, green, and credited with +15 Pts!', 
      zh: '非常精彩！低溫環保洗滌不僅護色還省電，賺取了 +15 經驗積分！' 
    },
    rewardPoints: 15
  },
  {
    id: 'air_con_filter',
    icon: 'zap',
    title: { 
      en: 'Breathe Easy A/C Cleaning', 
      zh: '一瞬清洗冷氣濾網' 
    },
    description: { 
      en: 'A dusty, choked filter severely restricts airflow, forcing the compressor to exert 15% more current. Do a quick 2-minute clean of your air conditioner\'s mesh filters today!',
      zh: '沾滿塵埃的冷氣濾網會阻礙氣流，使壓縮機增加 15% 以上的多餘電力負荷。今天花兩分鐘拆下並沖洗您的冷氣濾網吧！' 
    },
    actionText: { 
      en: 'Cleaned / Scheduled clean!', 
      zh: '已清洗 / 已安排今日清洗！' 
    },
    successMsg: { 
      en: 'Marvelous! Pristine air flows better, conserving energy. Earned +15 Pts!', 
      zh: '太出色了！乾淨的濾網能大幅提升冷房效率。獲得 +15 經驗積分！' 
    },
    rewardPoints: 15
  },
  {
    id: 'sunlight_leverage',
    icon: 'sun',
    title: { 
      en: 'Natural Daylight Synergy', 
      zh: '善用自然採光' 
    },
    description: { 
      en: 'Avoid turning on interior overhead lights when sun-rays are plentiful. Open your window blinds or drapes completely to flood your living room with free, natural solar light!',
      zh: '當室外陽光充沛時，盡量不開頭頂大燈。把窗簾完全拉開拉高，讓天然光線灑滿客廳，綠色又護眼！' 
    },
    actionText: { 
      en: 'Opened the high blinds!', 
      zh: '窗簾已拉開，迎光！' 
    },
    successMsg: { 
      en: 'Wonderful! Beautiful natural daylight matches your energy goal! Earned +15 Pts!', 
      zh: '真好！天然採光是最舒適、完全無耗能的方案。獲得 +15 經驗積分！' 
    },
    rewardPoints: 15
  },
  {
    id: 'shorten_shower',
    icon: 'clock',
    title: { 
      en: 'The 5-Minute Speedy Shower Challenge', 
      zh: '5分鐘急速沖涼挑戰' 
    },
    description: { 
      en: 'Reducing your hot water shower duration by just 2 minutes reduces warm water heating load and conserves up to 45 liters of electricity-heated water. Try it today!',
      zh: '只要縮短熱水沐浴時間 2 分鐘，就能減輕熱水器的巨大發熱負荷，還能省下 45 公升的寶貴水資源。今天挑戰急速神速沖涼吧！' 
    },
    actionText: { 
      en: 'Shower timer is set!', 
      zh: '計時器已設，準備速戰速決！' 
    },
    successMsg: { 
      en: 'Brilliant! Fast showering is super-healthy for energy levels and earns you +15 Pts!', 
      zh: '太讚了！高效快速熱水淋浴不僅清爽更為地球省電，獲得 +15 經驗積分！' 
    },
    rewardPoints: 15
  },
  {
    id: 'fridge_door_control',
    icon: 'shield',
    title: { 
      en: 'The Chill Pitcher Plan', 
      zh: '清涼水壺消暑法' 
    },
    description: { 
      en: 'Opening your refrigerator door continuously lets cool drafts escape, driving the motor to run non-stop. Fill a durable insulated container with cold water in the morning to bypass opens!',
      zh: '每天高頻率地開關雪櫃門會讓大量冷空氣逸出，迫使雪櫃馬達不停運轉。今天倒滿一壺冰涼水，省去多次開雪櫃門的次數！' 
    },
    actionText: { 
      en: 'Thermal pitcher ready!', 
      zh: '大水壺已裝滿，免開雪櫃門！' 
    },
    successMsg: { 
      en: 'Incredible! You sealed in refrigerator chillness today. Earned +15 Pts!', 
      zh: '不可思議！這是一個隱藏的極佳保冷用電好習慣。賺得 +15 經驗積分！' 
    },
    rewardPoints: 15
  }
];

interface QuickEcoTipModalProps {
  stats: UserStats;
  onUpdateStats: (s: UserStats) => void;
  lang: string;
  isChinese: boolean;
  manualTrigger?: boolean;
  onManualClose?: () => void;
}

export const QuickEcoTipModal: React.FC<QuickEcoTipModalProps> = ({
  stats,
  onUpdateStats,
  lang,
  isChinese,
  manualTrigger = false,
  onManualClose
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [successAnim, setSuccessAnim] = useState(false);

  // Derive today's date string under local time
  const getTodayStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const todayStr = getTodayStr();

  // Pick exactly one tip for each calendar day using date string as a seed
  const todayTip = (() => {
    // Basic string hash
    let hash = 0;
    for (let i = 0; i < todayStr.length; i++) {
      hash = todayStr.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % ECO_TIPS.length;
    return ECO_TIPS[index];
  })();

  // Track if this tip has already been claimed / resolved today
  const tipClaimDateKey = `eco_tip_claimed_date`;
  const tipSeenDateKey = `eco_tip_last_seen_date`;

  const isClaimedToday = localStorage.getItem(tipClaimDateKey) === todayStr;

  useEffect(() => {
    // If it's a manual trigger, we always let it open.
    if (manualTrigger) {
      setIsOpen(true);
      return;
    }

    // Auto-open logic: check if the user has already seen any tip popup yet today
    const lastSeenDate = localStorage.getItem(tipSeenDateKey);
    if (lastSeenDate !== todayStr && !isClaimedToday) {
      // Auto open with a slight organic delay on dashboard mount
      const timer = setTimeout(() => {
        setIsOpen(true);
        localStorage.setItem(tipSeenDateKey, todayStr);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [manualTrigger, todayStr, isClaimedToday]);

  const handleClose = () => {
    setIsOpen(false);
    if (onManualClose) {
      onManualClose();
    }
  };

  const handleClaim = () => {
    if (isClaimedToday || hasInteracted) return;

    // Award rewards
    const pointsToAdd = todayTip.rewardPoints;
    const newPoints = stats.points + pointsToAdd;
    const newLevel = Math.floor(newPoints / 100) + 1;

    // Check for "Tip Master" badge or equivalent if desired
    const updatedBadges = [...(stats.badges || [])];
    if (newPoints >= 150 && !updatedBadges.some(b => b.id === 'tip_pioneer')) {
      updatedBadges.push({
        id: 'tip_pioneer',
        name: isChinese ? '理論融入實踐達人' : 'Eco-Tip Actionist',
        icon: '💡',
        description: isChinese ? '通過日常快捷節能小貼士累積積分' : 'Successfully completed actionable daily eco-tips'
      });
    }

    const updatedStats: UserStats = {
      ...stats,
      points: newPoints,
      level: newLevel,
      badges: updatedBadges
    };

    // Commit to localStorage & trigger state hooks
    localStorage.setItem(tipClaimDateKey, todayStr);
    setHasInteracted(true);
    setSuccessAnim(true);

    // Call state update callback from app
    onUpdateStats(updatedStats);

    // Close after beautiful animation sequence completion
    setTimeout(() => {
      setIsOpen(false);
      setSuccessAnim(false);
      setHasInteracted(false);
      if (onManualClose) {
        onManualClose();
      }
    }, 4500);
  };

  const currentTitle = isChinese ? todayTip.title.zh : todayTip.title.en;
  const currentDesc = isChinese ? todayTip.description.zh : todayTip.description.en;
  const currentAction = isChinese ? todayTip.actionText.zh : todayTip.actionText.en;
  const currentSuccess = isChinese ? todayTip.successMsg.zh : todayTip.successMsg.en;

  const renderIcon = () => {
    const iconSize = 42;
    switch (todayTip.icon) {
      case 'zap': return <Zap size={iconSize} className="text-amber-400" />;
      case 'droplets': return <Droplets size={iconSize} className="text-cyan-400" />;
      case 'sun': return <Sun size={iconSize} className="text-amber-500 animate-spin-slow" />;
      case 'clock': return <Clock size={iconSize} className="text-emerald-400" />;
      case 'lightbulb': return <Lightbulb size={iconSize} className="text-[#fbbf24]" />;
      default: return <Award size={iconSize} className="text-theme-accent" />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div key="quick-eco-tip-modal" className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          
          {/* Blur Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={successAnim ? undefined : handleClose}
            className="absolute inset-0 bg-slate-950/75 backdrop-blur-md"
          />

          {/* Dialog Body */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 30 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 30 }}
            transition={{ type: 'spring', damping: 26, stiffness: 350 }}
            className="bg-[#0b131e] rounded-[2.5rem] border border-white/10 p-8 w-full max-w-md shadow-2xl relative z-10 text-white overflow-hidden"
          >
            {/* Theme accent background glow */}
            <div className="absolute top-0 right-0 w-44 h-44 bg-theme-accent-alpha-15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />

            {/* Standard Close button - disabled during rewarding animations to prevent state leaks */}
            {!successAnim && (
              <button 
                onClick={handleClose}
                className="absolute top-6 right-6 p-2 rounded-full bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer border border-white/5 outline-none"
              >
                <X size={16} />
              </button>
            )}

            {/* Success Animation Layer */}
            <AnimatePresence>
              {successAnim ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="py-8 flex flex-col items-center text-center space-y-6"
                >
                  <div className="relative">
                    <motion.div 
                      className="absolute inset-0 rounded-full bg-emerald-500/20 blur-xl"
                      animate={{ scale: [1, 1.4, 1] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                    />
                    <div className="w-20 h-20 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 relative z-10 animate-bounce">
                      <Sparkles size={38} className="animate-pulse" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xl font-black text-emerald-400 tracking-tight">
                      {isChinese ? '習慣解鎖！' : 'Habit Registered!'}
                    </h4>
                    <p className="text-[#e2e8f0] text-sm font-semibold max-w-xs leading-relaxed px-1">
                      {currentSuccess}
                    </p>
                  </div>

                  {/* Level gauge / stats change feedback badges */}
                  <div className="bg-slate-950/50 rounded-2xl border border-white/5 px-6 py-3 flex items-center gap-4">
                    <div className="text-center">
                      <p className="text-[10px] text-slate-500 font-bold uppercase">{isChinese ? '當前總分' : 'TOTAL SCORE'}</p>
                      <p className="text-lg font-black text-white">{stats.points + todayTip.rewardPoints} Pts</p>
                    </div>
                    <div className="w-px h-8 bg-white/10" />
                    <div className="text-center">
                      <p className="text-[10px] text-slate-500 font-bold uppercase">{isChinese ? '當前等級' : 'LEVEL'}</p>
                      <p className="text-lg font-black text-theme-accent">Lv. {Math.floor((stats.points + todayTip.rewardPoints) / 100) + 1}</p>
                    </div>
                  </div>
                </motion.div>
              ) : (
                /* Primary Interactive Information Mode */
                <div className="space-y-6">
                  {/* Decorative Banner */}
                  <div className="flex items-center gap-4">
                    <div className="p-4 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center shadow-inner shrink-0 leading-none">
                      {renderIcon()}
                    </div>
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-theme-accent-alpha-10 border border-theme-accent-alpha-20 rounded-lg text-[9px] text-[#4ade80] font-black uppercase tracking-wider mb-1">
                        <Sparkles size={10} className="text-theme-accent" />
                        <span>{isChinese ? '每日快捷小提議' : 'QUICK DAILY ECO-TIP'}</span>
                      </div>
                      <h3 className="text-xl font-black tracking-tight text-white leading-tight">
                        {currentTitle}
                      </h3>
                    </div>
                  </div>

                  {/* Description Box */}
                  <div className="bg-slate-950/40 border border-white/5 rounded-2xl p-5 relative overflow-hidden">
                    <p className="text-slate-300 text-sm font-medium leading-relaxed">
                      {currentDesc}
                    </p>
                  </div>

                  {/* Reward indicator */}
                  <div className="flex items-center justify-between px-2 text-xs">
                    <span className="text-slate-400 font-semibold">
                      {isChinese ? '完成此動作獎勵：' : 'Completion Reward:'}
                    </span>
                    <span className="flex items-center gap-1 font-black text-emerald-400 bg-emerald-500/10 px-2.5 py-1.5 rounded-xl border border-emerald-500/15">
                      <Zap size={12} className="inline fill-current" />
                      +{todayTip.rewardPoints} {isChinese ? '經驗值' : 'Pts'}
                    </span>
                  </div>

                  {/* Operational Footer Buttons */}
                  <div className="space-y-3.5 pt-2">
                    {isClaimedToday ? (
                      <button 
                        disabled
                        className="w-full bg-[#132c25] border border-emerald-500/20 text-[#4ade80] rounded-2xl py-4 px-4 font-extrabold text-sm flex items-center justify-center gap-2"
                      >
                        <Check size={18} />
                        <span>{isChinese ? '您今天已完成此小貼士！' : 'Done for Today!'}</span>
                      </button>
                    ) : (
                      <motion.button
                        whileHover={{ scale: 1.02, y: -1 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleClaim}
                        className="w-full bg-gradient-to-r from-theme-accent to-theme-accent-hover text-[#0a150e] font-black rounded-2xl py-4 px-4 text-sm shadow-xl shadow-theme-accent/20 cursor-pointer flex items-center justify-center gap-2 transform transition-transform"
                      >
                        <Check size={18} className="stroke-[3]" />
                        <span>{currentAction}</span>
                      </motion.button>
                    )}

                    {!isClaimedToday && (
                      <button
                        onClick={handleClose}
                        className="w-full bg-transparent hover:bg-white/5 border border-white/10 hover:border-white/20 transition-all rounded-2xl py-3 px-4 text-xs text-slate-400 hover:text-slate-200 font-extrabold cursor-pointer"
                      >
                        {isChinese ? '再考慮看看' : 'Maybe Later / I\'ll Do It Privately'}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
