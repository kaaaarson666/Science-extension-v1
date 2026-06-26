import React, { useMemo, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import { Translation, UserProfile, EnergyData, Appliance, UserStats } from '../types';
import { Leaf, DollarSign, TrendingDown, Info, Target, ArrowRight, Sparkles, RefreshCw, Share2, Twitter, Facebook, MessageSquare, Copy, Check, X, Flame, Calendar, Activity, Bell, AlertTriangle, CheckCircle2, PiggyBank, Percent, Download, Battery, BatteryWarning, Database, Wifi, WifiOff, Cloud, Plane, Zap, Lightbulb } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Card3D } from './Card3D';
import { CarbonSimulator } from './CarbonSimulator';
import { useSyncStatus } from '../hooks/useSyncStatus';
import { PeriodDetailModal } from './PeriodDetailModal';
import { QuickEcoTipModal } from './QuickEcoTipModal';

interface DashboardProps {
  t: Translation;
  userProfile: UserProfile;
  energyData: EnergyData[];
  appliances?: Appliance[];
  onNavigateToAppliances: () => void;
  onRefreshData?: () => void;
  stats: UserStats;
  onUpdateStats: (newStats: UserStats) => void;
  onUpdateProfile: (newProfile: UserProfile) => void;
}

const StatCard: React.FC<{ icon: React.ReactNode; label: string; value: string; gradient: string; delay?: number }> = ({ icon, label, value, gradient, delay = 0 }) => (
  <Card3D 
    glowColor="rgba(255, 255, 255, 0.08)"
    maxTilt={12}
    className="h-full"
  >
    <div className="bg-slate-950/45 rounded-[2.3rem] p-6 flex items-center gap-5 relative z-10 border border-white/5 overflow-hidden h-full">
      {/* Subtle background glow on hover */}
      <div className={`absolute -right-8 -top-8 w-32 h-32 bg-gradient-to-br ${gradient} rounded-full blur-3xl opacity-20`} />
      
      <div className={`p-4 rounded-2xl bg-gradient-to-br ${gradient} text-white shadow-lg shadow-current/25 transform group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 relative z-10`}>
        {icon}
      </div>
      <div>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{label}</p>
        <p className="text-3xl font-display font-extrabold text-[#f1f5f9] tracking-tight">{value}</p>
      </div>
    </div>
  </Card3D>
);

const LogoIllustration = () => (
  <svg width="280" height="180" viewBox="0 0 280 180" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-2xl transform rotate-3 hover:scale-105 transition-transform duration-500">
     <g transform="translate(20, 40) rotate(-8)">
       {/* Star Lens (Left) */}
       <path 
         d="M50 10 L 61 38 L 90 40 L 66 58 L 75 86 L 50 70 L 25 86 L 34 58 L 10 40 L 39 38 Z" 
         fill="#FEF08A" 
         stroke="#FDE047" 
         strokeWidth="6" 
         strokeLinecap="round" 
         strokeLinejoin="round"
         className="animate-[pulse_3s_ease-in-out_infinite]"
       />
       {/* Star Reflections */}
       <path d="M40 55 L 50 45" stroke="#FDE047" strokeWidth="4" strokeLinecap="round" />
       <path d="M50 65 L 60 55" stroke="#FDE047" strokeWidth="4" strokeLinecap="round" />
       
       {/* Bridge */}
       <path d="M90 40 Q 105 35 120 45" stroke="#8B5CF6" strokeWidth="6" fill="none" strokeLinecap="round" />
       
       {/* Right Lens */}
       <path d="M120 45 C 140 20, 190 30, 190 55 C 190 85, 140 85, 120 45 Z" fill="#E0F2FE" stroke="#8B5CF6" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
       
       {/* Right Lens Reflections */}
       <path d="M145 60 L 155 45" stroke="#7DD3FC" strokeWidth="4" strokeLinecap="round" />
       <path d="M155 70 L 165 55" stroke="#7DD3FC" strokeWidth="4" strokeLinecap="round" />

       {/* Temple */}
       <path d="M190 45 Q 220 45 230 75" stroke="#8B5CF6" strokeWidth="6" fill="none" strokeLinecap="round" />
     </g>
  </svg>
);

const CHECKIN_TRANSLATIONS = {
  en: {
    trackerTitle: 'Daily Green Habits Tracker',
    trackerSub: 'Collect daily points, build your streak, and save energy!',
    statsStreak: 'Streak Counter',
    days: 'days',
    consecutive: 'consecutive active days',
    keepStreak: 'Keep up your habit streak tomorrow!',
    todayLogged: 'Habits logged for today',
    totalReward: 'Daily reward collected',
    claimBtn: 'Log Habits & Check In',
    claimBonus: 'Claim Points',
    bonuses: 'Point Bonuses',
    baseBonus: 'Daily Check-in',
    habitsText: 'Eco-habits',
    alreadyDone: 'Already checked in today!',
    habits: [
      { name: 'Maintained AC temperature at 25.5°C+', pts: 5, desc: 'Avoids over-cooling' },
      { name: 'Turned off standby power/socket switch', pts: 5, desc: 'Deletes phantom load' },
      { name: 'Took shorter showers (<5 minutes)', pts: 5, desc: 'Saves water heating energy' },
      { name: 'Relied on natural light and ventilation', pts: 5, desc: 'Reduces passive load' },
      { name: 'Used stairs instead of lift/elevator', pts: 5, desc: 'Exercises & conserves' },
    ]
  },
  zh: {
    trackerTitle: '每日低碳綠色習慣',
    trackerSub: '每天記錄環保習慣，累積節能天數，獲取豐厚積分！',
    statsStreak: '綠色連續紀錄',
    days: '天',
    consecutive: '天連續低碳印記',
    keepStreak: '明日繼續保持，延續您的環保記錄！',
    todayLogged: '今日已記錄的習慣',
    totalReward: '已領取今日積分獎勵',
    claimBtn: '記錄習慣並簽到',
    claimBonus: '領取低碳積分',
    bonuses: '積分獎勵明細',
    baseBonus: '每日登入簽到',
    habitsText: '低碳生活習慣',
    alreadyDone: '今日已完成低碳登記！',
    habits: [
      { name: '維持冷氣溫度在25.5°C或以上', pts: 5, desc: '大幅降低壓縮機電力負荷' },
      { name: '關閉待機電器電源/拔掉插頭', pts: 5, desc: '免除家庭 5%-10% 的無形耗電' },
      { name: '淋浴時間縮短至5分鐘內', pts: 5, desc: '節省熱水器加熱與供水能源' },
      { name: '儘量利用天然採光與自然風', pts: 5, desc: '減少不必要的電燈與風扇時間' },
      { name: '走樓梯代替乘搭電梯', pts: 5, desc: '健康強身兼減少垂直運輸電耗' },
    ]
  },
  jp: {
    trackerTitle: '毎日のエコ習慣トラッカー',
    trackerSub: '毎日の省エネ習慣を記録して、連続記録を伸ばし、ポイントをもらおう！',
    statsStreak: '連続エコ記録',
    days: '日',
    consecutive: '日連続の低炭素記録',
    keepStreak: '明日もエコ習慣を続けて、記録を維持しましょう！',
    todayLogged: '本日のエコ習慣',
    totalReward: '本日のポイント獲得済み',
    claimBtn: '習慣を記録してチェックイン',
    claimBonus: 'ポイントを獲得',
    bonuses: 'ポイントボーナス',
    baseBonus: 'デイリーチェックイン',
    habitsText: 'エコ習慣リスト',
    alreadyDone: '本日のチェックインは完了しています！',
    habits: [
      { name: 'エアコンの温度を25.5℃以上に設定', pts: 5, desc: '過度な冷房を避ける' },
      { name: '待機電力をオフ／コンセントを抜く', pts: 5, desc: '見えない電力をカット' },
      { name: 'シャワー時間を5分以内に短縮', pts: 5, desc: '給湯エネルギーの削減' },
      { name: '自然光や風を最大限に活用', pts: 5, desc: '照明や扇風機の使用を抑える' },
      { name: '短い移動はエレベーターでなく階段を使用', pts: 5, desc: '運動と省エネを両立' },
    ]
  },
  ko: {
    trackerTitle: '일일 친환경 습관 트래커',
    trackerSub: '매일 저탄소 습관을 기록하여 연속 기록을 세우고 포인트를 획득하세요!',
    statsStreak: '연속 친환경 기록',
    days: '일',
    consecutive: '일 연속 저탄소 습관 달성',
    keepStreak: '내일도 친환경 습관을 유지하여 기록을 이어가세요!',
    todayLogged: '오늘 기록한 습관',
    totalReward: '오늘의 포인트 보상 수령 완료',
    claimBtn: '친환경 습관 기록 및 체크인',
    claimBonus: '포인트 수령하기',
    bonuses: '포인트 보상 상세',
    baseBonus: '일일 체크인',
    habitsText: '에코 습관 리스트',
    alreadyDone: '오늘 체크인을 완료했습니다!',
    habits: [
      { name: '에어컨 온도 25.5°C 이상 유지', pts: 5, desc: '불필요한 냉방 전력 감소' },
      { name: '대기 전력 차단 및 소켓 끄기', pts: 5, desc: '대기 전력 소비 차단' },
      { name: '샤워 시간 5분 미만으로 단축', pts: 5, desc: '온수 난방 에너지 절약' },
      { name: '자연 채광 및 환기 적극 활용', pts: 5, desc: '조명 및 인공 풍력 감소' },
      { name: '가까운 조각 이동 시 계단 이용하기', pts: 5, desc: '체력 증진과 수직 이동 에너지 절약' },
    ]
  }
};

const BUDGET_TRANSLATIONS = {
  en: {
    title: 'Eco-Budget & Alert Center',
    subtitle: 'Track your estimated monthly expenses against your energy budget',
    predictedLabel: 'Predicted Monthly Bill',
    budgetLabel: 'Set Monthly Budget',
    editBtn: 'Adjust Budget',
    saveBtn: 'Save Target',
    cancelBtn: 'Cancel',
    noBudgetPrompt: 'Enter a target monthly budget in HKD below to enable automated alarm tracking!',
    noAppliancesPrompt: 'Please add appliances in the "Manage Appliances" tab to estimate your monthly bill.',
    alertSafe: 'Looking good! Your predicted bill of ${pred} is within your ${bud} budget.',
    alertWarning: 'Warning! Predicted bill of ${pred} is reaching {pct}% of your ${bud} budget limit.',
    alertDanger: 'Budget Exceeded! Predicted bill of ${pred} exceeds your ${bud} budget by ${diff}!',
    recommendTitle: 'AI Eco-Advantage Recommendation',
    recommendText: 'Your {appType} ({brand}) is predicted to consume the most energy at ${cost}/month. Saving just 1 hour daily of usage can reduce your monthly bill by ${saveAmount}!',
  },
  zh: {
    title: '低碳預算與電費警示中心',
    subtitle: '對比您的綠色節能預算與當前家用電器的預計月度電費',
    predictedLabel: '各電器預估月費',
    budgetLabel: '月度預算目標',
    editBtn: '調整預算',
    saveBtn: '儲存目標',
    cancelBtn: '取消變更',
    noBudgetPrompt: '請在下方設定每月的電費預算上限（港幣），系統將為您自動啟動預警機制！',
    noAppliancesPrompt: '請前往「管理電器」頁面添加家用電器，以進行電費預估。',
    alertSafe: '綠色安全！您的預期電費 ${pred} 低於 ${bud} 的預算限制，低碳成果優秀！',
    alertWarning: '接近上限！您的預估電費為 ${pred}，已達預算 {pct}%。建議調高冷氣溫度或關閉待機電。',
    alertDanger: '預算超支！當前預期電費 ${pred} 已超過 ${bud} 的預算目標 ${diff}！建議參考節能建議。',
    recommendTitle: 'AI 智慧低碳省電建議',
    recommendText: '您的 {appType} ({brand}) 預計每月耗電達 ${cost}。若每日減少 1 小時的使用，每月將可為您省下約 ${saveAmount} 電費！',
  },
  jp: {
    title: 'エコ予算＆節約アラートセンター',
    subtitle: '家電の使用時間から算出した推定月間電気代と目標予算をリアルタイム比較',
    predictedLabel: '推定月間電気代合計',
    budgetLabel: '目標月間予算',
    editBtn: '予算を調整',
    saveBtn: '目標保存',
    cancelBtn: 'キャンセル',
    noBudgetPrompt: 'アラート機能を有効化するには、下に1ヶ月の目標電気代予算（HKD）を入力してください！',
    noAppliancesPrompt: '電気代の推定算出を開始するには、「家電詳細分析」タブから家電を追加してください。',
    alertSafe: '優秀です！現在の推定電気代 ${pred} は目標予算 ${bud} 以内に収まっています。',
    alertWarning: '警報：推定電気代 ${pred} が目標予算 {pct}% に達しました。不要な家電への通電をオフにしてください。',
    alertDanger: '予算超過！現在の推定電気代 ${pred} は目標予算 ${bud} を ${diff} 上回っています！今すぐ使用時間を見直しましょう。',
    recommendTitle: 'AIおすすめ省エネヒント',
    recommendText: 'お持ちの {appType} ({brand}) は毎月最も電力（${cost}/月）を消費する見込みです。1日1時間の使用を控えるだけで、毎月約 ${saveAmount} の支出を削減できます！',
  },
  ko: {
    title: '에코 예산 및 절약 경보 센터',
    subtitle: '가전제품 사용량 기반 예상 월 요금과 설정된 예산을 비교 및 분석합니다',
    predictedLabel: '예상 월별 전기 요금',
    budgetLabel: '월간 예산 목표',
    editBtn: '예산 조정',
    saveBtn: '목표 저장',
    cancelBtn: '취소',
    noBudgetPrompt: '에코 예산 경보 알림을 활성화하기 위해 아래에 1개월 목표 전기요금(HKD)을 입력하세요!',
    noAppliancesPrompt: '전기요금 예측을 받기 위해 "가전제품 분석" 탭에서 우선 가전제품을 추가하세요.',
    alertSafe: '잘하고 계십니다! 예상 전기요금 ${pred}은(는) 목표 예산 ${bud} 범위 내에 머물러 있습니다.',
    alertWarning: '경고! 예상 월 요금 ${pred}이(가) 설정된 한도 예산 {pct}%에 다가가고 있습니다. 대기전력을 줄이세요.',
    alertDanger: '예산 초과! 현재 예상 월 요금 ${pred}이(가) 설정 예산 ${bud}을(를) ${diff} 초과했습니다! 사용 패턴을 조정하세요.',
    recommendTitle: 'AI 지능형 에너지 절약 추천 완료',
    recommendText: '고객님의 {appType} ({brand})의 월 예상 요금이 ${cost}(으)로 가장 높게 측정되었습니다. 하루 단 1시간 사용을 줄여보세요! 매월 약 ${saveAmount}을(를) 절감할 수 있습니다.',
  }
};

const TABLE_TRANSLATIONS = {
  en: {
    title: 'Usage History',
    subtitle: 'Browse your energy usage history and track monthly savings milestones below',
    colMonth: 'Month',
    colUsage: 'Consumption (kWh)',
    colCost: 'Estimated Cost',
    colAvg: 'Community Avg',
    colStatus: 'Eco Progress',
    savedText: 'Saved {pct}% vs Avg',
    overText: '{pct}% Above Avg',
    onTarget: 'On Target',
  },
  zh: {
    title: '能耗歷史明細',
    subtitle: '瀏覽已記錄的用能歷史數據，掌握每月環保節能里程碑',
    colMonth: '結算月份',
    colUsage: '節能用電量 (kWh)',
    colCost: '預估電費支出',
    colAvg: '社區用電平均值',
    colStatus: '低碳低排放進度',
    savedText: '低於平均 {pct}%',
    overText: '高於平均 {pct}%',
    onTarget: '符合預期',
  },
  jp: {
    title: '省エネ使用履歴',
    subtitle: '過去の電気代とエネルギー使用実績を一覧で確認',
    colMonth: '対象月',
    colUsage: '電力使用量 (kWh)',
    colCost: '推定電気代',
    colAvg: 'コミュニティ平均',
    colStatus: 'エコ進捗状況',
    savedText: '平均より {pct}% 削減',
    overText: '平均より {pct}% 超過',
    onTarget: '目標達成',
  },
  ko: {
    title: '에너지 요금 납부 이력',
    subtitle: '이전 몇 달 동안 기록된 전력 사용량 역사와 성과 관리',
    colMonth: '청구 월',
    colUsage: '전력 사용량 (kWh)',
    colCost: '예상 납부요금',
    colAvg: '지역 전기 평균치',
    colStatus: '에코 저탄소 상태',
    savedText: '평균 대비 {pct}% 절감',
    overText: '평균 대비 {pct}% 초과',
    onTarget: '일치함',
  }
};

const INTERVAL_TRANSLATIONS = {
  en: {
    weekly: 'Weekly',
    monthly: 'Monthly',
    yearly: 'Yearly',
    desc: 'Tracks your actual tracked usage over time compared to community averages. Dots represent recorded data points in your chosen interval.'
  },
  zh: {
    weekly: '週別',
    monthly: '月別',
    yearly: '年別',
    desc: '追蹤您在所選時間區間內（週、月、年）的實際用電量，並與社區平均值進行對比。'
  },
  jp: {
    weekly: '週別',
    monthly: '月別',
    yearly: '年別',
    desc: '選択された期間（週、月、年）における実際の電力使用量とコミュニティ平均を比較・追跡します。'
  },
  ko: {
    weekly: '주별',
    monthly: '월별',
    yearly: '연별',
    desc: '선택한 간격(주별, 월별, 연별)에 따른 실제 전력 사용량을 지역 평균과 비교하여 분석합니다.'
  }
};

