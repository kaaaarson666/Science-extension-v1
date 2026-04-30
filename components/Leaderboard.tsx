import React, { useEffect, useState } from 'react';
import { Translation, Badge } from '../types';
import { Trophy, Medal, User, Leaf } from 'lucide-react';
import { BADGES } from '../constants';
import { db } from '../firebase';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { motion } from 'motion/react';

interface LeaderboardProps {
  t: Translation;
  currentUserId: string | null;
}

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
}

type Timeframe = 'daily' | 'weekly' | 'monthly';

const Leaderboard: React.FC<LeaderboardProps> = ({ t, currentUserId }) => {
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState<Timeframe>('monthly');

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
      
      // If guest or no data, we can fallback to some mock data or just show empty
      if (entries.length === 0) {
        // Fallback for empty state
        const mockEntries: LeaderboardEntry[] = [
          { uid: 'mock1', name: 'Karson Wong', avatar: '', points: 450, level: 5, badges: [BADGES[0], BADGES[1]], savingsDaily: 22, savingsWeekly: 180, savingsMonthly: 675 },
          { uid: 'mock2', name: 'Martin Siu', avatar: '', points: 320, level: 4, badges: [BADGES[0]], savingsDaily: 16, savingsWeekly: 128, savingsMonthly: 480 },
          { uid: 'mock3', name: 'Lavina Suen', avatar: '', points: 280, level: 3, badges: [BADGES[0]], savingsDaily: 14, savingsWeekly: 112, savingsMonthly: 420 },
        ];
        if (currentUserId === 'guest') {
          mockEntries.push({ uid: 'guest', name: 'You', avatar: '', points: 50, level: 1, badges: [BADGES[0]], savingsDaily: 3, savingsWeekly: 20, savingsMonthly: 75 });
        }
        mockEntries.sort((a, b) => (b[sortField] || 0) - (a[sortField] || 0));
        setLeaderboardData(mockEntries);
      } else {
        setLeaderboardData(entries);
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching leaderboard:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUserId, timeframe]);

  if (loading && leaderboardData.length === 0) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#4ade80]"></div>
      </div>
    );
  }

  const currentUserRank = leaderboardData.findIndex(d => d.uid === currentUserId) + 1;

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

  const getSavingsValue = (entry: LeaderboardEntry) => {
    if (timeframe === 'daily') return entry.savingsDaily || 0;
    if (timeframe === 'weekly') return entry.savingsWeekly || 0;
    return entry.savingsMonthly || 0;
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

      <motion.div variants={itemVariants} className="flex justify-center mb-6">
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

      <motion.div variants={itemVariants} className="bg-[#111827] rounded-2xl shadow-xl border border-white/10 overflow-hidden">
        {leaderboardData.map((n, index) => {
          const isUser = n.uid === currentUserId;
          const savings = getSavingsValue(n);
          const maxSavings = Math.max(...leaderboardData.map(d => getSavingsValue(d)), 1);
          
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
                <img src={n.avatar} alt={n.name} className="w-10 h-10 rounded-full mr-4 border border-white/10" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-[#1f2937] flex items-center justify-center mr-4 text-[#9ca3af] font-medium">
                  {n.name.charAt(0).toUpperCase()}
                </div>
              )}

              <div className="flex-1">
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                  <span className={`font-medium ${isUser ? 'text-[#4ade80]' : 'text-[#f0fdf4]'}`}>
                    {isUser ? `${n.name} (${t.welcome.split(',')[0]})` : n.name}
                  </span>
                  {isUser && <span className="bg-[#4ade80]/10 text-[#4ade80] text-xs px-2 py-0.5 rounded-full w-fit">Me</span>}
                  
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
                  <span className="text-xs font-medium text-[#9ca3af] bg-white/5 px-2 py-0.5 rounded-md">Lv. {n.level}</span>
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
        })}
      </motion.div>

      <motion.div variants={itemVariants} className="bg-[#0a1a0f] border border-[#4ade80]/20 p-6 rounded-2xl flex items-start gap-4">
        <div className="bg-[#4ade80]/10 p-2 rounded-xl text-[#4ade80]">
          <User size={24} />
        </div>
        <div>
          <h4 className="font-medium text-[#f0fdf4]">Energy Saving Challenge</h4>
          <p className="text-[#9ca3af] text-sm mt-1 leading-relaxed">
            {currentUserRank > 0 ? (
              `You are ranked #${currentUserRank} this ${timeframe}! Keep reducing your energy consumption to climb higher and help the environment!`
            ) : (
              "Keep saving energy to enter the top ranks and make a positive impact!"
            )}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Leaderboard;