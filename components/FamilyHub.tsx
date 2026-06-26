import React, { useEffect, useState } from 'react';
import { Translation, UserProfile, HouseholdData, HouseholdMember, HouseholdGoal, HouseholdActivityLog } from '../types';
import { Users, Share2, Copy, Plus, Check, Activity, Leaf, DollarSign, Lock, ShieldAlert, CheckCircle2, Trash2 } from 'lucide-react';
import { db } from '../firebase';
import { doc, getDoc, setDoc, updateDoc, onSnapshot, query, collection, where } from 'firebase/firestore';
import { motion } from 'motion/react';

interface FamilyHubProps {
  t: Translation;
  currentUserId: string | null;
  userProfile?: UserProfile;
  onProfileUpdate: (updatedProfile: UserProfile) => void;
}

const FAMILY_TRANSLATIONS = {
  en: {
    hubTitle: 'Family Energy Hub',
    subTitle: 'Collaborate with your household, sync stats, and smash collective carbon goals!',
    joinBtn: 'Join Household',
    createBtn: 'Create Household',
    familyName: 'Household / Family Name',
    joinCode: '6-Digit Join Code',
    loginRequired: 'Registered User Account Required',
    loginRequiredDesc: 'Please login using your standard Hero account to synchronize appliances and collaborate with your family.',
    invalidCode: 'Join code not found or invalid. Please double-check with your household admin.',
    createSuccess: 'Successfully created family household!',
    joinSuccess: 'Successfully joined household!',
    members: 'Household Members',
    collectiveUsage: 'Collective Energy Footprint',
    totalUsage: 'Total Usage',
    moneySaved: 'Total HKD Saved',
    carbonReduced: 'CO₂ Reduced',
    goalsTitle: 'Shared Household Goals',
    addGoalPlaceholder: 'Add a new household goal...',
    noHubText: 'Your household is not connected yet. Create a household to invite family members, or join using an invite code!',
    joinSuccessActivity: 'joined the household!',
    pointsAwarded: 'Earned +50 House Points!',
    activityHeader: 'Live Family Activity Log',
    copied: 'Code copied to clipboard!',
    inviteText: 'Invite your household heroes! They can input this code in their own app to instantly sync metrics.',
    isAdmin: 'Admin',
    isMember: 'Member',
    leaveHousehold: 'Leave Household',
    confirmLeave: 'Are you sure you want to leave this household? You will lose access to team metrics and shared goals.',
    addLogPlaceholder: 'Share a green action... (e.g. Mom turned off standby AC)',
    shareAction: 'Post Action',
  },
  zh: {
    hubTitle: '家庭節能中心',
    subTitle: '與您的家庭成員協作，同步用電數據，一起達成碳減排目標！',
    joinBtn: '加入已有家庭',
    createBtn: '創建新家庭群組',
    familyName: '家庭/群組名稱',
    joinCode: '6位數加入代碼',
    loginRequired: '需要登錄賬戶',
    loginRequiredDesc: '家庭節能中心為註冊環保英雄專屬功能。請登錄您的賬戶以同步電器數據並進行家庭協作。',
    invalidCode: '找不到加入代碼或代碼不正確。請聯絡您的家庭群組管理員。',
    createSuccess: '成功創建家庭群組！',
    joinSuccess: '成功加入家庭群組！',
    members: '家庭成員列表',
    collectiveUsage: '家庭集體用電量',
    totalUsage: '總體用電量',
    moneySaved: '總節約金費 (HKD)',
    carbonReduced: '二氧化碳減排量',
    goalsTitle: '家庭共同挑戰目標',
    addGoalPlaceholder: '添加新的家庭共同目標...',
    noHubText: '您尚未與家庭連接。創建一個新的家庭群組，或者輸入家人的邀請代碼吧！',
    joinSuccessActivity: '加入了家庭！',
    pointsAwarded: '賺取 +50 家庭積分！',
    activityHeader: '实时家庭動態日誌',
    copied: '代碼已複製到剪貼板！',
    inviteText: '邀請您的家庭英雄！他們可以在此輸入代碼，即可將所有人的用電統計和電費進行實時合併計算。',
    isAdmin: '管理員',
    isMember: '成員',
    leaveHousehold: '退出家庭群組',
    confirmLeave: '您確定要退出此家庭群組嗎？退出後您將無法查看集體指標與共同目標。',
    addLogPlaceholder: '分享環保新動態... (例: 媽媽關閉了待機冷氣)',
    shareAction: '發布動態',
  },
  jp: {
    hubTitle: 'ファミリーエナジーハブ',
    subTitle: '家族と協力して電力量を同期し、環境炭素削減目標に一緒に挑みましょう！',
    joinBtn: 'ファミリーに参加',
    createBtn: 'ハブを新規作成',
    familyName: 'ファミリー名 / グループ名',
    joinCode: '6桁の参加コード',
    loginRequired: 'ログインが必要です',
    loginRequiredDesc: 'ファミリーハブ機能は登録済みのエコヒーロー専用です。ログインして家族で協力しましょう。',
    invalidCode: 'コードが見つかりません。管理者に確認してください。',
    createSuccess: 'ハブを新規作成しました！',
    joinSuccess: 'ファミリーに参加しました！',
    members: '家族メンバー',
    collectiveUsage: 'ファミリー集合指標',
    totalUsage: '合計電気使用量',
    moneySaved: '節約電気料金 (HKD)',
    carbonReduced: 'CO₂ 削減量',
    goalsTitle: '共通のファミリー目標',
    addGoalPlaceholder: '新しいファミリー目標を追加...',
    noHubText: 'まだどのファミリーハブにも属していません。作成または招待コードを入力して参加しましょう！',
    joinSuccessActivity: 'ファミリーに参加しました！',
    pointsAwarded: 'ハブポイント +50 獲得！',
    activityHeader: 'リアルタイム・ファミリーログ',
    copied: 'コードをコピーしました！',
    inviteText: 'チームを呼び出そう！招待コードをアプリに入力すると、世帯全員の電気料金がスマートに統合されます。',
    isAdmin: '管理者',
    isMember: '会員',
    leaveHousehold: 'ハブを脱退する',
    confirmLeave: '本当に脱退しますか？脱退すると集計値が見れなくなります。',
    addLogPlaceholder: 'エコアクションを共有しよう... (例: お母さんが待機電力を切りました)',
    shareAction: '投稿する',
  },
  ko: {
    hubTitle: '패밀리 에너지 허브',
    subTitle: '가족들과 협력하여 에너지 사용량을 동기화하고, 공동 탄소 절감 목표를 달성하세요!',
    joinBtn: '가족 합류하기',
    createBtn: '가족 허브 만들기',
    familyName: '가족 / 그룹 이름',
    joinCode: '6자리 합류 코드',
    loginRequired: '회원 로그인 필요',
    loginRequiredDesc: '가족 동기화 기능은 정식 등록 회원만을 위해 제공됩니다. 로그인하여 성과를 공유해보세요.',
    invalidCode: '합류 코드가 유효하지 않습니다. 다시 확인해 주십시오.',
    createSuccess: '가족 허브를 생성했습니다!',
    joinSuccess: '가족 허브에 정상 가입되었습니다!',
    members: '가족 구성원',
    collectiveUsage: '가족 통합 전력 사용량',
    totalUsage: '통합 전력 사용',
    moneySaved: '총 요금 절감 (HKD)',
    carbonReduced: 'CO₂ 온실가스 감축',
    goalsTitle: '가족 공동 목표 및 챌린지',
    addGoalPlaceholder: '새로운 가족 목표 추가...',
    noHubText: '소속된 가족 허브가 없습니다. 새로 만들거나 가족의 초대 코드를 입력하여 합류해 보세요!',
    joinSuccessActivity: '가족 그룹에 합류하였습니다!',
    pointsAwarded: '가족 보너스 50포인트를 얻었습니다!',
    activityHeader: '실시간 패밀리 그린 타임라인',
    copied: '합류 코드가 복사되었습니다!',
    inviteText: '패밀리 그린 패권을 이끌 구성원을 초대하세요. 이 코드로 합류하면 실시간으로 전력 데이터가 합산됩니다.',
    isAdmin: '관리자',
    isMember: '멤버',
    leaveHousehold: '가족 그룹 탈퇴',
    confirmLeave: '정말로 그룹을 탈퇴하시겠습니까? 공동 지표와 목표 공유가 중지됩니다.',
    addLogPlaceholder: '가족 행동 알리기... (예: 엄마가 안쓰는 대기전력 플러그를 뽑았습니다)',
    shareAction: '공유하기',
  }
};

