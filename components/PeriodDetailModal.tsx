import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Leaf, DollarSign, Activity, Sparkles, AlertTriangle, Lightbulb, TrendingDown, TrendingUp } from 'lucide-react';

interface PeriodDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  dataPoint: {
    month: string;
    usage: number;
    cost: number;
    average: number;
  } | null;
  activeLang: 'en' | 'zh' | 'jp' | 'ko';
  selectedInterval: 'weekly' | 'monthly' | 'yearly';
  userProfile: any;
}

const MODAL_TRANSLATIONS = {
  en: {
    title: 'Time Period Analysis',
    subtitle: 'Deep dive metrics for the selected time cycle',
    usageLabel: 'Your Power Usage',
    avgLabel: 'Community Average',
    costLabel: 'Estimated Bill Cost',
    co2Label: 'Carbon Footprint',
    performance: 'Efficiency Performance',
    savingsDesc: 'Outstanding! You saved {kwh} kWh ({pct}%) compared to the community benchmark.',
    excessDesc: 'Warning: Usage exceeded average by {kwh} kWh ({pct}%). Upgrading habits can increase savings.',
    equalDesc: 'You matched the community average exactly.',
    tipsTitle: 'Eco Intelligence Advice',
    adviceGood: 'Excellent management! To maintain this, inspect your smart standby controls and continue habits check-ins.',
    adviceOver: 'ECO Advice: Unplug inactive adapters, enable economy mode on HVAC, and run high-load appliances during off-peak.',
    dismiss: 'Close Detail',
    comparisonHeading: 'Benchmark Comparison',
    carbonLabel: 'CO₂ Emission Intensity',
    carbonOffset: 'Carbon Saved vs. Benchmark',
    carbonFootprint: 'Total CO₂ Emitted',
    equivalentLabel: 'Equivalent to {trees} trees absorbing CO₂ for a month.'
  },
  zh: {
    title: '時間週期電量深探',
    subtitle: '選定用電週期之深度計量分析與多維指標對比',
    usageLabel: '您的實際用電',
    avgLabel: '社區平均用水電量',
    costLabel: '估算電費支出',
    co2Label: '碳排放量統計',
    performance: '用電效率指標',
    savingsDesc: '卓越表現！您比社區平均省下了 {kwh} kWh ({pct}%) 的電力消耗。',
    excessDesc: '提醒：您比社區平均多使用了 {kwh} kWh ({pct}%) 的電力，仍有省電空間。',
    equalDesc: '您的電力消耗與社區平均水平持平。',
    tipsTitle: '低碳智能節電建議',
    adviceGood: '極佳的電力管理！請繼續維持高能效生活習慣，並定時於本平台打卡解鎖五星榮譽。',
    adviceOver: '節能貼士：建議拔除閒置插頭、將冷氣調至 25.5°C 配合循環扇，並於非尖峰時間使用高功率電器。',
    dismiss: '關閉視窗',
    comparisonHeading: '社區基準對比表',
    carbonLabel: '碳排放與環保貢獻',
    carbonOffset: '相較基準減碳量',
    carbonFootprint: '總二氧化碳排放量',
    equivalentLabel: '相當於約 {trees} 棵樹木一個月吸收的二氧化碳量。'
  },
  jp: {
    title: '選択期間の消費電力分析',
    subtitle: '選ばれたタイムサイクルにおける電力使用データの詳細解析',
    usageLabel: 'あなたの使用量',
    avgLabel: '地域平均使用量',
    costLabel: '電気料金目安',
    co2Label: 'CO２排出量計測',
    performance: 'エネ効率パフォーマンス',
    savingsDesc: '素晴らしい！地域平均より {kwh} kWh ({pct}%) 節電されています。',
    excessDesc: 'お知らせ：地域平均より {kwh} kWh ({pct}%) 使用量が多くなっています。',
    equalDesc: '使用量は地域平均とほぼ同等です。',
    tipsTitle: 'スマート省エネアドバイス',
    adviceGood: '素晴らしい電力管理です！この調子で待機電力の削減や、定期的なチェックインをお続けください。',
    adviceOver: '効率化のヒント：使用していない機器のコンセントを抜き、エアコンをエコモードに設定することをお勧めします。',
    dismiss: '詳細を閉じる',
    comparisonHeading: 'ベンチマークとの比較',
    carbonLabel: '温室効果ガス削減効果',
    carbonOffset: '削減推定CO2量',
    carbonFootprint: '総CO2排出量',
    equivalentLabel: '樹木 {trees} 本が1ヶ月間に吸収するCO2量に相当します。'
  },
  ko: {
    title: '해당 주기 사용량 정밀 분석',
    subtitle: '선택하신 분석 주기에 걸친 전력 소비 다차원 분석',
    usageLabel: '내 실제 전력량',
    avgLabel: '지역 평균 전력량',
    costLabel: '추정 전력 요금',
    co2Label: '이산화탄소 배출량',
    performance: '에너지 효율 등급성',
    savingsDesc: '최고입니다! 지역 평균 대비 {kwh} kWh ({pct}%) 의 소중한 에너지를 아꼈습니다.',
    excessDesc: '주의: 지역 평균 대비 {kwh} kWh ({pct}%) 과소비 상태입니다. 스마트 에코모드를 설정하세요.',
    equalDesc: '지역 평균과 정확하게 동일한 양을 사용하고 계십니다.',
    tipsTitle: '지능형 저탄소 에코 솔루션',
    adviceGood: '매우 우수한 전력 관리력입니다! 스마트 대기 차단을 그대로 유지하시고 습관을 꾸준히 이어나가세요.',
    adviceOver: '에코 조언: 대기전력 차단 콘센트를 사용하고, 피크 시간대의 대형 가열/냉각 기기의 과작동을 축소하세요.',
    dismiss: '화면 닫기',
    comparisonHeading: '지역 사회 표준 비교',
    carbonLabel: '탄소 배출 및 친환경 가치',
    carbonOffset: '표준 대비 탄소 감축량',
    carbonFootprint: '총 CO₂ 온실가스 배출',
    equivalentLabel: '소나무 {trees} 그루가 한 달 동안 흡수하는 이산화탄소와 맞먹습니다.'
  }
};

