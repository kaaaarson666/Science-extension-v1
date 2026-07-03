import React from 'react';
import { LayoutDashboard, Zap, Lightbulb, Trophy, Users } from 'lucide-react';

const Guidelines: React.FC<{ t: any }> = ({ t }) => {
  return (
    <div className="p-8 bg-slate-900/60 rounded-3xl border border-slate-800 text-slate-300">
      <h2 className="text-3xl font-black text-white mb-6">How to use this website</h2>
      <div className="space-y-4">
        <p className="flex items-center gap-3"><LayoutDashboard size={20} className="text-emerald-400" /> 1. <strong>Dashboard:</strong> View your energy savings and appliance breakdown.</p>
        <p className="flex items-center gap-3"><Zap size={20} className="text-emerald-400" /> 2. <strong>Appliances:</strong> Manage your household appliances to track efficiency.</p>
        <p className="flex items-center gap-3"><Lightbulb size={20} className="text-emerald-400" /> 3. <strong>Tips:</strong> Get personalized advice on saving energy.</p>
        <p className="flex items-center gap-3"><Trophy size={20} className="text-emerald-400" /> 4. <strong>Leaderboard:</strong> Compete with other users by saving energy.</p>
        <p className="flex items-center gap-3"><Users size={20} className="text-emerald-400" /> 5. <strong>Family:</strong> Collaborate on shared energy goals.</p>
      </div>
    </div>
  );
};

export default Guidelines;
