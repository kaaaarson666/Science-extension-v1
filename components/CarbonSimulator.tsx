import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Leaf, Trees, Car, Smartphone, Lightbulb, Sparkles, ChevronRight, CheckCircle2, AlertCircle, Info, Shuffle } from 'lucide-react';
import { UserProfile, Appliance, UserStats } from '../types';

interface CarbonSimulatorProps {
  totalCo2Saved: number;
  activeLang: 'en' | 'zh' | 'jp' | 'ko';
  appliances: Appliance[];
  userProfile: UserProfile;
  stats: UserStats;
  onUpdateWeeklyTarget?: (target: number) => void;
}

const LOCALIZATION = {
  en: {
    forestTitle: 'My Virtual Carbon Forest',
    forestSub: 'Your carbon savings represented as a thriving ecosystem.',
    simulationTitle: 'Interactive Carbon Sandbox',
    simulationSub: 'Slide to simulate appliance reduction and watch your impact expand.',
    equivalents: 'Carbon Equivalency Equivalents',
    savedLabel: 'Carbon Saved',
    simulatingLabel: 'Simulating Saving',
    equivalentTo: 'This is equivalent to...',
    treeDays: 'Tree-Days of Absorption',
    treeDaysDesc: 'Days a mature tree takes to absorb this CO₂ amount.',
    carMiles: 'Gas Car Miles Avoided',
    carMilesDesc: 'Equivalent greenhouse gas emissions from driving.',
    phoneCharges: 'Smartphone Charges',
    phoneChargesDesc: 'Saves power equivalent to fully charging a phone.',
    bulbHours: 'LED Bulb Hours',
    bulbHoursDesc: 'Energy to power a standard 10W LED light bulb.',
    optimizerTitle: 'Appliance Eco-Scheduler Optimizer',
    optimizerSub: 'Tweak operational schedules to avoid peak hours and shave off carbon.',
    rankLabel: 'Footprint Rank',
    potentialSavings: 'Potential Smart Savings',
    applyBtn: 'Enable recommendation',
    appliedActive: 'Eco option applied!',
    noAppliancesMsg: 'Add appliances in the Deep Dive tab to unlock tailored scheduling optimization!',
    seedLabel: 'Seeds Earned',
    gardenHealth: 'Garden Status',
    gardenThriving: 'Super Green',
    gardenGrowing: 'Buds Sprouting',
    gardenBuds: 'Seedling Phase',
    sandboxToggle: 'Sandbox Sandbox',
    backToActual: 'Show My Real Stats',
    recsSaved: 'Scheduler reduction total',
    totalMonthlyCO2: 'Expected Appliance CO₂',
    kgSaved: 'kg saved',
  },
  zh: {
    forestTitle: '我的低碳虛擬森林',
    forestSub: '您的節能減碳大計，正在化為一片綠意盎然的蓬勃生態。',
    simulationTitle: '低碳沙盒互動模擬器',
    simulationSub: '拖動滑桿模擬減少日常電器，即時查看對地球的實體貢獻。',
    equivalents: '碳排放量實體換算指標',
    savedLabel: '實際累計減碳',
    simulatingLabel: '正在模擬節省',
    equivalentTo: '這相當於為地球貢獻了...',
    treeDays: '樹木光合作用天數',
    treeDaysDesc: '一棵成年大樹吸收對等二氧化碳所需的生長天數。',
    carMiles: '汽油車行駛里程 (公里)',
    carMilesDesc: '對等燃油汽車行駛所產生的溫室氣體排放量。',
    phoneCharges: '智慧型手機充電次數',
    phoneChargesDesc: '能為標準智慧型手機完整充滿電的次數。',
    bulbHours: 'LED 燈泡點亮小時',
    bulbHoursDesc: '可持續點亮 10W 低瓦數 LED 燈泡的運作時數。',
    optimizerTitle: '電器智能調度優化器',
    optimizerSub: '微調電器高耗能時段或縮減待機，即可省電並大幅減少碳足跡。',
    rankLabel: '耗能排位',
    potentialSavings: '智能省電推薦策略',
    applyBtn: '套用此低碳建議',
    appliedActive: '已套用低碳策略！',
    noAppliancesMsg: '請前往「電器深度分析」新增家電，即可開啟專屬的智能調度優化！',
    seedLabel: '已獲得種子',
    gardenHealth: '森林健康度',
    gardenThriving: '茂密盎然',
    gardenGrowing: '欣欣向榮',
    gardenBuds: '幼苗萌芽',
    sandboxToggle: '沙盒模擬模式',
    backToActual: '返回我的真實數據',
    recsSaved: '調度優化節省總額',
    totalMonthlyCO2: '本月電器預期碳排',
    kgSaved: '公斤碳排節省',
  },
  jp: {
    forestTitle: 'マイ・カーボン・フォレスト',
    forestSub: 'あなたの省エネ効果が、緑豊かなデジタル森林として成長します。',
    simulationTitle: 'エコ・シミュレーション・サンドボックス',
    simulationSub: 'スライダーを動かして電器の使用削減効果と、地球への貢献を体験。',
    equivalents: '炭素排出量の具体的な削減効果',
    savedLabel: '実際の削減量',
    simulatingLabel: '模擬節約中',
    equivalentTo: 'これは以下に相当します...',
    treeDays: '樹木のCO₂吸収日数',
    treeDaysDesc: '一般的な成木1本がその量のCO₂を吸収するのに必要な日数。',
    carMiles: 'ガソリン車の走行距離 (km)',
    carMilesDesc: 'ガソリン車が排出する温室効果ガスと同等量。',
    phoneCharges: 'スマホ充電回数',
    phoneChargesDesc: '標準的なスマートフォンをフル充電できる回数。',
    bulbHours: 'LED電球の使用時間',
    bulbHoursDesc: '10WのLED電球を点灯し続けられる時間。',
    optimizerTitle: '家電エコ・スケジュール最適化',
    optimizerSub: 'ピーク時間を避けて、家電の稼働をスマートに削減しましょう。',
    rankLabel: '消費電力ランク',
    potentialSavings: 'スマート節電おすすめ提案',
    applyBtn: 'この提案を適用する',
    appliedActive: '提案を適用しました！',
    noAppliancesMsg: '「電器深度分析」で家電を登録して、カスタマイズされた最適化をロック解除！',
    seedLabel: '獲得した種',
    gardenHealth: 'フォレスト状況',
    gardenThriving: 'うっそうとした森',
    gardenGrowing: '新芽成長中',
    gardenBuds: 'ふたば発芽期',
    sandboxToggle: 'サンドボックスモード',
    backToActual: '元のデータに戻る',
    recsSaved: 'スケジュール最適化による節約',
    totalMonthlyCO2: '家電の今月予測カーボン排出',
    kgSaved: 'kg 削減',
  },
  ko: {
    forestTitle: '나의 탄소 에코 가든',
    forestSub: '당신의 에너지 절약 노력이 가꾸어 낸 생명력 넘치는 환경 정원입니다.',
    simulationTitle: '에코 탄소 샌드박스',
    simulationSub: '슬라이더를 조정하여 가전 제품 절약의 친환경 임팩트를 확인하세요.',
    equivalents: '이산화탄소 절약의 행동 대치 지표',
    savedLabel: '실제 저감량',
    simulatingLabel: '시뮬레이션 저감',
    equivalentTo: '이것은 지구에 다음과 같은 이로움을 줍니다...',
    treeDays: '나무 한 그루의 이산화탄소 흡수 시간(일)',
    treeDaysDesc: '한 그루의 나무가 해당 양의 CO₂를 지속 수용하는 일 기준 기간.',
    carMiles: '휘발유 차량 주행 거리 (km)',
    carMilesDesc: '동일 배출 가스 수준의 차량 이동 거리 저감 대응치.',
    phoneCharges: '스마트폰 완충 횟수',
    phoneChargesDesc: '스마트폰을 완전 충전할 수 있는 동일 환산 전력 횟수.',
    bulbHours: 'LED 전구 가동 시간',
    bulbHoursDesc: '10W 고효율 LED 전구를 연속 가동할 수 있는 총 시간.',
    optimizerTitle: '가전 스마트 스케줄러 최적화',
    optimizerSub: '사용 피크 시점을 회피 제어하거나 대기 전력을 차단하여 탄소를 대폭 절감하세요.',
    rankLabel: '에너지 비중 순위',
    potentialSavings: '인텔리전트 에코 절감 전략 추천',
    applyBtn: '이 에코 전략 적용',
    appliedActive: '에코 옵션이 가동 중입니다!',
    noAppliancesMsg: '가전 관리 탭에서 전력 장치를 추가하여 개별 맞춤 솔루션을 받아보세요!',
    seedLabel: '수집한 씨앗',
    gardenHealth: '정원 성장 등급',
    gardenThriving: '푸르른 숲',
    gardenGrowing: '새싹 생장기',
    gardenBuds: '모종 발아기',
    sandboxToggle: '샌드박스 시뮬레이터',
    backToActual: '실제 현황 보기',
    recsSaved: '스케줄 저감 총량',
    totalMonthlyCO2: '이번 달 예상 탄소량',
    kgSaved: 'kg 저장',
  },
};

