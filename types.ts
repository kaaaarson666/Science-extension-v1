export type Language = 'en' | 'zh' | 'jp' | 'ko';

export interface UserProfile {
  uid?: string;
  name: string;
  email?: string;
  avatar?: string;
  householdSize: number; // people
  apartmentSize: number; // Value in sqm or sqft
  apartmentUnit: 'sqm' | 'sqft'; // Unit selection
  type: 'Apartment' | 'House' | 'Studio';
  monthlyBill: number; // HKD
  electricityPlan: string;
  theme?: 'Forest Green' | 'Ocean Blue' | 'Solar Yellow';
  householdId?: string; // Link to shared household
  householdRole?: 'Admin' | 'Member'; // Role within household
}

export interface HouseholdMember {
  uid: string;
  name: string;
  avatar?: string;
  role: 'Admin' | 'Member';
  points: number;
  joinedAt: number;
  monthlySavings?: number; // kWh saved
}

export interface HouseholdGoal {
  id: string;
  title: string;
  targetReduction: number; // percentage reduction goal, e.g. 15%
  currentProgress: number; // current percentage reduction
  status: 'Active' | 'Completed' | 'Failed';
  createdAt: number;
}

export interface HouseholdActivityLog {
  id: string;
  userName: string;
  userUid: string;
  action: string; // e.g. "marked 'Turn off standby power' as Completed!"
  points: number;
  timestamp: number;
}

export interface HouseholdData {
  id: string;
  name: string;
  inviteCode: string; // unique short code, e.g. EF49AG
  createdAt: number;
  goals: HouseholdGoal[];
  activityLog: HouseholdActivityLog[];
  members?: HouseholdMember[]; // for runtime/UI convenience
}

export interface EnergyData {
  month: string;
  usage: number; // kWh
  cost: number; // currency
  average: number; // community average
}

export interface Appliance {
  id: string;
  type: string;
  brand: string;
  model: string;
  power: number; // Kilowatts (kW)
  dailyUsage: number; // Hours
  purchaseYear: number;
  efficiencyGrade: string; // 1 to 5 or A to G
  acTimer?: number;
  ecoModeEnabled?: boolean;
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export interface UserStats {
  uid?: string;
  points: number;
  level: number;
  badges: Badge[];
  streak?: number;
  lastCheckInDate?: string;
  lastHabits?: string[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  actionTriggered?: {
    name: string;
    args: any;
  };
}

export interface Translation {
  title: string;
  dashboard: string;
  leaderboard: string;
  tips: string;
  appliances: string;
  profile: string;
  usageAnalysis: string;
  monthlyTrend: string;
  communityRank: string;
  energySaved: string;
  moneySaved: string;
  co2Saved: string;
  neighbor: string;
  getAdvice: string;
  generating: string;
  adviceTitle: string;
  welcome: string;
  address: string;
  credits: string;
  loginTitle: string;
  loginButton: string;
  googleLogin: string;
  guestLogin: string;
  onboardingTitle: string;
  onboardingStep1: string;
  onboardingStep2: string;
  onboardingStep3: string;
  next: string;
  finish: string;
  addAppliance: string;
  applianceType: string;
  powerKW: string;
  dailyHours: string;
  purchaseYear: string;
  grade: string;
  brand: string;
  analyzeAppliances: string;
  applianceList: string;
  estMonthlyCost: string;
  points: string;
  level: string;
  inspiration: string;
  inspirationText: string;
  mission: string;
  missionText: string;
  aboutUs: string;
  contactUs: string;
  copyright: string;
  noDataTitle: string;
  noDataDesc: string;
  goToAppliances: string;
  householdInfo: string;
  houseArea: string;
  members: string;
  monthlyBill: string;
  elecPlan: string;
  saveProfile: string;
  chatPlaceholder: string;
  chatWelcome: string;
}

export const LANGUAGES: Record<Language, string> = {
  en: 'English',
  zh: '中文',
  jp: '日本語',
  ko: '한국어',
};