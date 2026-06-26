import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Award, CheckCircle2, XCircle, ChevronRight, RotateCcw, AlertTriangle, Lightbulb, BookOpen, Star, HelpCircle } from 'lucide-react';
import { Language, Translation, UserStats } from '../types';

interface QuizProps {
  lang: Language;
  t: Translation;
  stats: UserStats;
  onAddPoints: (pts: number) => void;
}

interface Question {
  id: number;
  question: string;
  options: string[];
  correctIdx: number;
  explanation: string;
}

const QUIZ_TRANSLATIONS = {
  en: {
    quizTitle: 'Eco-Mastery Quiz Arena',
    quizSubtitle: 'Test your green knowledge, master conservation, and boost your energy master level (+15 XP per correct answer!)',
    startQuiz: 'Enter Quiz Arena',
    highestScore: 'Top Quiz Score',
    questionsCount: '5 Questions',
    nextQuestion: 'Next Question',
    finishQuiz: 'Complete Quiz',
    retry: 'Challenge Again',
    explanationTitle: 'Eco Learning Spotlight',
    scoreMessagePct: 'Perfect score! You are a Certified Energy Saving Master!',
    scoreMessageGood: 'Great Job! You have strong environmental instincts.',
    scoreMessageRetry: 'Nice effort! Try again to lock in all points and learn more.',
    pointsEarned: 'Total Points Claimed',
    correct: 'Correct!',
    incorrect: 'Incorrect',
    completed: 'Quiz Completed!',
    questionHeader: 'Question {current} of {total}',
    noQuestions: 'Quiz questions not available for the selected language context.',
    pointsIndicator: '+{pts} PTS',
  },
  zh: {
    quizTitle: '綠能知識對決場',
    quizSubtitle: '測試您的省電智慧，解鎖高級環保技巧，並升級您的達人等級（答對每題可獲 +15 XP！）',
    startQuiz: '進入知識對決',
    highestScore: '最高對決得分',
    questionsCount: '共 5 道問題',
    nextQuestion: '下一題',
    finishQuiz: '完成挑戰',
    retry: '重新挑戰',
    explanationTitle: '省電環保科普小知識',
    scoreMessagePct: '滿分！您是名副其實的「五星省電大師」！',
    scoreMessageGood: '做得好！您擁有極佳的綠色生活觀念。',
    scoreMessageRetry: '精采的嘗試！再挑戰一次以贏得全部積分並增進知識！',
    pointsEarned: '獲得總積分',
    correct: '答對了！',
    incorrect: '答錯囉',
    completed: '挑戰成功！',
    questionHeader: '問題 {current} / {total}',
    noQuestions: '暫無此語言版本的題目。',
    pointsIndicator: '+{pts} 積分',
  },
  jp: {
    quizTitle: 'エコ・マスター・クイズ',
    quizSubtitle: '省エネ知識を試して、エコ達人レベルをさらにアップしましょう！（正解ごとに +15 XP 獲得！）',
    startQuiz: 'クイズに挑戦する',
    highestScore: '最高スコア',
    questionsCount: '5問のクイズ',
    nextQuestion: '次の問題へ',
    finishQuiz: 'クイズを終了',
    retry: 'もう一度挑戦',
    explanationTitle: '省エネミニ知識',
    scoreMessagePct: '満点！あなたは本物の省エネマスターです！',
    scoreMessageGood: 'お見事！エコ知識がかなり豊富ですね。',
    scoreMessageRetry: 'お疲れ様でした！満点目指して再チャレンジしてみましょう。',
    pointsEarned: '獲得したポイント',
    correct: '正解！',
    incorrect: '不正解',
    completed: 'クイズ完了！',
    questionHeader: '質問 {current} / {total}',
    noQuestions: '選択した言語のクイズは提供されていません。',
    pointsIndicator: '+{pts} ポイント',
  },
  ko: {
    quizTitle: '에코 마스터 퀴즈',
    quizSubtitle: '나만의 녹색 생활 백과 습득도를 테스트하고 포인트를 쌓으세요! (정답 시 각각 +15 XP 지급!)',
    startQuiz: '퀴즈 시작하기',
    highestScore: '최종 최고 점수',
    questionsCount: '총 5개 검증 단계',
    nextQuestion: '다음 문항',
    finishQuiz: '결과 확인',
    retry: '다시 도전',
    explanationTitle: '친환경 가이드 포인트',
    scoreMessagePct: '만점! 당신은 진정한 최고 효율 성과 관리자입니다!',
    scoreMessageGood: '참 잘하셨습니다! 뛰어난 친환경 감도를 가지고 계시네요.',
    scoreMessageRetry: '수고하셨습니다! 다시 수행하여 완전 격파 점수를 얻고 지식을 학습하세요.',
    pointsEarned: '지급 완료 포인트',
    correct: '정답입니다!',
    incorrect: '틀렸습니다',
    completed: '퀴즈 평가 완료!',
    questionHeader: '문항 {current} / {total}',
    noQuestions: '해당 언어로 제공되는 질문이 없습니다.',
    pointsIndicator: '+{pts} XP',
  }
};