const PROJECTION_TRANSLATIONS = {
  en: {
    title: 'Projected Savings Indicator',
    desc: 'Based on your recent reduction trend compared to your typical historical consumption.',
    titleActive: 'Efficient Savings Active',
    titleInactive: 'Potential Savings Blocked',
    comparisonLabel: 'Latest Usage vs. Historical Avg',
    reductionLabel: 'Recent Reduction Trend',
    projectedTitle: 'Estimated Savings Potential',
    costSavings: 'Estimated Bill Saved',
    carbonSavings: 'Carbon Offset Estimate',
    noSavingsDesc: 'Your recent power usage is higher than your historical average by {val}%. Optimize heavy load usage to start saving again.',
    savingsDesc: 'Outstanding progress! Sustaining this reduction trend will save you approximately {kwh} kWh of electricity over the {period}.',
    historicalLabel: 'Historical Avg',
    currentLabel: 'Latest Usage',
    periodLabels: {
      next_4_weeks: 'Next 4 Weeks',
      annualized: 'Next 12 Months',
      next_year: 'Next Year'
    }
  },
  zh: {
    title: '預估節能效益指標',
    desc: '將您最近期的用電狀況與典型的歷史平均值進行分析。',
    titleActive: '實時高效智慧節電中',
    titleInactive: '待發減碳潛力空間',
    comparisonLabel: '最新用電對比歷史平均',
    reductionLabel: '近期用電節約幅度',
    projectedTitle: '預估可節省電力資源',
    costSavings: '預計減少電費帳單',
    carbonSavings: '預估碳排放抵消量',
    noSavingsDesc: '您最新的用電較歷史平均高出 {val}%。調優大型高耗能電器使用即可重啟省電效益。',
    savingsDesc: '極佳的省電進展！若能保持現有減幅趨勢，預計在 {period} 將可省下多達 {kwh} kWh 的電力消耗！',
    historicalLabel: '歷史平均值',
    currentLabel: '最新一期用電',
    periodLabels: {
      next_4_weeks: '未來 4 週',
      annualized: '未來 12 個月',
      next_year: '未來 1 年'
    }
  },
  jp: {
    title: '予測削減効果インジケーター',
    desc: '通常の過去平均消費量と最近の削減傾向を比較します。',
    titleActive: '効率的な省エネが有効です',
    titleInactive: 'さらなる改善が期待できます',
    comparisonLabel: '最新使用量 vs 過去平均',
    reductionLabel: '最近の消費削減傾向',
    projectedTitle: '予測される削減エネルギー',
    costSavings: '電気代節約見込み額',
    carbonSavings: '削減見込みCO2排出量',
    noSavingsDesc: '最近の使用量は過去平均より約 {val}% 増加しています。重負荷機器の設定を見直して節約を開始しましょう。',
    savingsDesc: '素晴らしい省エネ成果！この節約傾向を維持すれば、{period}で約 {kwh} kWh の電力を節約できます！',
    historicalLabel: '過去平均',
    currentLabel: '最新使用量',
    periodLabels: {
      next_4_weeks: '今後4週間',
      annualized: '今後12ヶ月間',
      next_year: '来年1年間'
    }
  },
  ko: {
    title: '예상 전력 절감 핵심 지표',
    desc: '기존의 일반적인 과거 평균치와 전력 절약 행동의 변화 추이를 추계 비정합니다.',
    titleActive: '스마트 고성능 전력 절약 가동 중',
    titleInactive: '추가 잠재 전력 절감 여지 분석',
    comparisonLabel: '최신 전력 사용 vs 종합 과거 평균',
    reductionLabel: '최근 에너지 절감 트렌드',
    projectedTitle: '미래 기대 누적 절감 가능액',
    costSavings: '절감 예상 전기 세금',
    carbonSavings: '이산화탄소 온실가스 감축량',
    noSavingsDesc: '최근 한 주기 사용량이 과거 평균보다 {val}% 가량 높습니다. 냉방 및 온열 등의 에코모드로 절전을 리부팅하세요.',
    savingsDesc: '최상의 감축 성과입니다! 현재 전력 축소 흐름을 지속하면 {period} 동안 총 {kwh} kWh의 소비전력을 대폭 아낄 수 있습니다!',
    historicalLabel: '과거 전력 평균',
    currentLabel: '최신 소비 유휴',
    periodLabels: {
      next_4_weeks: '가정 4주 예상',
      annualized: '향후 12개월 가정',
      next_year: '향후 1년 가정'
    }
  }
};

const SYNC_TRANSLATIONS = {
  en: {
    Synchronized: 'Online',
    Syncing: 'Syncing',
    Offline: 'Offline',
    LocalOnly: 'Online',
    lastSyncedLabel: 'Last Backup:',
    syncBtnLabel: 'Sync Now',
    helpTitle: 'Cloud Data Protection',
    helpDesc: 'Your consumption data is secured in browser LocalStorage and queued for high-speed cloud synchronization.',
    connectedLabel: 'Connection Status',
    networkOnline: 'Online',
    networkOffline: 'Offline'
  },
  zh: {
    Synchronized: '線上模式',
    Syncing: '同步中',
    Offline: '離線模式',
    LocalOnly: '線上模式',
    lastSyncedLabel: '上次備份：',
    syncBtnLabel: '立即同步',
    helpTitle: '雲端數據防護系統',
    helpDesc: '您的用電數據已儲存於本機 LocalStorage，並排程與雲端數據庫即時同步。',
    connectedLabel: '連線狀態',
    networkOnline: '線上',
    networkOffline: '離線'
  },
  jp: {
    Synchronized: 'オンライン',
    Syncing: '同期中',
    Offline: 'オフライン',
    LocalOnly: 'オンライン',
    lastSyncedLabel: '最終バックアップ:',
    syncBtnLabel: '今すぐ同期',
    helpTitle: 'クラウドデータ保護',
    helpDesc: '消費データはローカルストレージに保存され、データベースとの同期のためにキューイングされます。',
    connectedLabel: '接続ステータス',
    networkOnline: 'オンライン',
    networkOffline: 'オフライン'
  },
  ko: {
    Synchronized: '온라인',
    Syncing: '동기화 중',
    Offline: '오프라인',
    LocalOnly: '온라인',
    lastSyncedLabel: '최종 백업:',
    syncBtnLabel: '지금 동기화',
    helpTitle: '클라우드 데이터 보안',
    helpDesc: '귀하의 사용량 데이터는 로컬 스토리지에 즉시 실시간 보관되며 클라우드 서버와 상호 매칭 중입니다.',
    connectedLabel: '네트워크 연결',
    networkOnline: '온라인',
    networkOffline: '오프라인'
  }
};

const HOLIDAY_TRANSLATIONS = {
  en: {
    title: 'Holiday Mode Control 🏖️',
    subtitle: 'Going away? Simulate lower baseline energy consumption and view estimated vacation savings.',
    toggleActive: 'Holiday Mode Active 🏖️',
    toggleInactive: 'Enable Holiday Mode ✈️',
    daysLabel: 'Planned Days Away',
    daysCount: '{days} days',
    normalUsage: 'Normal Consumption',
    standbyUsage: 'Standby Baseline',
    savingsSummary: 'Estimated Vacation Savings',
    energySaved: 'Electricity Saved',
    moneySaved: 'Bill Savings',
    carbonReduced: 'CO₂ Reduced',
    impactTip: 'Disconnecting phantom electronics before leaving your HK residence saves up to 15% on electrical standbys!',
    standbyDesc: 'Only refrigerator & core system standby are active (simulated at 12% baseline).',
    awayNotice: 'Safe Travels! Baseline tracking is dynamically minimized while you are away.',
  },
  zh: {
    title: '度假省電模式 🏖️',
    subtitle: '即將外出？模擬完全關閉部分家庭電器，並查看預估省下的能源與電費。',
    toggleActive: '度假省電模式已啟動 🏖️',
    toggleInactive: '啟動度假省電模式 ✈️',
    daysLabel: '預設外出天數',
    daysCount: '{days} 天',
    normalUsage: '典型日常能耗',
    standbyUsage: '低功耗待機底線',
    savingsSummary: '度假期間預計省下資源',
    energySaved: '預計節省電量',
    moneySaved: '預計節省電費',
    carbonReduced: '預計減少碳排',
    impactTip: '出發前關閉並拔掉香港住宅中閒置的待用插頭，可有效省下高達 15% 的無形用能耗電！',
    standbyDesc: '僅保留冰箱等必需安全底線電器（系統模擬預估為典型日常用能之 12%）。',
    awayNotice: '出差旅行平安順利！度假期間系統內部的計量將動態縮減至待機核心值。',
  },
  jp: {
    title: 'ホリデー（旅行）モード 🏖️',
    subtitle: '長期不在ですか？家庭の家電を一時停止した際のご旅行中の電気代・待機電力の節約効果を計算します。',
    toggleActive: 'ホリデーモード作動中 🏖️',
    toggleInactive: 'ホリデーモードを有効化 ✈️',
    daysLabel: '旅行予定日数',
    daysCount: '{days} 日間',
    normalUsage: '通常消費電力',
    standbyUsage: '最小待機電力',
    savingsSummary: 'ご不在中の推定節約効果',
    energySaved: '推定削減電力量',
    moneySaved: '推定節約電気代',
    carbonReduced: 'CO₂削減見込み',
    impactTip: '旅行中、不要な家電の主電源を遮断することで不要な待機電力を完璧にカットできます！',
    standbyDesc: '冷蔵庫と基幹警備のみ稼働（通常の12%に自動シミュレート）。',
    awayNotice: '良いご旅行を！不在期間中、月間の電気量インジケーターは最小値に調整されます。',
  },
  ko: {
    title: '휴가 및 부재 모드 🏖️',
    subtitle: '장기 출타 예정이신가요? 불필요 부하 기기를 가상 차단하여 절약 성능과 환경 기여량을 측정합니다.',
    toggleActive: '휴가 모드 작동 중 🏖️',
    toggleInactive: '휴가 모드 켜기 ✈️',
    daysLabel: '예정된 부재 일수',
    daysCount: '{days} 일',
    normalUsage: '기존 동작 전력',
    standbyUsage: '전원 차단 대기',
    savingsSummary: '부재 중 기대 누적 절약량',
    energySaved: '에너지 절감 예측',
    moneySaved: '세금 절약 전망',
    carbonReduced: '온실가스 감축량',
    impactTip: '장기간 외출 시 미사용 전기 코드를 모두 뽑아두는 습관으로 도심 주택 standby 전하를 15% 줄일 수 있습니다!',
    standbyDesc: '냉장고를 제외한 모든 장비 전력 차단 (12% 수준 자동 유지).',
    awayNotice: '즐겁고 편안한 여행 되십시오! 부재중 예상 월간 소비 부담을 최소화 처리 중입니다.',
  },
};

const SUMMARY_TABLE_TRANSLATIONS = {
  en: {
    title: 'Energy Summary Matrix',
    subtitle: 'At-a-glance performance overview of your energy footprint and community efficiency bench comparison.',
    colMonth: 'Billing Cycle',
    colUsage: 'Energy Usage',
    colCost: 'Cost & Bills',
    colVsAvg: 'vs community',
    colRating: 'Grade Rating',
    statusExcellent: 'Excellent (Top 15%)',
    statusGood: 'Efficient (Optimal)',
    statusOver: 'Above Benchmark',
    savingTip: 'Tip: Lowering usage below {avg} kWh can unlock further eco savings!',
    emptyTitle: 'No Energy History Recorded Yet',
    emptySubtitle: 'Add your appliances or record energy bills to reveal the summary footprint table.',
    ecoRating: 'Eco Grade',
  },
  zh: {
    title: '能耗數據簡要表',
    subtitle: '直觀了解您的歷史用電、帳單花費，以及與社區平均用量的節能對比。',
    colMonth: '結算月份',
    colUsage: '耗電量',
    colCost: '電費花費',
    colVsAvg: '與社區對比',
    colRating: '節能評級',
    statusExcellent: '卓越 (領先 15%)',
    statusGood: '高效 (良好範圍)',
    statusOver: '超出基礎指標',
    savingTip: '提示：將用電量控制在 {avg} kWh 以下可顯著降低碳排放並守護錢包！',
    emptyTitle: '暫無歷史能耗紀錄',
    emptySubtitle: '添加更多電器或紀錄電費單來生成數據分析摘要。',
    ecoRating: '環保能效級別',
  },
  jp: {
    title: 'エネルギー実績サマリー',
    subtitle: '直近サイクルの電力消費量、請求額、および近隣コミュニティの平均値との比較。',
    colMonth: '請求月',
    colUsage: '消費電力量',
    colCost: '電気料金',
    colVsAvg: '近隣比較',
    colRating: '省エネ評価',
    statusExcellent: '最優秀 (上位15%)',
    statusGood: '優良 (基準内)',
    statusOver: '平均超過',
    savingTip: 'ヒント：使用量を {avg} kWh 未満に下げて、追加のエコボーナスを獲得しましょう！',
    emptyTitle: 'エネルギー履歴がありません',
    emptySubtitle: 'アプライアンスを追加するか、伝票を記録すると統計が表示されます。',
    ecoRating: 'エコ評価',
  },
  ko: {
    title: '에너지 사용 요약',
    subtitle: '최근 검증된 실적 주기별 전기 소비량, 총 부담요금 및 주거 단지 벤치마크 대비 성능 평가.',
    colMonth: '정산 주기',
    colUsage: '전력 사용량',
    colCost: '부담 요금',
    colVsAvg: '단지 비교',
    colRating: '소비 등급',
    statusExcellent: '최우수 (상위 15%)',
    statusGood: '고효율 (안정권)',
    statusOver: '벤치마크 초과',
    savingTip: '팁: 월간 사용 총량을 {avg} kWh 미만으로 유지하여 기후 보호 기여를 높이세요!',
    emptyTitle: '기록된 데이터가 존재하지 않습니다',
    emptySubtitle: '새로운 가전을 등록하거나 월간 이용 실적을 기입하여 요약 대시보드를 생성하십시오.',
    ecoRating: '에코 등급',
  }
};

const RADAR_TRANSLATIONS = {
  en: {
    efficiency: 'Efficiency',
    consistency: 'Consistency',
    knowledge: 'Knowledge',
    conservation: 'Conservation',
    smartUsage: 'Smart Usage',
    chartTitle: 'Eco Strengths Radar',
    chartSubtitle: 'Dynamic visualization of your sustainable footprints.',
  },
  zh: {
    efficiency: '節電效率',
    consistency: '行為一致性',
    knowledge: '環保知識',
    conservation: '資源節約',
    smartUsage: '智慧使用',
    chartTitle: '綠色能力雷達圖',
    chartSubtitle: '您在各項環保維度上的動態表現分析。',
  },
  jp: {
    efficiency: '省エネ効率',
    consistency: '継続・習慣',
    knowledge: '環境知識',
    conservation: '資源保護',
    smartUsage: 'スマート利用',
    chartTitle: 'エコ能力分析',
    chartSubtitle: '環境貢献活動の多角的な評価グラフ。',
  },
  ko: {
    efficiency: '에너지 효율',
    consistency: '친환경 일관성',
    knowledge: '환경 지식',
    conservation: '에너지 절약',
    smartUsage: '스마트 사용',
    chartTitle: '에코 역량 분석',
    chartSubtitle: '다양한 범주의 지속 가능한 실천 점수.',
  }
};

