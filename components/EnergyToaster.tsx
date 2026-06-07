import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Zap, AlertTriangle, Lightbulb, Play } from 'lucide-react';
import { Language } from '../types';

export interface ToastData {
  id: string;
  type: string;
  brand: string;
  model?: string;
  power: number;
}

interface EnergyToasterProps {
  toast: ToastData | null;
  onClose: () => void;
  lang: Language;
}

const TOAST_TRANSLATIONS: Record<string, Record<Language, { title: string; tip: string }>> = {
  'Air Conditioner': {
    en: {
      title: 'High-Energy Cooling Added!',
      tip: 'Pro Tip: Set your AC to 25.5°C (78°F) paired with a fan. Adjusting just 1°C warmer can save up to 10% on cooling costs!'
    },
    zh: {
      title: '已新增高耗能冷氣！',
      tip: '省電妙招：冷氣設定在 25.5°C 並搭配循環扇，每調高 1 度即可省下高達 10% 的空調耗電！'
    },
    jp: {
      title: '高電力エアコンが追加されました！',
      tip: '節電ヒント: 設定温度を25.5°Cにして扇風機と併用しましょう。1度上げるだけで冷房費用が最大10%節約できます！'
    },
    ko: {
      title: '고소비 에어컨 추가 필터링!',
      tip: '절전 팁: 에어컨을 25.5°C로 설정하고 선풍기와 함께 사용해 보세요. 1도 높일 때마다 냉방 에너지 약 10%를 절약할 수 있습니다!'
    }
  },
  'Refrigerator': {
    en: {
      title: 'High-Energy Fridge Added!',
      tip: 'Pro Tip: Leave at least 5cm boundary around the fridge walls. Dust off coils twice a year to boost cooling speed and efficiency!'
    },
    zh: {
      title: '已新增高耗能雪櫃！',
      tip: '省電妙招：冰箱周圍預留 5 公分以上通風距離，每年清理冷凝器兩次，能明顯提升冷房效率！'
    },
    jp: {
      title: '高電力冷蔵庫が追加されました！',
      tip: '節電ヒント: 冷蔵庫の周りに5cm以上のスキマを空けて設置しましょう。定期的にコイルを掃除するだけで冷却効率が各段にアップします！'
    },
    ko: {
      title: '고전력 냉장고가 추가되었습니다!',
      tip: '절전 팁: 냉장고 방열판 뒤로 5cm 이상 벽과 간격을 띄워 조율해 주세요. 먼지를 년 2회 관리해주면 소비전력이 절감됩니다!'
    }
  },
  'Washing Machine': {
    en: {
      title: 'High-Energy Washer Added!',
      tip: 'Pro Tip: Run only full loads in cold water (30°C or Eco mode). Up to 90% of electricity is used solely for heating the water!'
    },
    zh: {
      title: '已新增高耗能洗衣機！',
      tip: '省電妙招：儘量累積衣物集中洗，並使用冷水或節能模式。洗衣機的高達 90% 電力都是耗損在將水加溫！'
    },
    jp: {
      title: '高電力洗濯機が追加されました！',
      tip: '節電ヒント: まとめ洗いをして、温度は冷水（エコモード）で使いましょう。洗濯エネルギーの約90%は、水の加熱に使われています！'
    },
    ko: {
      title: '고전력 세탁기가 가동 등록되었습니다!',
      tip: '절전 팁: 모아 한 번에 찬물 코스 또는 절전(Eco) 모드로 탈취하세요. 세탁기 가동 전력의 90%는 수온 조절 시 히터 작동에 사용됩니다!'
    }
  },
  'Heater': {
    en: {
      title: 'High-Energy Heater Added!',
      tip: 'Pro Tip: Restrict your hot-shower run to 5-10 minutes. Installing low-flow aerators can save significant thermal heating energy.'
    },
    zh: {
      title: '已新增高耗能電熱水器！',
      tip: '省電妙招：將淋浴時間縮短至 5 到 10 分鐘，並安裝高效率省水蓮蓬頭，即可大舉降低熱水爐電能開支！'
    },
    jp: {
      title: '高電力ヒーターが追加されました！',
      tip: '節電ヒント: 長時間のシャワーを避け（目安5-10分）、低流量のシャワーヘッドを使用するだけで給湯料金がダウンします！'
    },
    ko: {
      title: '고전력 온수 온풍 온열 기기 등록!',
      tip: '절전 팁: 샤워는 5-10분 이내로 마치며, 절수 레버 및 헤드로 세기를 조율하여 온수 발생 부하를 최소화시킵니다.'
    }
  },
  'General': {
    en: {
      title: 'High-Power Device Detected!',
      tip: 'Pro Tip: Unplug this device entirely when not in active use. Stand-by phantom loads can quietly draw up to 10% of home power!'
    },
    zh: {
      title: '偵測到高功率裝置！',
      tip: '省電妙招：在不使用此電器時拔除電源插頭。各類家電的待機耗電累積起來多達家庭總電量的 10%！'
    },
    jp: {
      title: '高出力デバイスが検出されました！',
      tip: '節電ヒント: 使用していない時はコンセントから抜く事。待機電力は知らぬ間に家庭の総電力の約10%をムダ使いしています！'
    },
    ko: {
      title: '고출력 기기 추가 등록 감지!',
      tip: '절전 팁: 가전기기가 대기 상태일 때 보이지 않는 전력 누출이 발생합니다. 플러그를 뽑거나 스마트탭을 활용해 전력을 온전히 차단하세요!'
    }
  }
};

