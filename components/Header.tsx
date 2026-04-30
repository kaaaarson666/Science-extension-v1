import React, { useRef, useEffect } from 'react';
import { Zap, Menu, Globe, Star, Award, ChevronDown, LogOut } from 'lucide-react';
import { Language, LANGUAGES, Translation, UserStats, UserProfile } from '../types';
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

const Header: React.FC<HeaderProps> = ({ lang, setLang, activeTab, setActiveTab, t, stats, userProfile }) => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [isLangOpen, setIsLangOpen] = React.useState(false);
  const langDropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target as Node)) {
        setIsLangOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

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
  ];

  return (
    <nav className="sticky top-4 z-[100] max-w-6xl mx-auto px-4 pointer-events-none">
      <div className="bg-[#111827]/90 backdrop-blur-xl border border-white/15 rounded-2xl shadow-lg pointer-events-auto overflow-visible relative">
        <div className="max-w-6xl mx-auto px-6 md:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setActiveTab('dashboard')}>
              <div className="bg-[#0d1117] p-1.5 rounded-lg border border-white/10 shadow-sm group-hover:border-[#4ade80]/50 transition-colors flex items-center justify-center w-8 h-8">
                <GlassesIcon />
              </div>
              <span className="font-semibold text-lg text-[#f0fdf4] tracking-tight hidden lg:block">
                {t.title}
              </span>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center space-x-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative px-4 py-1.5 rounded-lg font-medium text-sm transition-all duration-200 ${
                    activeTab === item.id ? 'text-[#f0fdf4]' : 'text-[#9ca3af] hover:text-[#f0fdf4] hover:bg-white/5'
                  }`}
                >
                  {activeTab === item.id && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 bg-white/10 rounded-lg border border-white/5"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      style={{ zIndex: -1 }}
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              ))}
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-4">
              {/* Gamification Stats */}
              <div className="hidden sm:flex items-center bg-[#0d1117] rounded-lg px-3 py-1.5 gap-3 border border-white/10">
                <div className="flex items-center gap-1.5 text-xs font-medium text-[#9ca3af]">
                  <Star size={12} className="text-[#f59e0b] fill-current" />
                  Lv. {stats.level}
                </div>
                <div className="w-px h-3 bg-white/10" />
                <div className="flex items-center gap-1.5 text-xs font-medium text-[#9ca3af]">
                  <Award size={12} className="text-[#4ade80]" />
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
                            lang === code ? 'text-[#4ade80] bg-[#4ade80]/10' : 'text-[#9ca3af] hover:bg-white/5 hover:text-[#f0fdf4]'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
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