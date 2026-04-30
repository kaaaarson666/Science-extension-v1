import React, { useState } from 'react';
import { Translation, UserProfile } from '../types';
import { ArrowRight, Check, X, Home, Users, DollarSign, Zap, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface OnboardingProps {
  t: Translation;
  onFinish: () => void;
  userProfile: UserProfile;
  onUpdateProfile: (p: UserProfile) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ t, onFinish, userProfile, onUpdateProfile }) => {
  // Check if user is guest. Guests skip the profile setup (step 0).
  const isGuest = userProfile.email === 'guest';
  const [step, setStep] = useState(isGuest ? 1 : 0);
  const [localProfile, setLocalProfile] = useState<UserProfile>(userProfile);
  const [error, setError] = useState<string | null>(null);

  const handleNext = () => {
    if (step === 0) {
      // Validate
      if (!localProfile.householdSize || localProfile.householdSize <= 0) {
        setError("Please enter a valid household size.");
        return;
      }
      if (!localProfile.apartmentSize || localProfile.apartmentSize <= 0) {
        setError("Please enter a valid apartment size.");
        return;
      }
      if (localProfile.monthlyBill === undefined || localProfile.monthlyBill === null || localProfile.monthlyBill < 0) {
        setError("Please enter a valid monthly bill.");
        return;
      }
      if (!localProfile.electricityPlan || localProfile.electricityPlan.trim() === '') {
        setError("Please enter your electricity plan.");
        return;
      }
      
      setError(null);
      onUpdateProfile(localProfile);
      setStep(1);
    } else {
      onFinish();
    }
  };

  const featureSteps = [
    { title: t.appliances, desc: t.onboardingStep1, icon: '🔌' },
    { title: t.dashboard, desc: t.onboardingStep2, icon: '📊' },
    { title: t.leaderboard, desc: t.onboardingStep3, icon: '🏆' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.9, y: 20, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="bg-white rounded-[2.5rem] shadow-2xl max-w-2xl w-full overflow-hidden relative border border-slate-100"
      >
        <button 
          onClick={onFinish}
          className="absolute top-6 right-6 p-2 text-slate-300 hover:text-slate-500 transition-colors z-20"
        >
          <X size={24} />
        </button>

        <div className="flex flex-col md:flex-row h-full min-h-[500px]">
           {/* Sidebar / Progress */}
           <div className="bg-slate-50 p-8 md:w-1/3 border-r border-slate-100 flex flex-col justify-between">
              <div>
                <motion.div 
                  initial={{ rotate: -180, scale: 0 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ type: "spring", delay: 0.2 }}
                  className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg shadow-emerald-500/20"
                >
                  <Zap size={24} fill="currentColor" />
                </motion.div>
                <h2 className="text-2xl font-black text-slate-800 tracking-tight leading-tight mb-2">
                  {step === 0 ? "Let's Get Started" : "Quick Tour"}
                </h2>
                <p className="text-slate-500 font-medium text-sm">
                  {step === 0 ? "Setup your profile to get personalized energy insights." : "Here is what you can do."}
                </p>
              </div>

              <div className="flex gap-2 mt-8 md:mt-0">
                {!isGuest && (
                  <motion.div 
                    layout
                    className={`h-1.5 flex-1 rounded-full transition-colors ${step >= 0 ? 'bg-emerald-500' : 'bg-slate-200'}`} 
                  />
                )}
                <motion.div 
                  layout
                  className={`h-1.5 flex-1 rounded-full transition-colors ${step >= 1 ? 'bg-emerald-500' : 'bg-slate-200'}`} 
                />
              </div>
           </div>

           {/* Content */}
           <div className="p-8 md:p-10 md:w-2/3 flex flex-col relative overflow-hidden">
              <AnimatePresence mode="wait">
                {step === 0 ? (
                  // Step 1: Profile Form
                  <motion.div 
                    key="step0"
                    initial={{ x: 50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -50, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex-1 flex flex-col justify-center space-y-6"
                  >
                    <div className="space-y-4">
                       <div>
                         <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">{t.members}</label>
                         <div className="relative">
                           <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                           <input 
                             type="number" 
                             className="w-full bg-slate-50 border border-slate-200 p-4 pl-12 rounded-2xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-bold text-slate-700" 
                             value={localProfile.householdSize === 0 ? '' : localProfile.householdSize}
                             onChange={e => setLocalProfile({...localProfile, householdSize: Number(e.target.value)})}
                             placeholder="e.g. 4"
                           />
                         </div>
                       </div>

                       <div>
                         <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">{t.houseArea}</label>
                         <div className="flex gap-3">
                           <div className="relative flex-1">
                             <Home className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                             <input 
                               type="number" 
                               className="w-full bg-slate-50 border border-slate-200 p-4 pl-12 rounded-2xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-bold text-slate-700" 
                               value={localProfile.apartmentSize === 0 ? '' : localProfile.apartmentSize}
                               onChange={e => setLocalProfile({...localProfile, apartmentSize: Number(e.target.value)})}
                               placeholder="Size"
                             />
                           </div>
                           <select 
                              className="w-28 bg-slate-50 border border-slate-200 p-4 rounded-2xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-bold text-slate-700"
                              value={localProfile.apartmentUnit}
                              onChange={e => setLocalProfile({...localProfile, apartmentUnit: e.target.value as 'sqft' | 'sqm'})}
                           >
                              <option value="sqft">SQFT</option>
                              <option value="sqm">SQM</option>
                           </select>
                         </div>
                       </div>

                       <div>
                         <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">{t.monthlyBill}</label>
                         <div className="relative">
                           <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                           <input 
                             type="number" 
                             className="w-full bg-slate-50 border border-slate-200 p-4 pl-12 rounded-2xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-bold text-slate-700" 
                             value={localProfile.monthlyBill === 0 ? '' : localProfile.monthlyBill}
                             onChange={e => setLocalProfile({...localProfile, monthlyBill: Number(e.target.value)})}
                             placeholder="Amount (HKD)"
                           />
                         </div>
                       </div>

                       <div>
                         <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">{t.elecPlan}</label>
                         <div className="relative">
                           <FileText className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                           <select 
                             className="w-full bg-slate-50 border border-slate-200 p-4 pl-12 rounded-2xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-bold text-slate-700" 
                             value={localProfile.electricityPlan}
                             onChange={e => setLocalProfile({...localProfile, electricityPlan: e.target.value})}
                           >
                              <option value="CLP Power">CLP Power (中華電力)</option>
                              <option value="HK Electric">HK Electric (香港電燈)</option>
                           </select>
                         </div>
                       </div>
                    </div>
                    
                    {error && (
                      <motion.div 
                        initial={{ opacity: 0, y: -10 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        className="text-red-500 text-sm font-bold mt-4"
                      >
                        {error}
                      </motion.div>
                    )}
                  </motion.div>
                ) : (
                  // Step 2: Features Tour
                  <motion.div 
                    key="step1"
                    initial={{ x: 50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -50, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex-1 flex flex-col justify-center space-y-6"
                  >
                     <div className="grid gap-4">
                       {featureSteps.map((f, i) => (
                         <motion.div 
                           key={i} 
                           initial={{ opacity: 0, y: 10 }}
                           animate={{ opacity: 1, y: 0 }}
                           transition={{ delay: i * 0.1 }}
                           className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:bg-white hover:shadow-md transition-all"
                         >
                           <div className="text-2xl">{f.icon}</div>
                           <div>
                             <h3 className="font-bold text-slate-800">{f.title}</h3>
                             <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">{f.desc}</p>
                           </div>
                         </motion.div>
                       ))}
                     </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleNext}
                className="mt-8 w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-2xl transition-all shadow-xl flex items-center justify-center gap-3 group"
              >
                {step === 0 ? "Save & Continue" : t.finish}
                {step === 0 ? <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" /> : <Check size={20} />}
              </motion.button>
           </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Onboarding;