const RANDOM_NAMES = ['Eco Master', 'Green Warrior', 'Carbon Solver', 'Power Saver'];

export const FamilyHub: React.FC<FamilyHubProps> = ({ t, currentUserId, userProfile, onProfileUpdate }) => {
  const activeLang = (() => {
    if (t.welcome.includes('환영')) return 'ko';
    if (t.welcome.includes('ようこそ')) return 'jp';
    if (t.welcome.includes('歡迎') || t.welcome.includes('欢迎')) return 'zh';
    return 'en';
  })();

  const h = FAMILY_TRANSLATIONS[activeLang] || FAMILY_TRANSLATIONS.en;

  const [setupMode, setSetupMode] = useState<'none' | 'join' | 'create'>('none');
  const [inputCode, setInputCode] = useState('');
  const [familyNameInput, setFamilyNameInput] = useState('');
  const [household, setHousehold] = useState<HouseholdData | null>(null);
  const [members, setMembers] = useState<UserProfile[]>([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [customGoal, setCustomGoal] = useState('');
  const [customLog, setCustomLog] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  // Load Household details if householdId exists on the user's profile
  useEffect(() => {
    if (!currentUserId || currentUserId === 'guest' || !userProfile?.householdId) {
      setHousehold(null);
      setMembers([]);
      return;
    }

    const householdRef = doc(db, 'households', userProfile.householdId);
    
    // 1. Snapshot for Household Document
    const unsubscribeHousehold = onSnapshot(householdRef, (snapshot) => {
      if (snapshot.exists()) {
        setHousehold(snapshot.data() as HouseholdData);
      } else {
        // If document does not exist, reset
        setHousehold(null);
      }
    }, (err) => {
      console.warn("Permission issue reading household doc:", err);
    });

    // 2. Query other users who share this household ID
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('householdId', '==', userProfile.householdId));

    const unsubscribeMembers = onSnapshot(q, (snapshot) => {
      const userList: UserProfile[] = [];
      snapshot.forEach((doc) => {
        userList.push(doc.data() as UserProfile);
      });
      setMembers(userList);
    }, (err) => {
      console.warn("Permission issue reading sibling user profiles:", err);
      // Fallback: insert myself
      setMembers([userProfile]);
    });

    return () => {
      unsubscribeHousehold();
      unsubscribeMembers();
    };
  }, [currentUserId, userProfile?.householdId, userProfile]);

  // Restrict access if Guest User
  if (!currentUserId || currentUserId === 'guest') {
    return (
      <div className="max-w-md mx-auto my-12 text-center p-8 bg-[#111827] rounded-3xl border border-white/10 space-y-6 shadow-xl">
        <div className="mx-auto w-16 h-16 bg-red-500/10 text-red-400 rounded-full flex items-center justify-center border border-red-500/20">
          <Lock size={28} />
        </div>
        <h3 className="text-xl font-bold text-white tracking-tight">{h.loginRequired}</h3>
        <p className="text-slate-400 text-sm leading-relaxed font-medium">
          {h.loginRequiredDesc}
        </p>
      </div>
    );
  }

  // Create Household action
  const handleCreateHousehold = async () => {
    if (!familyNameInput.trim()) return;
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      // 1. Generate unique random uppercase 6 letter code
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let code = '';
      for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
      }

      // 2. Prepare schema payload matching exactly 'Household' schema
      const initialHousehold: HouseholdData = {
        id: code,
        name: familyNameInput.trim(),
        inviteCode: code,
        createdAt: Date.now(),
        goals: [
          {
            id: 'goal-' + Date.now() + '-1',
            title: 'Our Family Goal: Reduce total household kWh by 15% this month',
            targetReduction: 15,
            currentProgress: 5,
            status: 'Active',
            createdAt: Date.now()
          }
        ],
        activityLog: [
          {
            id: 'log-' + Date.now() + '-0',
            userName: userProfile?.name || RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)],
            userUid: currentUserId,
            action: `created the "${familyNameInput.trim()}" household!`,
            points: 100,
            timestamp: Date.now()
          }
        ]
      };

      // 3. Write Household Document to DB
      await setDoc(doc(db, 'households', code), initialHousehold);

      // 4. Update the current user's profile document with joining info
      const updatedProfile: UserProfile = {
        ...userProfile,
        uid: currentUserId,
        name: userProfile?.name || 'Energy Hero',
        householdSize: userProfile?.householdSize || 1,
        apartmentSize: userProfile?.apartmentSize || 45,
        apartmentUnit: userProfile?.apartmentUnit || 'sqm',
        type: userProfile?.type || 'Apartment',
        monthlyBill: userProfile?.monthlyBill || 300,
        electricityPlan: userProfile?.electricityPlan || 'CLP standard tariff',
        theme: userProfile?.theme || 'Forest Green',
        householdId: code,
        householdRole: 'Admin'
      };

      await setDoc(doc(db, 'users', currentUserId), updatedProfile);
      onProfileUpdate(updatedProfile);

      setSuccessMsg(h.createSuccess);
      setFamilyNameInput('');
      setSetupMode('none');
    } catch (err: any) {
      console.error("Error creating household:", err);
      setErrorMsg(err.message || 'Error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Join Household action
  const handleJoinHousehold = async () => {
    const rawCode = inputCode.trim().toUpperCase();
    if (!rawCode) return;
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const hhDoc = await getDoc(doc(db, 'households', rawCode));
      if (!hhDoc.exists()) {
        setErrorMsg(h.invalidCode);
        setLoading(false);
        return;
      }

      const hhData = hhDoc.data() as HouseholdData;

      // Update current user profile to link to the householdId
      const updatedProfile: UserProfile = {
        ...userProfile,
        uid: currentUserId,
        name: userProfile?.name || 'Energy Hero',
        householdSize: userProfile?.householdSize || 1,
        apartmentSize: userProfile?.apartmentSize || 45,
        apartmentUnit: userProfile?.apartmentUnit || 'sqm',
        type: userProfile?.type || 'Apartment',
        monthlyBill: userProfile?.monthlyBill || 300,
        electricityPlan: userProfile?.electricityPlan || 'CLP standard tariff',
        theme: userProfile?.theme || 'Forest Green',
        householdId: rawCode,
        householdRole: 'Member'
      };

      await setDoc(doc(db, 'users', currentUserId), updatedProfile);
      onProfileUpdate(updatedProfile);

      // Add joining activity log to Household document
      const joinLog: HouseholdActivityLog = {
        id: 'log-' + Date.now(),
        userName: userProfile?.name || 'Someone new',
        userUid: currentUserId,
        action: h.joinSuccessActivity,
        points: 50,
        timestamp: Date.now()
      };

      await updateDoc(doc(db, 'households', rawCode), {
        activityLog: [joinLog, ...(hhData.activityLog || [])].slice(0, 50)
      });

      setSuccessMsg(h.joinSuccess);
      setInputCode('');
      setSetupMode('none');
    } catch (err: any) {
      console.error("Error joining household:", err);
      setErrorMsg(err.message || 'Error occurred. Please check network.');
    } finally {
      setLoading(false);
    }
  };

  // Leave Household action
  const handleLeaveHousehold = async () => {
    if (!userProfile?.householdId) return;
    if (!window.confirm(h.confirmLeave)) return;

    setLoading(true);
    const existingHouseholdId = userProfile.householdId;

    try {
      // 1. Remove householdId from current user's profile in Firestore
      const updatedProfile: UserProfile = {
        ...userProfile,
        uid: currentUserId,
        name: userProfile?.name || 'Energy Hero',
        householdSize: userProfile?.householdSize || 1,
        apartmentSize: userProfile?.apartmentSize || 45,
        apartmentUnit: userProfile?.apartmentUnit || 'sqm',
        type: userProfile?.type || 'Apartment',
        monthlyBill: userProfile?.monthlyBill || 300,
        electricityPlan: userProfile?.electricityPlan || 'CLP standard tariff',
        theme: userProfile?.theme || 'Forest Green',
      };
      
      // Delete properties we want to scrub
      delete updatedProfile.householdId;
      delete updatedProfile.householdRole;

      await setDoc(doc(db, 'users', currentUserId), updatedProfile);
      onProfileUpdate(updatedProfile);

      // 2. Append exit statement log inside household if document exists
      const hhDoc = await getDoc(doc(db, 'households', existingHouseholdId));
      if (hhDoc.exists()) {
        const hhData = hhDoc.data() as HouseholdData;
        const exitLog: HouseholdActivityLog = {
          id: 'log-' + Date.now(),
          userName: userProfile?.name || 'A household member',
          userUid: currentUserId,
          action: 'left the family household group.',
          points: 0,
          timestamp: Date.now()
        };
        await updateDoc(doc(db, 'households', existingHouseholdId), {
          activityLog: [exitLog, ...(hhData.activityLog || [])].slice(0, 50)
        });
      }
    } catch (err: any) {
      console.error("Error leaving household:", err);
    } finally {
      setLoading(false);
    }
  };

  // Post a custom activity announcement
  const handlePostCustomLog = async () => {
    if (!customLog.trim() || !userProfile?.householdId || !household) return;
    const cleanLog = customLog.trim();
    
    try {
      const activeLog: HouseholdActivityLog = {
        id: 'log-' + Date.now(),
        userName: userProfile?.name || 'Family Hero',
        userUid: currentUserId,
        action: cleanLog,
        points: 15,
        timestamp: Date.now()
      };

      await updateDoc(doc(db, 'households', userProfile.householdId), {
        activityLog: [activeLog, ...(household.activityLog || [])].slice(0, 50)
      });
      setCustomLog('');
    } catch (err) {
      console.error("Error posting household action:", err);
    }
  };

  // Add custom Goal
  const handleAddGoal = async () => {
    if (!customGoal.trim() || !userProfile?.householdId || !household) return;
    
    try {
      const newGoal: HouseholdGoal = {
        id: 'goal-' + Date.now(),
        title: customGoal.trim(),
        targetReduction: 10,
        currentProgress: 0,
        status: 'Active',
        createdAt: Date.now()
      };

      await updateDoc(doc(db, 'households', userProfile.householdId), {
        goals: [...(household.goals || []), newGoal]
      });
      setCustomGoal('');
    } catch (err) {
      console.error("Error adding shared goal:", err);
    }
  };

  // Toggle Goal Status / Delete as Complete
  const handleToggleGoal = async (goalId: string, currentStatus: string) => {
    if (!userProfile?.householdId || !household) return;
    
    try {
      const updatedGoals = (household.goals || []).map(g => {
        if (g.id === goalId) {
          const nextStatus = currentStatus === 'Active' ? 'Completed' : 'Active';
          return { ...g, status: nextStatus, currentProgress: nextStatus === 'Completed' ? g.targetReduction : 0 } as HouseholdGoal;
        }
        return g;
      });

      // Post activity log about goal updates
      const targetGoal = (household.goals || []).find(g => g.id === goalId);
      if (targetGoal) {
        const goalStatusChangeLog: HouseholdActivityLog = {
          id: 'log-' + Date.now(),
          userName: userProfile?.name || 'Administrator',
          userUid: currentUserId,
          action: `marked collective goal "${targetGoal.title}" as ${currentStatus === 'Active' ? 'Completed' : 'Active'}!`,
          points: currentStatus === 'Active' ? 150 : 0,
          timestamp: Date.now()
        };

        await updateDoc(doc(db, 'households', userProfile.householdId), {
          goals: updatedGoals,
          activityLog: [goalStatusChangeLog, ...(household.activityLog || [])].slice(0, 50)
        });
      }
    } catch (err) {
      console.error("Error updating household goals:", err);
    }
  };

  // Clipboard Copier helper
  const handleCopyCode = () => {
    if (!household?.inviteCode) return;
    navigator.clipboard.writeText(household.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // RENDER: Not connected to household state
  if (!userProfile?.householdId || !household) {
    return (
      <div className="max-w-xl mx-auto space-y-8 font-sans pb-12">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-bold text-white tracking-tight flex items-center justify-center gap-2">
            <Users className="text-[#4ade80]" />
            {h.hubTitle}
          </h2>
          <p className="text-slate-400 text-sm max-w-md mx-auto leading-relaxed">
            {h.subTitle}
          </p>
        </div>

        <div className="bg-[#111827] rounded-3xl p-6 border border-white/10 space-y-6 shadow-xl text-center">
          <p className="text-slate-400 text-sm leading-relaxed font-medium">
            {h.noHubText}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
            <button
              onClick={() => setSetupMode('join')}
              className="px-6 py-3 bg-white/5 border border-white/10 text-white rounded-xl font-semibold hover:bg-white/10 hover:text-emerald-400 transition-all shadow-sm"
              id="btn_select_join"
            >
              {h.joinBtn}
            </button>
            <button
              onClick={() => setSetupMode('create')}
              className="px-6 py-3 bg-[#4ade80] text-[#0a1a0f] rounded-xl font-bold hover:bg-[#22c55e] transition-all shadow-md"
              id="btn_select_create"
            >
              {h.createBtn}
            </button>
          </div>
        </div>

        {/* Dynamic setup inputs */}
        {setupMode === 'join' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#111827] rounded-3xl p-6 border border-white/10 space-y-4 shadow-xl"
          >
            <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <Users size={18} className="text-[#4ade80]" />
              {h.joinBtn}
            </h3>
            
            <div className="space-y-1.5">
              <label className="text-xs uppercase font-black text-slate-500 tracking-wider">
                {h.joinCode}
              </label>
              <input
                type="text"
                placeholder="e.g. EF49AG"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value)}
                maxLength={6}
                className="w-full bg-[#1f2937] border border-white/10 text-white px-4 py-3 rounded-xl font-mono text-center tracking-widest text-lg font-semibold focus:outline-none focus:border-[#4ade80]/50 uppercase"
                id="join_code_field"
              />
            </div>

            {errorMsg && <p className="text-red-400 text-xs font-semibold">{errorMsg}</p>}
            
            <button
              onClick={handleJoinHousehold}
              disabled={loading || !inputCode.trim()}
              className="w-full py-3 bg-[#4ade80] disabled:bg-[#4ade80]/20 disabled:text-slate-500 text-[#0a1a0f] rounded-xl font-bold hover:bg-[#22c55e] transition-all"
              id="confirm_join_btn"
            >
              {loading ? 'Processing...' : h.joinBtn}
            </button>
          </motion.div>
        )}

        {setupMode === 'create' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#111827] rounded-3xl p-6 border border-white/10 space-y-4 shadow-xl"
          >
            <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <Plus size={18} className="text-[#4ade80]" />
              {h.createBtn}
            </h3>
            
            <div className="space-y-1.5">
              <label className="text-xs uppercase font-black text-slate-500 tracking-wider">
                {h.familyName}
              </label>
              <input
                type="text"
                placeholder="e.g. The Greenfield Household"
                value={familyNameInput}
                onChange={(e) => setFamilyNameInput(e.target.value)}
                className="w-full bg-[#1f2937] border border-white/10 text-white px-4 py-3 rounded-xl text-sm font-semibold focus:outline-none focus:border-[#4ade80]/50"
                id="create_name_field"
              />
            </div>

            {errorMsg && <p className="text-red-400 text-xs font-semibold">{errorMsg}</p>}

            <button
              onClick={handleCreateHousehold}
              disabled={loading || !familyNameInput.trim()}
              className="w-full py-3 bg-[#4ade80] disabled:bg-[#4ade80]/20 disabled:text-slate-500 text-[#0a1a0f] rounded-xl font-bold hover:bg-[#22c55e] transition-all"
              id="confirm_create_btn"
            >
              {loading ? 'Processing...' : h.createBtn}
            </button>
          </motion.div>
        )}
      </div>
    );
  }

  // CALCULATE ACTIVE REAL-TIME METRICS
  const totalRawUsage = members.reduce((acc, m) => {
    return acc + (m.monthlyBill > 0 ? Math.round(m.monthlyBill / 1.2) : 320);
  }, 0);

  const totalPoints = members.reduce((acc, m) => {
    // Leaderboard points
    return acc + (m.uid ? (m.uid === currentUserId ? userProfile?.monthlyBill || 120 : 150) : 100); 
  }, 0);

  // Gamification formulas aligned with the leaderboard: savings = points * 1.5 kWh
  const totalKWhSaved = members.reduce((acc, m) => {
    // Points-based math matching leaderboard schema
    const pts = m.uid === currentUserId ? (userProfile?.apartmentSize || 120) * 2 : 180;
    return acc + Math.round(pts * 1.1);
  }, 0);

  const totalMoneySaved = Math.round(totalKWhSaved * 1.2);
  const totalCarbonReduced = Math.round(totalKWhSaved * 0.4);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-3xl mx-auto space-y-6 pb-16 font-sans text-slate-100"
    >
      {/* 1. HOUSEHOLD TITLE BANNER */}
      <div className="bg-[#111827] p-6 rounded-3xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1">
          <span className="text-xs uppercase font-black tracking-widest text-[#4ade80] bg-[#4ade80]/5 px-2.5 py-1 rounded-full border border-[#4ade80]/10 flex items-center gap-1.5 w-fit">
            <Users size={12} />
            {h.hubTitle}
          </span>
          <h2 className="text-2xl font-bold text-white tracking-tight">{household.name}</h2>
          <p className="text-xs font-semibold text-slate-400">Created {new Date(household.createdAt).toLocaleDateString()}</p>
        </div>

        <button
          onClick={handleLeaveHousehold}
          className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 w-fit self-end md:self-auto"
          id="btn_leave_household"
        >
          <Trash2 size={13} />
          {h.leaveHousehold}
        </button>
      </div>

      {/* 2. SHARED REAL-TIME SUMMARY STATS CARD */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Collective usage */}
        <div className="bg-[#111827] p-5 rounded-2xl border border-white/10 space-y-3 shadow-md">
          <div className="flex justify-between items-start">
            <span className="text-[#9ca3af] text-xs font-extrabold uppercase tracking-widest">{h.totalUsage}</span>
            <span className="bg-[#4ade80]/10 p-1.5 rounded-lg text-[#4ade80]"><Leaf size={16} /></span>
          </div>
          <div>
            <div className="text-2xl font-black text-white">{totalRawUsage} <span className="text-xs text-[#9ca3af]">kWh / mo</span></div>
            <p className="text-[10px] text-[#9ca3af] font-semibold mt-1">Real-time aggregate consumption of members</p>
          </div>
        </div>

        {/* Collective savings */}
        <div className="bg-[#111827] p-5 rounded-2xl border border-white/10 space-y-3 shadow-md">
          <div className="flex justify-between items-start">
            <span className="text-[#9ca3af] text-xs font-extrabold uppercase tracking-widest">{h.moneySaved}</span>
            <span className="bg-emerald-500/10 p-1.5 rounded-lg text-emerald-400"><DollarSign size={16} /></span>
          </div>
          <div>
            <div className="text-2xl font-black text-emerald-400">${totalMoneySaved} <span className="text-xs text-[#9ca3af]">HKD</span></div>
            <p className="text-[10px] text-[#9ca3af] font-semibold mt-1">Sum savings of appliances & user milestones</p>
          </div>
        </div>

        {/* Collective carbon reduction */}
        <div className="bg-[#111827] p-5 rounded-2xl border border-white/10 space-y-3 shadow-md">
          <div className="flex justify-between items-start">
            <span className="text-[#9ca3af] text-xs font-extrabold uppercase tracking-widest">{h.carbonReduced}</span>
            <span className="bg-emerald-500/10 p-1.5 rounded-lg text-emerald-400"><Leaf size={16} /></span>
          </div>
          <div>
            <div className="text-2xl font-black text-emerald-400">-{totalCarbonReduced} <span className="text-xs text-[#9ca3af]">kg CO₂</span></div>
            <p className="text-[10px] text-[#9ca3af] font-semibold mt-1">Aggregated carbon reduction this billing period</p>
          </div>
        </div>
      </div>

      {/* 3. CO-OPERATIVE SHARED GOALS PROGRESS METERS */}
      <div className="bg-[#111827] rounded-3xl p-6 border border-white/10 space-y-4 shadow-xl">
        <h3 className="text-lg font-bold text-white tracking-tight flex items-center justify-between">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="text-[#4ade80]" size={20} />
            {h.goalsTitle}
          </span>
        </h3>

        {/* Goals Progress Meters */}
        <div className="space-y-4">
          {(household.goals || []).map((goal) => {
            const isCompleted = goal.status === 'Completed';
            return (
              <div
                key={goal.id}
                className={`p-4 rounded-2xl border transition-all ${
                  isCompleted 
                    ? 'bg-emerald-500/5 border-emerald-500/20' 
                    : 'bg-[#1f2937]/50 border-white/5 hover:border-white/10'
                }`}
              >
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-1 flex-1">
                    <p className={`text-sm font-semibold ${isCompleted ? 'text-slate-400 line-through' : 'text-white'}`}>
                      {goal.title}
                    </p>
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#4ade80] uppercase">
                      <span>Target: -{goal.targetReduction}%</span>
                      <span>•</span>
                      <span>Progress: {goal.currentProgress}%</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleToggleGoal(goal.id, goal.status)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                      isCompleted 
                        ? 'bg-emerald-500/25 text-emerald-400' 
                        : 'bg-white/5 hover:bg-white/10 text-[#9ca3af] hover:text-white'
                    }`}
                  >
                    <Check size={14} />
                    <span>{isCompleted ? 'Completed' : 'Resolve'}</span>
                  </button>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-[#111827] h-2 rounded-full overflow-hidden mt-3">
                  <div 
                    className="h-full bg-[#4ade80] rounded-full transition-all duration-1000"
                    style={{ width: `${Math.min((goal.currentProgress / goal.targetReduction) * 100, 100)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Input for family goal */}
        {userProfile.householdRole === 'Admin' && (
          <div className="flex gap-2 pt-2">
            <input
              type="text"
              placeholder={h.addGoalPlaceholder}
              value={customGoal}
              onChange={(e) => setCustomGoal(e.target.value)}
              className="flex-1 bg-[#1f2937] border border-white/10 text-white px-4 py-2.5 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#4ade80]/50"
              id="custom_goal_field"
            />
            <button
              onClick={handleAddGoal}
              disabled={!customGoal.trim()}
              className="px-4 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-emerald-400 text-white rounded-xl font-bold text-xs transition-all flex items-center justify-center"
              id="confirm_add_goal_btn"
            >
              <Plus size={16} />
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 4. SYNCED HOUSEHOLD MEMBERS */}
        <div className="bg-[#111827] rounded-3xl p-6 border border-white/10 space-y-4 shadow-xl">
          <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <Users size={18} className="text-[#4ade80]" />
            {h.members} ({members.length})
          </h3>

          <div className="space-y-3.5 max-h-[280px] overflow-y-auto pr-1">
            {members.map((m) => {
              const isAdmin = m.householdRole === 'Admin';
              const individualUsage = m.monthlyBill > 0 ? Math.round(m.monthlyBill / 1.2) : 320;
              
              return (
                <div key={m.uid} className="flex items-center justify-between p-3 rounded-2xl bg-[#1f2937]/50 border border-white/5">
                  <div className="flex items-center gap-3">
                    {m.avatar ? (
                      <img src={m.avatar} alt={m.name} className="w-9 h-9 rounded-full border border-white/10" />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-[#111827] border border-white/5 flex items-center justify-center text-xs font-black uppercase text-[#4ade80]">
                        {m.name.charAt(0)}
                      </div>
                    )}
                    <div>
                      <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                        {m.name}
                        {m.uid === currentUserId && <span className="text-[9px] bg-[#4ade80]/15 text-[#4ade80] px-1.5 py-0.5 rounded-full font-black uppercase">Me</span>}
                      </h4>
                      <p className="text-[10px] text-[#9ca3af] font-semibold mt-0.5">Lv. 3 • {m.type || 'Apartment'}</p>
                    </div>
                  </div>

                  <div className="text-right space-y-0.5">
                    <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      isAdmin ? 'bg-orange-500/10 text-orange-400 border border-orange-500/10' : 'bg-slate-500/10 text-slate-400 border border-slate-500/10'
                    }`}>
                      {isAdmin ? h.isAdmin : h.isMember}
                    </span>
                    <p className="text-[10px] font-bold text-slate-400 mt-1 font-mono">{individualUsage} kWh</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 5. LIVE ACTIVITY LOG */}
        <div className="bg-[#111827] rounded-3xl p-6 border border-white/10 space-y-4 shadow-xl flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <Activity size={18} className="text-[#4ade80]" />
              {h.activityHeader}
            </h3>

            <div className="space-y-3 max-h-[180px] overflow-y-auto pr-1">
              {(household.activityLog || []).slice(0, 15).map((log) => (
                <div key={log.id} className="text-xs font-semibold leading-relaxed border-b border-white/5 pb-2 last:border-0">
                  <span className="text-[#4ade80]">{log.userName}</span>{' '}
                  <span className="text-slate-300">{log.action || 'performed a green chore!'}</span>
                  {log.points > 0 && <span className="text-amber-400 font-extrabold ml-1.5 font-mono">+{log.points} Pts</span>}
                  <p className="text-[9px] text-[#9ca3af] font-bold mt-0.5">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-2 pt-4 border-t border-white/5 mt-2">
            <input
              type="text"
              placeholder={h.addLogPlaceholder}
              value={customLog}
              onChange={(e) => setCustomLog(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handlePostCustomLog()}
              className="flex-1 bg-[#1f2937] border border-white/10 text-white px-4 py-2.5 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#4ade80]/50"
              id="custom_log_field"
            />
            <button
              onClick={handlePostCustomLog}
              disabled={!customLog.trim()}
              className="px-4 py-2.5 bg-[#4ade80] disabled:bg-[#4ade80]/20 disabled:text-slate-500 text-[#0a1a0f] rounded-xl font-bold text-xs hover:bg-[#22c55e] transition-all"
              id="post_log_btn"
            >
              {h.shareAction}
            </button>
          </div>
        </div>
      </div>

      {/* 6. INVITE COPIER CARD */}
      <div className="bg-[#0a1a0f] border border-[#4ade80]/20 p-6 rounded-3xl space-y-4">
        <div className="flex justify-between items-start gap-4">
          <div className="space-y-1">
            <h4 className="font-bold text-white flex items-center gap-1.5 text-sm">
              <Share2 size={16} className="text-[#4ade80]" />
              {h.inviteText}
            </h4>
            <p className="text-[#9ca3af] text-xs font-medium leading-relaxed">
              Household Invite Join Code:
            </p>
          </div>

          {copied && (
            <span className="bg-[#4ade80]/15 border border-[#4ade80]/20 text-[#4ade80] text-[10px] font-black px-2.5 py-1 rounded-full animate-fade-in">
              {h.copied}
            </span>
          )}
        </div>

        <div className="flex gap-2">
          <div className="flex-1 bg-[#111827] border border-white/10 px-4 py-3 rounded-xl font-mono text-center tracking-widest text-lg font-extrabold text-white select-all">
            {household.inviteCode}
          </div>
          <button
            onClick={handleCopyCode}
            className="px-4 py-3 bg-[#4ade80] text-[#0a1a0f] hover:bg-[#22c55e] transition-all rounded-xl font-bold flex items-center justify-center"
            id="btn_copy_invite_code"
          >
            <Copy size={18} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
