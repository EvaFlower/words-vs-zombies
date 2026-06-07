import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Play, RotateCcw, Volume2, HelpCircle, AlertTriangle, 
  Settings, CheckCircle2, XCircle, Sliders, ArrowRight,
  BookOpen, Trophy, Skull, VolumeX, Lightbulb, Check, X,
  Clock, Zap, FileText, Sparkles, Smile
} from "lucide-react";
import { Question, GameStatus, GameSettings, GameStats } from "./types";
import Battlefield from "./components/Battlefield";

// Multi-tier default 15-word preset banks just in case
const PRESET_WORD_BANKS = {
  "plants-vs-zombies": "sunflower peashooter wall-nut cherry-bomb potato-mine snow-pea chomper repeater squash puff-shroom grave-buster hypno-shroom scaredy-shroom doom-shroom garlic",
  "elementary": "apple banana orange grape teacher student school pencil computer family garden airplane doctor animal summer",
  "junior": "challenge beautiful delicious education forest healthy interesting knowledge library mountain nature passenger respect temperature understand",
  "cet4": "accomplish beneficial candidate expand flexible guarantee landscape negotiate oppose persuade qualify reliable stimulate threaten vital"
};

// Custom browser Web Audio synthesizer to generate PvZ-like sound effects safely offline
class RetroAudioSynth {
  ctx: AudioContext | null = null;
  muted: boolean = false;

  constructor() {
    // Lazy initialized on first user interaction to comply with modern browser autoplay policies
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
  }

  playShoot() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.type = "triangle";
      osc.frequency.setValueAtTime(450, this.ctx.currentTime);
      // Rapid upward pitch sweep then decay
      osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.12);
      
      gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.2);
    } catch (e) {
      console.warn(e);
    }
  }

  playHit() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(150, this.ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(60, this.ctx.currentTime + 0.15);

      gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.2);
    } catch (e) {
      console.warn(e);
    }
  }

  playError() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);

      osc1.type = "sawtooth";
      osc2.type = "sawtooth";

      // Dissonant frequencies
      osc1.frequency.setValueAtTime(180, this.ctx.currentTime);
      osc2.frequency.setValueAtTime(185, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.4);

      osc1.start();
      osc2.start();
      osc1.stop(this.ctx.currentTime + 0.4);
      osc2.stop(this.ctx.currentTime + 0.4);
    } catch (e) {
      console.warn(e);
    }
  }

  playVictory() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const beats = [261.63, 329.63, 392.00, 523.25]; // C E G C major
      beats.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.connect(gain);
        gain.connect(this.ctx!.destination);

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, this.ctx!.currentTime + idx * 0.1);
        
        gain.gain.setValueAtTime(0.15, this.ctx!.currentTime + idx * 0.1);
        gain.gain.linearRampToValueAtTime(0.01, this.ctx!.currentTime + idx * 0.1 + 0.3);

        osc.start(this.ctx!.currentTime + idx * 0.1);
        osc.stop(this.ctx!.currentTime + idx * 0.1 + 0.35);
      });
    } catch (e) {
      console.warn(e);
    }
  }

  playDefeat() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.type = "sawtooth";
      // Slow sad downward frequency pitch slide
      osc.frequency.setValueAtTime(200, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(50, this.ctx.currentTime + 1.2);

      gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.005, this.ctx.currentTime + 1.25);

      osc.start();
      osc.stop(this.ctx.currentTime + 1.3);
    } catch (e) {
      console.warn(e);
    }
  }

  playMower() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(80, this.ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(320, this.ctx.currentTime + 1.8);

      gain.gain.setValueAtTime(0.28, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 1.85);

      osc.start();
      osc.stop(this.ctx.currentTime + 1.85);
    } catch (e) {
      console.warn(e);
    }
  }
}

const audioService = new RetroAudioSynth();

