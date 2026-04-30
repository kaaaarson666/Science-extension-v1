import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend } from 'recharts';
import { Translation, UserProfile, EnergyData, Appliance } from '../types';
import { Leaf, DollarSign, TrendingDown, Info, Target, ArrowRight, Sparkles, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardProps {
  t: Translation;
  userProfile: UserProfile;
  energyData: EnergyData[];
  appliances?: Appliance[];
  onNavigateToAppliances: () => void;
  onRefreshData?: () => void;
}

const StatCard: React.FC<{ icon: React.ReactNode; label: string; value: string; gradient: string; delay?: number }> = ({ icon, label, value, gradient, delay = 0 }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
    className="group relative p-[2px] rounded-[2rem] shadow-sm hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 bg-white"
  >
    {/* Gradient Border Effect */}
    <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-[2rem]`} />
    
    <div className="bg-white rounded-[1.9rem] p-6 flex items-center gap-5 relative z-10 border border-slate-50 group-hover:border-transparent transition-colors duration-500 overflow-hidden h-full">
      {/* Subtle background glow on hover */}
      <div className={`absolute -right-8 -top-8 w-32 h-32 bg-gradient-to-br ${gradient} rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-700`} />
      
      {/* Faint full background gradient on hover */}
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-[0.03] transition-opacity duration-500`} />
      
      <div className={`p-4 rounded-2xl bg-gradient-to-br ${gradient} text-white shadow-lg shadow-current/20 transform group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 relative z-10`}>
        {icon}
      </div>
      <div className="relative z-10">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 group-hover:text-slate-500 transition-colors duration-500">{label}</p>
        <p className="text-3xl font-extrabold text-slate-800 tracking-tight">{value}</p>
      </div>
    </div>
  </motion.div>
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

const Dashboard: React.FC<DashboardProps> = ({ t, userProfile, energyData, appliances, onNavigateToAppliances, onRefreshData }) => {
  const hasData = energyData.length > 0;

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

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#f43f5e'];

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

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-12 pb-12"
    >
      {/* Hero Header */}
      <motion.div variants={itemVariants} className="relative overflow-hidden rounded-[3rem] rounded-tl-none bg-slate-900 p-8 md:p-12 text-white shadow-2xl">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-emerald-500/20 to-transparent blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-emerald-400 text-sm font-bold mb-6">
              <Sparkles size={16} />
              <span>{t.welcome}</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight mb-4">
              Conserve <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-400">Energy</span>, Preserve <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-400">Earth</span>.
            </h2>
            <p className="text-slate-400 text-lg font-medium leading-relaxed mb-8">
              {userProfile.type} • {userProfile.apartmentSize} {userProfile.apartmentUnit.toUpperCase()} • {userProfile.householdSize} Energy Heroes
            </p>
            {!hasData && (
              <button 
                onClick={onNavigateToAppliances}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 px-8 py-4 rounded-2xl font-black text-lg transition-all shadow-xl shadow-emerald-500/20 active:scale-95 flex items-center gap-3 mx-auto md:mx-0"
              >
                {t.goToAppliances}
                <ArrowRight size={20} />
              </button>
            )}
          </div>
          <div className="hidden lg:block relative pr-8">
             <div className="w-64 h-64 bg-indigo-500/10 rounded-full animate-pulse blur-3xl absolute inset-0 transform translate-x-10" />
             <LogoIllustration />
          </div>
        </div>
      </motion.div>

      {/* Intro & Mission Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="group bg-white p-1 rounded-[2.5rem] shadow-lg transition-all duration-500 hover:shadow-2xl border border-slate-100">
          <div className="h-full bg-white rounded-[2.3rem] p-8 md:p-10 flex flex-col">
            <div className="bg-indigo-50 p-4 rounded-2xl text-indigo-600 w-fit mb-6 group-hover:scale-110 transition-transform">
              <Info size={28} />
            </div>
            <h2 className="text-2xl font-black text-slate-800 mb-4 tracking-tight">{t.inspiration}</h2>
            <p className="text-slate-500 leading-relaxed font-medium">
              {t.inspirationText}
            </p>
          </div>
        </div>

        <div className="group bg-white p-1 rounded-[2.5rem] shadow-lg transition-all duration-500 hover:shadow-2xl border border-slate-100">
          <div className="h-full bg-white rounded-[2.3rem] p-8 md:p-10 flex flex-col">
            <div className="bg-emerald-50 p-4 rounded-2xl text-emerald-600 w-fit mb-6 group-hover:scale-110 transition-transform">
              <Target size={28} />
            </div>
            <h2 className="text-2xl font-black text-slate-800 mb-4 tracking-tight">{t.mission}</h2>
            <p className="text-slate-500 leading-relaxed font-medium">
              {t.missionText}
            </p>
          </div>
        </div>
      </motion.div>

      {hasData ? (
        <>
          {/* Stats Grid */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <StatCard 
              icon={<Leaf size={28} />} 
              label={t.energySaved} 
              value="-- kWh" 
              gradient="from-emerald-500 to-teal-600" 
              delay={0.1}
            />
            <StatCard 
              icon={<DollarSign size={28} />} 
              label={t.moneySaved} 
              value="$--" 
              gradient="from-blue-500 to-indigo-600" 
              delay={0.2}
            />
            <StatCard 
              icon={<TrendingDown size={28} />} 
              label={t.co2Saved} 
              value="-- kg" 
              gradient="from-cyan-500 to-blue-600" 
              delay={0.3}
            />
          </motion.div>

          {/* Charts Section */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Monthly Trend - Spans 2 columns */}
            <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 flex flex-col">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-3">
                  <div className="w-1.5 h-8 bg-emerald-500 rounded-full" />
                  {t.monthlyTrend}
                </h3>
                {onRefreshData && (
                  <button 
                    onClick={onRefreshData}
                    className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-xl text-sm font-bold transition-colors"
                  >
                    <RefreshCw size={16} />
                    Refresh Data
                  </button>
                )}
              </div>
              <p className="text-slate-500 text-sm font-medium mb-6">
                Tracks your actual tracked usage over time compared to community averages. Dots represent recorded months.
              </p>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={energyData}>
                    <CartesianGrid strokeDasharray="8 8" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} fontWeight={700} tickLine={false} axisLine={false} dy={10} />
                    <YAxis stroke="#94a3b8" fontSize={12} fontWeight={700} tickLine={false} axisLine={false} dx={-10} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '16px' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="usage" 
                      stroke="#10b981" 
                      strokeWidth={5} 
                      dot={{ r: 6, fill: '#10b981', strokeWidth: 0 }} 
                      activeDot={{ r: 10, stroke: '#fff', strokeWidth: 4 }}
                      name="You"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="average" 
                      stroke="#cbd5e1" 
                      strokeWidth={3} 
                      strokeDasharray="10 10" 
                      dot={false}
                      name="Avg."
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Appliance Breakdown - Spans 1 column */}
            <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 flex flex-col">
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
            </div>
          </motion.div>

          {/* Secondary Charts Row */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 flex flex-col">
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
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={energyData}>
                    <CartesianGrid strokeDasharray="8 8" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} fontWeight={700} tickLine={false} axisLine={false} dy={10} />
                    <YAxis stroke="#94a3b8" fontSize={12} fontWeight={700} tickLine={false} axisLine={false} dx={-10} />
                    <Tooltip 
                       cursor={{fill: '#f8fafc'}}
                       contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '16px' }}
                    />
                    <Bar dataKey="cost" fill="#3b82f6" radius={[12, 12, 4, 4]} name="Cost" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 flex flex-col">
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
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={energyData.length > 6 ? energyData.slice(-6) : energyData}>
                    <CartesianGrid strokeDasharray="8 8" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} fontWeight={700} tickLine={false} axisLine={false} dy={10} />
                    <YAxis stroke="#94a3b8" fontSize={12} fontWeight={700} tickLine={false} axisLine={false} dx={-10} />
                    <Tooltip 
                       cursor={{fill: '#f8fafc'}}
                       contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '16px' }}
                    />
                    <Bar dataKey="usage" fill="#10b981" radius={[8, 8, 0, 0]} name="You (kWh)" />
                    <Bar dataKey="average" fill="#cbd5e1" radius={[8, 8, 0, 0]} name="Regional Avg (kWh)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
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
    </motion.div>
  );
};

export default Dashboard;