export const PeriodDetailModal: React.FC<PeriodDetailModalProps> = ({
  isOpen,
  onClose,
  dataPoint,
  activeLang,
  selectedInterval,
  userProfile
}) => {
  if (!isOpen || !dataPoint) return null;

  const t = MODAL_TRANSLATIONS[activeLang] || MODAL_TRANSLATIONS.en;
  
  const usage = dataPoint.usage;
  const average = dataPoint.average;
  const cost = dataPoint.cost;
  
  const diff = average - usage;
  const isSaving = diff > 0;
  const savingPct = average > 0 ? Math.round((Math.abs(diff) / average) * 100) : 0;
  
  // standard carbon intensity 0.70 kg CO2 / kWh
  const totalCo2 = usage * 0.7;
  const co2Offset = diff * 0.7;
  
  // 1 tree absorbs ~1.83 kg CO2/month.
  const equivalentTrees = Math.abs(co2Offset) > 0 ? Math.max(1, Math.round(Math.abs(co2Offset) / 1.83)) : 0;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
        />

        {/* Modal Main container */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 30 }}
          transition={{ type: 'spring', damping: 26, stiffness: 360 }}
          className="bg-white rounded-[2.5rem] border border-slate-100 p-7 sm:p-9 w-full max-w-xl shadow-2xl relative z-10 text-slate-800 overflow-hidden"
        >
          {/* Decorative glowing gradient backdrop inside modal */}
          <div className="absolute top-0 right-0 w-44 h-44 bg-emerald-100/30 rounded-full blur-3xl pointer-events-none" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-6 right-6 p-2 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-all outline-none cursor-pointer border border-slate-100"
          >
            <X size={18} />
          </button>

          {/* Icon + Title */}
          <div className="mb-6">
            <div className={`inline-flex p-3 rounded-2xl mb-4 border ${
              isSaving 
                ? 'bg-emerald-50 text-emerald-500 border-emerald-100' 
                : 'bg-rose-50 text-rose-500 border-rose-100'
            }`}>
              {isSaving ? <TrendingDown size={24} /> : <TrendingUp size={24} />}
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest text-[#4ade80] bg-emerald-50 px-2.5 py-1 rounded-md ml-3 inline-block align-middle font-mono">
              {dataPoint.month}
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight mt-1">
              {t.title}
            </h3>
            <p className="text-slate-400 text-xs font-semibold leading-normal mt-1">
              {t.subtitle}
            </p>
          </div>

          {/* Grid of Key Info */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            {/* Usage */}
            <div className="bg-slate-50/70 border border-slate-100 p-4.5 rounded-3xl flex flex-col justify-between gap-1.5 relative overflow-hidden">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                {t.usageLabel}
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black text-slate-800 font-mono">
                  {usage.toLocaleString()}
                </span>
                <span className="text-xs font-bold text-slate-400">kWh</span>
              </div>
              <div className="w-full bg-slate-200/60 h-1 rounded-full overflow-hidden mt-1">
                <div 
                  className="bg-emerald-500 h-full rounded-full" 
                  style={{ width: `${Math.min(100, (usage / (average || 1)) * 50)}%` }} 
                />
              </div>
            </div>

            {/* Average */}
            <div className="bg-slate-50/70 border border-slate-100 p-4.5 rounded-3xl flex flex-col justify-between gap-1.5 relative overflow-hidden">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                {t.avgLabel}
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black text-slate-600 font-mono">
                  {average.toLocaleString()}
                </span>
                <span className="text-xs font-bold text-slate-400">kWh</span>
              </div>
              <div className="w-full bg-slate-200/60 h-1 rounded-full overflow-hidden mt-1">
                <div 
                  className="bg-slate-400 h-full rounded-full" 
                  style={{ width: '50%' }} 
                />
              </div>
            </div>

            {/* Cost estimate */}
            <div className="bg-slate-50/70 border border-slate-100 p-4.5 rounded-3xl flex flex-col justify-between gap-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                {t.costLabel}
              </span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-[10px] font-black text-slate-400">HKD</span>
                <span className="text-xl font-black text-slate-800 font-mono">
                  ${Math.round(cost).toLocaleString()}
                </span>
              </div>
            </div>

            {/* CO2 emitted */}
            <div className="bg-slate-50/70 border border-slate-100 p-4.5 rounded-3xl flex flex-col justify-between gap-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                {t.co2Label}
              </span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-xl font-black text-slate-800 font-mono">
                  {totalCo2.toFixed(1)}
                </span>
                <span className="text-[10px] font-black text-slate-400">kg CO₂</span>
              </div>
            </div>
          </div>

          {/* Performance Comparison Indicator Strip */}
          <div className="mb-6">
            <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider mb-2">
              {t.performance}
            </h4>
            <div className={`p-4 rounded-2xl border text-xs font-bold leading-normal flex items-start gap-3 ${
              isSaving 
                ? 'bg-emerald-50/50 border-emerald-100 text-slate-600' 
                : diff < 0 
                  ? 'bg-rose-50/50 border-rose-100 text-slate-600'
                  : 'bg-slate-50 border-slate-200 text-slate-600'
            }`}>
              <div className="mt-0.5">
                {isSaving ? (
                  <Sparkles size={16} className="text-emerald-500 animate-pulse" />
                ) : diff < 0 ? (
                  <AlertTriangle size={16} className="text-rose-500" />
                ) : (
                  <Activity size={16} className="text-slate-500" />
                )}
              </div>
              <div>
                <p className={`font-black text-sm mb-1 ${isSaving ? 'text-emerald-700' : diff < 0 ? 'text-rose-700' : 'text-slate-600'}`}>
                  {isSaving ? 'Excellent Efficient Score' : diff < 0 ? 'Optimization Flagged' : 'Balanced Rating'}
                </p>
                <p className="text-xs font-semibold leading-relaxed">
                  {isSaving ? (
                    t.savingsDesc
                      .replace('{kwh}', Math.round(diff).toLocaleString())
                      .replace('{pct}', String(savingPct))
                  ) : diff < 0 ? (
                    t.excessDesc
                      .replace('{kwh}', Math.round(Math.abs(diff)).toLocaleString())
                      .replace('{pct}', String(savingPct))
                  ) : (
                    t.equalDesc
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Ecological contribution & equivalent info */}
          {isSaving && co2Offset > 0 && (
            <div className="mb-6 p-4 rounded-3xl bg-teal-50/50 border border-teal-100 flex items-start gap-3">
              <Leaf size={18} className="text-teal-500 mt-0.5 stroke-[2.5]" />
              <div>
                <p className="text-xs font-black text-teal-800 uppercase tracking-wide">
                  {t.carbonLabel}
                </p>
                <p className="text-[11px] font-bold text-slate-500 leading-normal mt-0.5">
                  {t.carbonOffset}: <span className="font-mono text-teal-600 font-extrabold">{co2Offset.toFixed(1)} kg CO₂ Saved</span>
                </p>
                <p className="text-[10px] font-bold text-teal-700/80 leading-normal mt-1 italic">
                  {t.equivalentLabel.replace('{trees}', String(equivalentTrees))}
                </p>
              </div>
            </div>
          )}

          {/* Eco Intel Advice Card */}
          <div className="p-4.5 rounded-3xl bg-slate-50 border border-slate-100/50 flex gap-3">
            <div className={`p-2 rounded-xl h-fit ${isSaving ? 'bg-emerald-100/50 text-emerald-600' : 'bg-amber-100/50 text-amber-600'}`}>
              <Lightbulb size={16} className="stroke-[2.5]" />
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider mb-0.5">
                {t.tipsTitle}
              </h4>
              <p className="text-xs font-semibold text-slate-500 leading-relaxed">
                {isSaving ? t.adviceGood : t.adviceOver}
              </p>
            </div>
          </div>

          {/* Close trigger button at bottom */}
          <div className="mt-8 flex justify-end">
            <button
              onClick={onClose}
              className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-widest px-6 py-3.5 rounded-2xl transition-all cursor-pointer select-none text-center outline-none"
            >
              {t.dismiss}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