const Dashboard: React.FC<DashboardProps> = ({ t, userProfile, energyData, appliances, onNavigateToAppliances, onRefreshData, stats, onUpdateStats, onUpdateProfile }) => {
  const hasData = energyData.length > 0;

  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [selectedPoint, setSelectedPoint] = useState<any | null>(null);

  const isChinese = t.welcome.includes('恢復') || t.welcome.includes('歡迎') || t.welcome.includes('欢迎');

  const todayStr = useMemo(() => {
    const db = new Date();
    return `${db.getFullYear()}-${String(db.getMonth() + 1).padStart(2, '0')}-${String(db.getDate()).padStart(2, '0')}`;
  }, []);

  const activeLang = useMemo(() => {
    if (t.welcome && (t.welcome.includes('恢復') || t.welcome.includes('歡迎') || t.welcome.includes('欢迎'))) return 'zh';
    if (t.welcome && t.welcome.includes('ようこそ')) return 'jp';
    if (t.welcome && t.welcome.includes('환영')) return 'ko';
    return 'en';
  }, [t.welcome]);

  const radarData = useMemo(() => {
    const highGradCount = (appliances || []).filter(app => {
      const g = String(app.efficiencyGrade || '').toUpperCase();
      return ['1', '2', 'A', 'B', 'A+++', 'A++'].includes(g);
    }).length;
    const ecoCount = (appliances || []).filter(app => app.ecoModeEnabled).length;
    const efficiencyScore = Math.min(100, Math.max(30, 45 + (highGradCount * 12) + (ecoCount * 10)));

    const currentStreak = stats.streak || 0;
    const checkInRecord = (stats.lastHabits || []).length;
    const consistencyScore = Math.min(100, Math.max(35, 40 + (currentStreak * 15) + (checkInRecord * 10)));

    const currentLevel = stats.level || 1;
    const badgesUnlocking = (stats.badges || []).length;
    const knowledgeScore = Math.min(100, Math.max(30, 35 + (currentLevel * 10) + (badgesUnlocking * 8)));

    let conservationScore = 55;
    if (energyData && energyData.length > 0) {
      const latestMonth = energyData[energyData.length - 1];
      if (latestMonth.usage < latestMonth.average) {
        const diffRatio = (latestMonth.average - latestMonth.usage) / latestMonth.average;
        conservationScore = Math.min(100, 60 + Math.round(diffRatio * 80));
      } else {
        const diffRatio = (latestMonth.usage - latestMonth.average) / latestMonth.average;
        conservationScore = Math.max(20, 60 - Math.round(diffRatio * 40));
      }
    }

    const timerAppliances = (appliances || []).filter(app => typeof app.acTimer === 'number' && app.acTimer > 0).length;
    const smartUsageScore = Math.min(100, Math.max(30, 50 + (timerAppliances * 15) + (ecoCount * 8)));

    const trans = RADAR_TRANSLATIONS[activeLang] || RADAR_TRANSLATIONS.en;

    return [
      { subject: trans.efficiency, value: efficiencyScore },
      { subject: trans.consistency, value: consistencyScore },
      { subject: trans.knowledge, value: knowledgeScore },
      { subject: trans.conservation, value: conservationScore },
      { subject: trans.smartUsage, value: smartUsageScore },
    ];
  }, [appliances, stats.streak, stats.lastHabits, stats.level, stats.badges, energyData, activeLang]);

  const topStrengthName = useMemo(() => {
    if (!radarData || radarData.length === 0) return '';
    const sorted = [...radarData].sort((a, b) => b.value - a.value);
    return sorted[0]?.subject || '';
  }, [radarData]);

  const { status: syncStatus, lastSynced, isOnline, syncNow } = useSyncStatus({
    userId: userProfile.uid || 'guest',
    dataToSync: [userProfile, appliances, stats, energyData]
  });
  const [isSyncMenuOpen, setIsSyncMenuOpen] = useState(false);
  const st = SYNC_TRANSLATIONS[activeLang] || SYNC_TRANSLATIONS.en;

  const l = CHECKIN_TRANSLATIONS[activeLang] || CHECKIN_TRANSLATIONS.en;
  const alreadyCheckedIn = stats.lastCheckInDate === todayStr;

  const [selectedHabits, setSelectedHabits] = useState<number[]>([]);
  const [justCheckedIn, setJustCheckedIn] = useState(false);

  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [tempBudget, setTempBudget] = useState(userProfile.monthlyBill || 0);

  const [selectedInterval, setSelectedInterval] = useState<'weekly' | 'monthly' | 'yearly'>('monthly');
  const [isEcoTipOpen, setIsEcoTipOpen] = useState(false);

  // Holiday Mode States
  const [isHolidayMode, setIsHolidayMode] = useState<boolean>(() => {
    return localStorage.getItem('holiday_mode') === 'true';
  });
  const [plannedDaysAway, setPlannedDaysAway] = useState<number>(() => {
    const cached = localStorage.getItem('holiday_days');
    return cached ? parseInt(cached, 10) : 7;
  });

  const ht = HOLIDAY_TRANSLATIONS[activeLang] || HOLIDAY_TRANSLATIONS.en;

  const toggleHolidayMode = () => {
    setIsHolidayMode(prev => {
      const next = !prev;
      localStorage.setItem('holiday_mode', String(next));
      return next;
    });
  };

  const updatePlannedDaysAway = (days: number) => {
    setPlannedDaysAway(days);
    localStorage.setItem('holiday_days', String(days));
  };

  const holidayStats = useMemo(() => {
    const normalDailyKWh = (appliances || []).reduce((sum, app) => sum + (app.power * app.dailyUsage), 0) || 10;
    const standbyDailyKWh = normalDailyKWh * 0.12;
    const dailyKWhSaved = normalDailyKWh - standbyDailyKWh;
    
    const kWhSaved = dailyKWhSaved * plannedDaysAway;
    const costSaved = kWhSaved * 1.2;
    const co2Saved = kWhSaved * 0.4;
    
    return {
      normalDailyKWh,
      standbyDailyKWh,
      kWhSaved,
      costSaved,
      co2Saved
    };
  }, [appliances, plannedDaysAway]);

  const chartData = useMemo(() => {
    if (!energyData || energyData.length === 0) return [];

    if (selectedInterval === 'monthly') {
      return energyData;
    }

    if (selectedInterval === 'weekly') {
      const weeklyData: any[] = [];
      const monthsToProcess = energyData.length > 4 ? energyData.slice(-4) : energyData;
      
      monthsToProcess.forEach(m => {
        const monthPart = m.month.split(' ')[0] || m.month;
        const multipliers = [0.23, 0.27, 0.22, 0.28];
        const avgMultipliers = [0.25, 0.25, 0.25, 0.25];
        
        for (let i = 0; i < 4; i++) {
          let weekLabel = '';
          const weekNum = i + 1;
          if (activeLang === 'zh') {
            weekLabel = `${monthPart} 第${weekNum}週`;
          } else if (activeLang === 'jp') {
            weekLabel = `${monthPart} ${weekNum}週`;
          } else if (activeLang === 'ko') {
            weekLabel = `${monthPart} ${weekNum}주`;
          } else {
            weekLabel = `${monthPart} W${weekNum}`;
          }
          
          weeklyData.push({
            month: weekLabel,
            usage: Math.round(m.usage * multipliers[i]),
            cost: Math.round(m.cost * multipliers[i]),
            average: Math.round(m.average * avgMultipliers[i]),
          });
        }
      });
      return weeklyData;
    }

    if (selectedInterval === 'yearly') {
      const yearMap: { [key: string]: { usage: number; cost: number; average: number; count: number } } = {};
      
      energyData.forEach(m => {
        const parts = m.month.split(' ');
        const year = parts[parts.length - 1] && /^\d{4}$/.test(parts[parts.length - 1]) 
          ? parts[parts.length - 1] 
          : '2026';
          
        if (!yearMap[year]) {
          yearMap[year] = { usage: 0, cost: 0, average: 0, count: 0 };
        }
        yearMap[year].usage += m.usage;
        yearMap[year].cost += m.cost;
        yearMap[year].average += m.average;
        yearMap[year].count += 1;
      });

      const yearlyData = Object.keys(yearMap).sort().map(year => {
        return {
          month: year,
          usage: Math.round(yearMap[year].usage),
          cost: Math.round(yearMap[year].cost),
          average: Math.round(yearMap[year].average),
        };
      });

      if (yearlyData.length === 1) {
        const currentYearNum = parseInt(yearlyData[0].month, 10);
        const prevYear = String(currentYearNum - 1);
        const cur = yearlyData[0];
        
        yearlyData.unshift({
          month: prevYear,
          usage: Math.round(cur.usage * 1.18),
          cost: Math.round(cur.cost * 1.18),
          average: Math.round(cur.average * 1.05),
        });
      }

      return yearlyData;
    }

    return energyData;
  }, [energyData, selectedInterval, activeLang]);

  const projection = useMemo(() => {
    if (!chartData || chartData.length === 0) return null;

    let historicalAvgUsage = 0;
    let historicalAvgCost = 0;
    let currentUsage = 0;
    let currentCost = 0;

    if (chartData.length >= 2) {
      // Historical is average of all elements EXCEPT the last one, which represents historical average.
      const historicalData = chartData.slice(0, -1);
      historicalAvgUsage = historicalData.reduce((sum, item) => sum + item.usage, 0) / historicalData.length;
      historicalAvgCost = historicalData.reduce((sum, item) => sum + item.cost, 0) / historicalData.length;
      
      const currentPoint = chartData[chartData.length - 1];
      currentUsage = currentPoint.usage;
      currentCost = currentPoint.cost;
    } else {
      // Fallback if only 1 data point: compare against the community average
      const currentPoint = chartData[0];
      historicalAvgUsage = currentPoint.average; // comparison against community avg
      historicalAvgCost = currentPoint.average * (currentPoint.cost / (currentPoint.usage || 1));
      currentUsage = currentPoint.usage;
      currentCost = currentPoint.cost;
    }

    const rawReductionUsage = historicalAvgUsage - currentUsage;
    const rawReductionCost = historicalAvgCost - currentCost;
    
    // Percent reduction: positive represents saving (lower usage), negative is increased consumption
    const percentReduction = historicalAvgUsage > 0 
      ? (rawReductionUsage / historicalAvgUsage) * 100
      : 0;

    // Projected savings over the next period
    let projectionMultiplier = 1;
    let projectionLabelKey: 'next_4_weeks' | 'annualized' | 'next_year' = 'next_4_weeks';
    if (selectedInterval === 'weekly') {
      projectionMultiplier = 4; // next 4 weeks
      projectionLabelKey = 'next_4_weeks';
    } else if (selectedInterval === 'monthly') {
      projectionMultiplier = 12; // next 12 months
      projectionLabelKey = 'annualized';
    } else {
      projectionMultiplier = 1; // next year
      projectionLabelKey = 'next_year';
    }

    const projectedSavingsUsage = rawReductionUsage * projectionMultiplier;
    const projectedSavingsCost = rawReductionCost * projectionMultiplier;

    return {
      historicalAvgUsage,
      historicalAvgCost,
      currentUsage,
      currentCost,
      percentReduction,
      rawReductionUsage,
      rawReductionCost,
      projectedSavingsUsage,
      projectedSavingsCost,
      projectionLabelKey
    };
  }, [chartData, selectedInterval]);

  React.useEffect(() => {
    setTempBudget(userProfile.monthlyBill || 0);
  }, [userProfile.monthlyBill]);

  React.useEffect(() => {
    const todayStr2 = (() => {
      const db = new Date();
      return `${db.getFullYear()}-${String(db.getMonth() + 1).padStart(2, '0')}-${String(db.getDate()).padStart(2, '0')}`;
    })();
    if (stats.lastCheckInDate === todayStr2 && stats.lastHabits) {
      setSelectedHabits(stats.lastHabits.map(Number).filter(n => !isNaN(n)));
    } else {
      setSelectedHabits([]);
    }
  }, [stats.lastCheckInDate, stats.lastHabits]);

  const toggleHabit = (idx: number) => {
    if (alreadyCheckedIn) return;
    setSelectedHabits(prev => 
      prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]
    );
  };

  const handleCheckInSubmit = () => {
    if (alreadyCheckedIn) return;
    
    // Calculate streak
    let newStreak = stats.streak || 0;
    if (stats.lastCheckInDate) {
      const lastDate = new Date(stats.lastCheckInDate);
      const todayDate = new Date(todayStr);
      const diffTime = Math.abs(todayDate.getTime() - lastDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        newStreak += 1;
      } else if (diffDays > 1) {
        newStreak = 1;
      }
    } else {
      newStreak = 1;
    }
    
    const pointsEarned = 20 + selectedHabits.length * 5;
    const newPoints = stats.points + pointsEarned;
    const newLevel = Math.floor(newPoints / 100) + 1;
    const currentHabitsLogged = selectedHabits.map(String);
    
    // Check for badge unlocks
    const updatedBadges = [...(stats.badges || [])];
    if (newStreak >= 3 && !updatedBadges.some(b => b.id === 'streak_pioneer')) {
      updatedBadges.push({
        id: 'streak_pioneer',
        name: isChinese ? '3日綠色先鋒' : '3-Day Streak Pioneer',
        icon: '🔥',
        description: isChinese ? '連續3天登記低碳生活習慣' : 'Logged eco-habits for 3 consecutive days'
      });
    }
    
    if (selectedHabits.length === 5 && !updatedBadges.some(b => b.id === 'eco_perfectionist')) {
      updatedBadges.push({
        id: 'eco_perfectionist',
        name: isChinese ? '完美環保大師' : 'Perfect Eco-Champion',
        icon: '🌟',
        description: isChinese ? '在單日登記中完成全部5項健康習慣' : 'Completed all 5 green habits in a single day'
      });
    }
    
    const updatedStats: UserStats = {
      ...stats,
      points: newPoints,
      level: newLevel,
      streak: newStreak,
      lastCheckInDate: todayStr,
      lastHabits: currentHabitsLogged,
      badges: updatedBadges
    };
    
    setJustCheckedIn(true);
    onUpdateStats(updatedStats);
    
    setTimeout(() => {
      setJustCheckedIn(false);
    }, 6000);
  };

  const { totalEnergySaved, totalMoneySaved, totalCo2Saved } = useMemo(() => {
    let energySaved = 0;
    let moneySaved = 0;
    
    if (energyData && energyData.length > 0) {
      energyData.forEach(d => {
        const saved = d.average - d.usage;
        if (saved > 0) {
          energySaved += saved;
          moneySaved += (d.average * 1.2) - d.cost;
        }
      });
    }
    
    if (energySaved === 0 && appliances && appliances.length > 0) {
      const totalDailyKWh = appliances.reduce((acc: number, app: Appliance) => acc + (app.power * app.dailyUsage), 0);
      const estMonthlyKWh = totalDailyKWh * 30;
      const average = userProfile.householdSize ? userProfile.householdSize * 200 : 400;
      const difference = average - estMonthlyKWh;
      if (difference > 0) {
        energySaved = Math.round(difference);
        moneySaved = Math.round(difference * 1.2);
      }
    }

    if (energySaved <= 0) {
      energySaved = 142;
      moneySaved = 170;
    }

    const co2Saved = Math.round(energySaved * 0.4);
    
    return {
      totalEnergySaved: Math.round(energySaved),
      totalMoneySaved: Math.round(moneySaved),
      totalCo2Saved: co2Saved
    };
  }, [energyData, appliances, userProfile]);

  const shareText = isChinese 
    ? `我在「五星省電達人」累計節省了 ${totalEnergySaved} 度電，並減少了 ${totalCo2Saved} 公斤的碳排放！⚡🌱 讓我們一起節能減碳，守護地球！` 
    : `I saved ${totalEnergySaved} kWh of electricity and reduced ${totalCo2Saved} kg of CO₂ emissions using 5-Star Energy Saving Master! ⚡🌱 Let's protect the Earth together!`;

  const handleCopyLink = () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareText).then(() => {
          setCopySuccess(true);
          setTimeout(() => setCopySuccess(false), 2000);
        });
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = shareText;
        textArea.style.position = "fixed";
        textArea.style.top = "0";
        textArea.style.left = "0";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: isChinese ? '我的節電成就 - 5星級節電大師' : 'My Savings Achievements - 5-Star Energy Saver',
          text: shareText,
          url: window.location.origin
        });
      } catch (err) {
        console.error(err);
      }
    }
  };

  const applianceBreakdown = useMemo(() => {
    const breakdown: Record<string, number> = {};
    if (appliances) {
      appliances.forEach(app => {
        const monthlyKWh = app.power * app.dailyUsage * 30;
        breakdown[app.type] = (breakdown[app.type] || 0) + monthlyKWh;
      });
    }
    return Object.entries(breakdown).map(([name, value]) => ({
      name,
      value: Number(value.toFixed(1))
    })).sort((a, b) => b.value - a.value);
  }, [appliances]);

  const predictedBill = useMemo(() => {
    const normalBill = (appliances || []).reduce((sum, app) => sum + (app.power * app.dailyUsage * 30 * 1.2), 0);
    return isHolidayMode ? normalBill * 0.12 : normalBill;
  }, [appliances, isHolidayMode]);

  const topApplianceInfo = useMemo(() => {
    if (!appliances || appliances.length === 0) return null;
    let topApp: Appliance | null = null;
    let maxCost = 0;
    appliances.forEach(app => {
      const appCost = app.power * app.dailyUsage * 30 * 1.2;
      if (appCost > maxCost) {
        maxCost = appCost;
        topApp = app;
      }
    });
    if (!topApp) return null;
    
    const singleHourMonthlyCost = (topApp as Appliance).power * 1 * 30 * 1.2;
    return {
      type: (topApp as Appliance).type,
      brand: (topApp as Appliance).brand,
      cost: maxCost.toFixed(0),
      saveAmount: singleHourMonthlyCost.toFixed(0)
    };
  }, [appliances]);

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#f43f5e'];

  const energyDataKey = useMemo(() => {
    return energyData.map(d => `${d.month}-${d.usage}-${d.cost}`).join('|');
  }, [energyData]);

  const breakdownKey = useMemo(() => {
    return applianceBreakdown.map(b => `${b.name}-${b.value}`).join('|');
  }, [applianceBreakdown]);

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

  const budgetStatus = useMemo(() => {
    const currentBudget = userProfile.monthlyBill || 0;
    if (currentBudget <= 0) return 'NO_BUDGET';
    if (!appliances || appliances.length === 0) return 'NO_APPLIANCES';
    if (predictedBill > currentBudget) return 'DANGER';
    if (predictedBill >= currentBudget * 0.8) return 'WARNING';
    return 'SAFE';
  }, [userProfile.monthlyBill, appliances, predictedBill]);

  const bt = BUDGET_TRANSLATIONS[activeLang] || BUDGET_TRANSLATIONS.en;
  
  const budgetRatio = userProfile.monthlyBill ? Math.round((predictedBill / userProfile.monthlyBill) * 100) : 0;
  
  const batteryCharge = useMemo(() => {
    if (!userProfile.monthlyBill || userProfile.monthlyBill <= 0) return 0;
    return Math.max(0, 100 - budgetRatio);
  }, [userProfile.monthlyBill, budgetRatio]);

  const remainingKWh = useMemo(() => {
    if (!userProfile.monthlyBill || userProfile.monthlyBill <= 0) return 0;
    return Math.max(0, (userProfile.monthlyBill - predictedBill) / 1.2);
  }, [userProfile.monthlyBill, predictedBill]);
  
  const formattedAlertMessage = useMemo(() => {
    const pStr = `$${predictedBill.toFixed(0)}`;
    const bStr = `$${userProfile.monthlyBill}`;
    const diffStr = `$${Math.abs(predictedBill - userProfile.monthlyBill).toFixed(0)}`;
    
    if (budgetStatus === 'SAFE') {
      return bt.alertSafe.replace('${pred}', pStr).replace('${bud}', bStr);
    } else if (budgetStatus === 'WARNING') {
      return bt.alertWarning.replace('${pred}', pStr).replace('${bud}', bStr).replace('{pct}', String(budgetRatio));
    } else if (budgetStatus === 'DANGER') {
      return bt.alertDanger.replace('${pred}', pStr).replace('${bud}', bStr).replace('${diff}', diffStr);
    }
    return '';
  }, [budgetStatus, predictedBill, userProfile.monthlyBill, budgetRatio, bt]);

  const handleExportCSV = () => {
    if (!energyData || energyData.length === 0) return;
    
    const headers = [
      activeLang === 'zh' ? '月份' : activeLang === 'jp' ? '月' : activeLang === 'ko' ? '월' : 'Month',
      activeLang === 'zh' ? '用電量 (kWh)' : activeLang === 'jp' ? '使用量 (kWh)' : activeLang === 'ko' ? '사용량 (kWh)' : 'Usage (kWh)',
      activeLang === 'zh' ? '估算電費 (HKD)' : activeLang === 'jp' ? '推定電気代 (HKD)' : activeLang === 'ko' ? '예상 요금 (HKD)' : 'Cost (HKD)',
      activeLang === 'zh' ? '社區平均值 (kWh)' : activeLang === 'jp' ? 'コミュニティ平均 (kWh)' : activeLang === 'ko' ? '지역 평균 (kWh)' : 'Community Average (kWh)'
    ].join(',');

    const rows = energyData.map(d => [
      `"${d.month.replace(/"/g, '""')}"`,
      d.usage,
      d.cost,
      d.average
    ].join(','));

    const csvContent = [headers, ...rows].join('\n');
    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `energy-data-${activeLang}-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportJSON = () => {
    if (!energyData || !appliances) return;

    const backupPayload = {
      backupVersion: "1.0",
      exportTimestamp: new Date().toISOString(),
      userProfile: {
        name: userProfile?.name || 'Eco Champion',
        locale: activeLang,
        monthlyBillTarget: userProfile?.monthlyBill || 0,
        householdSize: userProfile?.householdSize || 1,
        apartmentSize: userProfile?.apartmentSize || 0,
        apartmentUnit: userProfile?.apartmentUnit || 'sqft',
        apartmentType: userProfile?.type || 'Apartment'
      },
      statsSummary: {
        currentLevel: stats?.level || 1,
        accumulatedPoints: stats?.points || 0,
        activeStreakDays: stats?.streak || 0,
        badgesCount: stats?.badges?.length || 0,
      },
      energyHistory: energyData,
      trackedAppliances: appliances.map(app => ({
        id: app.id,
        type: app.type,
        brand: app.brand,
        model: app.model,
        powerKW: app.power,
        dailyUsageHours: app.dailyUsage,
        purchaseYear: app.purchaseYear,
        efficiencyGrade: app.efficiencyGrade,
        ecoModeEnabled: app.ecoModeEnabled,
        acTimer: app.acTimer
      })),
      clientHolidayModeStatus: {
        isHolidayModeActive: isHolidayMode,
        plannedDaysAway: plannedDaysAway,
      }
    };

    const jsonString = JSON.stringify(backupPayload, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `energy-saving-history-backup-${activeLang}-${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-12 pb-12"
    >
      {/* Hero Header */}
      <motion.div 
        variants={itemVariants} 
        className="relative overflow-hidden rounded-[3rem] rounded-tl-none border border-white/5 bg-slate-950/25 backdrop-blur-2xl p-8 md:p-12 text-white shadow-[0_30px_70px_-15px_rgba(0,0,0,0.9)] hover:border-emerald-500/15 transition-colors duration-500 group"
      >
        <div className="absolute top-0 right-0 w-2/3 h-full bg-gradient-to-l from-emerald-500/10 via-indigo-500/5 to-transparent blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-6 relative">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-emerald-400 text-sm font-bold">
                <Sparkles size={16} />
                <span>{t.welcome}</span>
              </div>

              {/* Dynamic Sync Status HUD Indicator Pill */}
              <div className="relative">
                <button
                  id="sync-hud-pill-button"
                  onClick={() => setIsSyncMenuOpen(!isSyncMenuOpen)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-md text-xs font-extrabold transition-all duration-300 border cursor-pointer select-none ${
                    syncStatus === 'Offline'
                      ? 'bg-rose-500/10 text-rose-400 border-rose-500/20 hover:bg-rose-500/25'
                      : syncStatus === 'Syncing'
                        ? 'bg-sky-500/10 text-sky-400 border-sky-500/25 hover:bg-sky-500/20'
                        : syncStatus === 'LocalOnly'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20'
                          : 'bg-emerald-500/5 text-emerald-400 border-emerald-500/25 hover:bg-emerald-500/15'
                  }`}
                >
                  <span className="relative flex h-2 w-2">
                    {syncStatus === 'Syncing' && (
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
                    )}
                    {syncStatus === 'Offline' && (
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    )}
                    <span className={`relative inline-flex rounded-full h-2 w-2 ${
                      syncStatus === 'Offline'
                        ? 'bg-rose-500'
                        : syncStatus === 'Syncing'
                          ? 'bg-sky-400'
                          : syncStatus === 'LocalOnly'
                            ? 'bg-amber-500'
                            : 'bg-emerald-400'
                    }`}></span>
                  </span>

                  {syncStatus === 'Syncing' ? (
                    <RefreshCw size={12} className="animate-spin text-sky-400 shrink-0" />
                  ) : syncStatus === 'Offline' ? (
                    <WifiOff size={12} className="text-rose-400 shrink-0" />
                  ) : syncStatus === 'LocalOnly' ? (
                    <Database size={12} className="text-amber-400 shrink-0" />
                  ) : (
                    <Cloud size={12} className="text-emerald-400 shrink-0" />
                  )}

                  <span>{st[syncStatus]}</span>
                </button>

                {/* Synchronization HUD Detail Card (Interactive Popover) */}
                <AnimatePresence>
                  {isSyncMenuOpen && (
                    <>
                      {/* Invisible backdrop helper closer */}
                      <div className="fixed inset-0 z-40" onClick={() => setIsSyncMenuOpen(false)} />
                      
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 5, scale: 0.95 }}
                        transition={{ duration: 0.18, ease: 'easeOut' }}
                        className="absolute left-0 md:left-auto md:right-0 mt-2 w-72 bg-slate-900/95 border border-slate-800 rounded-3xl p-5 shadow-2xl z-50 backdrop-blur-xl text-left"
                      >
                        <div className="flex items-center justify-between mb-3.5 pb-2 border-b border-slate-800">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                            <Database size={12} className="text-emerald-400" />
                            {st.helpTitle}
                          </span>
                          <button 
                            type="button"
                            onClick={() => setIsSyncMenuOpen(false)}
                            className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                          >
                            <X size={14} />
                          </button>
                        </div>
                        
                        <p className="text-xs text-slate-300 font-semibold leading-relaxed mb-4">
                          {st.helpDesc}
                        </p>

                        <div className="space-y-2.5 text-xs border-t border-slate-800/50 pt-3 mb-4 font-semibold text-slate-400">
                          {/* Online status indicator */}
                          <div className="flex justify-between items-center">
                            <span>{st.connectedLabel}:</span>
                            <span className={`inline-flex items-center gap-1 font-extrabold ${isOnline ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
                              {isOnline ? st.networkOnline : st.networkOffline}
                            </span>
                          </div>

                          {/* Last Synced Indicator */}
                          {lastSynced && (
                            <div className="flex justify-between items-center">
                              <span>{st.lastSyncedLabel}</span>
                              <span className="font-mono text-slate-300 text-[11px] font-extrabold">
                                {lastSynced.toLocaleTimeString(undefined, { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Force manual sync now action */}
                        {isOnline ? (
                          <button
                            type="button"
                            disabled={syncStatus === 'Syncing'}
                            onClick={async () => {
                              await syncNow();
                            }}
                            className="w-full py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 text-slate-950 disabled:text-slate-500 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-transparent shadow shadow-emerald-500/20 active:scale-[0.98]"
                          >
                            <RefreshCw size={12} className={`shrink-0 ${syncStatus === 'Syncing' ? 'animate-spin' : ''}`} />
                            <span>{st.syncBtnLabel}</span>
                          </button>
                        ) : (
                          <div className="text-center p-2.5 bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[10px] rounded-xl font-bold flex items-center justify-center gap-1.5 animate-pulse">
                            <WifiOff size={12} />
                            <span>Reconnect to Enable Live Sync</span>
                          </div>
                        )}
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight mb-4">
              Conserve <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-400">Energy</span>, Preserve <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-400">Earth</span>.
            </h2>
            <p className="text-slate-400 text-lg font-medium leading-relaxed mb-8">
              {userProfile.type} • {userProfile.apartmentSize} {userProfile.apartmentUnit.toUpperCase()} • {userProfile.householdSize} Energy Heroes
            </p>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
              {!hasData ? (
                <>
                  <button 
                    onClick={onNavigateToAppliances}
                    className="liquid-gel-btn text-white px-8 py-4 rounded-2xl font-black text-lg transition-all active:scale-95 flex items-center gap-3 cursor-pointer"
                  >
                    {t.goToAppliances}
                    <ArrowRight size={20} />
                  </button>
                  <button 
                    onClick={() => setIsShareModalOpen(true)}
                    className="bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 hover:border-emerald-500/30 px-6 py-4 rounded-2xl font-black text-lg transition-all active:scale-95 flex items-center gap-2.5 shadow-lg cursor-pointer"
                  >
                    <Share2 size={20} />
                    <span>{isChinese ? '分享達人成果' : 'Share Master Stats'}</span>
                  </button>
                </>
              ) : (
                <>
                  <button 
                    onClick={() => setIsShareModalOpen(true)}
                    className="liquid-gel-btn text-white px-8 py-4 rounded-2xl font-black text-lg transition-all active:scale-95 flex items-center gap-2.5 cursor-pointer"
                  >
                    <Share2 size={20} />
                    <span>{isChinese ? '分享節電成果' : 'Share My Savings'}</span>
                  </button>
                  <button
                    onClick={onNavigateToAppliances}
                    className="bg-slate-800/80 hover:bg-slate-700 text-white border border-slate-700 hover:border-slate-600 px-6 py-4 rounded-2xl font-bold text-base transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
                  >
                    <span>{isChinese ? '管理電器' : 'Manage Appliances'}</span>
                  </button>
                </>
              )}

              {/* Quick Eco-tip Button trigger */}
              <button
                onClick={() => setIsEcoTipOpen(true)}
                className="bg-[#0b131e]/90 hover:bg-slate-800 text-theme-accent border border-theme-accent-alpha-20 hover:border-theme-accent/40 px-6 py-4 rounded-2xl font-black text-base transition-all active:scale-95 flex items-center gap-2.5 shadow-lg cursor-pointer"
              >
                <Lightbulb size={18} className="text-[#fbbf24] animate-pulse" />
                <span>{isChinese ? '快捷節能貼士' : 'Quick Eco-Tip'}</span>
              </button>
            </div>
          </div>
          <div className="hidden lg:block relative pr-8">
             <div className="w-64 h-64 bg-indigo-500/10 rounded-full animate-pulse blur-3xl absolute inset-0 transform translate-x-10" />
             <LogoIllustration />
          </div>
        </div>
      </motion.div>

      {/* Concise Energy Summary Matrix Table */}
      <motion.div
        variants={itemVariants}
        className="rounded-[2.5rem] border p-8 bg-[#0f172a]/80 border-slate-800 relative overflow-hidden shadow-2xl transition-all duration-500 hover:border-emerald-500/10"
      >
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 rounded-2xl animate-pulse">
                <Activity size={24} />
              </div>
              <div>
                <h3 className="text-xl font-black text-white tracking-tight">
                  {(SUMMARY_TABLE_TRANSLATIONS[activeLang] || SUMMARY_TABLE_TRANSLATIONS.en).title}
                </h3>
                <p className="text-slate-400 text-xs font-medium">
                  {(SUMMARY_TABLE_TRANSLATIONS[activeLang] || SUMMARY_TABLE_TRANSLATIONS.en).subtitle}
                </p>
              </div>
            </div>
            {/* Quick Average Info Badge */}
            <div className="bg-[#0a1118] border border-slate-800 px-4 py-2 rounded-2xl flex items-center gap-2 self-start md:self-auto text-xs font-bold text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>
                {activeLang === 'zh' ? '社區指標範圍' : activeLang === 'jp' ? 'コミュニティ標準' : activeLang === 'ko' ? '단지 표준 평점' : 'Community Bench'}
              </span>
            </div>
          </div>

          {!hasData ? (
            <div className="text-center p-12 bg-slate-900/40 rounded-3xl border border-slate-800/80 space-y-3">
              <Info className="mx-auto text-slate-500" size={32} />
              <h4 className="text-sm font-bold text-slate-300">
                {(SUMMARY_TABLE_TRANSLATIONS[activeLang] || SUMMARY_TABLE_TRANSLATIONS.en).emptyTitle}
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {(SUMMARY_TABLE_TRANSLATIONS[activeLang] || SUMMARY_TABLE_TRANSLATIONS.en).emptySubtitle}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-3xl border border-slate-800/60 bg-slate-950/40">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-slate-800 bg-[#0d1525]/60 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    <th className="px-6 py-4.5">
                      {(SUMMARY_TABLE_TRANSLATIONS[activeLang] || SUMMARY_TABLE_TRANSLATIONS.en).colMonth}
                    </th>
                    <th className="px-6 py-4.5 text-right">
                      {(SUMMARY_TABLE_TRANSLATIONS[activeLang] || SUMMARY_TABLE_TRANSLATIONS.en).colUsage}
                    </th>
                    <th className="px-6 py-4.5 text-right">
                      {(SUMMARY_TABLE_TRANSLATIONS[activeLang] || SUMMARY_TABLE_TRANSLATIONS.en).colCost}
                    </th>
                    <th className="px-6 py-4.5 text-center">
                      {(SUMMARY_TABLE_TRANSLATIONS[activeLang] || SUMMARY_TABLE_TRANSLATIONS.en).colVsAvg}
                    </th>
                    <th className="px-6 py-4.5 text-center">
                      {(SUMMARY_TABLE_TRANSLATIONS[activeLang] || SUMMARY_TABLE_TRANSLATIONS.en).colRating}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/60 font-semibold text-xs text-slate-300">
                  {energyData.slice(-6).map((item, idx) => {
                    const diffPct = Math.round(((item.usage - item.average) / item.average) * 100);
                    const isBelow = item.usage <= item.average;
                    const isExcellent = item.usage <= item.average * 0.85;

                    let ratingBadge = '';
                    let ratingText = '';
                    let badgeColor = '';
                    
                    if (isExcellent) {
                      ratingBadge = 'Grade A';
                      ratingText = (SUMMARY_TABLE_TRANSLATIONS[activeLang] || SUMMARY_TABLE_TRANSLATIONS.en).statusExcellent;
                      badgeColor = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
                    } else if (isBelow) {
                      ratingBadge = 'Grade B';
                      ratingText = (SUMMARY_TABLE_TRANSLATIONS[activeLang] || SUMMARY_TABLE_TRANSLATIONS.en).statusGood;
                      badgeColor = 'bg-teal-500/10 text-teal-400 border-teal-500/20';
                    } else {
                      ratingBadge = 'Grade C';
                      ratingText = (SUMMARY_TABLE_TRANSLATIONS[activeLang] || SUMMARY_TABLE_TRANSLATIONS.en).statusOver;
                      badgeColor = 'bg-amber-500/10 text-amber-400 border-amber-500/20';
                    }

                    return (
                      <tr 
                        key={item.month + idx} 
                        className="hover:bg-slate-900/30 transition-colors"
                      >
                        <td className="px-6 py-4 font-bold text-white text-sm">
                          {item.month}
                        </td>
                        <td className="px-6 py-4 text-right font-mono text-slate-200">
                          <span className="text-sm font-bold">{item.usage.toLocaleString()}</span>
                          <span className="text-[10px] text-slate-500 ml-1 font-sans">kWh</span>
                        </td>
                        <td className="px-6 py-4 text-right font-mono text-emerald-400">
                          <span className="text-sm font-bold">${item.cost.toLocaleString()}</span>
                          <span className="text-[10px] text-emerald-600 ml-0.5 font-sans">HKD</span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          {isBelow ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 bg-emerald-500/5 px-2.5 py-1 rounded-xl border border-emerald-500/10">
                              <TrendingDown size={12} className="text-emerald-400" />
                              <span>{Math.abs(diffPct)}% {(SUMMARY_TABLE_TRANSLATIONS[activeLang] || SUMMARY_TABLE_TRANSLATIONS.en).statusGood.split(' ')[0]}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-400 bg-rose-500/5 px-2.5 py-1 rounded-xl border border-rose-500/10">
                              <AlertTriangle size={12} className="text-rose-400" />
                              <span>{diffPct}% Above Benchmark</span>
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex flex-col items-center justify-center gap-1">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] uppercase font-black tracking-wider border ${badgeColor}`}>
                              {ratingBadge}
                            </span>
                            <span className="text-[10px] font-medium text-slate-500 leading-none">
                              {ratingText}
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Dynamic Tip Banner */}
              {energyData.length > 0 && (
                <div className="bg-[#0b1420] border-t border-slate-800/80 px-6 py-3.5 flex items-center gap-2.5 text-slate-400 text-xs font-medium">
                  <Lightbulb size={14} className="text-[#4ade80] shrink-0" />
                  <span>
                    {(SUMMARY_TABLE_TRANSLATIONS[activeLang] || SUMMARY_TABLE_TRANSLATIONS.en).savingTip.replace(
                      '{avg}', 
                      String(Math.round(energyData[energyData.length - 1].average))
                    )}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>

      {/* Eco-Budget & Alert Center */}
      <motion.div 
        variants={itemVariants} 
        className={`rounded-[2.5rem] border p-8 relative overflow-hidden shadow-2xl transition-all duration-500 ${
          budgetStatus === 'DANGER' 
            ? 'bg-[#1e141a] border-rose-500/50 shadow-[0_0_40px_rgba(244,63,94,0.15)] ring-2 ring-rose-500/20' 
            : budgetStatus === 'WARNING'
              ? 'bg-[#1a1714] border-amber-500/45 shadow-[0_0_30px_rgba(245,158,11,0.08)] ring-1 ring-amber-500/10'
              : 'bg-[#0f172a] border-slate-800'
        }`}
      >
        {budgetStatus === 'DANGER' && (
          <div className="absolute top-0 right-0 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
        )}
        {budgetStatus === 'WARNING' && (
          <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        )}
        {budgetStatus === 'SAFE' && (
          <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        )}
        
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl border ${
                budgetStatus === 'DANGER' 
                  ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' 
                  : budgetStatus === 'WARNING' 
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' 
                    : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
              }`}>
                <PiggyBank size={24} />
              </div>
              <div>
                <h3 className="text-xl font-black text-white tracking-tight">{bt.title}</h3>
                <p className="text-slate-400 text-xs font-medium">{bt.subtitle}</p>
              </div>
            </div>

            {/* Status Badge */}
            <div className="flex items-center gap-2 self-start md:self-auto">
              <span className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-wider ${
                budgetStatus === 'DANGER'
                  ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                  : budgetStatus === 'WARNING'
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    : budgetStatus === 'NO_BUDGET'
                      ? 'bg-slate-800 text-slate-400 border border-slate-700'
                      : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              }`}>
                <span className={`w-2 h-2 rounded-full ${
                  budgetStatus === 'DANGER'
                    ? 'bg-rose-500 animate-ping'
                    : budgetStatus === 'WARNING'
                      ? 'bg-amber-400 animate-pulse'
                      : budgetStatus === 'NO_BUDGET'
                        ? 'bg-slate-500'
                        : 'bg-emerald-400'
                }`} />
                {budgetStatus === 'DANGER' && (isChinese ? '預算已超支！' : 'Budget Exceeded')}
                {budgetStatus === 'WARNING' && (isChinese ? '逼近預算上限！' : 'Approaching Limit')}
                {budgetStatus === 'SAFE' && (isChinese ? '預算安全' : 'Within Budget')}
                {budgetStatus === 'NO_BUDGET' && (isChinese ? '尚未設定預算' : 'No Budget Set')}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Metrics */}
            <div className="lg:col-span-5 bg-slate-900/60 rounded-3xl border border-slate-800/80 p-6 flex flex-col justify-between">
              <div className="space-y-6">
                {/* Simulated Gauge Track */}
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">{bt.budgetLabel}</span>
                  {!isEditingBudget && (
                    <button 
                      onClick={() => {
                        setTempBudget(userProfile.monthlyBill || 0);
                        setIsEditingBudget(true);
                      }}
                      className="text-xs font-black text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1 cursor-pointer bg-transparent border-0"
                    >
                      <span>{bt.editBtn}</span>
                    </button>
                  )}
                </div>

                {isEditingBudget ? (
                  <div className="flex items-center gap-3 bg-slate-950 p-3 rounded-2xl border border-slate-800">
                    <span className="text-slate-400 font-bold ml-1">$</span>
                    <input 
                      type="number"
                      autoFocus
                      className="bg-transparent border-0 outline-none text-white font-black text-xl flex-1 focus:ring-0 placeholder:text-slate-700"
                      value={tempBudget === 0 ? '' : tempBudget}
                      onChange={(e) => setTempBudget(e.target.value === '' ? 0 : Number(e.target.value))}
                      placeholder="e.g. 500"
                    />
                    <div className="flex gap-2 shrink-0">
                      <button 
                        onClick={() => {
                          if (tempBudget >= 0 && !isNaN(tempBudget)) {
                            onUpdateProfile({
                              ...userProfile,
                              monthlyBill: tempBudget
                            });
                            setIsEditingBudget(false);
                          }
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black transition-colors cursor-pointer"
                      >
                        {bt.saveBtn}
                      </button>
                      <button 
                        onClick={() => setIsEditingBudget(false)}
                        className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors cursor-pointer"
                      >
                        {bt.cancelBtn}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black text-white">
                      ${userProfile.monthlyBill || 0}
                    </span>
                    <span className="text-slate-400 text-sm font-bold">HKD</span>
                  </div>
                )}

                <div className="border-t border-slate-800/60 pt-4 flex justify-between items-end">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{bt.predictedLabel}</span>
                    <p className="text-2xl font-black text-slate-300">
                      ${predictedBill.toFixed(0)} <span className="text-xs font-medium text-slate-400">HKD</span>
                    </p>
                  </div>
                  {userProfile.monthlyBill > 0 && (
                    <div className="text-right">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                        {budgetRatio > 100 ? (isChinese ? '超額比例' : 'Over Limit') : (isChinese ? '使用預算' : 'Of Budget')}
                      </span>
                      <p className={`text-lg font-black ${budgetStatus === 'DANGER' ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {budgetRatio}%
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Progress Slider representation */}
              {userProfile.monthlyBill > 0 && (
                <div className="mt-6 space-y-2">
                  <div className="flex justify-between text-[10px] text-slate-500 font-bold px-1 select-none">
                    <span>0%</span>
                    <span>80% ({isChinese ? '警戒限' : 'Alert Threshold'})</span>
                    <span>100% ({isChinese ? '預算上限' : 'Max Budget'})</span>
                  </div>
                  <div className="w-full bg-slate-950 h-3.5 rounded-full overflow-hidden border border-slate-800/80 relative">
                    {/* 80% cautionary visual threshold maker line */}
                    <div className="absolute left-[80%] top-0 w-0.5 h-full bg-amber-500/25 z-10" />
                    
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(budgetRatio, 100)}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className={`h-full rounded-full transition-all duration-300 ${
                        budgetStatus === 'DANGER' 
                          ? 'bg-gradient-to-r from-red-500 via-rose-500 to-pink-500 shadow-[0_0_15px_rgba(239,68,68,0.6)]' 
                          : budgetStatus === 'WARNING' 
                            ? 'bg-gradient-to-r from-amber-500 to-orange-400' 
                            : 'bg-gradient-to-r from-emerald-500 to-teal-400'
                      }`}
                    />
                  </div>
                  {budgetRatio > 100 && (
                    <div className="text-[11px] font-black text-rose-400 animate-pulse text-right px-1 flex items-center justify-end gap-1 select-none">
                      <span>⚠️ {isChinese ? `已超出預算港幣 $${(predictedBill - userProfile.monthlyBill).toFixed(0)}` : `Over target budget by $${(predictedBill - userProfile.monthlyBill).toFixed(0)} HKD`}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Eco-Energy Battery Level Indicator */}
              <div className="mt-6 pt-5 border-t border-slate-800/60 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {userProfile.monthlyBill > 0 && batteryCharge === 0 ? (
                      <BatteryWarning className="w-5 h-5 text-rose-500 animate-[bounce_1s_infinite]" />
                    ) : (
                      <Battery className={`w-5 h-5 ${
                        userProfile.monthlyBill > 0
                          ? batteryCharge <= 20 
                            ? 'text-amber-500 animate-[pulse_1.5s_infinite]' 
                            : 'text-emerald-400'
                          : 'text-slate-500'
                      }`} />
                    )}
                    <span className="text-xs font-black text-slate-300 uppercase tracking-widest">
                      {isChinese ? '綠色儲能電池' : 'Eco-Energy Battery'}
                    </span>
                  </div>
                  
                  {userProfile.monthlyBill > 0 ? (
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-lg uppercase tracking-wider ${
                      batteryCharge === 0 
                        ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' 
                        : batteryCharge <= 20 
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                          : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    }`}>
                      {batteryCharge}% {batteryCharge === 0 ? (isChinese ? '已耗盡' : 'Dead') : batteryCharge <= 20 ? (isChinese ? '極低' : 'Low') : (isChinese ? '健康' : 'Healthy')}
                    </span>
                  ) : (
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-lg bg-slate-800 text-slate-500 uppercase tracking-wider">
                      {isChinese ? '未啟用' : 'Inactive'}
                    </span>
                  )}
                </div>

                {/* Battery Silhouette Cells */}
                <div className="flex items-center gap-1.5">
                  <div className="flex-grow bg-slate-950/80 h-10 rounded-xl p-1.5 border border-slate-800/80 relative overflow-hidden flex gap-1 items-center select-none">
                    {userProfile.monthlyBill > 0 ? (
                      Array.from({ length: 10 }).map((_, index) => {
                        const cellThreshold = (index + 1) * 10;
                        const isCharged = batteryCharge >= cellThreshold;
                        return (
                          <motion.div
                            key={index}
                            initial={{ scaleY: 0 }}
                            animate={{ scaleY: 1 }}
                            transition={{ delay: index * 0.03, ease: 'easeOut' }}
                            className={`h-full flex-1 rounded-sm transition-all duration-300 ${
                              isCharged
                                ? batteryCharge <= 20
                                  ? 'bg-gradient-to-t from-amber-600 to-amber-400'
                                  : 'bg-gradient-to-t from-emerald-600 to-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.3)]'
                                : 'bg-slate-900/20 border border-slate-800/10'
                            }`}
                          />
                        );
                      })
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-[9px] font-black text-slate-500 tracking-wider uppercase">
                          {isChinese ? '🔋 請設定電費預算以啟用儲能電池' : '🔋 Setup budget to activate status'}
                        </span>
                      </div>
                    )}
                    
                    {userProfile.monthlyBill > 0 && batteryCharge === 0 && (
                      <div className="absolute inset-0 bg-rose-950/15 flex items-center justify-center">
                        <span className="text-[9px] font-black text-rose-400 animate-pulse tracking-wider uppercase">
                          {isChinese ? '⚠️ 超載警告：請減少用電為電池充電' : '⚠️ Overload warning: reduce device loads'}
                        </span>
                      </div>
                    )}
                  </div>
                  {/* Battery tip */}
                  <div className={`w-1.5 h-4 rounded-r-sm shrink-0 ${
                    userProfile.monthlyBill > 0
                      ? batteryCharge === 0 
                        ? 'bg-rose-500/40' 
                        : batteryCharge <= 20 
                          ? 'bg-amber-500/60' 
                          : 'bg-emerald-500/60'
                      : 'bg-slate-800'
                  }`} />
                </div>

                {/* Remaining Energy Estimations */}
                <div className="space-y-1">
                  {userProfile.monthlyBill > 0 ? (
                    <>
                      <p className="text-slate-300 text-xs font-semibold leading-relaxed">
                        {isChinese ? '本月您還可以安全使用約 ' : 'Estimate you can still safely consume about '}
                        <span className={`text-sm font-black font-mono tracking-tight transition-colors ${batteryCharge === 0 ? 'text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded' : 'text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded'}`}>
                          {remainingKWh.toFixed(1)} kWh
                        </span>
                        {isChinese ? ' 的用電量。' : ' of energy.'}
                      </p>
                      <p className="text-[10px] text-slate-400 font-bold leading-normal flex items-start gap-1">
                        <span className="shrink-0 text-amber-400">⚡</span>
                        <span className="text-slate-500">
                          {isChinese 
                            ? `基於目前每月港幣 $${userProfile.monthlyBill} 預算與 $1.2/kWh 的平均基本費率進行計算。` 
                            : `Derived from your monthly HKD $${userProfile.monthlyBill} target and average $1.2/kWh rate.`}
                        </span>
                      </p>
                    </>
                  ) : (
                    <p className="text-slate-400 text-xs font-bold leading-normal flex items-start gap-1">
                      <span className="text-[#3b82f6]">ℹ️</span>
                      <span className="text-slate-500 font-semibold">
                        {isChinese 
                          ? '當您設定每月電費目標（預算上限）時，此儲能電池將動態估算您在超出目標前剩餘可行使的冷氣、燈光等電器安全額度。' 
                          : 'Set a monthly billing target to unlock real-time physical battery capacity estimates showing remaining air-con and light hours load.'}
                      </span>
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Right Alert Details */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div className="space-y-6">
                <div>
                  <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">
                    {isChinese ? '自動預算監測警報' : 'System Alarm Status'}
                  </h4>
                  {budgetStatus === 'NO_BUDGET' ? (
                    <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 text-slate-400 text-sm font-medium flex items-start gap-3.5 leading-relaxed">
                      <AlertTriangle size={18} className="text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        {bt.noBudgetPrompt}
                        <button 
                          onClick={() => setIsEditingBudget(true)}
                          className="mt-3 block px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl shadow-md transition-colors cursor-pointer"
                        >
                          {isChinese ? '立刻設定目標預算' : 'Set Your Target Budget'}
                        </button>
                      </div>
                    </div>
                  ) : budgetStatus === 'NO_APPLIANCES' ? (
                    <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 text-slate-400 text-sm font-medium flex items-start gap-3.5 leading-relaxed">
                      <Info size={18} className="text-[#4ade80] shrink-0 mt-0.5" />
                      <div>
                        {bt.noAppliancesPrompt}
                        <button 
                          onClick={onNavigateToAppliances}
                          className="mt-3 block px-4 py-2 bg-[#4ade80] hover:bg-[#22c55e] text-slate-950 font-black text-xs rounded-xl shadow-md transition-colors cursor-pointer"
                        >
                          {isChinese ? '新增家用電器' : 'Go to Manage Appliances'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <motion.div 
                      key="active-alert"
                      initial={{ scale: 0.98 }}
                      animate={{ scale: 1 }}
                      className={`p-5 rounded-3xl border flex items-start gap-4 shadow-xl transition-all ${
                        budgetStatus === 'DANGER'
                          ? 'bg-rose-500/5 border-rose-500/40 text-rose-200'
                          : budgetStatus === 'WARNING'
                            ? 'bg-amber-500/5 border-amber-500/40 text-amber-200'
                            : 'bg-emerald-500/5 border-emerald-500/40 text-emerald-200'
                      }`}
                    >
                      {budgetStatus === 'DANGER' ? (
                        <motion.div
                          animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
                          transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                          className="p-2 rounded-xl bg-rose-500/15 text-rose-400 shrink-0 mt-0.5 border border-rose-500/20"
                        >
                          <Bell size={20} className="fill-rose-500/10" />
                        </motion.div>
                      ) : budgetStatus === 'WARNING' ? (
                        <motion.div
                          animate={{ scale: [1, 1.05, 1] }}
                          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                          className="p-2 rounded-xl bg-amber-500/15 text-amber-400 shrink-0 mt-0.5 border border-amber-500/20"
                        >
                          <AlertTriangle size={20} />
                        </motion.div>
                      ) : (
                        <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400 shrink-0 mt-0.5 border border-emerald-500/20">
                          <CheckCircle2 size={20} />
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-bold leading-relaxed">{formattedAlertMessage}</p>
                        <p className="text-slate-400 text-xs mt-1.5 leading-normal">
                          {budgetStatus === 'SAFE' 
                            ? (isChinese ? '預算十分健康，每天節省的小舉動正為您累積大量積分與減碳指標！' : 'Your home is performing efficiently. Continue logging habits!')
                            : budgetStatus === 'WARNING'
                              ? (isChinese ? '您的電器消耗估算高於警戒線，微調冷氣時間或出門前拔掉多餘插頭可以即時改善。' : 'Estimated consumption is approaching standard threshold. Check the recommendations below.')
                              : (isChinese ? '您的當前家電組合可能導致嚴重的用電峰值！建議前往「家電詳細分析」優化高耗能設備的使用安排。' : 'Your current configuration results in budget overflow. Redesign your device use.')
                          }
                        </p>
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* AI Spark Saving Advice Box */}
                {topApplianceInfo && budgetStatus !== 'NO_BUDGET' && budgetStatus !== 'NO_APPLIANCES' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="p-5 rounded-3xl bg-slate-900 border border-slate-800/80 relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl pointer-events-none" />
                    <div className="flex gap-4 items-start">
                      <div className="p-2 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 text-indigo-400 border border-indigo-500/20 rounded-xl shrink-0 mt-0.5">
                        <Sparkles size={16} />
                      </div>
                      <div>
                        <h5 className="text-xs font-black text-indigo-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                          {bt.recommendTitle}
                        </h5>
                        <p className="text-slate-300 text-xs font-semibold leading-relaxed">
                          {bt.recommendText
                            .replace('{appType}', String(topApplianceInfo.type))
                            .replace('{brand}', String(topApplianceInfo.brand))
                            .replace('${cost}', String(topApplianceInfo.cost))
                            .replace('${saveAmount}', String(topApplianceInfo.saveAmount))
                          }
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Holiday Mode Control Panel */}
      <motion.div
        variants={itemVariants}
        className={`rounded-[2.5rem] p-8 border relative overflow-hidden shadow-2xl transition-all duration-500 ${
          isHolidayMode 
            ? 'bg-[#0b1b1e]/90 border-teal-500/40 shadow-[0_0_40px_rgba(20,184,166,0.12)] ring-1 ring-teal-500/15'
            : 'bg-slate-950/20 border-slate-800'
        }`}
      >
        {isHolidayMode ? (
          <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        ) : (
          <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        )}
        
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-2xl border transition-all ${
                isHolidayMode 
                  ? 'bg-teal-500/10 text-teal-400 border-teal-500/20' 
                  : 'bg-slate-800/80 text-slate-400 border-slate-700/80'
              }`}>
                <Plane size={24} className={isHolidayMode ? 'animate-bounce' : ''} />
              </div>
              <div>
                <h3 className="text-xl font-black text-white tracking-tight">
                  {ht.title}
                </h3>
                <p className="text-slate-400 text-xs font-medium">{ht.subtitle}</p>
              </div>
            </div>

            {/* Toggle Switch Button */}
            <button
              onClick={toggleHolidayMode}
              className={`px-5 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all active:scale-95 flex items-center gap-2 border cursor-pointer ${
                isHolidayMode
                  ? 'bg-gradient-to-r from-teal-500 via-emerald-500 to-cyan-500 text-slate-950 border-teal-400/50 hover:shadow-[0_0_20px_rgba(20,184,166,0.35)]'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-white'
              }`}
            >
              <div className={`w-2.5 h-2.5 rounded-full ${isHolidayMode ? 'bg-slate-950 animate-pulse' : 'bg-slate-500'}`} />
              <span>{isHolidayMode ? ht.toggleActive : ht.toggleInactive}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Parameters Control */}
            <div className="lg:col-span-5 bg-slate-900/60 rounded-3xl border border-slate-800/80 p-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-1">
                  {ht.daysLabel}
                </span>
                
                {/* Quick Selection Buttons */}
                <div className="grid grid-cols-4 gap-2">
                  {[3, 7, 14, 30].map((d) => (
                    <button
                      key={d}
                      onClick={() => updatePlannedDaysAway(d)}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        plannedDaysAway === d
                          ? 'bg-teal-500/15 border-teal-500/40 text-teal-300'
                          : 'bg-slate-950 border-slate-900 text-slate-500 hover:border-slate-800 hover:text-slate-400'
                      }`}
                    >
                      {d}d
                    </button>
                  ))}
                </div>

                {/* Days Slider */}
                <div className="space-y-2 pt-2">
                  <div className="flex justify-between text-xs font-bold text-slate-400">
                    <span>1 day</span>
                    <span className="text-xs font-black text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded-lg border border-teal-500/20">
                      {ht.daysCount.replace('{days}', String(plannedDaysAway))}
                    </span>
                    <span>60 days</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="60"
                    value={plannedDaysAway}
                    onChange={(e) => updatePlannedDaysAway(parseInt(e.target.value, 10))}
                    className="w-full accent-teal-500 bg-slate-950 h-2 rounded-lg cursor-pointer appearance-none border border-slate-800"
                  />
                </div>
              </div>

              {/* Baseline Comparison */}
              <div className="border-t border-slate-800/60 pt-4 space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-bold uppercase tracking-wider">{ht.normalUsage}</span>
                  <span className="text-slate-300 font-bold font-mono">{holidayStats.normalDailyKWh.toFixed(1)} kWh/d</span>
                </div>
                <div className="flex justify-between items-center text-xs text-teal-400">
                  <span className="text-teal-500 font-bold uppercase tracking-wider">{ht.standbyUsage}</span>
                  <span className="font-black font-mono">{holidayStats.standbyDailyKWh.toFixed(1)} kWh/d</span>
                </div>
                <p className="text-[10px] text-slate-500 font-semibold leading-relaxed">
                  {isHolidayMode ? ht.standbyDesc : ht.impactTip}
                </p>
              </div>
            </div>

            {/* Right Savings Projection Summary */}
            <div className="lg:col-span-7 bg-slate-900/40 rounded-3xl border border-slate-800/80 p-6 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 w-56 h-56 bg-teal-500/5 rounded-full blur-2xl pointer-events-none" />
              <div className="space-y-4">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">
                  {ht.savingsSummary}
                </h4>

                {/* Savings Metrics Row */}
                <div className="grid grid-cols-3 gap-3">
                  {/* Electricity Savings (kWh) */}
                  <div className="bg-slate-950/60 border border-slate-800/80 p-4 rounded-2xl text-center space-y-1 hover:border-teal-500/20 transition-all">
                    <div className="text-teal-400 font-bold text-lg leading-none flex items-center justify-center gap-1">
                      <Zap size={14} className="text-teal-400 text-xs inline animate-pulse" />
                      <span>{holidayStats.kWhSaved.toFixed(1)}</span>
                    </div>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider leading-tight">
                      {ht.energySaved}
                    </p>
                    <p className="text-[9px] text-slate-500 font-mono">kWh</p>
                  </div>

                  {/* Financial Savings (HKD) */}
                  <div className="bg-slate-950/60 border border-slate-800/80 p-4 rounded-2xl text-center space-y-1 hover:border-emerald-500/20 transition-all font-mono">
                    <div className="text-emerald-400 font-black text-lg leading-none flex items-center justify-center gap-0.5">
                      <DollarSign size={14} className="text-emerald-400 text-xs inline" />
                      <span>{holidayStats.costSaved.toFixed(0)}</span>
                    </div>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider leading-tight font-sans">
                      {ht.moneySaved}
                    </p>
                    <p className="text-[9px] text-slate-500 font-mono">HKD</p>
                  </div>

                  {/* Carbon Offset (kg CO2) */}
                  <div className="bg-slate-950/60 border border-slate-800/80 p-4 rounded-2xl text-center space-y-1 hover:border-cyan-500/20 transition-all">
                    <div className="text-cyan-400 font-bold text-lg leading-none flex items-center justify-center gap-1">
                      <Leaf size={14} className="text-cyan-400 text-xs inline" />
                      <span>{holidayStats.co2Saved.toFixed(1)}</span>
                    </div>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider leading-tight">
                      {ht.carbonReduced}
                    </p>
                    <p className="text-[9px] text-slate-500 font-mono">kg CO₂</p>
                  </div>
                </div>

                {isHolidayMode ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-4 rounded-2xl bg-teal-500/5 border border-teal-500/20 flex items-start gap-3 mt-4"
                  >
                    <div className="p-1 rounded bg-teal-500/10 text-teal-400 shrink-0">
                      <Check size={16} />
                    </div>
                    <p className="text-xs text-teal-200/90 leading-relaxed font-semibold">
                      {ht.awayNotice}
                    </p>
                  </motion.div>
                ) : (
                  <div className="p-4 rounded-2xl bg-slate-950/40 border border-slate-800/60 text-slate-400 text-xs leading-relaxed font-semibold">
                    {ht.impactTip}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Daily Habits Check-In Tracker */}
      <motion.div 
        variants={itemVariants} 
        className="bg-slate-950/20 border border-white/5 backdrop-blur-2xl rounded-[2.5rem] p-8 relative overflow-hidden shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] transition-all duration-300 hover:border-emerald-500/10"
      >
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-10 -bottom-10 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col lg:grid lg:grid-cols-12 gap-8 items-stretch">
          {/* Streak Flame Side */}
          <div className="lg:col-span-4 bg-slate-900/35 backdrop-blur-md rounded-3xl border border-white/5 p-6 md:p-8 flex flex-col justify-between relative overflow-hidden">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 rounded-xl bg-orange-500/10 text-orange-400 border border-orange-500/20">
                  <Activity size={20} />
                </div>
                <h4 className="text-lg font-black tracking-tight text-white">{l.statsStreak}</h4>
              </div>

              {/* Flame animation & Count */}
              <div className="flex items-center gap-6 my-6">
                <motion.div 
                  animate={{
                    scale: [1, 1.05, 1],
                    filter: ["drop-shadow(0 0 10px rgba(249,115,22,0.4))", "drop-shadow(0 0 20px rgba(249,115,22,0.6))", "drop-shadow(0 0 10px rgba(249,115,22,0.4))"]
                  }}
                  transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                  className="p-5 bg-gradient-to-br from-slate-950 to-slate-900 rounded-full border border-slate-800"
                >
                  <Flame size={54} className={stats.streak ? "text-orange-500 fill-orange-500" : "text-slate-600"} />
                </motion.div>
                <div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-400">
                      {stats.streak || 0}
                    </span>
                    <span className="text-lg font-bold text-slate-300">{l.days}</span>
                  </div>
                  <p className="text-slate-400 text-sm mt-1 font-medium">{l.consecutive}</p>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-800/80 pt-6 mt-6">
              <div className="flex items-center gap-2.5 text-xs text-slate-400 font-medium">
                <Calendar size={14} className="text-emerald-400" />
                <span>{alreadyCheckedIn ? l.keepStreak : l.trackerSub}</span>
              </div>
              
              {/* Level progress indicator */}
              <div className="mt-4">
                <div className="flex justify-between text-xs font-bold text-slate-400 mb-1.5 uppercase">
                  <span>Level {stats.level} Eco Hero</span>
                  <span>{stats.points % 100} / 100 Pts</span>
                </div>
                <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500" 
                    style={{ width: `${stats.points % 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Radar Chart Strengths Matrix */}
          <div className="lg:col-span-4 bg-slate-900/35 backdrop-blur-md rounded-3xl border border-white/5 p-6 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
            
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20 animate-pulse">
                  <Target size={18} />
                </div>
                <h4 className="text-lg font-black tracking-tight text-white">
                  {(RADAR_TRANSLATIONS[activeLang] || RADAR_TRANSLATIONS.en).chartTitle}
                </h4>
              </div>
              <p className="text-slate-400 text-xs font-semibold leading-relaxed mb-4">
                {(RADAR_TRANSLATIONS[activeLang] || RADAR_TRANSLATIONS.en).chartSubtitle}
              </p>

              {/* Recharts Radar Chart */}
              <div className="flex items-center justify-center h-[180px] w-full my-1 select-none font-sans">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="62%" data={radarData}>
                    <PolarGrid stroke="#334155" strokeDasharray="3 3" />
                    <PolarAngleAxis 
                      dataKey="subject" 
                      tick={{ fill: '#94a3b8', fontSize: 9, fontWeight: 700 }}
                    />
                    <PolarRadiusAxis 
                      angle={30} 
                      domain={[0, 100]} 
                      tick={false}
                      axisLine={false}
                    />
                    <Radar
                      name="Eco Capability"
                      dataKey="value"
                      stroke="#10b981"
                      fill="#10b981"
                      fillOpacity={0.25}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Strength badge */}
            <div className="border-t border-slate-800/60 pt-4 mt-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 font-bold uppercase tracking-wider">
                  {activeLang === 'zh' ? '主導強項' : activeLang === 'jp' ? '主な強み' : activeLang === 'ko' ? '주요 강점' : 'Primary Strength'}
                </span>
                <span className="text-emerald-400 font-extrabold flex items-center gap-1.5 bg-emerald-500/5 px-2.5 py-1 rounded-xl border border-emerald-500/10 shadow-sm">
                  <Sparkles size={11} className="text-emerald-400" />
                  <span>{topStrengthName}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Habit Check-In list */}
          <div className="lg:col-span-4 flex flex-col justify-between">
            <div>
              <div className="mb-6">
                <h3 className="text-2xl font-black tracking-tight text-white mb-2">{l.trackerTitle}</h3>
                <p className="text-slate-400 text-sm font-medium leading-relaxed">{l.trackerSub}</p>
              </div>

              {/* Habits checklist */}
              <div className="space-y-3">
                {l.habits.map((h, idx) => {
                  const isChecked = selectedHabits.includes(idx);
                  return (
                    <div 
                      key={idx}
                      onClick={() => toggleHabit(idx)}
                      className={`flex items-start gap-4 p-3.5 rounded-2xl border transition-all duration-300 select-none ${
                        alreadyCheckedIn 
                          ? isChecked 
                            ? 'bg-emerald-500/10 border-emerald-500/20 text-slate-300' 
                            : 'bg-slate-900/40 border-slate-800/30 text-slate-500 opacity-60'
                          : isChecked
                            ? 'bg-emerald-500/5 hover:bg-emerald-500/10 border-emerald-500/40 text-white cursor-pointer'
                            : 'bg-slate-900/30 hover:bg-slate-900/60 border-slate-800/80 hover:border-slate-700 text-slate-400 cursor-pointer'
                      }`}
                    >
                      <button 
                        type="button"
                        disabled={alreadyCheckedIn}
                        className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center border transition-all duration-200 outline-none ${
                          isChecked 
                            ? 'bg-emerald-500 border-emerald-500 text-slate-950 scale-105' 
                            : 'border-slate-700 bg-slate-950'
                        }`}
                      >
                        {isChecked && <Check size={14} className="stroke-[3]" />}
                      </button>
                      <div className="flex-1">
                        <p className={`text-sm font-semibold leading-tight ${isChecked ? 'text-white' : 'text-slate-300'}`}>
                          {h.name}
                        </p>
                        <p className="text-xs text-slate-500 font-medium mt-1 leading-normal">{h.desc}</p>
                      </div>
                      <span className={`text-[10px] font-mono py-0.5 px-2 rounded-md font-bold ${
                        isChecked 
                          ? 'bg-emerald-500/10 text-emerald-400' 
                          : 'bg-slate-900 text-slate-500'
                      }`}>
                        +{h.pts} Pts
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Submit / Reward section */}
            <div className="mt-8 border-t border-slate-800/40 pt-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                    {l.bonuses}
                  </span>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
                      {l.baseBonus}: +20 Pts
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                      {l.habitsText}: +{selectedHabits.length * 5} Pts
                    </span>
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  {alreadyCheckedIn ? (
                    <motion.div 
                      key="checked-in"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="flex items-center gap-3.5 px-6 py-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-extrabold text-sm self-stretch sm:self-auto text-center justify-center shadow-lg"
                    >
                      <Check size={18} />
                      <span>{l.alreadyDone}</span>
                    </motion.div>
                  ) : (
                    <motion.button
                      key="btn-claim"
                      onClick={handleCheckInSubmit}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="py-4 px-8 rounded-2xl font-black text-sm bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 shadow-xl shadow-emerald-500/10 cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Sparkles size={16} />
                      <span>{l.claimBtn} (+{20 + selectedHabits.length * 5} Pts)</span>
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>

              {/* Just checked in micro notification message */}
              <AnimatePresence>
                {(justCheckedIn || (alreadyCheckedIn && stats.lastHabits && stats.lastHabits.length > 0)) && (
                  <motion.p 
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs text-slate-500 mt-4 leading-relaxed font-semibold italic text-center sm:text-left"
                  >
                    🎉 {isChinese 
                      ? `您今日低碳行動已記錄成功！累計減碳約 ${(selectedHabits.length * 0.15).toFixed(2)}kg CO₂！明天請繼續加油！` 
                      : `Your eco-actions today have been recorded! Saved approx ${(selectedHabits.length * 0.15).toFixed(2)}kg of CO₂! Keep up the amazing work!`}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Intro & Mission Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card3D glowColor="rgba(99, 102, 241, 0.15)" maxTilt={10}>
          <div className="h-full bg-slate-950/40 border border-white/5 rounded-[2.3rem] p-8 md:p-10 flex flex-col group text-slate-100">
            <div className="bg-indigo-500/10 border border-indigo-500/20 p-4 rounded-2xl text-indigo-400 w-fit mb-6 group-hover:scale-110 transition-transform duration-300">
              <Info size={28} />
            </div>
            <h2 className="text-2xl font-display font-black text-white mb-4 tracking-tight">{t.inspiration}</h2>
            <p className="text-slate-300 leading-relaxed font-semibold">
              {t.inspirationText}
            </p>
          </div>
        </Card3D>

        <Card3D glowColor="rgba(16, 185, 129, 0.15)" maxTilt={10}>
          <div className="h-full bg-slate-950/40 border border-white/5 rounded-[2.3rem] p-8 md:p-10 flex flex-col group text-slate-100">
            <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-2xl text-emerald-400 w-fit mb-6 group-hover:scale-110 transition-transform duration-300">
              <Target size={28} />
            </div>
            <h2 className="text-2xl font-display font-black text-white mb-4 tracking-tight">{t.mission}</h2>
            <p className="text-slate-300 leading-relaxed font-semibold">
              {t.missionText}
            </p>
          </div>
        </Card3D>
      </motion.div>

      {/* Stats Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={<Leaf size={28} />} 
          label={t.energySaved} 
          value={`${totalEnergySaved} kWh`} 
          gradient="from-emerald-500 to-teal-600" 
          delay={0.1}
        />
        <StatCard 
          icon={<DollarSign size={28} />} 
          label={t.moneySaved} 
          value={`$${totalMoneySaved}`} 
          gradient="from-blue-500 to-indigo-600" 
          delay={0.2}
        />
        <StatCard 
          icon={<TrendingDown size={28} />} 
          label={t.co2Saved} 
          value={`${totalCo2Saved} kg`} 
          gradient="from-cyan-500 to-blue-600" 
          delay={0.3}
        />
        <StatCard 
          icon={
            budgetStatus === 'DANGER' 
              ? <AlertTriangle size={28} className="text-white animate-bounce" /> 
              : budgetStatus === 'WARNING'
                ? <AlertTriangle size={28} className="text-white animate-pulse" />
                : <PiggyBank size={28} />
          } 
          label={
            budgetStatus === 'DANGER' 
              ? (isChinese ? '預算超支警報！' : 'Budget Overspent!') 
              : budgetStatus === 'WARNING'
                ? (isChinese ? '逼近預算上限' : 'Approaching Budget')
                : (isChinese ? '預算安全進度' : 'Eco-Budget Track')
          } 
          value={
            userProfile.monthlyBill > 0
              ? `${budgetRatio}%`
              : (isChinese ? '尚未設定' : 'Not Configured')
          } 
          gradient={
            budgetStatus === 'DANGER' 
              ? "from-rose-600 to-red-600 shadow-[0_0_20px_rgba(244,63,94,0.45)] border border-rose-400" 
              : budgetStatus === 'WARNING'
                ? "from-amber-500 to-orange-600"
                : "from-teal-500 to-emerald-500"
          } 
          delay={0.4}
        />
      </motion.div>

      {hasData ? (
        <>
          {/* Interactive Carbon Sandbox Forest & Scheduler Optimizer */}
          <motion.div variants={itemVariants} className="mt-2">
            <CarbonSimulator 
              totalCo2Saved={totalCo2Saved}
              activeLang={activeLang}
              appliances={appliances || []}
              userProfile={userProfile}
              stats={stats}
            />
          </motion.div>

          {/* Charts Section */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Monthly Trend - Spans 2 columns */}
            <motion.div 
              key={`chart-monthly-${energyDataKey}-${selectedInterval}`}
              initial={{ opacity: 0, y: 30, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 flex flex-col"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 mb-2">
                <div className="flex flex-wrap items-center gap-4">
                  <h3 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-3">
                    <div className="w-1.5 h-8 bg-emerald-500 rounded-full" />
                    {selectedInterval === 'weekly' 
                      ? (activeLang === 'zh' ? '用電趨勢 (週別)' : activeLang === 'jp' ? '消費傾向 (週別)' : activeLang === 'ko' ? '소비 추세 (주별)' : 'Weekly Consumption Trend (kWh)')
                      : selectedInterval === 'yearly'
                        ? (activeLang === 'zh' ? '用電趨勢 (年別)' : activeLang === 'jp' ? '消費傾向 (年別)' : activeLang === 'ko' ? '소비 추세 (연별)' : 'Yearly Consumption Trend (kWh)')
                        : t.monthlyTrend
                    }
                  </h3>

                  {/* High fidelity segmented pill control */}
                  <div className="flex bg-slate-100 p-1.5 rounded-[1.25rem] border border-slate-200/50 shadow-inner">
                    {(['weekly', 'monthly', 'yearly'] as const).map((interval) => {
                      const isSelected = selectedInterval === interval;
                      const labels = INTERVAL_TRANSLATIONS[activeLang] || INTERVAL_TRANSLATIONS.en;
                      return (
                        <button
                          key={interval}
                          onClick={() => setSelectedInterval(interval)}
                          className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-slate-900 text-white shadow-md shadow-slate-900/15'
                              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50/50'
                          }`}
                        >
                          {labels[interval]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={handleExportCSV}
                    className="flex items-center gap-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/40 text-emerald-700 px-4 py-2.5 rounded-xl text-sm font-black transition-all hover:scale-[1.02] active:scale-[0.98] shadow-sm shadow-emerald-500/5 cursor-pointer"
                  >
                    <Download size={15} className="text-emerald-500 stroke-[2.5]" />
                    <span>{activeLang === 'zh' ? '匯出 CSV' : activeLang === 'jp' ? 'CSV出力' : activeLang === 'ko' ? 'CSV 내보내기' : 'Export CSV'}</span>
                  </button>
                  <button 
                    onClick={handleExportJSON}
                    className="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/40 text-indigo-700 px-4 py-2.5 rounded-xl text-sm font-black transition-all hover:scale-[1.02] active:scale-[0.98] shadow-sm shadow-indigo-500/5 cursor-pointer"
                    title={activeLang === 'zh' ? '備份個人歷史數據為 JSON 格式' : activeLang === 'jp' ? '履歴をJSONでバックアップします' : activeLang === 'ko' ? '사용 이력을 JSON으로 백업합니다' : 'Backup your usage tracking history to JSON'}
                  >
                    <Database size={15} className="text-indigo-500 stroke-[2.5]" />
                    <span>{activeLang === 'zh' ? '備份 JSON' : activeLang === 'jp' ? 'JSONバックアップ' : activeLang === 'ko' ? 'JSON 백업' : 'Backup JSON'}</span>
                  </button>
                  {onRefreshData && (
                    <button 
                      onClick={onRefreshData}
                      className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 rounded-xl text-sm font-bold transition-colors cursor-pointer"
                    >
                      <RefreshCw size={16} />
                      Refresh Data
                    </button>
                  )}
                </div>
              </div>
              <p className="text-slate-500 text-sm font-medium mb-6">
                {(INTERVAL_TRANSLATIONS[activeLang] || INTERVAL_TRANSLATIONS.en).desc}
              </p>
              <div className="h-[350px]">
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 15 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full h-full"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart 
                      data={chartData}
                      onClick={(state: any) => {
                        if (state && state.activePayload && state.activePayload.length > 0) {
                          setSelectedPoint(state.activePayload[0].payload);
                        }
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      <CartesianGrid strokeDasharray="8 8" stroke="#f1f5f9" vertical={false} />
                      <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} fontWeight={700} tickLine={false} axisLine={false} dy={10} />
                      <YAxis stroke="#94a3b8" fontSize={12} fontWeight={700} tickLine={false} axisLine={false} dx={-10} />
                      <Tooltip 
                        content={({ active, payload, label }) => {
                          if (active && payload && payload.length) {
                            const usageData = payload.find(p => p.dataKey === 'usage');
                            const averageData = payload.find(p => p.dataKey === 'average');
                            const usage = usageData ? Number(usageData.value) : 0;
                            const average = averageData ? Number(averageData.value) : 0;
                            const diff = average - usage;
                            const isSaving = diff > 0;
                            
                            return (
                              <div className="bg-slate-900 border border-slate-800 rounded-[1.5rem] p-4 shadow-2xl text-white min-w-[220px]">
                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 font-mono">{label}</p>
                                <div className="space-y-1.5 font-sans font-semibold text-sm">
                                  <div className="flex justify-between items-center gap-4">
                                    <span className="flex items-center gap-1.5 text-emerald-400 text-xs">
                                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                      {activeLang === 'zh' ? '用電量' : activeLang === 'jp' ? '使用量' : activeLang === 'ko' ? '사용량' : 'Usage'}:
                                    </span>
                                    <span className="font-mono font-black text-xs">{usage.toLocaleString()} kWh</span>
                                  </div>
                                  <div className="flex justify-between items-center gap-4">
                                    <span className="flex items-center gap-1.5 text-slate-400 text-xs">
                                      <span className="w-2 h-2 rounded-full bg-slate-400" />
                                      {activeLang === 'zh' ? '社區平均' : activeLang === 'jp' ? '地域平均' : activeLang === 'ko' ? '지역 평균' : 'Community Avg'}:
                                    </span>
                                    <span className="font-mono font-black text-xs">{average.toLocaleString()} kWh</span>
                                  </div>
                                  
                                  <div className="pt-2 mt-2 border-t border-slate-800">
                                    {diff !== 0 ? (
                                      <div className={`p-2 rounded-xl text-[11px] font-black flex items-center justify-between gap-2 ${
                                        isSaving 
                                          ? 'bg-emerald-500/15 text-emerald-400' 
                                          : 'bg-rose-500/15 text-rose-400'
                                      }`}>
                                        <span>
                                          {isSaving 
                                            ? (activeLang === 'zh' ? '較平均省' : activeLang === 'jp' ? '平均より節約' : activeLang === 'ko' ? '평균 대비 절약' : 'Saved vs Avg')
                                            : (activeLang === 'zh' ? '較平均多' : activeLang === 'jp' ? '平均より過剰' : activeLang === 'ko' ? '평균 대비 초과' : 'Over vs Avg')
                                          }:
                                        </span>
                                        <span className="font-mono">
                                          {isSaving ? '↓' : '↑'} {Math.abs(diff).toLocaleString(undefined, { maximumFractionDigits: 1 })} kWh
                                        </span>
                                      </div>
                                    ) : (
                                      <div className="p-2 rounded-xl text-[11px] font-black flex items-center justify-between gap-2 bg-slate-800 text-slate-300">
                                        <span>{activeLang === 'zh' ? '與平均持平' : activeLang === 'jp' ? '平均と同等' : activeLang === 'ko' ? '평균 동일' : 'Equal to Avg'}</span>
                                        <span className="font-mono">±0 kWh</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="usage" 
                        stroke="#10b981" 
                        strokeWidth={5} 
                        dot={{ r: 6, fill: '#10b981', strokeWidth: 0 }} 
                        activeDot={{ r: 10, stroke: '#fff', strokeWidth: 4 }}
                        name="You"
                        isAnimationActive={true}
                        animationDuration={1300}
                        animationEasing="ease-out"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="average" 
                        stroke="#cbd5e1" 
                        strokeWidth={3} 
                        strokeDasharray="10 10" 
                        dot={false}
                        name="Avg."
                        isAnimationActive={true}
                        animationDuration={1300}
                        animationEasing="ease-out"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </motion.div>
              </div>

              {/* Projected Savings Indicator Panel */}
              {projection && (
                <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col gap-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-2xl ${projection.percentReduction > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                        <PiggyBank size={20} className="stroke-[2.5]" />
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-slate-800 tracking-tight">
                          {(PROJECTION_TRANSLATIONS[activeLang] || PROJECTION_TRANSLATIONS.en).title}
                        </h4>
                        <p className="text-xs font-semibold text-slate-400">
                          {(PROJECTION_TRANSLATIONS[activeLang] || PROJECTION_TRANSLATIONS.en).desc}
                        </p>
                      </div>
                    </div>

                    <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black border uppercase tracking-wider ${
                      projection.percentReduction > 0 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200/40' 
                        : 'bg-rose-50 text-rose-700 border-rose-200/40'
                    }`}>
                      <Sparkles size={13} className={projection.percentReduction > 0 ? 'animate-pulse text-emerald-500' : 'text-rose-500'} />
                      <span>
                        {projection.percentReduction > 0 
                          ? (PROJECTION_TRANSLATIONS[activeLang] || PROJECTION_TRANSLATIONS.en).titleActive 
                          : (PROJECTION_TRANSLATIONS[activeLang] || PROJECTION_TRANSLATIONS.en).titleInactive}
                      </span>
                    </div>
                  </div>

                  {/* Twin Metrics comparison: Latest vs Historical */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-slate-50/70 border border-slate-100/50 p-4 rounded-3xl flex flex-col justify-between gap-2">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">
                        {(PROJECTION_TRANSLATIONS[activeLang] || PROJECTION_TRANSLATIONS.en).historicalLabel}
                      </span>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-lg font-black text-slate-700 font-mono">
                          {Math.round(projection.historicalAvgUsage).toLocaleString()}
                        </span>
                        <span className="text-xs font-bold text-slate-400">kWh</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-semibold">
                        {selectedInterval === 'weekly' ? 'Weekly base' : selectedInterval === 'yearly' ? 'Yearly base' : 'Monthly base'}
                      </span>
                    </div>

                    <div className="bg-slate-50/70 border border-slate-100/50 p-4 rounded-3xl flex flex-col justify-between gap-2">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">
                        {(PROJECTION_TRANSLATIONS[activeLang] || PROJECTION_TRANSLATIONS.en).currentLabel}
                      </span>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-lg font-black text-slate-800 font-mono">
                          {Math.round(projection.currentUsage).toLocaleString()}
                        </span>
                        <span className="text-xs font-bold text-slate-400">kWh</span>
                      </div>
                      <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 border border-emerald-100/60 px-1.5 py-0.5 rounded-md w-fit font-sans">
                        {selectedInterval === 'weekly' ? 'Latest Week' : selectedInterval === 'yearly' ? 'Latest Year' : 'Latest Month'}
                      </span>
                    </div>

                    <div className={`border p-4 rounded-3xl flex flex-col justify-between gap-2 ${
                      projection.percentReduction > 0 
                        ? 'bg-emerald-50/30 border-emerald-100' 
                        : 'bg-rose-50/30 border-rose-100'
                    }`}>
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">
                        {(PROJECTION_TRANSLATIONS[activeLang] || PROJECTION_TRANSLATIONS.en).reductionLabel}
                      </span>
                      <div className="flex items-baseline gap-1.5">
                        <span className={`text-xl font-black font-mono flex items-center gap-1 ${
                          projection.percentReduction > 0 ? 'text-emerald-600' : 'text-rose-600'
                        }`}>
                          {projection.percentReduction > 0 ? '↓' : '↑'}{Math.abs(projection.percentReduction).toFixed(1)}
                        </span>
                        <span className={`text-xs font-black ${
                          projection.percentReduction > 0 ? 'text-emerald-500' : 'text-rose-500'
                        }`}>%</span>
                      </div>
                      <span className="text-[10px] font-bold text-slate-400">
                        {projection.percentReduction > 0 ? 'Energy Savings' : 'Usage Increase'}
                      </span>
                    </div>
                  </div>

                  {/* Summary / Forecast Callout Box */}
                  <div className={`p-5 rounded-3xl border text-sm font-medium leading-relaxed ${
                    projection.percentReduction > 0 
                      ? 'bg-emerald-50/15 border-emerald-100/40 text-slate-600' 
                      : 'bg-rose-50/15 border-rose-100/40 text-slate-600'
                  }`}>
                    {projection.percentReduction > 0 ? (
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <p className="flex items-center gap-1.5 font-bold text-emerald-700">
                            <Sparkles size={14} className="text-emerald-500" />
                            {(PROJECTION_TRANSLATIONS[activeLang] || PROJECTION_TRANSLATIONS.en).projectedTitle} (
                              {(PROJECTION_TRANSLATIONS[activeLang] || PROJECTION_TRANSLATIONS.en).periodLabels[projection.projectionLabelKey]}
                            )
                          </p>
                          <p className="text-xs font-semibold text-slate-500">
                            {(PROJECTION_TRANSLATIONS[activeLang] || PROJECTION_TRANSLATIONS.en).savingsDesc
                              .replace('{kwh}', Math.round(projection.projectedSavingsUsage).toLocaleString())
                              .replace('{period}', (PROJECTION_TRANSLATIONS[activeLang] || PROJECTION_TRANSLATIONS.en).periodLabels[projection.projectionLabelKey])}
                          </p>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <div className="bg-emerald-50 border border-emerald-100 p-2.5 rounded-2xl flex flex-col items-center min-w-[100px]">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                              {(PROJECTION_TRANSLATIONS[activeLang] || PROJECTION_TRANSLATIONS.en).costSavings.split(' ')[2] || 'Saved'}
                            </span>
                            <span className="text-sm font-black text-emerald-600 font-mono">
                              ${Math.round(projection.projectedSavingsCost).toLocaleString()}
                            </span>
                            <span className="text-[9px] font-bold text-slate-400 uppercase">HKD</span>
                          </div>

                          <div className="bg-teal-50 border border-teal-100 p-2.5 rounded-2xl flex flex-col items-center min-w-[100px]">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                              CO₂ COﬀset
                            </span>
                            <span className="text-sm font-black text-teal-600 font-mono">
                              {Math.round(projection.projectedSavingsUsage * 0.7).toLocaleString()}
                            </span>
                            <span className="text-[9px] font-bold text-slate-400 uppercase">kg</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex gap-4">
                        <div className="p-1 text-rose-500">
                          <AlertTriangle size={20} />
                        </div>
                        <div className="space-y-1">
                          <p className="font-bold text-rose-700">
                            {(PROJECTION_TRANSLATIONS[activeLang] || PROJECTION_TRANSLATIONS.en).titleInactive}
                          </p>
                          <p className="text-xs text-slate-500 font-semibold">
                            {(PROJECTION_TRANSLATIONS[activeLang] || PROJECTION_TRANSLATIONS.en).noSavingsDesc
                              .replace('{val}', Math.abs(projection.percentReduction).toFixed(1))}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </motion.div>

            {/* Appliance Breakdown - Spans 1 column */}
            <motion.div 
              key={`chart-breakdown-${breakdownKey}`}
              initial={{ opacity: 0, y: 30, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
              className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 flex flex-col"
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-3">
                  <div className="w-1.5 h-8 bg-amber-500 rounded-full" />
                  Consumption Breakdown
                </h3>
              </div>
              <p className="text-slate-500 text-sm font-medium mb-6">
                Shows which registered appliances are draining the most energy right now based on their power and hours.
              </p>
              <div className="h-[350px]">
                {applianceBreakdown.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={applianceBreakdown}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                        isAnimationActive={true}
                        animationDuration={1000}
                        animationEasing="ease-out"
                        label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                          const RADIAN = Math.PI / 180;
                          const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                          const x = cx + radius * Math.cos(-midAngle * RADIAN);
                          const y = cy + radius * Math.sin(-midAngle * RADIAN);
                          if (percent < 0.05) return null;
                          return (
                            <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" className="text-xs font-bold">
                              {`${(percent * 100).toFixed(0)}%`}
                            </text>
                          );
                        }}
                        labelLine={false}
                      >
                        {applianceBreakdown.map((entry, index) => (
                           <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value: number) => {
                          const total = applianceBreakdown.reduce((sum, item) => sum + item.value, 0);
                          const percent = ((value / total) * 100).toFixed(1);
                          return [`${value} kWh (${percent}%)`, 'Usage'];
                        }}
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400 font-medium text-center">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                      <Info size={24} className="text-slate-300" />
                    </div>
                    <p>Add appliances to see your<br/>consumption breakdown</p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>

          {/* Secondary Charts Row */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <motion.div 
              key={`chart-cost-${energyDataKey}`}
              initial={{ opacity: 0, y: 30, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 flex flex-col"
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-3">
                  <div className="w-1.5 h-8 bg-blue-500 rounded-full" />
                  {t.usageAnalysis} ($)
                </h3>
              </div>
              <p className="text-slate-500 text-sm font-medium mb-6">
                Calculates the hard monetary cost of your energy footprint. Let's aim to keep the blue bars small!
              </p>
              <div className="h-[350px]">
                <motion.div
                  initial={{ opacity: 0, scaleY: 0 }}
                  animate={{ opacity: 1, scaleY: 1 }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full h-full origin-bottom"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={energyData}>
                      <CartesianGrid strokeDasharray="8 8" stroke="#f1f5f9" vertical={false} />
                      <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} fontWeight={700} tickLine={false} axisLine={false} dy={10} />
                      <YAxis stroke="#94a3b8" fontSize={12} fontWeight={700} tickLine={false} axisLine={false} dx={-10} />
                      <Tooltip 
                         cursor={{fill: '#f8fafc'}}
                         contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '16px' }}
                      />
                      <Bar 
                        dataKey="cost" 
                        fill="#3b82f6" 
                        radius={[12, 12, 4, 4]} 
                        name="Cost"
                        isAnimationActive={true}
                        animationDuration={1100}
                        animationEasing="ease-out"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </motion.div>
              </div>
            </motion.div>

            <motion.div 
              key={`chart-comparison-${energyDataKey}`}
              initial={{ opacity: 0, y: 30, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
              className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 flex flex-col"
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-3">
                  <div className="w-1.5 h-8 bg-purple-500 rounded-full" />
                  Regional Comparison
                </h3>
              </div>
              <p className="text-slate-500 text-sm font-medium mb-6">
                A 6-month snapshot showing your efficiency against the average household of your size in Hong Kong.
              </p>
              <div className="h-[350px]">
                <motion.div
                  initial={{ opacity: 0, scaleY: 0 }}
                  animate={{ opacity: 1, scaleY: 1 }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
                  className="w-full h-full origin-bottom"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={energyData.length > 6 ? energyData.slice(-6) : energyData}>
                      <CartesianGrid strokeDasharray="8 8" stroke="#f1f5f9" vertical={false} />
                      <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} fontWeight={700} tickLine={false} axisLine={false} dy={10} />
                      <YAxis stroke="#94a3b8" fontSize={12} fontWeight={700} tickLine={false} axisLine={false} dx={-10} />
                      <Tooltip 
                        cursor={{fill: '#f8fafc'}}
                        content={({ active, payload, label }) => {
                          if (active && payload && payload.length) {
                            const usageData = payload.find(p => p.dataKey === 'usage');
                            const averageData = payload.find(p => p.dataKey === 'average');
                            const usage = usageData ? Number(usageData.value) : 0;
                            const average = averageData ? Number(averageData.value) : 0;
                            const diff = average - usage;
                            const isSaving = diff > 0;
                            
                            return (
                              <div className="bg-slate-900 border border-slate-800 rounded-[1.5rem] p-4 shadow-2xl text-white min-w-[220px]">
                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 font-mono">{label}</p>
                                <div className="space-y-1.5 font-sans font-semibold text-sm">
                                  <div className="flex justify-between items-center gap-4">
                                    <span className="flex items-center gap-1.5 text-emerald-400 text-xs text-left">
                                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                      {activeLang === 'zh' ? '用電量' : activeLang === 'jp' ? '使用量' : activeLang === 'ko' ? '사용량' : 'Usage'}:
                                    </span>
                                    <span className="font-mono font-black text-xs text-right">{usage.toLocaleString()} kWh</span>
                                  </div>
                                  <div className="flex justify-between items-center gap-4">
                                    <span className="flex items-center gap-1.5 text-slate-400 text-xs text-left">
                                      <span className="w-2 h-2 rounded-full bg-slate-400" />
                                      {activeLang === 'zh' ? '社區平均' : activeLang === 'jp' ? '地域平均' : activeLang === 'ko' ? '지역 평균' : 'Community Avg'}:
                                    </span>
                                    <span className="font-mono font-black text-xs text-right">{average.toLocaleString()} kWh</span>
                                  </div>
                                  
                                  <div className="pt-2 mt-2 border-t border-slate-800">
                                    {diff !== 0 ? (
                                      <div className={`p-2 rounded-xl text-[11px] font-black flex items-center justify-between gap-2 ${
                                        isSaving 
                                          ? 'bg-emerald-500/15 text-emerald-400' 
                                          : 'bg-rose-500/15 text-rose-400'
                                      }`}>
                                        <span>
                                          {isSaving 
                                            ? (activeLang === 'zh' ? '較平均省' : activeLang === 'jp' ? '平均より節約' : activeLang === 'ko' ? '평균 대비 절약' : 'Saved vs Avg')
                                            : (activeLang === 'zh' ? '較平均多' : activeLang === 'jp' ? '平均より過剰' : activeLang === 'ko' ? '평균 대비 초과' : 'Over vs Avg')
                                          }:
                                        </span>
                                        <span className="font-mono">
                                          {isSaving ? '↓' : '↑'} {Math.abs(diff).toLocaleString(undefined, { maximumFractionDigits: 1 })} kWh
                                        </span>
                                      </div>
                                    ) : (
                                      <div className="p-2 rounded-xl text-[11px] font-black flex items-center justify-between gap-2 bg-slate-800 text-slate-300">
                                        <span>{activeLang === 'zh' ? '與平均持平' : activeLang === 'jp' ? '平均と同等' : activeLang === 'ko' ? '평균 동일' : 'Equal to Avg'}</span>
                                        <span className="font-mono">±0 kWh</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Bar 
                        dataKey="usage" 
                        fill="#10b981" 
                        radius={[8, 8, 0, 0]} 
                        name="You (kWh)"
                        isAnimationActive={true}
                        animationDuration={1100}
                        animationEasing="ease-out"
                      />
                      <Bar 
                        dataKey="average" 
                        fill="#cbd5e1" 
                        radius={[8, 8, 0, 0]} 
                        name="Regional Avg (kWh)"
                        isAnimationActive={true}
                        animationDuration={1100}
                        animationEasing="ease-out"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>

          {/* Usage History Section */}
          <motion.div 
            variants={itemVariants}
            className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 flex flex-col"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 mb-2">
              <h3 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-3">
                <div className="w-1.5 h-8 bg-teal-500 rounded-full" />
                {(TABLE_TRANSLATIONS[activeLang] || TABLE_TRANSLATIONS.en).title}
              </h3>
              <div className="flex items-center gap-2">
                <button 
                  onClick={handleExportCSV}
                  className="flex items-center gap-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/40 text-emerald-700 px-4 py-2.5 rounded-xl text-sm font-black transition-all hover:scale-[1.02] active:scale-[0.98] shadow-sm shadow-emerald-500/5 cursor-pointer"
                >
                  <Download size={15} className="text-emerald-500 stroke-[2.5]" />
                  <span>{activeLang === 'zh' ? '下載 CSV' : activeLang === 'jp' ? 'CSVダウンロード' : activeLang === 'ko' ? 'CSV 다운로드' : 'Download CSV'}</span>
                </button>
                <button 
                  onClick={handleExportJSON}
                  className="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/40 text-indigo-700 px-4 py-2.5 rounded-xl text-sm font-black transition-all hover:scale-[1.02] active:scale-[0.98] shadow-sm shadow-indigo-500/5 cursor-pointer"
                  title={activeLang === 'zh' ? '備份為 JSON' : activeLang === 'jp' ? 'JSONバックアップ' : activeLang === 'ko' ? 'JSON 백업' : 'Backup as JSON'}
                >
                  <Database size={15} className="text-indigo-500 stroke-[2.5]" />
                  <span>{activeLang === 'zh' ? '備份 JSON' : activeLang === 'jp' ? 'JSONバックアップ' : activeLang === 'ko' ? 'JSON 백업' : 'Backup JSON'}</span>
                </button>
              </div>
            </div>
            <p className="text-slate-500 text-sm font-medium mb-6">
              {(TABLE_TRANSLATIONS[activeLang] || TABLE_TRANSLATIONS.en).subtitle}
            </p>

            <div className="overflow-x-auto rounded-3xl border border-slate-100 shadow-sm bg-slate-50/50">
              <table className="w-full text-left border-collapse min-w-[650px]">
                <thead>
                  <tr className="bg-slate-100/70 border-b border-slate-200/50 text-[#475569] text-xs font-black uppercase tracking-wider">
                    <th className="px-6 py-4">{(TABLE_TRANSLATIONS[activeLang] || TABLE_TRANSLATIONS.en).colMonth}</th>
                    <th className="px-6 py-4 text-right">{(TABLE_TRANSLATIONS[activeLang] || TABLE_TRANSLATIONS.en).colUsage}</th>
                    <th className="px-6 py-4 text-right">{(TABLE_TRANSLATIONS[activeLang] || TABLE_TRANSLATIONS.en).colCost}</th>
                    <th className="px-6 py-4 text-right">{(TABLE_TRANSLATIONS[activeLang] || TABLE_TRANSLATIONS.en).colAvg}</th>
                    <th className="px-6 py-4 text-center">{(TABLE_TRANSLATIONS[activeLang] || TABLE_TRANSLATIONS.en).colStatus}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm font-semibold text-slate-700">
                  {energyData.map((d) => {
                    const diff = d.average - d.usage;
                    const pct = d.average > 0 ? Math.round((Math.abs(diff) / d.average) * 100) : 0;
                    const isSaving = diff > 0;
                    const isEven = diff === 0;

                    return (
                      <tr 
                        key={d.month} 
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="px-6 py-4 flex items-center gap-3 font-bold text-slate-900">
                          <span className={`w-2.5 h-2.5 rounded-full ${isSaving ? 'bg-emerald-500' : isEven ? 'bg-slate-400' : 'bg-amber-400'}`} />
                          {d.month}
                        </td>
                        <td className="px-6 py-4 text-right font-mono text-xs">{d.usage} kWh</td>
                        <td className="px-6 py-4 text-right font-mono text-xs text-slate-900 font-bold">${d.cost}</td>
                        <td className="px-6 py-4 text-right font-mono text-xs text-slate-400">{d.average} kWh</td>
                        <td className="px-6 py-4 text-center">
                          {isEven ? (
                            <span className="inline-flex px-3 py-1 rounded-full text-xs font-bold leading-5 bg-slate-100 text-slate-600">
                              {(TABLE_TRANSLATIONS[activeLang] || TABLE_TRANSLATIONS.en).onTarget}
                            </span>
                          ) : isSaving ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold leading-5 bg-emerald-50 text-emerald-600 border border-emerald-100/50">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-[pulse_1.5s_infinite]" />
                              {(TABLE_TRANSLATIONS[activeLang] || TABLE_TRANSLATIONS.en).savedText.replace('{pct}', String(pct))}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold leading-5 bg-amber-50 text-amber-600 border border-amber-100/50">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                              {(TABLE_TRANSLATIONS[activeLang] || TABLE_TRANSLATIONS.en).overText.replace('{pct}', String(pct))}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </motion.div>
        </>
      ) : (
        <motion.div variants={itemVariants} className="text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-slate-200 shadow-inner">
           <div className="bg-slate-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce">
             <Leaf className="text-slate-300" size={48} />
           </div>
           <h3 className="text-3xl font-black text-slate-800 mb-4 tracking-tight">{t.noDataTitle}</h3>
           <p className="text-slate-500 max-w-lg mx-auto mb-10 text-lg font-medium">
             {t.noDataDesc}
           </p>
           <button 
            onClick={onNavigateToAppliances}
            className="bg-slate-900 hover:bg-slate-800 text-white px-10 py-5 rounded-2xl font-black text-lg transition-all shadow-2xl active:scale-95 flex items-center gap-3 mx-auto"
          >
            {t.goToAppliances}
            <ArrowRight size={22} />
          </button>
        </motion.div>
      )}

      {/* Share Achievements Modal */}
      <AnimatePresence>
        {isShareModalOpen && (
          <div key="share-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsShareModalOpen(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            
            {/* Modal Container */}
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="bg-slate-900 rounded-[2.5rem] border border-slate-800 p-8 w-full max-w-lg shadow-2xl relative z-10 text-white overflow-hidden"
            >
              {/* Background Glow */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
              
              {/* Close Button */}
              <button 
                onClick={() => setIsShareModalOpen(false)}
                className="absolute top-6 right-6 p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors outline-none cursor-pointer"
              >
                <X size={18} />
              </button>
              
              {/* Header */}
              <div className="mb-6">
                <div className="inline-flex p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 mb-4 border border-emerald-500/20">
                  <Share2 size={24} />
                </div>
                <h3 className="text-2xl font-black tracking-tight text-white mb-2">
                  {isChinese ? '分享您的節電成果' : 'Share Your Achievements'}
                </h3>
                <p className="text-slate-400 text-sm font-medium leading-relaxed">
                  {isChinese 
                    ? '向朋友展示您的能源效益與低碳生活，邀請他們一同成為環保達人！' 
                    : 'Spread the word about your real-world progress and inspire others to lead a sustainable lifestyle.'}
                </p>
              </div>
              
              {/* Achievement Card Preview */}
              <div className="bg-slate-950/60 rounded-3xl border border-slate-800/80 p-6 mb-6 relative overflow-hidden">
                <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
                <div className="flex items-center justify-between mb-4 border-b border-slate-800/80 pb-3">
                  <span className="text-xs font-bold tracking-wider uppercase text-emerald-400">
                    {isChinese ? '5星級節電專家認證' : '5-STAR CERTIFIED SAVER'}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">
                    {new Date().toLocaleDateString(isChinese ? 'zh-HK' : 'en-US', { year: 'numeric', month: 'short' })}
                  </span>
                </div>
                
                <p className="text-sm md:text-base font-semibold leading-relaxed text-slate-200 italic mb-5">
                  "{shareText}"
                </p>
                
                {/* Mini Stats Badges inside preview */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="bg-slate-900/60 rounded-xl p-3 border border-slate-800 flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                      <Leaf size={14} />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500 font-bold uppercase">{t.energySaved}</p>
                      <p className="text-xs font-extrabold text-white">{totalEnergySaved} kWh</p>
                    </div>
                  </div>
                  <div className="bg-slate-900/60 rounded-xl p-3 border border-slate-800 flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400">
                      <TrendingDown size={14} />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500 font-bold uppercase">{t.co2Saved}</p>
                      <p className="text-xs font-extrabold text-white">{totalCo2Saved} kg</p>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Share Outlets */}
              <div className="space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">
                  {isChinese ? '選擇平台' : 'SELECT PLATFORM'}
                </span>
                
                <div className="grid grid-cols-3 gap-3">
                  <a 
                    href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-slate-800/50 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 transition-all text-slate-300 hover:text-white"
                  >
                    <Twitter size={20} className="text-sky-400 fill-current" />
                    <span className="text-xs font-bold">Twitter</span>
                  </a>
                  
                  <a 
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.origin)}&quote=${encodeURIComponent(shareText)}`}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-slate-800/50 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 transition-all text-slate-300 hover:text-white"
                  >
                    <Facebook size={20} className="text-blue-500 fill-current" />
                    <span className="text-xs font-bold">Facebook</span>
                  </a>
                  
                  <a 
                    href={`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-slate-800/50 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 transition-all text-slate-300 hover:text-white"
                  >
                    <MessageSquare size={20} className="text-emerald-400 fill-current" />
                    <span className="text-xs font-bold">WhatsApp</span>
                  </a>
                </div>
                
                {/* Copy Links / Web share */}
                <div className="flex gap-2">
                  <button 
                    onClick={handleCopyLink}
                    className="flex-1 py-3.5 px-4 bg-slate-800 hover:bg-slate-700 border border-slate-800 hover:border-slate-700 rounded-2xl font-bold text-sm transition-all text-slate-200 flex items-center justify-center gap-2 cursor-pointer outline-none focus:ring-2 focus:ring-emerald-500/30"
                  >
                    {copySuccess ? (
                      <>
                        <Check size={16} className="text-emerald-400" />
                        <span className="text-emerald-400">{isChinese ? '已複製！' : 'Copied!'}</span>
                      </>
                    ) : (
                      <>
                        <Copy size={16} />
                        <span>{isChinese ? '複製分享內容' : 'Copy Message'}</span>
                      </>
                    )}
                  </button>
                  
                  {typeof navigator.share === 'function' && (
                    <button 
                      onClick={handleNativeShare}
                      className="py-3.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer outline-none focus:ring-2 focus:ring-emerald-400/30 shadow-lg shadow-emerald-500/10"
                    >
                      <Share2 size={16} />
                      <span>{isChinese ? '系統分享' : 'System Share'}</span>
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <PeriodDetailModal
        isOpen={selectedPoint !== null}
        onClose={() => setSelectedPoint(null)}
        dataPoint={selectedPoint}
        activeLang={activeLang}
        selectedInterval={selectedInterval}
        userProfile={userProfile}
      />

      <QuickEcoTipModal
        stats={stats}
        onUpdateStats={onUpdateStats}
        lang={activeLang}
        isChinese={isChinese}
        manualTrigger={isEcoTipOpen}
        onManualClose={() => setIsEcoTipOpen(false)}
      />
    </motion.div>
  );
};

export default Dashboard;