const QUIZ_QUESTIONS: Record<Language, Question[]> = {
  en: [
    {
      id: 1,
      question: "In Hong Kong, adjusting your Air Conditioner temperature upwards from 24°C to 26°C can save approximately what percentage of AC energy consumption?",
      options: ["5%", "15%", "25%", "40%"],
      correctIdx: 1,
      explanation: "Raising the thermostat by just 1°C saves around 6% to 8% of power; adjusting it from 24°C to 26°C results in a massive 15% lower energy demand while keeping high structural air comfort!"
    },
    {
      id: 2,
      question: "Household appliances left on active standby mode (e.g. televisions, microwave clocks, or sleeping consoles) account for roughly what percentage of total home electricity consumption?",
      options: ["1% to 2%", "5% to 10%", "20% to 25%", "35% to 40%"],
      correctIdx: 1,
      explanation: "Constant phantom power loads draw energy in silence. Completely powering down electronics at the socket outlet saves up to 10% on your monthly utility costs."
    },
    {
      id: 3,
      question: "Under the HK Mandatory Energy Efficiency Labelling Scheme, how much more energy-efficient is a Grade 1 Air Conditioner compared to a Grade 5 model?",
      options: ["10%", "25%", "43%", "62%"],
      correctIdx: 2,
      explanation: "Grade 1 air conditioners require approximately 43% less power to cool down a room compared to Grade 5 legacy systems, saving on bills and slashing carbon emissions."
    },
    {
      id: 4,
      question: "Leaving at least 5cm of ventilation space around your Refrigerator's sides, rear, and top can improve its operating efficiency by how much?",
      options: ["5%", "15% to 20%", "30%", "50%"],
      correctIdx: 1,
      explanation: "Without strict ventilation margins, heat builds up rapidly, making the appliance work harder. Clearances of 5cm+ prevent the compressor from running non-stop, boosting efficiency by 15% to 20%."
    },
    {
      id: 5,
      question: "Washing garments at 30°C (or tap cold cycle) instead of 60°C hot wash reduces clothes washer electricity consumption by approximately:",
      options: ["10%", "30%", "50%", "75% to 90%"],
      correctIdx: 3,
      explanation: "Between 75% and 90% of a washing machine's cycle energy is spent strictly on heating up the water. Cold-wash cycles deliver great hygiene with advanced eco-efficiency!"
    }
  ],
  zh: [
    {
      id: 1,
      question: "在香港，將冷氣機的溫度從 24°C 調高到 26°C，大約可以節省多少冷氣電力消耗？",
      options: ["5%", "15%", "25%", "40%"],
      correctIdx: 1,
      explanation: "溫度每調高 1°C 可節省約 6% 至 8% 的電力；從 24°C 調高到 26°C 分別能在大約提供令人舒適溫度的同時，節省多達 15% 的空調耗能！"
    },
    {
      id: 2,
      question: "家用電器若處於待機模式（例如電視機、微波爐時間顯示、遊戲機睡眠），大約佔家庭總用電量多少？",
      options: ["1% 至 2%", "5% 至 10%", "20% 至 25%", "35% 至 40%"],
      correctIdx: 1,
      explanation: "電器的「待用能耗」就像無形的電力小偷。出差或出遠門時，隨手關閉插座的獨立開關或拔掉插頭，可有效省下 10% 左右的電費。"
    },
    {
      id: 3,
      question: "在香港強制性「能源效率標籤計劃」下，1級能源效益的冷氣機比5級標籤的產品節省大約多少電力？",
      options: ["10%", "25%", "43%", "62%"],
      correctIdx: 2,
      explanation: "獲得 1 級標籤的冷氣機，其能源效率比 5 級標籤的傳統冷氣高出約 43%。購買高能效電器能為您長遠省下大筆開支！"
    },
    {
      id: 4,
      question: "在雪櫃（冰箱）的兩側、頂部和後方留出至少 5 厘米的散熱空間，能將其運作效率提高大約多少？",
      options: ["5%", "15% 至 20%", "30%", "50%"],
      correctIdx: 1,
      explanation: "若散熱空間不足，熱量會在雪櫃周圍堆積，導致壓縮機必須不間斷全力運作。保留 5 厘米以上的通風間隙，可直接提升 15% 到 20% 的運轉效率。"
    },
    {
      id: 5,
      question: "使用 30°C（或常溫冷水行程）而非 60°C 熱水來清洗衣物，大約可以減少洗衣機多少用電量？",
      options: ["10%", "30%", "50%", "75% 至 90%"],
      correctIdx: 3,
      explanation: "洗衣機在運轉過程中，約有 75% 至 90% 的電力都被消耗在將「水加熱」的過程。使用高效冷水洗滌可保護衣物纖維並省下巨額電力！"
    }
  ],
  jp: [
    {
      id: 1,
      question: "エアコンの設定温度を 24°C から 26°C に 2°C 上げると、エアコンの消費電力は約何％削減できるでしょうか？",
      options: ["5%", "15%", "25%", "40%"],
      correctIdx: 1,
      explanation: "エアコンの温度を1°C上げるだけで約6%〜8%の節電になります。24°Cから26°Cに調整することで、高い快適性を保ちながら約15%の大幅な省エネになります。"
    },
    {
      id: 2,
      question: "主電源を切らずに待機状態にしている家電製品（テレビ、電子レンジの時計表示等）は、家庭の総消費電力の約何％を占めるでしょうか？",
      options: ["1% 〜 2%", "5% 〜 10%", "20% 〜 25%", "35% 〜 40%"],
      correctIdx: 1,
      explanation: "待機電力は「サイレント電力」とも呼ばれます。主電源スイッチを完全に切るか、使わないプラグを抜くことで家庭全体の電気代を最大10%節約できます。"
    },
    {
      id: 3,
      question: "省エネラベル制度において、最高の1つ星（または最新のエネルギー評価基準）のエアコンは、最低評価のモデルと比べてどれだけ効率的でしょうか？",
      options: ["10%", "25%", "43%", "62%"],
      correctIdx: 2,
      explanation: "1級ラベルのエアコンは、5級エアコンと比べておよそ43%の電力量を削減し、長期の家計負担と二酸化炭素排出を強力に抑えます。"
    },
    {
      id: 4,
      question: "冷蔵庫の左右や背面に少なくとも 5cm の放熱スペースを空けることで、冷却効率はどれくらい向上しますか？",
      options: ["5%", "15% 〜 20%", "30%", "50%"],
      correctIdx: 1,
      explanation: "隙間がないと熱がこもり、コンプレッサーが絶え間なく稼働します。周囲に適切なスペース（5cm以上）を維持すれば、電気負荷が低下し、15%〜20%効率がアップします。"
    },
    {
      id: 5,
      question: "衣類を 60°C の温水ではなく、30°C（または常温の冷水モード）で洗濯した場合、電気消費量は約どれくらい削減されますか？",
      options: ["10%", "30%", "50%", "75% 〜 90%"],
      correctIdx: 3,
      explanation: "洗濯機が消費する運動電力量のうち、約75%〜90%は「水を温めるヒーター」に使用されます。最新の洗剤と冷水クレンジングを併用することで、余分なCO₂・熱エネルギー負荷をゼロにできます。"
    }
  ],
  ko: [
    {
      id: 1,
      question: "에어컨의 냉방 설정 온도를 기존 24°C에서 26°C로 2°C 올렸을 때, 에어컨 소비 전력량은 대략 몇 %나 절감될까요?",
      options: ["5%", "15%", "25%", "40%"],
      correctIdx: 1,
      explanation: "방 온도 편차를 1°C 좁힐 때마다 약 6~8% 전력이 절감됩니다. 24°C에서 26°C로 적정 조정 시 쾌적한 습도 하에서 에어컨 무리 부하를 줄여 약 15%의 에너지를 축적할 수 있습니다."
    },
    {
      id: 2,
      question: "항시 대기 상태로 노출되는 전자 기기들의 홈 대기 전력(Standby power) 부하는 일반 가정 누적 사용량에서 약 몇 %의 비율을 차지할까요?",
      options: ["1% ~ 2%", "5% ~ 10%", "20% ~ 25%", "35% ~ 40%"],
      correctIdx: 1,
      explanation: "가정 내 누수 전원인 대기 전력은 약 5% ~ 10%의 전기를 미세 소비합니다. 멀티탭 전원을 차단하거나 코드를 뽑으면 그만큼 월 부담액이 낮아집니다."
    },
    {
      id: 3,
      question: "효율 라벨 제도 하에 등록된 1등급 제품군은 5등급 노후 에어컨 설비에 비해 전력 소비를 원천적으로 대략 얼마나 절충할 수 있습니까?",
      options: ["10%", "25%", "43%", "62%"],
      correctIdx: 2,
      explanation: "1등급 고효율 에어컨은 5등급 기기에 비해 운전 소모 전력이 약 43% 정도 낮아 장기 기후 에너지 발자국을 혁신적으로 덜어낼 수 있습니다."
    },
    {
      id: 4,
      question: "냉장고 좌우측 및 상단 천장부와 최소 5cm 가량 환기 유격을 일정 간격 벌려 주면 유닛 구동 효율은 어느 정도 변동을 가질까요?",
      options: ["5%", "15% ~ 20%", "30%", "50%"],
      correctIdx: 1,
      explanation: "공기 주름관 뒤편에 방열 벽이 맞닿으면 컴프레서 자체 과부하를 가져옵니다. 5cm 구성을 확보 시 컴프레서 냉열 주기 부하가 가벼워져 효율이 15%~20% 개선됩니다."
    },
    {
      id: 5,
      question: "의류 세탁 진행 시 60°C 가열 세수 대신 30°C 냉수 내지 상온 전용 코스를 사용할 경우 기기 전기 소비량은 대략 어떻게 달라집니까?",
      options: ["10%", "30%", "50%", "75% ~ 90%"],
      correctIdx: 3,
      explanation: "세탁기 고출력 시 발생 전력의 무려 75%~90%는 코일 히터를 이용한 살균용 온수 열량 공급에 귀속됩니다. 저온 분산 주기를 선택 시 엄청난 에너지를 세이브하게 됩니다."
    }
  ]
};