export default function App() {
  const [gameStatus, setGameStatus] = useState<GameStatus>("IDLE");
  
  // Game Settings Adjustable
  const [settings, setSettings] = useState<GameSettings>({
    category: "plants-vs-zombies",
    timeLimitPerWord: 15, // seconds - can regulate/tune easily
    customWordsText: ""
  });

  // Game Play details
  const [questions, setQuestions] = useState<Question[]>([]);
  const [stats, setStats] = useState<GameStats>({
    score: 0,
    currentIndex: 0,
    history: []
  });

  const [zombiePos, setZombiePos] = useState<number>(0); // 0 (start) -> 5 (lawn mower line)
  const [hasLawnMower, setHasLawnMower] = useState<boolean>(true);
  const [lawnMowerRunning, setLawnMowerRunning] = useState<boolean>(false);
  
  // States of options select during feedback
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [feedbackState, setFeedbackState] = useState<"CORRECT" | "INCORRECT" | "TIMEOUT" | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(settings.timeLimitPerWord);
  
  // Layout helper
  const [showSentenceHint, setShowSentenceHint] = useState<boolean>(false);
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [apiFallbackNotice, setApiFallbackNotice] = useState<boolean>(false);
  
  // Animation triggers
  const [triggerShootAction, setTriggerShootAction] = useState<boolean>(false);
  
  // Refs
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Auto pronounces when a new word loads
  useEffect(() => {
    if (gameStatus === "PLAYING" && questions.length > 0) {
      const currentWordInCombat = questions[stats.currentIndex]?.word;
      if (currentWordInCombat) {
        // slight delay for UI transition
        const speakTimer = setTimeout(() => {
          speakWord(currentWordInCombat);
        }, 350);
        return () => clearTimeout(speakTimer);
      }
    }
  }, [gameStatus, stats.currentIndex, questions]);

  // Handle active word countdown timer
  useEffect(() => {
    if (gameStatus !== "PLAYING" || selectedOption !== null || feedbackState !== null) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    setTimeLeft(settings.timeLimitPerWord);

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          handleTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameStatus, stats.currentIndex, selectedOption, feedbackState, settings.timeLimitPerWord]);

  // Text reader voice TTS synthesis
  const speakWord = (word: string) => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel(); // Stop pre-recorded cues
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.lang = "en-US";
      utterance.rate = 0.85;
      
      // Try to find native english speaker profile
      const voices = window.speechSynthesis.getVoices();
      const engVoice = voices.find(v => v.lang.startsWith("en-") && v.name.includes("Google"));
      if (engVoice) {
        utterance.voice = engVoice;
      }
      window.speechSynthesis.speak(utterance);
    }
  };

  // Preset quick fill
  const handlePresetSelect = (catKey: keyof typeof PRESET_WORD_BANKS) => {
    setSettings(prev => ({
      ...prev,
      category: catKey,
      customWordsText: PRESET_WORD_BANKS[catKey]
    }));
  };

  // Trigger generator raw inputs
  const handleStartGame = async () => {
    setGameStatus("LOADING");
    setApiError(null);
    setApiFallbackNotice(false);
    audioService.init();

    const isCustomText = settings.category === "custom" && settings.customWordsText.trim().length > 0;
    const body = {
      category: settings.category,
      textInput: isCustomText ? settings.customWordsText : undefined
    };

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        throw new Error("服务器返回了错误状态。");
      }

      const result = await response.json();
      if (result.questions && Array.isArray(result.questions) && result.questions.length > 0) {
        setQuestions(result.questions);
        setStats({
          score: 0,
          currentIndex: 0,
          history: []
        });
        setZombiePos(0);
        setHasLawnMower(true);
        setLawnMowerRunning(false);
        setSelectedOption(null);
        setFeedbackState(null);
        setTimeLeft(settings.timeLimitPerWord);
        setShowSentenceHint(false);
        setGameStatus("PLAYING");
        
        if (result.fallbackAlert) {
          setApiFallbackNotice(true);
        }
      } else {
        throw new Error("生成的词库格式不正确，请确保输入了正常的英文单词。");
      }
    } catch (err: any) {
      console.error(err);
      setApiError(err.message || "请求失败，请确保系统配置正确。");
      setGameStatus("IDLE");
    }
  };

  // Timeout handler
  const handleTimeout = () => {
    setFeedbackState("TIMEOUT");
    audioService.playError();
    
    const currentQ = questions[stats.currentIndex];
    
    // Zombie marches forward!
    const nextZombiePos = zombiePos + 1;
    let computedZombiePos = nextZombiePos;

    // Record stats
    const updatedHistory = [...stats.history, {
      word: currentQ.word,
      userInput: -1,
      correct: false,
      timeSpent: settings.timeLimitPerWord
    }];

    setStats(prev => ({
      ...prev,
      history: updatedHistory
    }));

    if (nextZombiePos >= 5) {
      // Lawnmower active!
      if (hasLawnMower) {
        setLawnMowerRunning(true);
        audioService.playMower();
        setTimeout(() => {
          setZombiePos(0);
          setHasLawnMower(false);
          setLawnMowerRunning(false);
          goToNextQuestion(updatedHistory);
        }, 1800);
      } else {
        // No mower remaining! Zombie eats brains (Failure immediately)
        setTimeout(() => {
          setGameStatus("RESULT");
          audioService.playDefeat();
        }, 1500);
      }
    } else {
      setZombiePos(computedZombiePos);
      setTimeout(() => {
        goToNextQuestion(updatedHistory);
      }, 2000);
    }
  };

  // Option submission check
  const handleSelectOption = (idx: number) => {
    if (selectedOption !== null || feedbackState !== null) return; // ignore dual taps

    setSelectedOption(idx);
    const currentQ = questions[stats.currentIndex];
    const isCorrect = (idx === currentQ.answerIndex);

    // Track statistics immediately
    const updatedHistory = [...stats.history, {
      word: currentQ.word,
      userInput: idx,
      correct: isCorrect,
      timeSpent: settings.timeLimitPerWord - timeLeft
    }];

    setStats(prev => ({
      ...prev,
      history: updatedHistory
    }));

    if (isCorrect) {
      setFeedbackState("CORRECT");
      setTriggerShootAction(true);
      audioService.playShoot();
      
      // Pea hit delay
      setTimeout(() => {
        audioService.playHit();
        setTriggerShootAction(false);
      }, 700);

      // Defeated zombie push back slightly, score rises
      setZombiePos(prev => Math.max(0, prev - 1));
      setStats(prev => ({ ...prev, score: prev.score + 1 }));

      setTimeout(() => {
        goToNextQuestion(updatedHistory);
      }, 2200);

    } else {
      setFeedbackState("INCORRECT");
      audioService.playError();

      // Zombie moves forward!
      const nextZombiePos = zombiePos + 1;

      if (nextZombiePos >= 5) {
        if (hasLawnMower) {
          setLawnMowerRunning(true);
          audioService.playMower();
          setTimeout(() => {
            setZombiePos(0);
            setHasLawnMower(false);
            setLawnMowerRunning(false);
            goToNextQuestion(updatedHistory);
          }, 1800);
        } else {
          // Brains eaten!
          setTimeout(() => {
            setGameStatus("RESULT");
            audioService.playDefeat();
          }, 1500);
          return;
        }
      } else {
        setZombiePos(nextZombiePos);
        setTimeout(() => {
          goToNextQuestion(updatedHistory);
        }, 2200);
      }
    }
  };

  const goToNextQuestion = (latestHistory: typeof stats.history) => {
    setSelectedOption(null);
    setFeedbackState(null);
    setShowSentenceHint(false);

    const nextIndex = stats.currentIndex + 1;
    if (nextIndex >= 15 || nextIndex >= questions.length) {
      // Completed 15 words
      setGameStatus("RESULT");
      const finalScore = latestHistory.filter(h => h.correct).length;
      if (finalScore >= 12) {
        audioService.playVictory();
      } else {
        audioService.playDefeat();
      }
    } else {
      setStats(prev => ({
        ...prev,
        currentIndex: nextIndex
      }));
    }
  };

  const handleMuteToggle = () => {
    const nextState = !isAudioMuted;
    setIsAudioMuted(nextState);
    audioService.muted = nextState;
  };

  // Reset core states to replay
  const handleReplay = () => {
    setGameStatus("IDLE");
    setStats({
      score: 0,
      currentIndex: 0,
      history: []
    });
    setZombiePos(0);
    setHasLawnMower(true);
    setLawnMowerRunning(false);
    setSelectedOption(null);
    setFeedbackState(null);
  };

  return (
    <div className="min-h-screen bg-stone-900 text-stone-100 flex flex-col font-sans transition-colors duration-500 selection:bg-green-600 selection:text-white">
      
      {/* Decorative overhead plants background elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-green-950/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-950/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Header Row */}
      <header className="border-b border-stone-800 bg-stone-950/80 backdrop-blur-md sticky top-0 z-50 px-4 py-3.5">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-green-900/30 border border-green-700/50 rounded-2xl animate-pulse">
              <Sparkles className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <h1 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                植物大战僵尸 <span className="text-green-400">单词大作战</span>
              </h1>
              <p className="text-[11px] text-stone-400 font-medium">
                PvZ Vocab Shooter: 每次答题消灭僵尸，挑战 12/15 通关分界线！
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {gameStatus === "PLAYING" && (
              <button
                type="button"
                onClick={handleReplay}
                className="py-1.5 px-3 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-850 hover:border-rose-700 text-rose-200 transition-colors text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-lg shadow-rose-950/20 active:scale-98"
                title="退出当前游戏，回到配置界面"
              >
                <X className="w-3.5 h-3.5 text-rose-400" />
                <span>退出游戏</span>
              </button>
            )}
            <button
              onClick={handleMuteToggle}
              className="p-2 rounded-xl bg-stone-850 hover:bg-stone-800 transition-colors border border-stone-800"
              title={isAudioMuted ? "开启音效" : "静音"}
            >
              {isAudioMuted ? <VolumeX className="w-5 h-5 text-red-400" /> : <Volume2 className="w-5 h-5 text-green-400" />}
            </button>
            <div className="text-xs bg-stone-850 border border-stone-800 rounded-xl px-3 py-1.5 hidden sm:block font-mono text-stone-300">
              ⏱️ 调速计时
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className={`flex-1 w-full mx-auto px-4 py-3 flex flex-col gap-4 ${gameStatus === "PLAYING" ? "max-w-6xl" : "max-w-4xl"}`}>
        
        {/* Setup Configuration View */}
        {gameStatus === "IDLE" && (
          <div className="flex flex-col gap-5 animate-fade-in">
            {/* Introductory Herb/Lawn Pitch Deck */}
            <div className="bg-gradient-to-br from-green-950/40 via-stone-900 to-stone-900 border border-green-800/40 rounded-3xl p-6 shadow-xl relative overflow-hidden">
              <div className="absolute right-4 top-4 opacity-10 pointer-events-none">
                <Skull className="w-24 h-24 text-white" />
              </div>
              <h2 className="text-lg font-black text-green-300 mb-2 flex items-center gap-2">
                🌻 脑力防线：种植智慧，阻截脑力饥饿的僵尸！
              </h2>
              <p className="text-stone-300 text-sm leading-relaxed mb-4">
                欢迎来到疯狂戴夫的英语教学草坪！这次，你的终极武器不再是单纯的阳光，而是你脑海中的<b>英语单词</b>。
                系统将连续给你抛出 <b>15 个新词</b>，你需要在规定时钟滴答结束前，选择正确的中文含义进行装填发射！
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 bg-stone-950/40 p-4 rounded-2xl border border-stone-800 text-xs">
                <div className="flex gap-2.5 items-start">
                  <span className="w-5 h-5 bg-green-500 text-stone-950 font-black rounded-full flex items-center justify-center shrink-0">1</span>
                  <div>
                    <h4 className="font-bold text-white mb-0.5">每次装弹 15 个词</h4>
                    <p className="text-stone-400 leading-normal">可以通过词库快捷分类，或自定义输入任意的 15 个单词。</p>
                  </div>
                </div>
                <div className="flex gap-2.5 items-start">
                  <span className="w-5 h-5 bg-yellow-500 text-stone-950 font-black rounded-full flex items-center justify-center shrink-0">2</span>
                  <div>
                    <h4 className="font-bold text-white mb-0.5">答错僵尸会前进</h4>
                    <p className="text-stone-400 leading-normal">回答正确即可齐射击退僵尸。超时或答错僵尸就会往前挪一步！</p>
                  </div>
                </div>
                <div className="flex gap-2.5 items-start">
                  <span className="w-5 h-5 bg-blue-500 text-stone-950 font-black rounded-full flex items-center justify-center shrink-0">3</span>
                  <div>
                    <h4 className="font-bold text-white mb-0.5">12 题通过红线</h4>
                    <p className="text-stone-400 leading-normal">如果僵尸逼近底线，割草机会触发。第二次突破时，脑子归零！</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Presets Selection Board */}
            <div className="bg-stone-950 border border-stone-800 rounded-3xl p-6 shadow-lg flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-stone-800 pb-3">
                <h3 className="font-bold text-white flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-green-400" />
                  第一步：选择课件词库分类
                </h3>
                <span className="text-xs text-orange-400 bg-orange-950/60 border border-orange-900 px-2 py-0.5 rounded-full font-bold">
                  支持 AI 动态生成
                </span>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <button
                  type="button"
                  onClick={() => handlePresetSelect("plants-vs-zombies")}
                  className={`p-4 rounded-2xl text-left border transition-all flex flex-col justify-between h-28 cursor-pointer ${
                    settings.category === "plants-vs-zombies"
                      ? "bg-green-950/80 border-green-500 shadow-lg shadow-green-900/10"
                      : "bg-stone-900 border-stone-800 hover:border-stone-700"
                  }`}
                >
                  <span className="text-xs font-bold text-green-400">PvZ 游戏专属</span>
                  <div>
                    <h4 className="font-black text-white text-base">植物大战僵尸</h4>
                    <p className="text-[10px] text-stone-400 truncate">向日葵, 樱桃炸弹...</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handlePresetSelect("elementary")}
                  className={`p-4 rounded-2xl text-left border transition-all flex flex-col justify-between h-28 cursor-pointer ${
                    settings.category === "elementary"
                      ? "bg-green-950/80 border-green-500 shadow-lg shadow-green-900/10"
                      : "bg-stone-900 border-stone-800 hover:border-stone-700"
                  }`}
                >
                  <span className="text-xs font-bold text-yellow-400">基础萌新级</span>
                  <div>
                    <h4 className="font-black text-white text-base">小学词汇 15 词</h4>
                    <p className="text-[10px] text-stone-400 truncate">苹果, 老师, 飞机...</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handlePresetSelect("junior")}
                  className={`p-4 rounded-2xl text-left border transition-all flex flex-col justify-between h-28 cursor-pointer ${
                    settings.category === "junior"
                      ? "bg-green-950/80 border-green-500 shadow-lg shadow-green-900/10"
                      : "bg-stone-900 border-stone-800 hover:border-stone-700"
                  }`}
                >
                  <span className="text-xs font-bold text-cyan-400">中等难度</span>
                  <div>
                    <h4 className="font-black text-white text-base">初中英语必背</h4>
                    <p className="text-[10px] text-stone-400 truncate">挑战, 美丽, 知识...</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handlePresetSelect("cet4")}
                  className={`p-4 rounded-2xl text-left border transition-all flex flex-col justify-between h-28 cursor-pointer ${
                    settings.category === "cet4"
                      ? "bg-green-950/80 border-green-500 shadow-lg shadow-green-900/10"
                      : "bg-stone-900 border-stone-800 hover:border-stone-700"
                  }`}
                >
                  <span className="text-xs font-bold text-purple-400">高难度精粹</span>
                  <div>
                    <h4 className="font-black text-white text-base">大学英语四级</h4>
                    <p className="text-[10px] text-stone-400 truncate">保证, 协商, 可靠...</p>
                  </div>
                </button>
              </div>

              {/* Custom mode switch text area */}
              <div className="mt-2 border-t border-stone-900 pt-4">
                <label className="flex items-center gap-2 text-xs font-bold text-stone-300 mb-2 cursor-pointer">
                  <input
                    type="radio"
                    name="category"
                    checked={settings.category === "custom"}
                    onChange={() => setSettings(prev => ({ ...prev, category: "custom" }))}
                    className="accent-green-500 w-4 h-4"
                  />
                  <span>或者使用自定义单词输入框 (每次输入 15 个单词)</span>
                </label>

                {settings.category === "custom" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="flex flex-col gap-2"
                  >
                    <textarea
                      className="w-full h-24 p-3 bg-stone-900 rounded-xl border border-stone-800 focus:border-green-600 focus:outline-none text-xs leading-relaxed font-mono resize-none text-white placeholder-stone-600"
                      placeholder="例如: sun cactus zombie potato grass magnet coffee doom garlic cherry peashooter pumpkin melon star repeater (空格或逗号分开)..."
                      value={settings.customWordsText}
                      onChange={(e) => setSettings(prev => ({ ...prev, customWordsText: e.target.value }))}
                    />
                    <div className="flex items-center justify-between text-[11px] text-stone-500">
                      <span>逗号、空格分词。系统将自动过滤提取并用 AI 补充释义、例句与干扰项。</span>
                      <button
                        type="button"
                        onClick={() => {
                          setSettings(prev => ({
                            ...prev,
                            customWordsText: "tomato melon flower grass sunflower pea cherry potato garlic onion magnet star shield brain zombie"
                          }));
                        }}
                        className="text-green-400 hover:underline cursor-pointer"
                      >
                        ⚡ 一键推示例词
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>

            {/* Speeds limit adjuster */}
            <div className="bg-stone-950 border border-stone-800 rounded-3xl p-6 shadow-lg flex flex-col gap-4">
              <h3 className="font-bold text-white flex items-center gap-2 border-b border-stone-800 pb-3">
                <Sliders className="w-5 h-5 text-yellow-400" />
                第二步：调节计时速度与难度
              </h3>

              <div className="flex flex-col md:flex-row gap-5 items-center">
                <div className="w-full md:w-3/5">
                  <div className="flex justify-between text-xs text-stone-400 mb-1.5 font-bold">
                    <span>⏱️ 每题可怜的时间: <strong className="text-yellow-400 text-sm font-mono">{settings.timeLimitPerWord} 秒</strong></span>
                    {settings.timeLimitPerWord <= 7 ? (
                      <span className="text-red-500 font-extrabold animate-pulse">🧟 丧失理智地狱级!</span>
                    ) : settings.timeLimitPerWord <= 15 ? (
                      <span className="text-orange-400 font-bold">🌵 经典对垒正常速</span>
                    ) : (
                      <span className="text-green-400 font-bold">🌻 细吞慢品护养级</span>
                    )}
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="45"
                    step="1"
                    value={settings.timeLimitPerWord}
                    onChange={(e) => setSettings(prev => ({ ...prev, timeLimitPerWord: Number(e.target.value) }))}
                    className="w-full h-2.5 bg-stone-800 rounded-lg appearance-none cursor-pointer accent-green-500"
                  />
                  <div className="flex justify-between text-[10px] text-stone-500 mt-1 font-mono">
                    <span>5秒 (极速/地狱)</span>
                    <span>15秒 (标准)</span>
                    <span>30秒 (安逸)</span>
                    <span>45秒 (新手)</span>
                  </div>
                </div>

                <div className="h-[2px] w-full md:w-[1px] md:h-12 bg-stone-800" />

                <div className="w-full md:w-2/5 bg-stone-900 rounded-2xl p-3.5 border border-stone-850/50 flex flex-col gap-1 text-xs">
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-yellow-400" />
                    关卡参数
                  </div>
                  <ul className="text-[11px] text-stone-400 list-disc list-inside space-y-1">
                    <li>通关限：答对 <b>12 / 15</b> 题</li>
                    <li>备用底线防线：<b>割草机 (1 次蓄力)</b></li>
                    <li>回答正确：击退僵尸 & 生成阳光</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Start Button */}
            <div className="flex flex-col items-center gap-2 mt-2">
              <button
                type="button"
                onClick={handleStartGame}
                disabled={settings.category === "custom" && !settings.customWordsText.trim()}
                className="group relative w-full sm:w-80 h-16 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 disabled:from-stone-800 disabled:to-stone-850 disabled:text-stone-500 font-black text-lg text-white rounded-2xl shadow-xl shadow-green-950/20 active:scale-98 transition-all flex items-center justify-center gap-2.5 cursor-pointer border border-green-400/20"
              >
                <Play className="w-6 h-6 fill-white stroke-none group-hover:scale-110 transition-transform" />
                <span>初始化草坪 · 开始防御！</span>
                
                {/* Visual hover bubble decoration */}
                <div className="absolute right-3 top-2.5 w-2.5 h-2.5 bg-white/30 rounded-full blur-[1px]" />
              </button>

              {apiError && (
                <div className="p-3 bg-red-950/80 border border-red-800 rounded-xl text-xs text-red-300 w-full text-center flex items-center justify-center gap-2 mt-2">
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                  <span>{apiError}</span>
                </div>
              )}
            </div>

          </div>
        )}

        {/* Loading Spinner Screen */}
        {gameStatus === "LOADING" && (
          <div className="bg-stone-950 border border-stone-800 rounded-3xl p-12 text-center flex flex-col items-center justify-center gap-4 min-h-[350px]">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-stone-800 border-t-green-500 rounded-full animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center text-xs">🧟</div>
            </div>
            <div>
              <h3 className="font-extrabold text-white text-lg">正在派遣戴夫为您分析生成词库...</h3>
              <p className="text-stone-400 text-xs mt-1.5 max-w-sm mx-auto leading-relaxed">
                Gemini AI 引擎正在处理 15 个词汇释义，并调配合理的中文干扰选项、设计逼真的情境例句，这大约需要数秒...
              </p>
            </div>
          </div>
        )}

        {/* Combat Phase playing board */}
        {gameStatus === "PLAYING" && questions.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:max-h-[calc(100vh-130px)] lg:items-stretch animate-fade-in w-full">
            
            {/* Left Column: Battlefield and auxiliary feedback (Occupies 7 columns width) */}
            <div className="lg:col-span-7 flex flex-col gap-3 min-h-[220px] lg:h-full justify-between">
              <div className="flex-1 flex flex-col min-h-[220px] lg:h-full">
                <Battlefield
                  score={stats.score}
                  currentIndex={stats.currentIndex}
                  history={stats.history}
                  zombiePos={
                    gameStatus === "PLAYING" && feedbackState === null
                      ? zombiePos + (1 - timeLeft / settings.timeLimitPerWord)
                      : zombiePos
                  }
                  lastResult={
                    feedbackState === "CORRECT"
                      ? "correct"
                      : feedbackState === "INCORRECT"
                      ? "incorrect"
                      : feedbackState === "TIMEOUT"
                      ? "timeout"
                      : null
                  }
                  triggerShot={triggerShootAction}
                  lawnMowerActive={hasLawnMower || lawnMowerRunning}
                />
              </div>

              {/* Status instruction panel underneath the Battlefield on desktop */}
              <div className="bg-stone-950/60 border border-stone-850 rounded-2xl p-3 flex items-center justify-between text-[11px] hidden lg:flex shrink-0">
                <div className="flex items-center gap-2">
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                  </span>
                  <span className="text-stone-300 font-medium select-none">每答对1题自动装填发射，答错僵尸挪近1步！</span>
                </div>
                <button
                  type="button"
                  onClick={handleReplay}
                  className="text-stone-400 hover:text-stone-100 transition-colors flex items-center gap-1 font-bold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>放弃返回</span>
                </button>
              </div>
            </div>

            {/* Right Column: Word details combat pad and answers (Occupies 5 columns width) */}
            <div className="lg:col-span-5 bg-stone-950 border border-stone-800 rounded-3xl overflow-hidden shadow-lg flex flex-col justify-between lg:h-full min-h-[460px]">
              
              {/* Dynamic word description panel */}
              <div className="p-4 bg-gradient-to-b from-stone-900 to-stone-950 border-b border-stone-900 relative shrink-0">
                
                {/* Active word visual remaining timer progress */}
                <div className="absolute top-0 inset-x-0 h-1.5 bg-stone-850">
                  <motion.div
                    key={`bar-${stats.currentIndex}`}
                    initial={{ width: "100%" }}
                    animate={{ width: "0%" }}
                    transition={{ duration: settings.timeLimitPerWord, ease: "linear" }}
                    className={`h-full ${
                      timeLeft > (settings.timeLimitPerWord * 0.4) 
                        ? "bg-gradient-to-r from-emerald-500 to-green-500" 
                        : "bg-gradient-to-r from-amber-600 to-rose-600"
                    }`}
                  />
                </div>

                {/* Question info indicators */}
                <div className="flex items-center justify-between mt-1 mb-1">
                  <div className="flex items-center gap-1.5 bg-stone-850 border border-stone-800 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-stone-300">
                    <FileText className="w-3.5 h-3.5 text-green-400" />
                    第 {stats.currentIndex + 1} / 15 词
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-stone-450">
                    <Clock className="w-3.5 h-3.5 text-yellow-500 animate-bounce" />
                    <span>倒计时:</span>
                    <strong className="text-yellow-400 font-mono text-sm">{timeLeft}秒</strong>
                  </div>
                </div>

                {/* Target Vocab card display */}
                <div className="flex flex-col items-center justify-center py-2.5">
                  <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-wider flex items-center gap-2 mb-0.5">
                    {questions[stats.currentIndex]?.word}
                  </h2>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-stone-400 tracking-wide">
                      {questions[stats.currentIndex]?.phonetic}
                    </span>
                    <button
                      onClick={() => speakWord(questions[stats.currentIndex]?.word)}
                      className="p-1 px-1.5 rounded bg-stone-850 hover:bg-stone-800 border border-stone-800/80 text-green-400 transition-all flex items-center gap-1 text-[10px]"
                      title="点击发音"
                    >
                      <Volume2 className="w-3 h-3" />
                      <span>发音</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Chinese option items choices */}
              <div className="p-4 flex flex-col gap-3 flex-1 min-h-0 justify-between">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {questions[stats.currentIndex]?.options.map((option, idx) => {
                    const isSelected = selectedOption === idx;
                    const isAnswerIdx = idx === questions[stats.currentIndex]?.answerIndex;
                    
                    let btnStyle = "bg-stone-900 hover:bg-stone-850 border-stone-800 text-stone-200";
                    let iconState = null;

                    if (feedbackState !== null) {
                      // Locked option styles after choice has been submitted
                      if (isAnswerIdx) {
                        btnStyle = "bg-green-950/80 border-green-500 text-green-300 shadow-md shadow-green-950/20";
                        iconState = <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />;
                      } else if (isSelected) {
                        btnStyle = "bg-red-950/80 border-red-500 text-red-350";
                        iconState = <XCircle className="w-4 h-4 text-red-400 shrink-0" />;
                      } else {
                        btnStyle = "bg-stone-950 border-stone-900 text-stone-600 opacity-60";
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectOption(idx)}
                        disabled={feedbackState !== null}
                        className={`p-3 h-13 rounded-2xl border text-left flex items-center justify-between font-medium text-xs md:text-sm transition-all focus:outline-none ${btnStyle} ${
                          feedbackState === null ? "cursor-pointer active:scale-99" : ""
                        }`}
                      >
                        <div className="flex items-center gap-2 max-w-[85%] truncate">
                          <span className="w-5 h-5 bg-stone-800 text-[10px] font-black font-mono text-stone-400 rounded-lg flex items-center justify-center shrink-0">
                            {["A", "B", "C", "D"][idx]}
                          </span>
                          <span className="truncate">{option}</span>
                        </div>
                        {iconState}
                      </button>
                    );
                  })}
                </div>

                {/* API fallback online alert info overlay */}
                {apiFallbackNotice && stats.currentIndex === 0 && (
                  <div className="text-[10px] text-yellow-500 flex items-center gap-1.5 bg-yellow-950/30 p-2 rounded-xl border border-yellow-900/60">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>检测到 API 密钥不完整，已启动经典本地预存词库，玩法与效果一致！</span>
                  </div>
                )}

                {/* Contextual help sentence tools */}
                <div className="border-t border-stone-900 pt-2.5 flex flex-col gap-1.5">
                  <div className="flex justify-between items-center text-[11px]">
                    <button
                      type="button"
                      onClick={() => setShowSentenceHint(prev => !prev)}
                      className="text-stone-405 hover:text-white transition-colors flex items-center gap-1 cursor-pointer font-medium"
                    >
                      <Lightbulb className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                      <span>{showSentenceHint ? "隐藏上下文例句" : "💡 查看例句线索提示..."}</span>
                    </button>
                    
                    {feedbackState !== null && (
                      <span className={`font-semibold ${
                        feedbackState === "CORRECT" ? "text-green-400" : "text-red-400"
                      }`}>
                        {feedbackState === "CORRECT" ? "✦ 击中僵尸！" : feedbackState === "TIMEOUT" ? "✦ 答题超时！" : "✦ 填装错误！"}
                      </span>
                    )}
                  </div>

                  {/* Context sentence box */}
                  <AnimatePresence>
                    {(showSentenceHint || feedbackState !== null) && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="bg-stone-900/60 p-2.5 rounded-2xl border border-stone-800/50 text-[11px] leading-relaxed max-h-[140px] overflow-y-auto"
                      >
                        <p className="text-stone-300 italic mb-0.5">
                          {questions[stats.currentIndex]?.exampleSentence.replace(
                            new RegExp(questions[stats.currentIndex]?.word, "gi"),
                            "_____"
                          )}
                        </p>
                        <p className="text-stone-500 font-bold">
                          释义提示：{questions[stats.currentIndex]?.exampleTranslation}
                        </p>
                        {feedbackState !== null && (
                          <div className="mt-1.5 text-[10px] text-green-400 flex items-center gap-1 border-t border-stone-850 pt-1.5 font-mono">
                            <span className="shrink-0 text-emerald-500">原句:</span>
                            <span className="italic text-emerald-300 font-sans truncate">{questions[stats.currentIndex]?.exampleSentence}</span>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Mobile backup exit row */}
                <div className="flex justify-end pt-1 lg:hidden">
                  <button
                    type="button"
                    onClick={handleReplay}
                    className="text-stone-500 hover:text-stone-300 transition-colors text-[10px] flex items-center gap-1 cursor-pointer font-bold"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>退出返回首页</span>
                  </button>
                </div>

              </div>
            </div>

          </div>
        )}

        {/* Results Screen */}
        {gameStatus === "RESULT" && (
          <div className="flex flex-col gap-5 animate-fade-in">
            
            {/* Celebration or Defeat Header Banner card */}
            <div className={`p-8 rounded-3xl border text-center relative overflow-hidden shadow-2xl ${
              stats.score >= 12
                ? "bg-gradient-to-b from-green-950 via-emerald-950 to-stone-900 border-green-500 shadow-green-950/10"
                : "bg-gradient-to-b from-red-950 via-stone-900 to-stone-900 border-red-800 shadow-red-950/10"
            }`}>
              
              {/* Confetti or dust effect decorator */}
              <div className="absolute inset-0 opacity-15 pointer-events-none mix-blend-overlay bg-radial" />

              <div className="flex flex-col items-center">
                
                {/* Result graphics */}
                {stats.score >= 12 ? (
                  <div className="w-20 h-20 bg-green-500/20 border border-green-400 rounded-full flex items-center justify-center mb-4 text-green-400">
                    <Trophy className="w-10 h-10 animate-bounce" />
                  </div>
                ) : (
                  <div className="w-20 h-20 bg-red-500/20 border border-red-500 rounded-full flex items-center justify-center mb-4 text-red-500">
                    <Skull className="w-10 h-10" />
                  </div>
                )}

                <h2 className="text-3xl font-black text-white ml-2 tracking-tight">
                  {stats.score >= 12 ? "完美御乱 · 大获全胜！" : "僵尸越线 · 脑子被吃掉了"}
                </h2>

                <p className="text-stone-400 text-xs mt-1 max-w-sm">
                  {stats.score >= 12
                    ? `祝贺您！达成了最难得的单词通关指标。脑子防御成功率 ${(stats.score / 15 * 100).toFixed(0)}%！`
                    : `噢！遗憾，没有防守住最后一波。您需要答对至少 12 道题。再来挑战一次速度吧！`}
                </p>

                {/* Metric circular display */}
                <div className="my-6 grid grid-cols-2 gap-12 bg-black/40 backdrop-blur-sm border border-white/5 rounded-2xl px-8 py-4 text-center">
                  <div>
                    <span className="text-[10px] text-stone-500 uppercase tracking-widest font-extrabold block mb-0.5">
                      答对数量
                    </span>
                    <span className={`text-4xl font-black ${stats.score >= 12 ? "text-green-400" : "text-orange-400"}`}>
                      {stats.score} <span className="text-stone-500 text-xs font-medium">/ 15</span>
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-500 uppercase tracking-widest font-extrabold block mb-0.5">
                      通关星级
                    </span>
                    <span className="text-xl text-yellow-400 font-extrabold block pt-2 flex justify-center gap-1">
                      {stats.score === 15 ? "⭐⭐⭐" : stats.score >= 13 ? "⭐⭐" : stats.score >= 12 ? "⭐" : "💀"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md justify-center">
                  <button
                    type="button"
                    onClick={handleReplay}
                    className="flex-1 py-3 px-6 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-bold text-sm rounded-xl active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg border border-green-400/10"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>再次挑战</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setGameStatus("IDLE");
                    }}
                    className="flex-1 py-3 px-6 bg-stone-800 hover:bg-stone-750 text-white font-bold text-sm rounded-xl active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer border border-stone-700"
                  >
                    <Settings className="w-4 h-4 text-stone-400" />
                    <span>调速设置/改输入组</span>
                  </button>
                </div>

              </div>
            </div>

            {/* Error words history log review (PvZ style Review list) */}
            <div className="bg-stone-950 border border-stone-800 rounded-3xl p-6 shadow-md flex flex-col gap-4">
              <h3 className="font-bold text-white text-base flex items-center gap-2 border-b border-stone-900 pb-3">
                <BookOpen className="w-5 h-5 text-green-400" />
                词库回顾记录 (15 题详单)
              </h3>

              <div className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1">
                {questions.map((q, idx) => {
                  const hist = stats.history[idx];
                  const userGotIt = hist?.correct;
                  const chosenText = hist && hist.userInput !== -1 ? q.options[hist.userInput] : "超时未作答";

                  return (
                    <div
                      key={idx}
                      className={`p-3 rounded-2xl flex flex-col sm:flex-row justify-between sm:items-center gap-2 text-xs border ${
                        userGotIt
                          ? "bg-green-950/20 border-green-900/30 text-stone-300"
                          : "bg-red-950/20 border-red-900/30 text-stone-300"
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <div className={`w-6 h-6 rounded-lg font-bold flex items-center justify-center shrink-0 mt-0.5 text-[11px] ${
                          userGotIt ? "bg-green-900/40 text-green-400" : "bg-red-900/40 text-red-400"
                        }`}>
                          {userGotIt ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-white text-sm">{q.word}</span>
                            <span className="text-[10px] text-stone-500">{q.phonetic}</span>
                          </div>
                          <p className="text-stone-400 font-medium text-[11px] mt-0.5">
                            正确释义：<strong className="text-green-400">{q.options[q.answerIndex]}</strong>
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col sm:items-end shrink-0 text-[10px] font-mono text-stone-500">
                        <span>你的选项: <strong className={userGotIt ? "text-green-400" : "text-rose-400"}>{chosenText}</strong></span>
                        {hist && <span>耗时: {hist.timeSpent}秒</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

      </main>

      {/* Humble Footer */}
      <footer className="border-t border-stone-900 mt-2 py-6 px-4 bg-stone-950/50 text-center text-xs text-stone-600">
        <p>© 2026 植物大战僵尸 英语脑力防线版 · 疯狂戴夫联合出品</p>
        <p className="mt-1 font-mono text-[10px]">AI powered vocabulary builder. Dynamic MC options and Contexts rendering.</p>
      </footer>

    </div>
  );
}
