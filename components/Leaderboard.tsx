import React, { useEffect, useState } from 'react';
import { Translation, Badge, UserProfile, UserStats } from '../types';
import { Trophy, Medal, User, Leaf, Home, Layout, Maximize2, Building, Sparkles } from 'lucide-react';
import { BADGES } from '../constants';
import { db } from '../firebase';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { motion } from 'motion/react';

interface LeaderboardProps {
  t: Translation;
  currentUserId: string | null;
  userProfile?: UserProfile;
  stats?: UserStats;
}

const LANDSCAPE_FILTER_TRANSLATIONS: Record<string, Record<'all' | 'small' | 'medium' | 'large' | 'filterLabel' | 'yourFootprint' | 'footprintCompareMsg' | 'houseUnitSqm' | 'houseUnitSqft', string>> = {
  en: {
    all: 'All Sizes',
    small: 'Small (<40 m²)',
    medium: 'Medium (40-60 m²)',
    large: 'Large (>60 m²)',
    filterLabel: 'Housing Footprint',
    yourFootprint: 'Matching Your Size:',
    footprintCompareMsg: 'Compare rankings with similar residential footings.',
    houseUnitSqm: 'm²',
    houseUnitSqft: 'sqft'
  },
  zh: {
    all: '所有住宅坪數',
    small: '小坪數住宅 (<40 m²)',
    medium: '中坪數住宅 (40-60 m²)',
    large: '大坪數住宅 (>60 m²)',
    filterLabel: '住宅空間篩選',
    yourFootprint: '匹配您的空間：',
    footprintCompareMsg: '與具有相似空間規模的鄰居儲能競賽比較。',
    houseUnitSqm: '平方米',
    houseUnitSqft: '平方呎'
  },
  jp: {
    all: '全サイズ',
    small: 'コンパクト (<40 m²)',
    medium: '標準 (40-60 m²)',
    large: 'ファミリー (>60 m²)',
    filterLabel: '広さでの絞り込み',
    yourFootprint: 'あなたと同じ広さ：',
    footprintCompareMsg: '同等の住居専有面積を持つ隣人と競い合いましょう。',
    houseUnitSqm: '㎡',
    houseUnitSqft: 'sqft'
  },
  ko: {
    all: '전체 평형',
    small: '소형 거주 (<40 m²)',
    medium: '중형 거주 (40-60 m²)',
    large: '대형 거주 (>60 m²)',
    filterLabel: '주거 전용면적 설정',
    yourFootprint: '내 면적 매칭:',
    footprintCompareMsg: '거주 평형이 비슷한 사용자들과의 효율 순위 비교입니다.',
    houseUnitSqm: '㎡',
    houseUnitSqft: '평'
  }
};

interface LeaderboardEntry {
  uid: string;
  name: string;
  avatar: string;
  points: number;
  level: number;
  badges: Badge[];
  savingsDaily?: number;
  savingsWeekly?: number;
  savingsMonthly?: number;
  apartmentSize?: number;
  apartmentUnit?: 'sqm' | 'sqft';
  type?: string;
}

type Timeframe = 'daily' | 'weekly' | 'monthly';

