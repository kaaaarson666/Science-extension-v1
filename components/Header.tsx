import React, { useRef, useEffect } from 'react';
import { Zap, Menu, Globe, Star, Award, ChevronDown, LogOut, Bell, AlertTriangle, Check, PiggyBank, Sparkles, Wifi, WifiOff } from 'lucide-react';
import { Language, LANGUAGES, Translation, UserStats, UserProfile, Appliance } from '../types';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';

interface HeaderProps {
  lang: Language;
  setLang: (l: Language) => void;
  activeTab: string;
  setActiveTab: (t: string) => void;
  t: Translation;
  stats: UserStats;
  userProfile: UserProfile;
  appliances?: Appliance[];
  onUpdateProfile?: (p: UserProfile) => void;
}

const GlassesIcon = () => (
  <svg width="32" height="32" viewBox="0 0 280 180" fill="none" xmlns="http://www.w3.org/2000/svg" className="transform rotate-3">
     <g transform="translate(20, 40) rotate(-8)">
       <path d="M50 10 L 61 38 L 90 40 L 66 58 L 75 86 L 50 70 L 25 86 L 34 58 L 10 40 L 39 38 Z" fill="#FEF08A" stroke="#FDE047" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
       <path d="M90 40 Q 105 35 120 45" stroke="#8B5CF6" strokeWidth="12" fill="none" strokeLinecap="round" />
       <path d="M120 45 C 140 20, 190 30, 190 55 C 190 85, 140 85, 120 45 Z" fill="#E0F2FE" stroke="#8B5CF6" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
       <path d="M190 45 Q 220 45 230 75" stroke="#8B5CF6" strokeWidth="12" fill="none" strokeLinecap="round" />
     </g>
  </svg>
);