export const Quiz: React.FC<QuizProps> = ({ lang, t, stats, onAddPoints }) => {
  const [gameState, setGameState] = useState<'lobby' | 'playing' | 'summary'>('lobby');
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [answeredCount, setAnsweredCount] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [pointsEarnedThisSession, setPointsEarnedThisSession] = useState<number>(0);
  
  // Safe cached highscore to track local mastery
  const [highScore, setHighScore] = useState<number>(() => {
    return Number(localStorage.getItem(`quiz_highscore_${stats.uid || 'guest'}`) || 0);
  });

  const activeLang: Language = QUIZ_QUESTIONS[lang] ? lang : 'en';
  const questions: Question[] = QUIZ_QUESTIONS[activeLang];
  const qTranslations = QUIZ_TRANSLATIONS[activeLang] || QUIZ_TRANSLATIONS.en;

  if (!questions || questions.length === 0) {
    return (
      <div className="p-8 text-center text-slate-400 font-semibold bg-slate-900/40 rounded-2xl border border-slate-800">
        <AlertTriangle className="mx-auto text-amber-500 mb-2" size={32} />
        <p>{qTranslations.noQuestions}</p>
      </div>
    );
  }

  const startNewQuiz = () => {
    setCurrentIdx(0);
    setSelectedIdx(null);
    setScore(0);
    setAnsweredCount(0);
    setPointsEarnedThisSession(0);
    setGameState('playing');
  };

  const handleSelectAnswer = (optionIdx: number) => {
    if (selectedIdx !== null) return; // Answer locked
    
    setSelectedIdx(optionIdx);
    const correctIdx = questions[currentIdx].correctIdx;
    
    if (optionIdx === correctIdx) {
      setScore(prev => prev + 1);
      // Award 15 points per correct answer immediately in client profile.
      onAddPoints(15);
      setPointsEarnedThisSession(prev => prev + 15);
    }
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setSelectedIdx(null);
    } else {
      // Quiz Finished! Save High Score if needed
      const finalScore = score;
      if (finalScore > highScore) {
        setHighScore(finalScore);
        localStorage.setItem(`quiz_highscore_${stats.uid || 'guest'}`, String(finalScore));
      }
      setGameState('summary');
    }
  };

  return (
    <div id="quiz-root" className="w-full h-full font-sans">
      <AnimatePresence mode="wait">
        {gameState === 'lobby' && (
          <motion.div
            key="lobby"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="bg-slate-900/30 border border-white/10 rounded-3xl p-8 text-center space-y-8 relative overflow-hidden"
          >
            {/* Ambient Background Glow */}
            <div className="absolute -top-12 -right-12 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

            <div className="max-w-xl mx-auto space-y-4">
              <div className="mx-auto w-16 h-16 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/5">
                <BookOpen size={32} className="animate-pulse" />
              </div>
              <h3 className="text-2xl font-black text-white tracking-tight leading-none">
                {qTranslations.quizTitle}
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                {qTranslations.quizSubtitle}
              </p>
            </div>

            {/* Quick stats board */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-lg mx-auto">
              <div className="bg-[#0d1117] border border-slate-800/80 rounded-2xl p-4 text-center">
                <HelpCircle className="text-emerald-400 mx-auto mb-1.5" size={20} />
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Format</span>
                <span className="text-xs font-black text-slate-200">{qTranslations.questionsCount}</span>
              </div>
              <div className="bg-[#0d1117] border border-slate-800/80 rounded-2xl p-4 text-center">
                <Award className="text-amber-400 mx-auto mb-1.5" size={20} />
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">{qTranslations.highestScore}</span>
                <span className="text-xs font-black text-slate-200">{highScore} / 5</span>
              </div>
              <div className="col-span-2 md:col-span-1 bg-[#0d1117] border border-slate-800/80 rounded-2xl p-4 text-center flex flex-col justify-center items-center">
                <Star className="text-cyan-400 mb-1" size={20} />
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Reward</span>
                <span className="text-xs font-black text-emerald-400 font-mono">+15 XP / Solved</span>
              </div>
            </div>

            <div>
              <button
                onClick={startNewQuiz}
                className="px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm uppercase tracking-widest rounded-2xl shadow-xl shadow-emerald-500/10 active:scale-95 transition-all cursor-pointer inline-flex items-center gap-2"
              >
                <span>{qTranslations.startQuiz}</span>
                <ChevronRight size={18} />
              </button>
            </div>
          </motion.div>
        )}

        {gameState === 'playing' && (
          <motion.div
            key="playing"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-slate-900/30 border border-white/10 rounded-3xl p-6 md:p-8 space-y-6 relative overflow-hidden"
          >
            {/* Top Bar Indicators */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-xl">
                {qTranslations.questionHeader
                  .replace('{current}', String(currentIdx + 1))
                  .replace('{total}', String(questions.length))}
              </span>

              {/* Progress Bar Container */}
              <div className="flex-1 max-w-[120px] md:max-w-xs h-1.5 bg-slate-950 rounded-full overflow-hidden mx-4 border border-slate-800/60">
                <div 
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300 rounded-full"
                  style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
                />
              </div>

              {/* Score Indicator */}
              <div className="flex items-center gap-1.5 font-mono text-xs font-black text-slate-300">
                <span>Score:</span>
                <span className="text-emerald-400 text-sm">{score}</span>
              </div>
            </div>

            {/* Question Text */}
            <div className="space-y-2">
              <h4 className="text-lg md:text-xl font-bold text-white tracking-tight leading-relaxed">
                {questions[currentIdx].question}
              </h4>
            </div>

            {/* Multiple Choice Options Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {questions[currentIdx].options.map((option, idx) => {
                const isSelected = selectedIdx === idx;
                const isCorrect = idx === questions[currentIdx].correctIdx;
                const wasAnswered = selectedIdx !== null;
                
                let btnStyle = 'bg-[#0d1117] border-slate-800 hover:border-slate-700 hover:bg-[#11161f] text-slate-300';
                let checkIcon = null;

                if (wasAnswered) {
                  if (isSelected) {
                    if (isCorrect) {
                      btnStyle = 'bg-emerald-950/40 border-emerald-500/60 text-emerald-300 ring-2 ring-emerald-500/20';
                      checkIcon = <CheckCircle2 size={18} className="text-emerald-400 flex-shrink-0" />;
                    } else {
                      btnStyle = 'bg-rose-950/40 border-rose-500/60 text-rose-300 ring-2 ring-rose-500/20';
                      checkIcon = <XCircle size={18} className="text-rose-400 flex-shrink-0" />;
                    }
                  } else if (isCorrect) {
                    // Highlight correct answer if user got it wrong
                    btnStyle = 'bg-emerald-950/30 border-emerald-500/40 text-emerald-400';
                    checkIcon = <CheckCircle2 size={18} className="text-emerald-400 flex-shrink-0 opacity-70" />;
                  } else {
                    btnStyle = 'bg-slate-950/20 border-slate-900 text-slate-600 opacity-50 cursor-not-allowed';
                  }
                }

                return (
                  <button
                    key={idx}
                    disabled={wasAnswered}
                    onClick={() => handleSelectAnswer(idx)}
                    className={`flex items-center justify-between p-4 rounded-2xl border text-left font-semibold text-sm transition-all duration-300 group cursor-pointer ${btnStyle} ${
                      !wasAnswered ? 'active:scale-98 hover:translate-y-[-1px]' : ''
                    }`}
                  >
                    <span>{option}</span>
                    {checkIcon || (
                      <span className="w-6 h-6 rounded-full border border-slate-800 flex items-center justify-center text-[10px] text-slate-500 font-bold group-hover:border-slate-700 bg-slate-950 group-hover:text-slate-400 font-mono transition-colors">
                        {String.fromCharCode(65 + idx)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Answer Explanation Box */}
            <AnimatePresence>
              {selectedIdx !== null && (
                <motion.div
                  initial={{ opacity: 0, y: 12, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, y: 12, height: 0 }}
                  className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-5 overflow-hidden shadow-inner flex gap-3 items-start"
                >
                  <div className="bg-emerald-400/10 text-emerald-400 p-2.5 rounded-lg border border-emerald-500/20 shrink-0">
                    <Lightbulb size={20} className="text-emerald-400" />
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                      <span>{qTranslations.explanationTitle}</span>
                      {selectedIdx === questions[currentIdx].correctIdx ? (
                        <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-300 font-bold px-2 py-0.5 rounded border border-emerald-500/20">
                          {qTranslations.pointsIndicator.replace('{pts}', '15')}
                        </span>
                      ) : null}
                    </div>
                    <p className="text-slate-300 text-xs font-medium leading-relaxed">
                      {questions[currentIdx].explanation}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Control Bottom Row */}
            {selectedIdx !== null && (
              <div className="flex justify-end pt-2">
                <button
                  onClick={handleNext}
                  className="px-6 py-3 bg-slate-100 hover:bg-white text-slate-950 font-black text-xs uppercase tracking-widest rounded-xl flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer shadow-lg hover:shadow-white/5"
                >
                  <span>{currentIdx < questions.length - 1 ? qTranslations.nextQuestion : qTranslations.finishQuiz}</span>
                  <ChevronRight size={15} />
                </button>
              </div>
            )}
          </motion.div>
        )}

        {gameState === 'summary' && (
          <motion.div
            key="summary"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="bg-slate-900/30 border border-white/10 rounded-3xl p-8 text-center space-y-8 relative overflow-hidden"
          >
            {/* Confetti Glow Panel */}
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.06),transparent_65%)] pointer-events-none" />

            <div className="max-w-md mx-auto space-y-4">
              <div className="mx-auto w-20 h-20 rounded-full bg-emerald-400/10 border border-emerald-400/20 text-emerald-400 flex items-center justify-center shadow-2xl">
                <Award size={44} className="animate-bounce" />
              </div>

              <div className="space-y-1">
                <h3 className="text-2xl font-black text-white tracking-tight">
                  {qTranslations.completed}
                </h3>
                <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">
                  {score === questions.length ? qTranslations.scoreMessagePct : qTranslations.scoreMessageGood}
                </p>
              </div>
            </div>

            {/* Scores summary plate */}
            <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto p-1.5 rounded-2xl bg-slate-950 border border-slate-800">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-center space-y-1">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Final Score</span>
                <span className="text-2xl font-black text-slate-200 font-mono">{score} / 5</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-center space-y-1">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">{qTranslations.pointsEarned}</span>
                <span className="text-2xl font-black text-emerald-400 font-mono">+{pointsEarnedThisSession} XP</span>
              </div>
            </div>

            <div className="flex justify-center gap-3">
              <button
                onClick={startNewQuiz}
                className="px-6 py-3.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all active:scale-95 border border-slate-700 hover:border-slate-600 cursor-pointer flex items-center gap-2"
              >
                <RotateCcw size={14} />
                <span>{qTranslations.retry}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
