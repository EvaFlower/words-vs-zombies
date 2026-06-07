import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Shield, Play, RotateCcw, Volume2, VolumeX, Eye, HelpCircle } from "lucide-react";

interface BattlefieldProps {
  score: number;
  currentIndex: number;
  history: Array<{ word: string; correct: boolean }>;
  zombiePos: number; // 0 (far right) to 5 (at the lawnmower)
  lastResult: "correct" | "incorrect" | "timeout" | null;
  triggerShot: boolean;
  lawnMowerActive: boolean;
}

export default function Battlefield({
  score,
  currentIndex,
  history,
  zombiePos,
  lastResult,
  triggerShot,
  lawnMowerActive,
}: BattlefieldProps) {
  const [bulletFlying, setBulletFlying] = useState(false);
  const [zombieHurt, setZombieHurt] = useState(false);

  // Trigger bullet flight and zombie hurt flash
  useEffect(() => {
    if (triggerShot) {
      setBulletFlying(true);
      const timer1 = setTimeout(() => {
        setBulletFlying(false);
        setZombieHurt(true);
      }, 700); // bullet reaches zombie

      const timer2 = setTimeout(() => {
        setZombieHurt(false);
      }, 1100);

      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
      };
    }
  }, [triggerShot]);

  // Translate positions to percentage positions
  // far right is 80%, closer is 50%, 30%, 15%. Mower line is 5%.
  const getZombieLeft = (pos: number) => {
    const positions = [80, 68, 54, 40, 26, 12];
    if (pos <= 0) return `${positions[0]}%`;
    if (pos >= positions.length - 1) return `${positions[positions.length - 1]}%`;

    const index = Math.floor(pos);
    const fraction = pos - index;

    const startVal = positions[index];
    const endVal = positions[index + 1];

    const interpolated = startVal + (endVal - startVal) * fraction;
    return `${interpolated}%`;
  };

  return (
    <div id="pvz-battlefield-container" className="relative w-full h-full flex-grow min-h-[200px] bg-slate-100 rounded-3xl overflow-hidden shadow-inner border border-stone-300">
      
      {/* Lawn Grid Background */}
      <div className="absolute inset-0 grid grid-rows-5 select-none h-full w-full">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className={`w-full h-full flex ${
              i % 2 === 0 ? "bg-[#3e8e24]" : "bg-[#49992f]"
            } border-b border-green-700/10`}
          />
        ))}
      </div>

      {/* Sky/Atmosphere overhead fade */}
      <div className="absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-black/15 to-transparent pointer-events-none" />

      {/* Grid stripes indicators */}
      <div className="absolute left-[12%] inset-y-0 w-[1px] bg-yellow-400/20 dashed pointer-events-none" />
      <div className="absolute left-[26%] inset-y-0 w-[1px] bg-yellow-400/10 pointer-events-none" />
      <div className="absolute left-[40%] inset-y-0 w-[1px] bg-yellow-400/10 pointer-events-none" />
      <div className="absolute left-[54%] inset-y-0 w-[1px] bg-yellow-400/10 pointer-events-none" />
      <div className="absolute left-[68%] inset-y-0 w-[1px] bg-yellow-400/10 pointer-events-none" />

      {/* Lawn Mower (割草机) at left boundary */}
      <div className="absolute left-[2%] top-[40%] z-20">
        <AnimatePresence>
          {lawnMowerActive ? (
            <motion.div
              layoutId="lawnmower"
              initial={{ scale: 1, x: 0 }}
              animate={zombiePos >= 5 ? { x: 800, rotate: 720 } : {}}
              transition={{ duration: 1.8, ease: "easeIn" }}
              className="w-16 h-12 bg-rose-600 rounded-r-lg border border-rose-800 shadow-md flex items-center justify-around text-slate-100 px-1 relative cursor-help"
              title="割草机：最后一道防线！"
            >
              {/* Rolling blades wheels design */}
              <div className="absolute -bottom-1 left-1 w-4 h-4 bg-gray-800 rounded-full border border-gray-400 animate-spin" />
              <div className="absolute -bottom-1 right-1 w-4 h-4 bg-gray-800 rounded-full border border-gray-400 animate-spin" />
              <div className="text-[10px] font-bold tracking-tighter text-white">MOWER</div>
              <Shield className="w-4 h-4 text-yellow-300" />
            </motion.div>
          ) : (
            <div className="w-16 h-12 opacity-0 pointer-events-none" />
          )}
        </AnimatePresence>
      </div>

      {/* Defensive Plants on the Left */}
      <div className="absolute left-[12%] top-[30%] z-10 flex flex-col gap-3 items-center">
        
        {/* Peashooter (豌豆射手) */}
        <div className="relative flex flex-col items-center">
          <motion.div
            animate={{
              scaleY: [1, 1.06, 1],
              rotate: bulletFlying ? [-2, 8, -2] : [0, -3, 0],
            }}
            transition={{
              duration: bulletFlying ? 0.3 : 1.8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="w-16 h-16 origin-bottom flex items-center justify-center relative cursor-pointer"
          >
            {/* Peashooter SVG */}
            <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
              {/* Stem */}
              <path d="M50,65 Q45,85 50,95" stroke="#2e7d32" strokeWidth="8" fill="none" strokeLinecap="round" />
              {/* Base Leaf */}
              <path d="M30,90 Q50,75 70,90 C60,95 40,95 30,90" fill="#1b5e20" />
              {/* Back Leaf */}
              <path d="M25,50 Q10,35 25,25 Q35,40 25,50" fill="#388e3c" />
              {/* Head Circle */}
              <circle cx="55" cy="45" r="24" fill="#4caf50" stroke="#1b5e20" strokeWidth="3" />
              {/* Snout/Mouth tube */}
              <path d="M68,36 C78,36 84,33 84,45 C84,57 78,54 68,54" fill="#4caf50" stroke="#1b5e20" strokeWidth="3" />
              <circle cx="78" cy="45" r="5" fill="#1b5e20" />
              {/* Big Eyes */}
              <circle cx="58" cy="38" r="5" fill="#ffffff" />
              <circle cx="59" cy="38" r="2.5" fill="#000000" />
              <circle cx="48" cy="38" r="5" fill="#ffffff" />
              <circle cx="49" cy="38" r="2.5" fill="#000000" />
              {/* Little blush */}
              <ellipse cx="53" cy="47" rx="3" ry="1.5" fill="#ff8a80" opacity="0.6" />
            </svg>
          </motion.div>
          <span className="bg-green-950/80 text-green-300 text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider scale-95 border border-green-800">
            豌豆射手
          </span>
        </div>
      </div>

      {/* Animated Glowing Sun Flower as general decors */}
      <div className="absolute left-[3%] top-[10%] z-10 flex flex-col items-center">
        <motion.div
          animate={{
            rotate: 360,
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "linear",
          }}
          className="w-10 h-10 cursor-help"
          title="阳光提供源源不断的力量！"
        >
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-sm">
            <circle cx="50" cy="50" r="18" fill="#ffd54f" stroke="#f57f17" strokeWidth="2" />
            {[...Array(8)].map((_, idx) => (
              <path
                key={idx}
                d="M50,15 C45,25 55,25 50,15"
                fill="#ffca28"
                stroke="#f57f17"
                strokeWidth="2"
                transform={`rotate(${idx * 45} 50 50)`}
              />
            ))}
            <circle cx="45" cy="46" r="2.5" fill="black" />
            <circle cx="55" cy="46" r="2.5" fill="black" />
            <path d="M46,55 Q50,59 54,55" stroke="black" strokeWidth="2" fill="none" />
          </svg>
        </motion.div>
      </div>

      {/* Flying Pea Bullet projectile */}
      <AnimatePresence>
        {bulletFlying && (
          <motion.div
            initial={{ left: "21%", top: "42%" }}
            animate={{ left: getZombieLeft(zombiePos), top: "44%" }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: "linear" }}
            className="absolute z-20 w-5 h-5 bg-gradient-to-r from-emerald-400 to-green-600 rounded-full border border-green-900 shadow-[0_0_10px_#4caf50]"
            style={{ y: "-50%" }}
          >
            {/* Pea bullet sheen */}
            <div className="w-1.5 h-1.5 bg-white/70 rounded-full absolute top-1 left-1" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Zombie stand and walk wrapper */}
      <AnimatePresence>
        {zombiePos <= 5 && (
          <motion.div
            key="zombie-actor"
            animate={{
              left: getZombieLeft(zombiePos),
              top: "24%",
              scale: zombieHurt ? [1, 1.08, 0.95, 1] : 1,
            }}
            transition={{
              duration: Math.floor(zombiePos) === zombiePos ? 0.35 : 1.05,
              ease: Math.floor(zombiePos) === zombiePos ? "easeOut" : "linear",
            }}
            className="absolute col-span-1 z-15 w-24 h-32 flex flex-col items-center justify-end"
            style={{ translateX: "-50%" }}
          >
            {/* Zombie Character sprite */}
            <motion.div
              animate={
                zombieHurt
                  ? {
                      filter: ["brightness(1) saturate(1)", "brightness(2) sepia(1) hue-rotate(320deg)", "brightness(1) saturate(1)"],
                      rotate: [-5, 5, -5, 0],
                    }
                  : {
                      y: [0, -4, 0],
                      rotate: [-2, 2, -2],
                    }
              }
              transition={{
                duration: zombieHurt ? 0.3 : 1.4,
                repeat: zombieHurt ? 1 : Infinity,
                ease: "easeInOut",
              }}
              className="w-20 h-28 flex flex-col items-center justify-end select-none relative"
            >
              {/* Goofy zombie speech bubble when close */}
              {zombiePos >= 3 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className="absolute -top-10 bg-white border-2 border-stone-800 text-stone-850 px-2 py-1 text-[11px] font-black rounded-xl shadow-md w-28 text-center text-red-650"
                >
                  脑子... ☠️
                  {/* Bubble tail */}
                  <div className="absolute left-1/2 -bottom-2 -translate-x-1/2 w-0 h-0 border-x-8 border-x-transparent border-t-8 border-t-stone-800" />
                  <div className="absolute left-1/2 -bottom-[6px] -translate-x-1/2 w-0 h-0 border-x-[7px] border-x-transparent border-t-[7px] border-t-white" />
                </motion.div>
              )}

              {/* Zombie Body parts in SVG */}
              <svg viewBox="0 0 100 120" className="w-full h-full drop-shadow-lg">
                {/* Arm left (reaching forward) */}
                <path d="M45,45 Q5,50 15,35" stroke="#717c66" strokeWidth="8" fill="none" strokeLinecap="round" />
                <circle cx="15" cy="35" r="4.5" fill="#5c6652" />

                {/* Leg Left */}
                <rect x="36" y="80" width="8" height="24" fill="#4e342e" rx="2" />
                {/* Shooe Gray */}
                <path d="M34,104 C30,104 24,106 24,109 L44,109 Z" fill="#212121" />

                {/* Body / Coat */}
                <path d="M32,45 C32,45 28,75 32,82 L55,82 C58,75 56,45 56,45 Z" fill="#6d4c41" />
                {/* Red tie patch */}
                <path d="M44,45 L42,65 Q44,70 46,65 Z" fill="#d84315" />

                {/* Shuffling Right Arm */}
                <path d="M52,48 Q85,45 78,35" stroke="#5c6652" strokeWidth="7" fill="none" strokeLinecap="round" />
                <circle cx="78" cy="35" r="4.5" fill="#5c6652" />

                {/* Leg Right (offset for walking) */}
                <rect x="48" y="80" width="8" height="20" fill="#3e2723" rx="2" />
                <path d="M46,100 C42,100 38,102 38,105 L54,105 Z" fill="#111111" />

                {/* Zombie Head - Goofy and giant */}
                <circle cx="44" cy="28" r="18" fill="#8d9980" stroke="#5c6652" strokeWidth="2" />
                {/* Brain hair bump */}
                <path d="M30,15 C26,10 38,5 42,14 Z" fill="#5a704f" opacity="0.6" />
                
                {/* Giant popped eyes */}
                <circle cx="36" cy="24" r="5.5" fill="#ffffff" />
                <circle cx="35" cy="24" r="2" fill="#000000" />
                <circle cx="48" cy="22" r="7" fill="#ffffff" />
                <circle cx="47" cy="22" r="2.5" fill="#000000" />

                {/* Goofy zombie mouth with lone tooth */}
                <path d="M30,34 Q40,38 48,31" stroke="#333333" strokeWidth="2.5" fill="none" />
                <rect x="36" y="34" width="2" height="3" fill="#ffffff" />

                {/* Gray Bucket or Roadcone header decoration based on position as difficulty indicator */}
                {Math.floor(zombiePos) === 1 && (
                  <path d="M26,16 L62,16 L53,-2 L35,-2 Z" fill="#9e9e9e" stroke="#616161" strokeWidth="2" />
                )}
                {Math.floor(zombiePos) === 2 && (
                  <path d="M22,14 L66,14 L54,-8 L34,-8 Z" fill="#ff6d00" stroke="#d84315" strokeWidth="2" />
                )}
              </svg>
            </motion.div>

            {/* Zombie level banner */}
            <span className="bg-stone-900 border border-stone-700 text-stone-200 text-[10px] px-2 py-0.5 rounded-full font-bold shadow-md select-none">
              僵尸 (步数: {Math.floor(zombiePos)}/5)
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HUD Scoring Status Panel overlay */}
      <div className="absolute top-3 right-4 flex items-center gap-3 z-30 select-none bg-black/60 backdrop-blur-sm border border-white/10 rounded-2xl p-2.5">
        <div className="flex flex-col text-right">
          <span className="text-[10px] text-stone-400 font-bold uppercase tracking-widest">
            击败关卡进度
          </span>
          <span className="text-sm font-black text-white">
            <span className="text-green-400 text-lg">{score}</span> / 15 题
          </span>
        </div>
        
        {/* Pass limit mark */}
        <div className="h-8 w-[1px] bg-white/20" />

        <div className="flex flex-col items-center">
          <span className="text-[9px] text-rose-300 font-extrabold uppercase tracking-widest px-1 bg-rose-950/80 border border-rose-800 rounded">
            通关线
          </span>
          <span className="text-xs font-black text-yellow-300">
            ≥ 12 题
          </span>
        </div>
      </div>

      {/* Progress Timeline Tracker dotted along the bottom */}
      <div className="absolute bottom-2 inset-x-4 h-6 bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-between px-4 text-[10px] z-30 border border-white/5">
        <span className="text-white/60 font-medium font-mono">
          进度: 第 {currentIndex + 1}/15 词
        </span>
        <div className="flex gap-1.5 overflow-x-auto max-w-[70%]">
          {[...Array(15)].map((_, idx) => {
            const hasHistory = history[idx];
            let dotBg = "bg-stone-700";
            if (hasHistory) {
              dotBg = hasHistory.correct ? "bg-green-400 shadow-[0_0_5px_#22c55e]" : "bg-red-500 shadow-[0_0_5px_#ef4444]";
            } else if (idx === currentIndex) {
              dotBg = "bg-yellow-400 animate-pulse scale-125";
            }
            return (
              <div
                key={idx}
                className={`w-2.5 h-2.5 rounded-full ${dotBg} transition-all duration-300`}
                title={`第 ${idx + 1} 题: ${hasHistory ? (hasHistory.correct ? "答对" : "答错") : "待答"}`}
              />
            );
          })}
        </div>
      </div>

    </div>
  );
}