const CLOSE_LABEL: Record<Language, string> = {
  en: 'Dismiss',
  zh: '關閉',
  jp: '閉じる',
  ko: '닫기'
};

export const EnergyToaster: React.FC<EnergyToasterProps> = ({ toast, onClose, lang }) => {
  // Auto-dismiss after 9 seconds of elegant tip display
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      onClose();
    }, 9000);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const applianceType = toast.type;
  const translations = TOAST_TRANSLATIONS[applianceType] || TOAST_TRANSLATIONS['General'];
  const data = translations[lang] || translations['en'];

  return (
    <AnimatePresence>
      <motion.div
        id="energy-saving-toaster"
        initial={{ opacity: 0, x: 80, y: 100, scale: 0.9 }}
        animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
        exit={{ opacity: 0, x: 40, scale: 0.9, y: 15 }}
        transition={{ type: 'spring', damping: 18, stiffness: 120 }}
        className="fixed bottom-6 right-6 z-50 max-w-sm w-full md:w-[380px] bg-slate-900/95 border border-[#3b82f6]/30 rounded-[2rem] shadow-2xl overflow-hidden backdrop-blur-xl group hover:border-[#10b981]/40 transition-colors duration-300"
      >
        {/* Animated Accent Line */}
        <div className="h-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-emerald-500 w-full" />
        
        <div className="p-5 flex gap-4">
          {/* Circular Icon Area */}
          <div className="flex-shrink-0">
            <div className="bg-[#10b981]/15 p-3 rounded-full border border-[#10b981]/25 text-[#10b981] relative">
              <Zap size={22} className="animate-pulse" />
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10b981] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-[#10b981]"></span>
              </span>
            </div>
          </div>

          <div className="flex-grow">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#10b981] tracking-[0.14em]">
                  {toast.brand} {toast.model || ''}
                </span>
                <h4 className="text-sm font-black text-white mt-0.5 tracking-tight group-hover:text-emerald-400 transition-colors duration-200">
                  {data.title}
                </h4>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="text-slate-400 hover:text-white rounded-full p-1 border border-transparent hover:border-slate-800 transition-all cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <div className="mt-3 bg-slate-950/65 rounded-2xl p-3 border border-slate-800/80">
              <div className="flex gap-2 items-start">
                <Lightbulb size={15} className="text-[#f59e0b] shrink-0 mt-0.5" />
                <p className="text-[11px] leading-relaxed text-slate-200 font-semibold select-none">
                  {data.tip}
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between">
              <span className="text-[10px] font-extrabold text-slate-500 font-mono">
                {toast.power.toFixed(2)} kW High Consumption
              </span>
              <button
                type="button"
                onClick={onClose}
                className="text-[10px] font-black text-slate-400 hover:text-emerald-400 cursor-pointer flex items-center gap-1 transition-colors uppercase tracking-wider"
              >
                <span>{CLOSE_LABEL[lang] || CLOSE_LABEL.en}</span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