const Leaderboard: React.FC<LeaderboardProps> = ({ t, currentUserId, userProfile, stats }) => {
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState<Timeframe>('monthly');
  const [sizeFilter, setSizeFilter] = useState<'all' | 'small' | 'medium' | 'large'>('all');

  const activeLang = (() => {
    if (t.welcome.includes('환영')) return 'ko';
    if (t.welcome.includes('ようこそ')) return 'jp';
    if (t.welcome.includes('歡迎') || t.welcome.includes('欢迎')) return 'zh';
    return 'en';
  })();

  const filterTranslations = LANDSCAPE_FILTER_TRANSLATIONS[activeLang] || LANDSCAPE_FILTER_TRANSLATIONS.en;

  const getNormalizedSizeSqm = (size: number, unit: string): number => {
    return unit === 'sqft' ? size / 10.764 : size;
  };

  const getSqmCategoryStr = (sqm: number): 'small' | 'medium' | 'large' => {
    if (sqm < 40) return 'small';
    if (sqm <= 60) return 'medium';
    return 'large';
  };

  useEffect(() => {
    setLoading(true);
    const sortField = timeframe === 'daily' ? 'savingsDaily' : timeframe === 'weekly' ? 'savingsWeekly' : 'savingsMonthly';
    
    const q = query(
      collection(db, 'leaderboard'),
      orderBy(sortField, 'desc'),
      limit(10)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const entries: LeaderboardEntry[] = [];
      snapshot.forEach((doc) => {
        entries.push(doc.data() as LeaderboardEntry);
      });
      
      // Fallback or Enrich data
      const mockEntries: LeaderboardEntry[] = [
        { uid: 'mock1', name: 'Karson Wong', avatar: '', points: 450, level: 5, badges: [BADGES[0], BADGES[1]], savingsDaily: 22, savingsWeekly: 180, savingsMonthly: 675, apartmentSize: 35, apartmentUnit: 'sqm', type: 'Apartment' },
        { uid: 'mock2', name: 'Martin Siu', avatar: '', points: 340, level: 4, badges: [BADGES[0]], savingsDaily: 17, savingsWeekly: 135, savingsMonthly: 512, apartmentSize: 52, apartmentUnit: 'sqm', type: 'Apartment' },
        { uid: 'mock3', name: 'Lavina Suen', avatar: '', points: 280, level: 3, badges: [BADGES[0]], savingsDaily: 14, savingsWeekly: 112, savingsMonthly: 420, apartmentSize: 75, apartmentUnit: 'sqm', type: 'House' },
        { uid: 'mock4', name: 'Alvin Cheng', avatar: '', points: 395, level: 4, badges: [BADGES[0]], savingsDaily: 20, savingsWeekly: 145, savingsMonthly: 590, apartmentSize: 28, apartmentUnit: 'sqm', type: 'Apartment' },
        { uid: 'mock5', name: 'Chloe Ho', avatar: '', points: 210, level: 2, badges: [BADGES[0]], savingsDaily: 11, savingsWeekly: 88, savingsMonthly: 310, apartmentSize: 45, apartmentUnit: 'sqm', type: 'Studio' },
        { uid: 'mock6', name: 'Marcus Tsang', avatar: '', points: 580, level: 6, badges: [BADGES[0], BADGES[1]], savingsDaily: 34, savingsWeekly: 250, savingsMonthly: 920, apartmentSize: 95, apartmentUnit: 'sqm', type: 'House' },
        { uid: 'mock7', name: 'Rachel Lau', avatar: '', points: 295, level: 3, badges: [BADGES[0]], savingsDaily: 15, savingsWeekly: 115, savingsMonthly: 460, apartmentSize: 38, apartmentUnit: 'sqm', type: 'Apartment' },
        { uid: 'mock8', name: 'Vincent Mok', avatar: '', points: 410, level: 5, badges: [BADGES[0], BADGES[1]], savingsDaily: 19, savingsWeekly: 140, savingsMonthly: 530, apartmentSize: 58, apartmentUnit: 'sqm', type: 'Apartment' },
      ];

      if (entries.length === 0) {
        // Enforce inserting actual logged-in user to the fallback mock
        const currentUidCheck = currentUserId || 'guest';
        if (!mockEntries.some(m => m.uid === currentUidCheck)) {
          mockEntries.push({
            uid: currentUidCheck,
            name: userProfile?.name || 'You',
            avatar: userProfile?.avatar || '',
            points: stats?.points || 120,
            level: stats?.level || 3,
            badges: stats?.badges || [BADGES[0]],
            savingsDaily: 15,
            savingsWeekly: 110,
            savingsMonthly: 450,
            apartmentSize: userProfile?.apartmentSize || 45,
            apartmentUnit: userProfile?.apartmentUnit || 'sqm',
            type: userProfile?.type || 'Apartment'
          });
        }
        mockEntries.sort((a, b) => (b[sortField] || 0) - (a[sortField] || 0));
        setLeaderboardData(mockEntries);
      } else {
        // Ensure standard footprint attributes populated on custom DB rows
        const updatedEntries = entries.map((entry, index) => ({
          ...entry,
          apartmentSize: entry.apartmentSize || (index % 3 === 0 ? 35 : index % 3 === 1 ? 52 : 78),
          apartmentUnit: entry.apartmentUnit || 'sqm',
          type: entry.type || 'Apartment'
        }));

        // Insert user if missing
        const currentUidCheck = currentUserId || 'guest';
        if (!updatedEntries.some(m => m.uid === currentUidCheck)) {
          updatedEntries.push({
            uid: currentUidCheck,
            name: userProfile?.name || 'You',
            avatar: userProfile?.avatar || '',
            points: stats?.points || 120,
            level: stats?.level || 3,
            badges: stats?.badges || [BADGES[0]],
            savingsDaily: 15,
            savingsWeekly: 110,
            savingsMonthly: 450,
            apartmentSize: userProfile?.apartmentSize || 45,
            apartmentUnit: userProfile?.apartmentUnit || 'sqm',
            type: userProfile?.type || 'Apartment'
          });
        }

        updatedEntries.sort((a, b) => (b[sortField] || 0) - (a[sortField] || 0));
        setLeaderboardData(updatedEntries);
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching leaderboard:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUserId, timeframe, userProfile, stats]);

  if (loading && leaderboardData.length === 0) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#4ade80]"></div>
      </div>
    );
  }

  // Active user normalized metadata
  const userSqmValue = userProfile ? getNormalizedSizeSqm(userProfile.apartmentSize, userProfile.apartmentUnit) : 45;
  const userCategory = getSqmCategoryStr(userSqmValue);
  const activeUserSqmLabel = filterTranslations[userCategory] || '';

  // Get current active metrics value
  const getSavingsValue = (entry: LeaderboardEntry) => {
    if (timeframe === 'daily') return entry.savingsDaily || 0;
    if (timeframe === 'weekly') return entry.savingsWeekly || 0;
    return entry.savingsMonthly || 0;
  };

  // Perform filtration inline based on housing footprint categories
  const filteredEntries = leaderboardData.filter(d => {
    if (sizeFilter === 'all') return true;
    const entrySqm = getNormalizedSizeSqm(d.apartmentSize || 45, d.apartmentUnit || 'sqm');
    return getSqmCategoryStr(entrySqm) === sizeFilter;
  });

  // Re-sort current view dynamically
  const activeSortField = timeframe === 'daily' ? 'savingsDaily' : timeframe === 'weekly' ? 'savingsWeekly' : 'savingsMonthly';
  filteredEntries.sort((a, b) => (b[activeSortField] || 0) - (a[activeSortField] || 0));

  const currentUserRank = filteredEntries.findIndex(d => d.uid === currentUserId) + 1;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.4 } }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="max-w-2xl mx-auto space-y-6 pb-12 font-sans"
    >
      <motion.div variants={itemVariants} className="text-center mb-8">
        <h2 className="text-2xl font-semibold text-[#f0fdf4] tracking-tight">{t.communityRank}</h2>
        <p className="text-[#9ca3af] mt-2 text-sm">Comparison with top energy savers in your community</p>
      </motion.div>

      {/* Primary timeframe selector controls */}
      <motion.div variants={itemVariants} className="flex justify-center mb-1">
        <div className="bg-[#111827] p-1 rounded-xl border border-white/10 inline-flex">
          {(['daily', 'weekly', 'monthly'] as Timeframe[]).map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors ${
                timeframe === tf 
                  ? 'bg-[#4ade80] text-[#0a1a0f]' 
                  : 'text-[#9ca3af] hover:text-[#f0fdf4]'
              }`}
            >
              {tf.charAt(0).toUpperCase() + tf.slice(1)}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Custom Footprint Adaptive Categories Control Board */}
      <motion.div 
        variants={itemVariants} 
        className="bg-[#111827] rounded-3xl p-5 border border-white/10 space-y-3.5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h3 className="text-xs font-black uppercase text-[#4ade80] tracking-widest flex items-center gap-1.5">
              <Building size={14} />
              {filterTranslations.filterLabel}
            </h3>
            <p className="text-[11px] font-semibold text-[#9ca3af] leading-normal">
              {filterTranslations.footprintCompareMsg}
            </p>
          </div>
          
          {userProfile && (
            <div className="inline-flex items-center gap-2 bg-[#0a1a0f] border border-[#10b981]/20 px-3.5 py-1.5 rounded-xl text-[11px] font-extrabold text-emerald-400">
              <Sparkles size={11} className="animate-pulse" />
              <span>
                {filterTranslations.yourFootprint}{' '}
                <span className="font-mono text-xs font-black text-white bg-emerald-500/10 px-1.5 py-0.5 rounded-md border border-[#10b981]/20 ml-1">
                  {userProfile.apartmentSize} {userProfile.apartmentUnit === 'sqm' ? 'm²' : 'sqft'} ({activeUserSqmLabel})
                </span>
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 pt-0.5">
          {(['all', 'small', 'medium', 'large'] as const).map((filter) => {
            const isSelected = sizeFilter === filter;
            const Icon = filter === 'small' ? Home : filter === 'medium' ? Layout : filter === 'large' ? Maximize2 : Building;
            
            return (
              <button
                key={filter}
                onClick={() => setSizeFilter(filter)}
                className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer select-none ${
                  isSelected
                    ? 'bg-[#4ade80]/15 text-[#4ade80] border-[#4ade80]/40 shadow-lg shadow-emerald-500/10'
                    : 'bg-white/5 border-transparent text-[#9ca3af] hover:bg-white/10 hover:text-[#f0fdf4]'
                }`}
              >
                <Icon size={14} className={isSelected ? 'text-[#4ade80]' : 'text-[#9ca3af]'} />
                <span>{filterTranslations[filter]}</span>
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Leaderboard data list */}
      <motion.div variants={itemVariants} className="bg-[#111827] rounded-3xl shadow-xl border border-white/10 overflow-hidden">
        {filteredEntries.length === 0 ? (
          <div className="text-center py-16 px-4">
            <Building className="mx-auto text-slate-500 mb-4 stroke-1 animate-pulse" size={48} />
            <h4 className="text-[#f0fdf4] font-bold text-sm tracking-tight">No participants found</h4>
            <p className="text-slate-500 text-xs mt-1.5 font-medium">Be the first to join this footprint category!</p>
          </div>
        ) : (
          filteredEntries.map((n, index) => {
            const isUser = n.uid === currentUserId;
            const savings = getSavingsValue(n);
            const maxSavings = Math.max(...filteredEntries.map(d => getSavingsValue(d)), 1);
            
            return (
              <motion.div 
                variants={itemVariants}
                key={n.uid}
                className={`flex items-center p-4 sm:p-6 border-b border-white/5 last:border-0 transition-colors ${
                  isUser ? 'bg-[#0a1a0f] border-l-4 border-l-[#4ade80]' : 'hover:bg-[#1f2937]'
                }`}
              >
                <div className="w-10 sm:w-12 flex-shrink-0 text-center font-medium text-lg sm:text-xl text-[#9ca3af]">
                  {index === 0 ? <Trophy className="text-[#f59e0b] mx-auto" /> : 
                   index === 1 ? <Medal className="text-[#9ca3af] mx-auto" /> : 
                   index === 2 ? <Medal className="text-[#f59e0b]/70 mx-auto" /> : 
                   `#${index + 1}`}
                </div>
                
                {n.avatar ? (
                  <img src={n.avatar} alt={n.name} className="w-10 h-10 rounded-full mr-4 border border-white/10 animate-fade-in" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-[#1f2937] flex items-center justify-center mr-4 text-[#9ca3af] font-medium border border-white/5 uppercase select-none">
                    {n.name.charAt(0)}
                  </div>
                )}

                <div className="flex-1">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                    <span className={`font-medium ${isUser ? 'text-[#4ade80]' : 'text-[#f0fdf4]'}`}>
                      {isUser ? `${n.name} (${t.welcome.split(',')[0]})` : n.name}
                    </span>
                    {isUser && <span className="bg-[#4ade80]/10 text-[#4ade80] text-xs px-2 py-0.5 rounded-full w-fit font-semibold select-none">Me</span>}
                    
                    {/* Badges Display */}
                    <div className="flex gap-1 mt-1 sm:mt-0">
                      {n.badges?.map((b, i) => (
                        <span key={i} title={b.name} className="cursor-help text-lg drop-shadow-sm hover:scale-110 transition-transform">
                          {b.icon}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs font-semibold text-[#9ca3af] bg-white/5 px-2 py-0.5 rounded-md">Lv. {n.level}</span>
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{n.apartmentSize} {n.apartmentUnit === 'sqm' ? 'm²' : 'sqft'}</span>
                    <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden max-w-[100px]">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(savings / maxSavings) * 100}%` }}
                        transition={{ duration: 1, delay: 0.2 + index * 0.1 }}
                        className={`h-full rounded-full ${index < 3 ? 'bg-[#4ade80]' : 'bg-white/20'}`} 
                      />
                    </div>
                  </div>
                </div>
                <div className="ml-4 sm:ml-6 text-right flex flex-col items-end">
                  <div className="text-xl sm:text-2xl font-semibold text-[#f0fdf4] flex items-center gap-1">
                    {savings} <Leaf size={16} className="text-[#4ade80] mb-1" />
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-[#9ca3af] font-medium">kWh Saved</div>
                </div>
              </motion.div>
            );
          })
        )}
      </motion.div>

      {/* Comparative analysis dynamic feedback panel */}
      <motion.div variants={itemVariants} className="bg-[#0a1a0f] border border-[#4ade80]/20 p-6 rounded-3xl flex items-start gap-4">
        <div className="bg-[#4ade80]/10 p-2 rounded-xl text-[#4ade80]">
          <User size={24} />
        </div>
        <div>
          <h4 className="font-semibold text-[#f0fdf4]">Energy Saving Challenge</h4>
          <p className="text-[#9ca3af] text-sm mt-1 leading-relaxed font-medium">
            {currentUserRank > 0 ? (
              `You are ranked #${currentUserRank} within the ${filterTranslations[sizeFilter] || 'selected'} category for this ${timeframe}! Keep reducing your energy footprint to lead your residential footing!`
            ) : (
              "Keep saving energy to enter the top ranks and make a positive impact within your residential class!"
            )}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Leaderboard;