const Header: React.FC<HeaderProps> = ({ lang, setLang, activeTab, setActiveTab, t, stats, userProfile, appliances = [], onUpdateProfile }) => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [isLangOpen, setIsLangOpen] = React.useState(false);
  const [isNotifOpen, setIsNotifOpen] = React.useState(false);
  const [isOnline, setIsOnline] = React.useState(navigator.onLine);
  const langDropdownRef = useRef<HTMLDivElement>(null);
  const notifDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target as Node)) {
        setIsLangOpen(false);
      }
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const predictedBill = React.useMemo(() => {
    return (appliances || []).reduce((sum, app) => sum + (app.power * app.dailyUsage * 30 * 1.2), 0);
  }, [appliances]);

  const budget = userProfile.monthlyBill || 0;
  const budgetRatio = budget > 0 ? Math.round((predictedBill / budget) * 100) : 0;
  const isApproaching = budget > 0 && predictedBill > 0 && predictedBill >= budget * 0.8 && predictedBill <= budget;
  const isExceeded = budget > 0 && predictedBill > budget;
  const hasAlert = isApproaching || isExceeded;

  const notifHeading = lang === 'zh' ? '動態節能警報' : lang === 'jp' ? '電力監視通知' : lang === 'ko' ? '에너지 목표 절감 경보' : 'Eco Watch Alarms';

  const handleLogout = () => {
    signOut(auth);
    if (userProfile.uid === 'guest') {
      window.location.reload();
    }
  };

  const navItems = [
    { id: 'dashboard', label: t.dashboard },
    { id: 'appliances', label: t.appliances },
    { id: 'leaderboard', label: t.leaderboard },
    { id: 'tips', label: t.tips },
    { id: 'family', label: lang === 'zh' ? '家庭節能' : lang === 'jp' ? 'ファミリー' : lang === 'ko' ? '가족 허브' : 'Family Hub' },
    { id: 'guidelines', label: 'Guidelines' },
  ];

  return (
    <nav className="sticky top-4 z-[100] max-w-6xl mx-auto px-4 pointer-events-none">
      <div className="bg-slate-950/45 border border-white/5 backdrop-blur-2xl rounded-[1.8rem] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] pointer-events-auto overflow-visible relative transition-all duration-300 hover:border-theme-accent/20">
        <div className="max-w-6xl mx-auto px-6 md:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setActiveTab('dashboard')}>
              <div className="bg-slate-950/80 p-1.5 rounded-xl border border-white/10 shadow-sm group-hover:border-theme-accent-hover/50 transition-colors flex items-center justify-center w-8 h-8">
                <GlassesIcon />
              </div>
              <span className="font-display font-medium text-lg text-[#f0fdf4] tracking-tight hidden lg:block group-hover:text-theme-accent-hover transition-colors">
                {t.title}
              </span>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center space-x-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative px-4 py-1.5 rounded-xl font-medium text-sm transition-all duration-200 cursor-pointer ${
                    activeTab === item.id ? 'text-[#f0fdf4]' : 'text-[#9ca3af] hover:text-[#f0fdf4] hover:bg-white/5'
                  }`}
                >
                  {activeTab === item.id && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 bg-theme-accent-alpha-20/30 backdrop-blur-md rounded-xl border border-theme-accent/30 shadow-md overflow-hidden"
                      transition={{ type: "spring", stiffness: 350, damping: 25 }}
                      style={{ zIndex: -1 }}
                    >
                      {/* Specular glass reflection line standard to Apple OS */}
                      <div className="absolute inset-x-0 top-0 h-[1.5px] bg-white/45" />
                      <div className="absolute inset-x-0 bottom-0 top-[45%] bg-gradient-to-t from-white/0 to-white/12" />
                    </motion.div>
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              ))}
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-4">
              {/* Connectivity Shield for HK Signal Dropouts */}
              <div className="flex items-center">
                {isOnline ? (
                  <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] text-theme-accent-hover font-medium bg-theme-accent-alpha-10 border border-theme-accent-alpha-20" title="HK Grid Connected - Safe Sync">
                    <Wifi size={12} />
                    <span>HK Online</span>
                  </div>
                ) : ( 
                  <div 
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] text-amber-300 font-semibold bg-amber-500/15 border border-amber-500/30 animate-pulse cursor-pointer"
                    title="HK Structural Signal Drop: Local Offline Guard Active. All data remains saved locally!"
                  >
                    <WifiOff size={12} className="text-amber-400" />
                    <span>Signal Dropped (Offline)</span>
                  </div>
                )}
              </div>

              {/* Gamification Stats */}
              <div className="hidden sm:flex items-center bg-[#0d1117] rounded-lg px-3 py-1.5 gap-3 border border-white/10">
                <div className="flex items-center gap-1.5 text-xs font-medium text-[#9ca3af]">
                  <Star size={12} className="text-[#f59e0b] fill-current" />
                  Lv. {stats.level}
                </div>
                                <div className="flex items-center gap-1.5 text-xs font-medium text-[#9ca3af]">
                  <Award size={12} className="text-theme-accent" />
                  {stats.points} Pts
                </div>
              </div>

              {/* Lang Switcher */}
              <div className="relative" ref={langDropdownRef}>
                <button 
                  onClick={() => setIsLangOpen(!isLangOpen)}
                  className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg hover:bg-white/5 cursor-pointer transition-colors bg-transparent border-none text-[#9ca3af] hover:text-[#f0fdf4]"
                >
                  <Globe size={14} />
                  <span className="text-xs font-medium uppercase">{lang}</span>
                  <ChevronDown size={12} className={`transition-transform duration-200 ${isLangOpen ? 'rotate-180' : ''}`} />
                </button>
                
                <AnimatePresence>
                  {isLangOpen && (
                    <motion.div 
                      initial={{ opacity: 0, y: -5, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -5, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full right-0 mt-2 w-32 bg-[#111827] rounded-xl shadow-xl border border-white/15 py-1 overflow-hidden z-[200]"
                    >
                      {Object.entries(LANGUAGES).map(([code, label]) => (
                        <button
                          key={code}
                          onClick={() => {
                            setLang(code as Language);
                            setIsLangOpen(false);
                          }}
                          className={`w-full text-left px-4 py-2 text-xs font-medium transition-colors ${
                            lang === code ? 'text-theme-accent bg-theme-accent-alpha-10' : 'text-[#9ca3af] hover:bg-white/5 hover:text-[#f0fdf4]'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Notification Bell */}
              <div className="relative" ref={notifDropdownRef}>
                <button 
                  onClick={() => setIsNotifOpen(!isNotifOpen)}
                  className={`relative p-2 rounded-lg hover:bg-white/5 cursor-pointer transition-all bg-transparent border-none text-[#9ca3af] hover:text-[#f0fdf4] ${hasAlert ? 'text-amber-400' : ''}`}
                >
                  <Bell size={18} className={hasAlert ? 'animate-bounce' : ''} />
                  {hasAlert && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,1)]" />
                  )}
                </button>
                
                <AnimatePresence>
                  {isNotifOpen && (
                    <motion.div 
                      initial={{ opacity: 0, y: -5, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -5, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full right-0 mt-2 w-80 bg-[#111827] rounded-2xl shadow-2xl border border-white/10 p-4.5 overflow-hidden z-[200]"
                    >
                      <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider mb-3 pb-2 border-b border-white/5 flex items-center justify-between">
                        <span>{notifHeading}</span>
                        {hasAlert && (
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
                        )}
                      </h4>

                      <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
                        {isExceeded ? (
                          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-200 text-xs">
                            <div className="flex items-center gap-2 mb-1.5 text-rose-400 font-extrabold">
                              <AlertTriangle size={14} />
                              <span>
                                {lang === 'zh' ? '預算超支警報！' : lang === 'jp' ? '予算超過アラート！' : lang === 'ko' ? '예산 한도 초과 경보!' : 'Critical Budget Exceeded!'}
                              </span>
                            </div>
                            <p className="leading-relaxed text-slate-300">
                              {lang === 'zh' 
                                ? `預計電費 $${predictedBill.toFixed(0)} 已超出每月預算得上限，溢出比例達 ${budgetRatio}%（超額 $${(predictedBill - budget).toFixed(0)}）。請隨手關閉電源！`
                                : lang === 'jp'
                                  ? `推定電気代 $${predictedBill.toFixed(0)} が目標予算 $${budget.toFixed(0)} を $${(predictedBill - budget).toFixed(0)} 超過しています。`
                                  : lang === 'ko'
                                    ? `예상 전기요금 $${predictedBill.toFixed(0)}이(가) 설정 예산 $${budget.toFixed(0)}을(를) $${(predictedBill - budget).toFixed(0)} 초과했습니다.`
                                    : `Your predicted bill of $${predictedBill.toFixed(0)} exceeds your budget target of $${budget.toFixed(0)} by $${(predictedBill - budget).toFixed(0)}.`
                              }
                            </p>
                          </div>
                        ) : isApproaching ? (
                          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-200 text-xs">
                            <div className="flex items-center gap-2 mb-1.5 text-amber-400 font-extrabold">
                              <AlertTriangle size={14} />
                              <span>
                                {lang === 'zh' ? '即將超出預算上限' : lang === 'jp' ? '目標予算に接近中' : lang === 'ko' ? '목표 예산 도달 임박' : 'Approaching Budget Limit'}
                              </span>
                            </div>
                            <p className="leading-relaxed text-slate-300">
                              {lang === 'zh' 
                                ? `目前的預計月份電費 $${predictedBill.toFixed(0)} 已達預計目標預算 $${budget.toFixed(0)} 的 ${budgetRatio}%，請調整電器定時及高耗能設備。`
                                : lang === 'jp'
                                  ? `注意：現在の推定月間電気代は $${predictedBill.toFixed(0)} で、設定予算の ${budgetRatio}% に接近しています。`
                                  : lang === 'ko'
                                    ? `주의: 현재 가전제품 예상 요금은 $${predictedBill.toFixed(0)}으로, 설정 예산 한도의 ${budgetRatio}%입니다.`
                                    : `Warning: Predicted bill of $${predictedBill.toFixed(0)} is nearing your budget target limits (${budgetRatio}%).`
                              }
                            </p>
                          </div>
                        ) : (
                          <div className="p-3.5 rounded-xl bg-emerald-500/5 border border-white/5 text-slate-300 text-xs">
                            {budget <= 0 ? (
                              <div>
                                <div className="flex items-center gap-2 mb-1.5 text-slate-400 font-extrabold uppercase tracking-wide">
                                  <PiggyBank size={14} />
                                  <span>
                                    {lang === 'zh' ? '預警系統未開啟' : lang === 'jp' ? '目標予算未設定' : lang === 'ko' ? '예산 미설정' : 'No Budget Set'}
                                  </span>
                                </div>
                                <p className="leading-relaxed text-slate-400">
                                  {lang === 'zh'
                                    ? '月度預估電費功能尚未啟動。請設定您的每月綠色預算，以開啟智慧節能提醒！'
                                    : lang === 'jp'
                                      ? '目標予算を設定して、エコ監視アラート。'
                                      : lang === 'ko'
                                        ? '에코 목표 예산을 설정하여 스마트 경보 시스템을 활성화해 보세요.'
                                        : 'Define your target budget limit on the Dashboard to activate real-time alarms and optimize energy.'
                                  }
                                </p>
                                
                                {onUpdateProfile && (
                                  <div className="mt-3 bg-slate-900 border border-white/5 p-3 rounded-lg space-y-2">
                                    <p className="text-[10px] uppercase font-bold text-slate-400">
                                      {lang === 'zh' ? '快速設定目標 (港幣)' : 'Set Monthly Budget (HKD)'}
                                    </p>
                                    <div className="flex gap-2">
                                      <input 
                                        type="number" 
                                        placeholder="e.g. 500" 
                                        className="bg-black/30 border border-white/10 rounded px-2.5 py-1 text-xs text-[#4ade80] max-w-[90px] outline-none"
                                        onChange={(e) => {
                                          const val = Number(e.target.value);
                                          if (val > 0 && !isNaN(val)) {
                                            onUpdateProfile({ ...userProfile, monthlyBill: val });
                                          }
                                        }}
                                      />
                                    </div>
                                  </div>
                                )}
                              </div>
                            ) : appliances.length === 0 ? (
                              <div>
                                <div className="flex items-center gap-2 mb-1.5 text-[#4ade80] font-extrabold uppercase">
                                  <Sparkles size={14} />
                                  <span>
                                    {lang === 'zh' ? '電器資料不完整' : lang === 'jp' ? '家電データ未蓄積' : lang === 'ko' ? '기기 정보 미흡' : 'Add Appliances'}
                                  </span>
                                </div>
                                <p className="leading-relaxed text-slate-400">
                                  {lang === 'zh'
                                    ? '請前往「管理電器」儲存您的家用電器資料，我們將能為您即時計算預估月費與預警警示！'
                                    : lang === 'jp'
                                      ? '「家電詳細分析」から家電を追加して、節約管理を開始しましょう！'
                                      : lang === 'ko'
                                        ? '가전제품 분석 탭에서 가전제품을 우선 추가해야 실시간 경보 기능을 사용할 수 있습니다.'
                                        : 'Add your house appliances in the analyzer page to receive custom bill projections.'
                                  }
                                </p>
                              </div>
                            ) : (
                              <div>
                                <div className="flex items-center gap-2 mb-1.5 text-emerald-400 font-extrabold">
                                  <Check size={14} />
                                  <span>
                                    {lang === 'zh' ? '節能運作安全' : lang === 'jp' ? '省エネ稼働中' : lang === 'ko' ? '에너지 효율 최고!' : 'Eco Optimal'}
                                  </span>
                                </div>
                                <p className="leading-relaxed text-slate-400">
                                  {lang === 'zh'
                                    ? `狀況出色！目前預計電費 $${predictedBill.toFixed(0)} 在預設預算限制 $${budget.toFixed(0)} 的安全範圍內。`
                                    : lang === 'jp'
                                      ? `素晴らしいです！推定月間電気代 $${predictedBill.toFixed(0)} は目標予算 $${budget.toFixed(0)} の範囲内です。`
                                      : lang === 'ko'
                                        ? `탁월합니다! 예상 전기요금 $${predictedBill.toFixed(0)}이(가) 예산 $${budget.toFixed(0)} 내에서 절전 중입니다.`
                                        : `Your estimated expenses of $${predictedBill.toFixed(0)} are safely within your target limit of $${budget.toFixed(0)}.`
                                  }
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Quick adjust budget slider inside the bell dropdown if a budget resides */}
                      {onUpdateProfile && budget > 0 && (
                        <div className="mt-3.5 pt-3.5 border-t border-white/5">
                          <p className="text-[10px] uppercase tracking-wider text-slate-400 font-black mb-2 flex items-center justify-between">
                            <span>{lang === 'zh' ? '快速微調月預算' : lang === 'jp' ? '目標予算を微調整' : lang === 'ko' ? '예산 빠른수정' : 'Quick Adjust Target'}</span>
                            <span className="text-emerald-400 font-extrabold">${budget} HKD</span>
                          </p>
                          <div className="flex gap-2 items-center">
                            <input 
                              type="range"
                              min="100"
                              max="3000"
                              step="50"
                              value={budget}
                              onChange={(e) => {
                                onUpdateProfile({ ...userProfile, monthlyBill: Number(e.target.value) });
                              }}
                              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer focus:outline-none accent-emerald-400"
                            />
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* User Avatar & Logout */}
              <div className="hidden sm:flex items-center gap-3">
                {userProfile.avatar && (
                  <img 
                    src={userProfile.avatar} 
                    alt="Profile" 
                    className="w-8 h-8 rounded-full border border-white/15"
                  />
                )}
                <button 
                  onClick={handleLogout}
                  className="p-1.5 text-[#9ca3af] hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                  title="Logout"
                >
                  <LogOut size={16} />
                </button>
              </div>

              {/* Mobile Menu Button */}
              <button className="md:hidden text-[#9ca3af] hover:text-[#f0fdf4] p-1.5 rounded-lg hover:bg-white/5" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                <Menu size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden border-t border-white/10 overflow-hidden bg-[#0d1117]/50"
            >
              <div className="p-3 space-y-1">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setIsMenuOpen(false);
                    }}
                    className={`block w-full text-left px-4 py-2.5 rounded-lg font-medium text-sm ${
                      activeTab === item.id ? 'bg-white/10 text-[#f0fdf4]' : 'text-[#9ca3af] hover:bg-white/5 hover:text-[#f0fdf4]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-2.5 rounded-lg font-medium text-sm text-red-400 hover:bg-red-400/10"
                >
                  Logout
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
};

export default Header;