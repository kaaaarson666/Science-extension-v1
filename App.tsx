import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import Dashboard from './components/Dashboard';
import Leaderboard from './components/Leaderboard';
import Tips from './components/Tips';
import Appliances from './components/Appliances';
import Guidelines from './components/Guidelines';
import Login from './components/Login';
import Onboarding from './components/Onboarding';
import { FamilyHub } from './components/FamilyHub';
import { LANGUAGES, Language, UserProfile, UserStats, Appliance, EnergyData } from './types';
import { TRANSLATIONS, BADGES, calculateCurrentMonthEnergy } from './constants';
import { auth, db } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, getDocs, writeBatch } from 'firebase/firestore';

import { AnimatePresence, motion } from 'motion/react';
import { LiveBackground } from './components/LiveBackground';
import { EnergyToaster, ToastData } from './components/EnergyToaster';

function App() {
  const [lang, setLang] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  // Global State
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: "User",
    householdSize: 0,
    apartmentSize: 0,
    apartmentUnit: 'sqft',
    type: 'Apartment',
    monthlyBill: 0,
    electricityPlan: 'CLP Power'
  });
  const [appliances, setAppliances] = useState<Appliance[]>([]);
  const [energyData, setEnergyData] = useState<EnergyData[]>([]);
  const [activeToast, setActiveToast] = useState<ToastData | null>(null);

  // Gamification State
  const [stats, setStats] = useState<UserStats>({
    points: 120,
    level: 3,
    badges: [BADGES[0]]
  });

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUserId(user.uid);
        setIsLoggedIn(true);
        await loadUserData(user.uid, user);
      } else {
        setUserId((prev) => {
          if (prev && (prev === 'guest' || prev.includes('@'))) {
            return prev;
          }
          setIsLoggedIn(false);
          return null;
        });
      }
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    // Sync theme class to body for scrollbar/canvas/body transition coloring
    const themeName = userProfile.theme || 'Forest Green';
    const activeThemeClass = 
      themeName === 'Ocean Blue' ? 'theme-ocean' :
      themeName === 'Solar Yellow' ? 'theme-solar' :
      'theme-forest';
    
    // Remove previous theme classes
    document.body.classList.remove('theme-forest', 'theme-ocean', 'theme-solar');
    // Add current theme class
    document.body.classList.add(activeThemeClass);
  }, [userProfile.theme]);

  const loadUserData = async (uid: string, user: any) => {
    try {
      const userEmail = user.email;
      if (userEmail && userEmail !== 'guest') {
        const storedProfile = localStorage.getItem(`profile_${userEmail}`);
        const storedApps = localStorage.getItem(`appliances_${userEmail}`);
        const storedStats = localStorage.getItem(`stats_${userEmail}`);
        
        if (storedProfile) {
          const profileData = JSON.parse(storedProfile);
          setUserProfile(profileData);
          
          let apps: Appliance[] = [];
          if (storedApps) apps = JSON.parse(storedApps);
          setAppliances(apps);
          loadEnergyData(userEmail);
          
          if (storedStats) {
            setStats(JSON.parse(storedStats));
          } else {
            setStats({ uid, points: 50, level: 1, badges: [BADGES[0]] });
          }
          return; // Successfully loaded from localStorage
        }
      }

      const profileRef = doc(db, 'users', uid);
      const profileSnap = await getDoc(profileRef);

      if (profileSnap.exists()) {
        const profileData = profileSnap.data() as UserProfile;
        if (!profileData.apartmentUnit) {
          profileData.apartmentUnit = 'sqft';
        }
        if (profileData.email === null || profileData.email === undefined) profileData.email = "";
        if (profileData.avatar === null || profileData.avatar === undefined) profileData.avatar = "";
        setUserProfile(profileData);

        // Load appliances
        const appliancesRef = collection(db, 'users', uid, 'appliances');
        const appliancesSnap = await getDocs(appliancesRef);
        const apps = appliancesSnap.docs.map(d => d.data() as Appliance);
        setAppliances(apps);
        loadEnergyData(uid);

        // Load stats
        const statsRef = doc(db, 'users', uid, 'stats', 'current');
        const statsSnap = await getDoc(statsRef);
        let loadedStats: UserStats = { uid, points: 50, level: 1, badges: [BADGES[0]] };
        if (statsSnap.exists()) {
          loadedStats = statsSnap.data() as UserStats;
        }
        setStats(loadedStats);

        // Save to localStorage
        if (userEmail && userEmail !== 'guest') {
          localStorage.setItem(`profile_${userEmail}`, JSON.stringify(profileData));
          localStorage.setItem(`appliances_${userEmail}`, JSON.stringify(apps));
          localStorage.setItem(`stats_${userEmail}`, JSON.stringify(loadedStats));
        }
      } else {
        // New user
        const newProfile: UserProfile = {
          uid: uid,
          name: user.displayName || "Eco Hero",
          email: user.email || "",
          avatar: user.photoURL || "",
          householdSize: 0,
          apartmentSize: 0,
          apartmentUnit: 'sqft',
          type: 'Apartment',
          monthlyBill: 0,
          electricityPlan: 'CLP Power'
        };
        setUserProfile(newProfile);
        setAppliances([]);
        loadEnergyData(uid);
        const newStats = { uid, points: 50, level: 1, badges: [BADGES[0]] };
        setStats(newStats);
        
        await setDoc(profileRef, newProfile);
        await setDoc(doc(db, 'users', uid, 'stats', 'current'), newStats);
        
        // Save to leaderboard
        const savingsMonthly = Math.round(newStats.points * 1.5);
        const savingsWeekly = Math.round(newStats.points * 0.4);
        const savingsDaily = Math.round(newStats.points * 0.05);

        const leaderboardEntry = {
          uid: uid,
          name: newProfile.name,
          avatar: newProfile.avatar || "",
          points: newStats.points,
          level: newStats.level,
          badges: newStats.badges,
          savingsDaily,
          savingsWeekly,
          savingsMonthly
        };
        await setDoc(doc(db, 'leaderboard', uid), leaderboardEntry);

        setShowOnboarding(true);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
        const errInfo = {
          error: error.message,
          operationType: 'get',
          path: `users/${uid}`,
          authInfo: {
            userId: auth.currentUser?.uid,
            email: auth.currentUser?.email,
            emailVerified: auth.currentUser?.emailVerified,
            isAnonymous: auth.currentUser?.isAnonymous,
            tenantId: auth.currentUser?.tenantId,
            providerInfo: auth.currentUser?.providerData.map(provider => ({
              providerId: provider.providerId,
              displayName: provider.displayName,
              email: provider.email,
              photoUrl: provider.photoURL
            })) || []
          }
        };
        throw new Error(JSON.stringify(errInfo));
      }
    }
  };

  const saveUserData = async (profile: UserProfile, apps: Appliance[], currentStats: UserStats) => {
    if (!userId || userId === 'guest') return;

    const userEmail = profile.email;
    if (userEmail && userEmail !== 'guest') {
      localStorage.setItem(`profile_${userEmail}`, JSON.stringify(profile));
      localStorage.setItem(`appliances_${userEmail}`, JSON.stringify(apps));
      localStorage.setItem(`stats_${userEmail}`, JSON.stringify(currentStats));
    }

    if (userId.includes('@')) {
      return; // Skip Firestore for simulated logins
    }

    try {
      const batch = writeBatch(db);
      
      const profileRef = doc(db, 'users', userId);
      batch.set(profileRef, { ...profile, uid: userId }, { merge: true });

      const statsRef = doc(db, 'users', userId, 'stats', 'current');
      batch.set(statsRef, { ...currentStats, uid: userId }, { merge: true });

      // Update leaderboard entry
      const leaderboardRef = doc(db, 'leaderboard', userId);
      
      // Simulate energy savings based on points for demonstration
      const savingsMonthly = Math.round(currentStats.points * 1.5);
      const savingsWeekly = Math.round(currentStats.points * 0.4);
      const savingsDaily = Math.round(currentStats.points * 0.05);

      const leaderboardEntry = {
        uid: userId,
        name: profile.name,
        avatar: profile.avatar || "",
        points: currentStats.points,
        level: currentStats.level,
        badges: currentStats.badges,
        savingsDaily,
        savingsWeekly,
        savingsMonthly
      };
      batch.set(leaderboardRef, leaderboardEntry, { merge: true });

      // For appliances, we ideally want to sync individual changes, but for simplicity we can overwrite
      // In a real app, we'd use setDoc for each added/updated appliance and deleteDoc for removed ones.
      for (const app of apps) {
        const appRef = doc(db, 'users', userId, 'appliances', app.id);
        batch.set(appRef, { ...app, uid: userId }, { merge: true });
      }

      await batch.commit();
    } catch (error) {
      console.error('Error saving user data:', error);
      if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
        const errInfo = {
          error: error.message,
          operationType: 'write',
          path: `users/${userId}`,
          authInfo: {
            userId: auth.currentUser?.uid,
            email: auth.currentUser?.email,
            emailVerified: auth.currentUser?.emailVerified,
            isAnonymous: auth.currentUser?.isAnonymous,
            tenantId: auth.currentUser?.tenantId,
            providerInfo: auth.currentUser?.providerData.map(provider => ({
              providerId: provider.providerId,
              displayName: provider.displayName,
              email: provider.email,
              photoUrl: provider.photoURL
            })) || []
          }
        };
        throw new Error(JSON.stringify(errInfo));
      }
    }
  };

  const handleLogin = (method: 'guest' | 'google' | 'email', userData?: any) => {
    if (method === 'guest') {
      setIsLoggedIn(true);
      setUserId('guest');
      const guestProfile: UserProfile = {
        uid: 'guest',
        name: "Guest",
        email: 'guest',
        householdSize: 0,
        apartmentSize: 0,
        apartmentUnit: 'sqft',
        type: 'Apartment',
        monthlyBill: 0,
        electricityPlan: 'CLP Power'
      };
      setUserProfile(guestProfile);
      setAppliances([]);
      loadEnergyData('guest');
      setStats({ uid: 'guest', points: 50, level: 1, badges: [BADGES[0]] });
      setShowOnboarding(true);
    } else if (method === 'google' || method === 'email') {
      setIsLoggedIn(true);
      const email = userData?.email || 'unknown@example.com';
      setUserId(email);
      
      const profileKey = `profile_${email}`;
      const appsKey = `appliances_${email}`;
      const statsKey = `stats_${email}`;
      
      const storedProfile = localStorage.getItem(profileKey);
      const storedApps = localStorage.getItem(appsKey);
      const storedStats = localStorage.getItem(statsKey);
      
      let profile: UserProfile;
      if (storedProfile) {
        profile = JSON.parse(storedProfile);
      } else {
        profile = {
          uid: email,
          name: userData?.name || "Eco Hero",
          email: email,
          avatar: userData?.picture || userData?.avatar || "",
          householdSize: 0,
          apartmentSize: 0,
          apartmentUnit: 'sqft',
          type: 'Apartment',
          monthlyBill: 0,
          electricityPlan: 'CLP Power'
        };
        setShowOnboarding(true);
      }
      setUserProfile(profile);
      
      let apps: Appliance[] = [];
      if (storedApps) {
        apps = JSON.parse(storedApps);
      }
      setAppliances(apps);
      loadEnergyData(email);
      
      let loadedStats: UserStats;
      if (storedStats) {
        loadedStats = JSON.parse(storedStats);
      } else {
        loadedStats = { uid: email, points: 50, level: 1, badges: [BADGES[0]] };
      }
      setStats(loadedStats);
    }
  };

  const handleLogout = () => {
    signOut(auth);
    setIsLoggedIn(false);
    setUserId(null);
  };

  const handleFinishOnboarding = () => {
    setShowOnboarding(false);
    addPoints(10);
  };

  const addPoints = (pts: number) => {
    const newStats = { ...stats };
    newStats.points += pts;
    newStats.level = Math.floor(newStats.points / 100) + 1;
    setStats(newStats);
    saveUserData(userProfile, appliances, newStats);
  };

  const loadEnergyData = (uid: string) => {
    if (uid === 'guest') {
      setEnergyData([]);
      return;
    }
    const storageKey = `historicalEnergyData_${uid}`;
    const storedData = localStorage.getItem(storageKey);
    if (storedData) {
      try {
        setEnergyData(JSON.parse(storedData));
      } catch (e) {
        console.error("Failed to parse historical data", e);
        setEnergyData([]);
      }
    } else {
      setEnergyData([]);
    }
  };

  const recordCurrentEnergyData = (currentAppliances: Appliance[], profile: UserProfile = userProfile) => {
    const uid = profile.uid || 'guest';
    const storageKey = `historicalEnergyData_${uid}`;
    let historicalData: EnergyData[] = [];
    
    // Load existing history
    if (uid !== 'guest') {
      const storedData = localStorage.getItem(storageKey);
      if (storedData) {
        try {
          historicalData = JSON.parse(storedData);
        } catch (e) {
          console.error("Failed to parse historical data", e);
        }
      }
    }
    
    const currentMeasurement = calculateCurrentMonthEnergy(currentAppliances, profile);
    
    if (currentMeasurement) {
      // Check if the exact month is already there. If so, update it. If not, append.
      const existingIndex = historicalData.findIndex(d => d.month === currentMeasurement.month);
      if (existingIndex >= 0) {
         // Average their entries for that month rather than duplicating the data point
         const existing = historicalData[existingIndex];
         historicalData[existingIndex] = {
           month: currentMeasurement.month,
           usage: Math.round((existing.usage + currentMeasurement.usage) / 2),
           cost: Math.round((existing.cost + currentMeasurement.cost) / 2),
           average: Math.round((existing.average + currentMeasurement.average) / 2)
         };
      } else {
         // Append entirely securely
         historicalData.push(currentMeasurement);
      }
    }
    
    // Keep last 12 months maximum
    if (historicalData.length > 12) {
       historicalData = historicalData.slice(historicalData.length - 12);
    }

    if (uid !== 'guest' && historicalData.length > 0) {
       localStorage.setItem(storageKey, JSON.stringify(historicalData));
    }

    setEnergyData(historicalData);
  };

  // Data update handlers
  const onUpdateProfile = (p: UserProfile) => {
    setUserProfile(p);
    saveUserData(p, appliances, stats);
  };

  const onUpdateAppliances = (a: Appliance[]) => {
    if (a.length > appliances.length) {
      const added = a.find(newItem => !appliances.some(oldItem => oldItem.id === newItem.id));
      if (added) {
        // High-power criteria checklist:
        // 1. Nominal power rating is >= 1.5 kW
        // 2. Heavy-duty type (AC, Heater, Fridge, Washer) drawing >= 0.8 kW
        // 3. Expected daily draw (kW * usage hours) is >= 4.0 kWh
        const isHighEnergy = added.power >= 1.5 ||
          (['Air Conditioner', 'Heater', 'Washing Machine', 'Refrigerator'].includes(added.type) && added.power >= 0.8) ||
          (added.power * added.dailyUsage >= 4.0);

        if (isHighEnergy) {
          setActiveToast({
            id: added.id,
            type: added.type,
            brand: added.brand,
            model: added.model,
            power: added.power
          });
        }
      }
    }
    setAppliances(a);
    saveUserData(userProfile, a, stats);
  };

  const onUpdateStats = (s: UserStats) => {
    setStats(s);
    saveUserData(userProfile, appliances, s);
  };
  
  const handleDataRefresh = () => {
    recordCurrentEnergyData(appliances, userProfile);
  };

  const onTriggerAIAction = (action: { name: string; args: any }) => {
    const { name, args } = action;

    if (name === "setAcTimer") {
      const hours = Number(args.hours) || 2;
      const targetId = args.applianceId;

      const nextAppliances = appliances.map(app => {
        const isMatch = targetId ? app.id === targetId : app.type === 'Air Conditioner';
        if (isMatch) {
          return { ...app, acTimer: hours };
        }
        return app;
      });
      
      const pts = 5;
      const nextStats = { ...stats };
      nextStats.points += pts;
      nextStats.level = Math.floor(nextStats.points / 100) + 1;

      setAppliances(nextAppliances);
      setStats(nextStats);
      saveUserData(userProfile, nextAppliances, nextStats);
    } 
    else if (name === "updateEnergyBudget") {
      const limit = Number(args.monthlyLimit) || 500;
      const updatedProfile = { ...userProfile, monthlyBill: limit };

      const pts = 10;
      const nextStats = { ...stats };
      nextStats.points += pts;
      nextStats.level = Math.floor(nextStats.points / 100) + 1;

      setUserProfile(updatedProfile);
      setStats(nextStats);
      saveUserData(updatedProfile, appliances, nextStats);
    } 
    else if (name === "toggleEcoMode") {
      const enabled = args.enabled !== false;
      const targetId = args.applianceId;

      const nextAppliances = appliances.map(app => {
        const isMatch = targetId ? app.id === targetId : true;
        if (isMatch) {
          return { ...app, ecoModeEnabled: enabled };
        }
        return app;
      });

      const pts = 5;
      const nextStats = { ...stats };
      nextStats.points += pts;
      nextStats.level = Math.floor(nextStats.points / 100) + 1;

      setAppliances(nextAppliances);
      setStats(nextStats);
      saveUserData(userProfile, nextAppliances, nextStats);
    } 
    else if (name === "recordHabitCheckIn") {
      const habit = args.habitName || "Green Living Choice";
      const pts = Number(args.pointsAwarded) || 15;

      const nextStats = { ...stats };
      nextStats.points += pts;
      nextStats.level = Math.floor(nextStats.points / 100) + 1;
      nextStats.lastCheckInDate = new Date().toISOString().split('T')[0];
      nextStats.lastHabits = [...(stats.lastHabits || []), habit].slice(-5);

      setStats(nextStats);
      saveUserData(userProfile, appliances, nextStats);
    }
  };

  if (!isAuthReady) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            t={t} 
            userProfile={userProfile} 
            energyData={energyData}
            appliances={appliances}
            onNavigateToAppliances={() => setActiveTab('appliances')}
            stats={stats}
            onUpdateStats={onUpdateStats}
            onUpdateProfile={onUpdateProfile}
          />
        );
      case 'appliances':
        return (
          <Appliances 
            t={t} 
            lang={lang} 
            onAddPoints={addPoints}
            userProfile={userProfile}
            onUpdateProfile={onUpdateProfile}
            appliances={appliances}
            onUpdateAppliances={onUpdateAppliances}
            onRecordEnergyData={() => recordCurrentEnergyData(appliances, userProfile)}
          />
        );
      case 'leaderboard':
        return <Leaderboard t={t} currentUserId={userId} userProfile={userProfile} stats={stats} />;
      case 'tips':
        return (
          <Tips 
            t={t} 
            userProfile={userProfile} 
            appliances={appliances} 
            lang={lang} 
            onTriggerAIAction={onTriggerAIAction} 
            stats={stats}
            onAddPoints={addPoints}
          />
        );
      case 'family':
        return (
          <FamilyHub
            t={t}
            currentUserId={userId}
            userProfile={userProfile}
            onProfileUpdate={onUpdateProfile}
          />
        );
      case 'guidelines':
        return <Guidelines t={t} />;
      default:
        return <Dashboard t={t} userProfile={userProfile} energyData={energyData} appliances={appliances} onNavigateToAppliances={() => setActiveTab('appliances')} onRefreshData={() => handleDataRefresh()} stats={stats} onUpdateStats={onUpdateStats} onUpdateProfile={onUpdateProfile} />;
    }
  };

  const activeThemeClass = 
    userProfile.theme === 'Ocean Blue' ? 'theme-ocean' :
    userProfile.theme === 'Solar Yellow' ? 'theme-solar' :
    'theme-forest';

  if (!isLoggedIn) {
    return (
      <div className={`font-sans text-[#f0fdf4] relative min-h-screen ${activeThemeClass}`}>
        <LiveBackground theme={activeThemeClass} />
        <div className="film-grain" />
        <Login t={t} onLogin={handleLogin} />
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col font-sans relative text-[#f1f5f9] selection:bg-[#10b981]/30 selection:text-white ${activeThemeClass}`}>
      {/* Immersive background layers */}
      <LiveBackground theme={activeThemeClass} />
      <div className="film-grain" />

      {showOnboarding && (
         <Onboarding 
            t={t} 
            onFinish={handleFinishOnboarding} 
            userProfile={userProfile}
            onUpdateProfile={onUpdateProfile}
         />
      )}
      
      <Header 
        lang={lang} 
        setLang={setLang} 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        t={t}
        stats={stats}
        userProfile={userProfile}
        appliances={appliances}
        onUpdateProfile={onUpdateProfile}
      />
      
      <main className="flex-grow max-w-6xl mx-auto w-full px-4 pt-8 pb-12 overflow-hidden relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -15, filter: 'blur(8px)' }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer t={t} />

      {/* Dismissible Instant Energy Saving Tip Toaster */}
      <EnergyToaster 
        toast={activeToast} 
        onClose={() => setActiveToast(null)} 
        lang={lang} 
      />
    </div>
  );
}

export default App;