export const CarbonSimulator: React.FC<CarbonSimulatorProps> = ({
  totalCo2Saved,
  activeLang,
  appliances,
  userProfile,
  stats,
}) => {
  const t = LOCALIZATION[activeLang] || LOCALIZATION.en;
  const isChinese = activeLang === 'zh';

  // Active menu selector
  const [activeSubTab, setActiveSubTab] = useState<'forest' | 'optimizer'>('forest');

  // Simulation mode
  const [isSandbox, setIsSandbox] = useState(false);
  const [sandboxKWh, setSandboxKWh] = useState<number>(150); // slider kWh

  // Scheduler recommendations selection state
  const [appliedRecs, setAppliedRecs] = useState<number[]>([0]);

  // Compute targeted carbon value based on sandbox state
  const carbonValue = useMemo(() => {
    if (isSandbox) {
      // 0.4 kg CO2 per kWh
      return Math.round(sandboxKWh * 0.4);
    }
    return Math.max(1, totalCo2Saved);
  }, [isSandbox, sandboxKWh, totalCo2Saved]);

  // Equivalencies calculations
  const equivalents = useMemo(() => {
    // 1 kg CO2 takes standard tree approx 16.6 days to absorb (22 kg per year -> 0.06 kg/day)
    const treeDays = carbonValue * 16.67;
    // 1 kg CO2 is approx 2.5 miles of standard gas passenger car (or 4.0 km)
    const carMiles = carbonValue * 4.02;
    // 1 kg CO2 is ~122 smartphone charges
    const phoneCharges = carbonValue * 121.9;
    // 1 kg CO2 is ~148 hours running a 10W energy star LED bulb
    const bulbHours = carbonValue * 148.1;

    return {
      treeDays: Math.round(treeDays),
      carMiles: Math.round(carMiles),
      phoneCharges: Math.round(phoneCharges),
      bulbHours: Math.round(bulbHours),
    };
  }, [carbonValue]);

  // Garden details based on carbonValue
  const gardenState = useMemo(() => {
    // Determine growth classification
    let statusText = t.gardenBuds;
    let badgeColor = 'bg-teal-500/10 text-teal-400 border-teal-500/20';
    let treeCount = Math.min(24, Math.max(2, Math.floor(carbonValue / 12)));

    if (carbonValue > 150) {
      statusText = t.gardenThriving;
      badgeColor = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    } else if (carbonValue > 50) {
      statusText = t.gardenGrowing;
      badgeColor = 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
    }

    return { statusText, badgeColor, treeCount };
  }, [carbonValue, t]);

  // Dynamic scheduler suggestions derived from real user appliances rank
  const schedulerRecommendations = useMemo(() => {
    if (!appliances || appliances.length === 0) return [];

    // Sort appliances based on calculated monthly power consumption
    return appliances
      .map((app, index) => {
        const monthlyKWh = app.power * app.dailyUsage * 30;
        const monthlyCO2 = monthlyKWh * 0.4;
        const monthlyCost = monthlyKWh * 1.2;

        let recommendation = '';
        let savingKWh = 0;

        if (app.type.toLowerCase().includes('ac') || app.type.toLowerCase().includes('cool') || app.type.toLowerCase().includes('air conditioning')) {
          recommendation = isChinese 
            ? `設定睡眠定時器並提高溫度 1°C：每日減少 1.5 小時高負載時間。` 
            : `Add active schedule off-timer and raise setpoint 1°C. Saves about 1.5 hours daily.`;
          savingKWh = app.power * 1.5 * 30;
        } else if (app.type.toLowerCase().includes('fridge') || app.type.toLowerCase().includes('refrigerator') || app.type.toLowerCase().includes('freezer')) {
          recommendation = isChinese 
            ? `清理背部冷凝器格柵改善散熱：使常時運作功耗下降 10%。`
            : `Optimize ventilation clearance. Reduces baseline cooling load by up to 10%.`;
          savingKWh = app.power * app.dailyUsage * 0.1 * 30;
        } else if (app.type.toLowerCase().includes('light') || app.type.toLowerCase().includes('bulb')) {
          recommendation = isChinese
            ? `套用環境自動感應關閉：減少日間閒置 2 小時。`
            : `Set auto-sensing schedule to prevent unused daytime burning. Saves 2 hours daily.`;
          savingKWh = app.power * 2 * 30;
        } else if (app.type.toLowerCase().includes('heater') || app.type.toLowerCase().includes('water')) {
          recommendation = isChinese
            ? `在離峰時段預先加熱：使保溫用電下降 20%。`
            : `Configure smart smart-switch to heat only during designated morning windows. Saves 20% standby.`;
          savingKWh = app.power * app.dailyUsage * 0.2 * 30;
        } else {
          recommendation = isChinese
            ? `減少待機耗電：不使用時徹底切斷主電源。`
            : `Convert standby idle drain. Shut completely off during overnight hours.`;
          savingKWh = app.power * 1 * 30 * 0.5; // half an hour daily equivalent savings
        }

        const co2Saved = savingKWh * 0.4;
        const costSaved = savingKWh * 1.2;

        return {
          id: index,
          applianceName: `${app.brand} ${app.type}`,
          recommendation,
          savingKWh: Math.round(savingKWh),
          co2Saved: Number(co2Saved.toFixed(1)),
          costSaved: Math.round(costSaved),
          powerRank: index + 1,
        };
      })
      .sort((a, b) => b.savingKWh - a.savingKWh)
      .slice(0, 3);
  }, [appliances, isChinese]);

  const toggleRecommendation = (id: number) => {
    if (appliedRecs.includes(id)) {
      setAppliedRecs(prev => prev.filter(item => item !== id));
    } else {
      setAppliedRecs(prev => [...prev, id]);
    }
  };

  // Sum of applied recommendations
  const totalRecsCarbonSaved = useMemo(() => {
    return schedulerRecommendations
      .filter(rec => appliedRecs.includes(rec.id))
      .reduce((sum, rec) => sum + rec.co2Saved, 0);
  }, [schedulerRecommendations, appliedRecs]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 md:p-10 shadow-3xl text-white relative overflow-hidden"
    >
      {/* Visual background atmospheric shapes */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-l from-emerald-500/10 to-transparent blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-cyan-500/5 to-transparent blur-3xl pointer-events-none" />

      {/* Header with Title and Mode selectors */}
      <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b border-slate-800/60 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400 text-xs font-black uppercase tracking-widest mb-3">
            <Sparkles size={12} />
            <span>{isChinese ? '地球碳排放監控中心' : 'CO2 Reductions Hub'}</span>
          </div>
          <h3 className="text-3xl font-black text-white tracking-tight">
            {activeSubTab === 'forest' ? t.forestTitle : t.optimizerTitle}
          </h3>
          <p className="text-slate-400 text-sm mt-1.5 font-medium">
            {activeSubTab === 'forest' ? t.forestSub : t.optimizerSub}
          </p>
        </div>

        {/* Action Toggle Selection */}
        <div className="flex bg-slate-950/80 p-1 rounded-2xl border border-slate-800 shrink-0">
          <button
            onClick={() => setActiveSubTab('forest')}
            className={`px-5 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer ${
              activeSubTab === 'forest'
                ? 'bg-slate-800 text-emerald-400 shadow-md border border-slate-700/60'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Trees size={14} />
            <span>{isChinese ? '虛擬儲能森林' : 'Carbon Forest'}</span>
          </button>
          <button
            onClick={() => setActiveSubTab('optimizer')}
            className={`px-5 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer ${
              activeSubTab === 'optimizer'
                ? 'bg-slate-800 text-emerald-400 shadow-md border border-slate-700/60'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Shuffle size={14} />
            <span>{isChinese ? '家電智能調度' : 'Eco-Optimizer'}</span>
          </button>
        </div>
      </div>

      <div className="relative z-10">
        <AnimatePresence mode="wait">
          {activeSubTab === 'forest' ? (
            <motion.div
              key="forest-tab"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-stretch"
            >
              {/* LEFT Column: Visual Eco-Forest SVG display (Spans 3 cols on lg) */}
              <div className="lg:col-span-3 bg-slate-950/60 border border-slate-800/80 rounded-[2rem] p-6 flex flex-col justify-between relative overflow-hidden min-h-[350px]">
                {/* SVG canvas background layers */}
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-emerald-950/20 to-transparent pointer-events-none" />

                {/* Sky indicators */}
                <div className="flex items-center justify-between relative z-10">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.gardenHealth}</span>
                  </div>
                  <span className={`text-[10px] font-black px-2.5 py-1 rounded-full border ${gardenState.badgeColor} uppercase tracking-wider`}>
                    {gardenState.statusText}
                  </span>
                </div>

                {/* Real interactive SVG forest drawing */}
                <div className="flex-grow flex items-end justify-center py-6 relative select-none">
                  {/* Glowing sun element */}
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
                    className="absolute top-4 left-6 w-12 h-12 bg-amber-400/10 rounded-full flex items-center justify-center border border-amber-300/10 shadow-[0_0_20px_rgba(245,158,11,0.15)]"
                  >
                    <div className="w-6 h-6 bg-amber-400/30 rounded-full border border-amber-300/30 flex items-center justify-center">
                      <div className="w-2.5 h-2.5 bg-amber-400 rounded-full" />
                    </div>
                  </motion.div>

                  {/* Ground line */}
                  <div className="absolute bottom-0 inset-x-4 h-[2px] bg-slate-800" />

                  {/* Rendered trees container */}
                  <div className="w-full max-w-[420px] h-36 relative flex items-end justify-center flex-wrap gap-x-2 gap-y-1.5 px-4">
                    {Array.from({ length: gardenState.treeCount }).map((_, i) => {
                      // vary tree types to make it organic
                      const type = i % 3;
                      const sizeClass = i % 2 === 0 ? 'h-14 w-10' : 'h-10 w-8';
                      const transitionDelay = i * 0.04;

                      return (
                        <motion.div
                          key={i}
                          initial={{ scale: 0, y: 15 }}
                          animate={{ scale: 1, y: 0 }}
                          transition={{ delay: transitionDelay, type: 'spring', stiffness: 80 }}
                          className={`relative ${sizeClass} cursor-pointer flex justify-center`}
                          whileHover={{ 
                            scale: 1.15, 
                            rotate: [0, -3, 3, 0],
                            transition: { type: 'keyframes', ease: 'easeInOut', duration: 0.3 }
                          }}
                        >
                          {type === 0 ? (
                            // Conifer tree
                            <svg viewBox="0 0 40 60" className="w-full h-full drop-shadow-md">
                              <path d="M20,5 L5,45 L15,45 L10,55 L30,55 L25,45 L35,45 Z" fill="#10b981" />
                              <rect x="18" y="55" width="4" height="5" fill="#78350f" />
                            </svg>
                          ) : type === 1 ? (
                            // Round oak tree
                            <svg viewBox="0 0 40 60" className="w-full h-full drop-shadow-md">
                              <circle cx="20" cy="22" r="18" fill="#059669" />
                              <circle cx="14" cy="18" r="12" fill="#34d399" opacity="0.3" />
                              <rect x="18" y="40" width="4" height="20" fill="#78350f" />
                            </svg>
                          ) : (
                            // Palm / Broad leaf tree style
                            <svg viewBox="0 0 40 60" className="w-full h-full drop-shadow-md">
                              <path d="M10,25 C0,20 10,12 20,22 C30,12 40,20 30,25 C25,35 15,35 10,25" fill="#047857" />
                              <path d="M20,10 C15,0 25,0 20,22" fill="#34d399" />
                              <rect x="18" y="25" width="4" height="35" fill="#78350f" />
                            </svg>
                          )}
                        </motion.div>
                      );
                    })}

                    {/* Butterfly decor */}
                    {carbonValue > 80 && (
                      <motion.div
                        animate={{
                          x: [0, 80, -40, 20, 0],
                          y: [0, -30, -50, -20, 0],
                        }}
                        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute text-xs"
                        style={{ bottom: '80px', left: '30%' }}
                      >
                        🦋
                      </motion.div>
                    )}
                    {carbonValue > 160 && (
                      <motion.div
                        animate={{
                          x: [0, -60, 30, -20, 0],
                          y: [0, -45, -20, -40, 0],
                        }}
                        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute text-sm"
                        style={{ bottom: '70px', right: '25%' }}
                      >
                        🦋
                      </motion.div>
                    )}
                  </div>
                </div>

                {/* Description footer */}
                <div className="flex items-center justify-between text-xs text-slate-400 font-bold border-t border-slate-800/80 pt-4 mt-2">
                  <span>
                    {isChinese 
                      ? `已為地球虛擬種植了 ${gardenState.treeCount} 棵成年淨碳大樹` 
                      : `Virtually planted ${gardenState.treeCount} mature carbon-offset trees`}
                  </span>
                  <span className="text-emerald-400 font-mono">
                    {carbonValue} kg CO₂
                  </span>
                </div>
              </div>

              {/* RIGHT Column: Conversions + Sandbox Slider input */}
              <div className="lg:col-span-2 flex flex-col justify-between gap-6">
                
                {/* Mode Controller Box */}
                <div className="bg-slate-950/40 border border-slate-800 rounded-3xl p-5 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{t.sandboxToggle}</span>
                    <button
                      onClick={() => setIsSandbox(!isSandbox)}
                      className={`text-[10px] font-black px-2.5 py-1 rounded-xl cursor-pointer transition-colors ${
                        isSandbox
                          ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/15'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {isSandbox ? (isChinese ? '沙盒啟用中' : 'Sandbox Active') : (isChinese ? '啟用沙盒進行模擬' : 'Enable Sandbox')}
                    </button>
                  </div>

                  {isSandbox ? (
                    <div className="space-y-3 pt-1">
                      <div className="flex justify-between items-baseline">
                        <span className="text-[10px] font-black text-amber-400 uppercase tracking-wider">{t.simulatingLabel}</span>
                        <span className="font-mono text-lg font-black text-amber-300">{sandboxKWh} kWh ({Math.round(sandboxKWh * 0.4)} kg)</span>
                      </div>
                      <input
                        type="range"
                        min="10"
                        max="600"
                        value={sandboxKWh}
                        onChange={(e) => setSandboxKWh(Number(e.target.value))}
                        className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-ew-resize accent-amber-500 outline-none"
                      />
                      <button
                        onClick={() => setIsSandbox(false)}
                        className="w-full text-center text-[10px] font-extrabold text-slate-400 hover:text-white transition-colors pt-1 flex items-center justify-center gap-1 cursor-pointer bg-transparent border-0"
                      >
                        ← {t.backToActual}
                      </button>
                    </div>
                  ) : (
                    <div className="pt-1 space-y-1">
                      <span className="text-[10px] font-black text-indigo-400 uppercase tracking-wider">{t.savedLabel}</span>
                      <p className="text-3xl font-black text-[#5ce1e6] tracking-tight">
                        {totalCo2Saved} <span className="text-xs text-slate-400 tracking-normal uppercase font-black">kg CO₂</span>
                      </p>
                      <p className="text-[10px] font-semibold text-slate-500 leading-normal">
                        * {isChinese ? '數據由您登記的各項低碳節能計畫累計運算所得。' : 'Generated live from your connected appliance efficiencies.'}
                      </p>
                    </div>
                  )}
                </div>

                {/* Conversion Grid results */}
                <div className="bg-slate-950/40 border border-slate-800 rounded-3xl p-5 space-y-4">
                  <span className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-1">
                    {t.equivalentTo}
                  </span>

                  <div className="grid grid-cols-2 gap-3.5">
                    {/* Tree Days */}
                    <div className="bg-slate-950/50 p-3 rounded-2xl border border-slate-800/60 flex items-start gap-2.5">
                      <div className="bg-emerald-500/10 p-2 rounded-xl text-emerald-400 shrink-0">
                        <Leaf size={16} />
                      </div>
                      <div className="overflow-hidden">
                        <span className="block font-mono text-base font-black text-white">{equivalents.treeDays.toLocaleString()}</span>
                        <span className="block text-[9px] text-slate-400 font-bold truncate tracking-tight">{t.treeDays}</span>
                      </div>
                    </div>

                    {/* Car Miles */}
                    <div className="bg-slate-950/50 p-3 rounded-2xl border border-slate-800/60 flex items-start gap-2.5">
                      <div className="bg-blue-500/10 p-2 rounded-xl text-blue-400 shrink-0">
                        <Car size={16} />
                      </div>
                      <div className="overflow-hidden">
                        <span className="block font-mono text-base font-black text-white">{equivalents.carMiles.toLocaleString()} km</span>
                        <span className="block text-[9px] text-slate-400 font-bold truncate tracking-tight">{t.carMiles}</span>
                      </div>
                    </div>

                    {/* Smartphone */}
                    <div className="bg-slate-950/50 p-3 rounded-2xl border border-slate-800/60 flex items-start gap-2.5">
                      <div className="bg-indigo-500/10 p-2 rounded-xl text-indigo-400 shrink-0">
                        <Smartphone size={16} />
                      </div>
                      <div className="overflow-hidden">
                        <span className="block font-mono text-base font-black text-white">{equivalents.phoneCharges.toLocaleString()}</span>
                        <span className="block text-[9px] text-slate-400 font-bold truncate tracking-tight">{t.phoneCharges}</span>
                      </div>
                    </div>

                    {/* LED bulbs */}
                    <div className="bg-slate-950/50 p-3 rounded-2xl border border-slate-800/60 flex items-start gap-2.5">
                      <div className="bg-yellow-500/10 p-2 rounded-xl text-yellow-400 shrink-0">
                        <Lightbulb size={16} />
                      </div>
                      <div className="overflow-hidden">
                        <span className="block font-mono text-base font-black text-white">{equivalents.bulbHours.toLocaleString()}h</span>
                        <span className="block text-[9px] text-slate-400 font-bold truncate tracking-tight">{t.bulbHours}</span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </motion.div>
          ) : (
            <motion.div
              key="optimizer-tab"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {appliances.length === 0 ? (
                <div className="text-center py-12 bg-slate-950/30 border border-slate-800/60 rounded-[2rem] p-8">
                  <div className="w-14 h-14 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400 border border-slate-700/50">
                    <AlertCircle size={24} />
                  </div>
                  <p className="text-slate-400 font-bold text-sm max-w-sm mx-auto leading-relaxed">
                    {t.noAppliancesMsg}
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Optimizer top stats banner */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-slate-950/50 border border-slate-800/80 p-5 rounded-2xl flex flex-col justify-between">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t.totalMonthlyCO2}</span>
                      <p className="text-2xl font-black text-slate-300 font-mono mt-1">
                        {Math.round(appliances.reduce((sum, app) => sum + (app.power * app.dailyUsage * 30), 0) * 0.4)} kg
                      </p>
                    </div>
                    <div className="bg-slate-950/50 border border-slate-800/80 p-5 rounded-2xl flex flex-col justify-between border-l-2 border-l-emerald-500">
                      <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">{t.recsSaved}</span>
                      <p className="text-2xl font-black text-emerald-400 font-mono mt-1">
                        - {totalRecsCarbonSaved.toFixed(1)} {t.kgSaved}
                      </p>
                    </div>
                    <div className="bg-slate-950/50 border border-slate-800/80 p-5 rounded-2xl flex items-center gap-3">
                      <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400 border border-indigo-500/20 shrink-0">
                        <Info size={18} />
                      </div>
                      <p className="text-xs text-slate-400 font-semibold leading-relaxed">
                        {isChinese 
                          ? '套用排程建議可改善尖峰功耗，有效避免大氣熱污染，同時增加您的五星積分！' 
                          : 'Optimize standby or high-load scheduling cycles to trim utility overhead and earn passive eco-points!'}
                      </p>
                    </div>
                  </div>

                  {/* Recommendations Stack */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {schedulerRecommendations.map((rec) => {
                      const isApplied = appliedRecs.includes(rec.id);
                      return (
                        <div
                          key={rec.id}
                          className={`border rounded-2xl p-5 transition-all duration-300 flex flex-col justify-between gap-5 relative overflow-hidden ${
                            isApplied
                              ? 'bg-emerald-950/20 border-emerald-500/40 ring-1 ring-emerald-500/10'
                              : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <div className="space-y-3">
                            <div className="flex justify-between items-start">
                              <span className="text-xs font-black text-slate-200 bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-700/50">
                                {rec.applianceName}
                              </span>
                              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">
                                {t.rankLabel} #{rec.powerRank}
                              </span>
                            </div>

                            <p className="text-xs text-slate-300 font-semibold leading-relaxed pt-2">
                              {rec.recommendation}
                            </p>
                          </div>

                          <div className="space-y-4">
                            <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs font-bold font-mono">
                              <span className="text-slate-500 uppercase text-[9px] font-black">{t.potentialSavings}</span>
                              <span className="text-emerald-400">-{rec.co2Saved} kg CO₂ / ${rec.costSaved}</span>
                            </div>

                            <button
                              onClick={() => toggleRecommendation(rec.id)}
                              className={`w-full py-2.5 px-4 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer border ${
                                isApplied
                                  ? 'bg-emerald-500/20 border-emerald-500/45 text-emerald-400'
                                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white'
                              }`}
                            >
                              {isApplied ? (
                                <>
                                  <CheckCircle2 size={13} className="stroke-[2.5]" />
                                  <span>{t.appliedActive}</span>
                                </>
                              ) : (
                                <span>{t.applyBtn}</span>
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
