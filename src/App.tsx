import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Play, RefreshCw, Info, ShieldAlert } from "lucide-react";
import { GameCanvas } from "./components/GameCanvas";
import { type GameState } from "./types";
import { cn } from "./lib/utils";

export default function App() {
  const [gameState, setGameState] = useState<GameState>("START");
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [showTutorial, setShowTutorial] = useState(false);
  const [simHeartRate, setSimHeartRate] = useState([4, 6, 5, 3, 2]);

  useEffect(() => {
    const saved = localStorage.getItem("almost-win-highscore");
    if (saved) setHighScore(parseInt(saved));
  }, []);

  useEffect(() => {
    if (gameState === "PLAYING" || gameState === "TRAP") {
      const interval = setInterval(() => {
        setSimHeartRate(prev => {
          const next = [...prev.slice(1), Math.floor(Math.random() * (gameState === "TRAP" ? 8 : 5)) + 2];
          return next;
        });
      }, 500);
      return () => clearInterval(interval);
    }
  }, [gameState]);

  const startGame = () => {
    setScore(0);
    setGameState("PLAYING");
  };

  const handleGameOver = (finalScore: number) => {
    if (finalScore > highScore) {
      setHighScore(finalScore);
      localStorage.setItem("almost-win-highscore", finalScore.toString());
    }
    setGameState("GAMEOVER");
  };

  const successProb = gameState === "TRAP" ? "12.4%" : (Math.max(99.9 - (score / 100), 40)).toFixed(1) + "%";

  return (
    <div className="relative h-screen w-screen bg-[#0A0A0A] text-[#F5F5F5] font-sans overflow-hidden">
      {/* Background Ambience from design */}
      <div className="absolute top-1/4 left-1/3 w-[600px] h-[600px] bg-white opacity-[0.02] rounded-full blur-[120px] pointer-events-none z-0" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-[#FF3E00] opacity-[0.03] rounded-full blur-[100px] pointer-events-none z-0" />

      {/* Main Game Layer */}
      <div id="game-container" className="absolute inset-0 z-10">
         {(gameState === "PLAYING" || gameState === "TRAP" || gameState === "GAMEOVER") && (
            <GameCanvas 
              gameState={gameState} 
              setGameState={setGameState}
              onScoreUpdate={setScore}
              onGameOver={handleGameOver}
            />
         )}
      </div>

      {/* Header HUD */}
      <header className="absolute top-0 left-0 w-full p-8 flex justify-between items-start z-20 pointer-events-none">
        <div className="flex flex-col">
          <h1 className="text-3xl font-black tracking-tighter leading-none italic uppercase">Almost Win Trap</h1>
          <span className="text-[10px] tracking-[0.3em] uppercase opacity-40 mt-1">Psychological Architecture v1.0.4</span>
        </div>
        <div className="flex space-x-12">
          <div className="text-right">
            <div className="text-[10px] tracking-[0.2em] uppercase opacity-40 mb-1">Current Phase</div>
            <div className={cn(
              "text-xl font-light tracking-widest transition-colors duration-500",
              gameState === "TRAP" ? "text-[#FF3E00]" : "text-white opacity-80"
            )}>
              {gameState === "TRAP" ? "04 / THE COLLAPSE" : gameState === "PLAYING" ? "03 / THE BAIT" : "00 / IDLE"}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] tracking-[0.2em] uppercase opacity-40 mb-1">Success Prob.</div>
            <div className={cn(
              "text-xl font-light tracking-widest tabular-nums",
              gameState === "TRAP" ? "text-[#FF3E00]" : "text-white opacity-80"
            )}>{successProb}</div>
          </div>
        </div>
      </header>

      {/* Aside: Data Rails */}
      <aside className={cn(
        "absolute left-8 top-1/2 -translate-y-1/2 w-48 space-y-10 z-20 pointer-events-none transition-opacity duration-1000",
        (gameState === "PLAYING" || gameState === "TRAP") ? "opacity-100" : "opacity-0"
      )}>
        <div>
          <div className="text-[10px] tracking-[0.2em] uppercase opacity-40 mb-3">Confidence Level</div>
          <div className="h-1 w-full bg-[#1A1A1A] relative">
            <motion.div 
              className="absolute top-0 left-0 h-full bg-white"
              animate={{ width: `${Math.min(score / 5, 95)}%` }}
            />
          </div>
          <div className="text-[11px] mt-2 opacity-60 italic whitespace-nowrap">
            {score < 500 ? '"I\'ve mastered this"' : '"Something is wrong"'}
          </div>
        </div>
        <div>
          <div className="text-[10px] tracking-[0.2em] uppercase opacity-40 mb-3">Sync Momentum</div>
          <div className="text-3xl font-light tabular-nums">
            {(1 + score/1000).toFixed(2)}<span className="text-xs opacity-40 ml-1 italic">x</span>
          </div>
        </div>
        <div>
          <div className="text-[10px] tracking-[0.2em] uppercase opacity-40 mb-3">Heart Rate (Sim)</div>
          <div className="flex items-end space-x-1 h-8">
            {simHeartRate.map((h, i) => (
              <motion.div 
                key={i}
                className="w-1 bg-white"
                style={{ opacity: (i + 1) * 0.2 }}
                animate={{ height: `${h * 4}px` }}
              />
            ))}
          </div>
        </div>
      </aside>

      {/* Footer HUD */}
      <footer className="absolute bottom-0 left-0 w-full p-8 flex items-end justify-between z-20 pointer-events-none">
        <div className="w-1/3 transition-opacity duration-1000" style={{ opacity: (gameState === "PLAYING" || gameState === "TRAP") ? 1 : 0 }}>
          <div className="text-[10px] tracking-[0.2em] uppercase opacity-40 mb-4 font-bold">Expectation / Pacing Curve</div>
          <div className="relative h-16 w-full flex items-end">
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 300 60" fill="none" preserveAspectRatio="none">
              <path d="M0,30 Q50,45 100,50 T200,55 L250,55 L260,10 L270,60" stroke="white" strokeWidth="1" strokeOpacity="0.3" />
              {gameState === "TRAP" && (
                <motion.path 
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  d="M200,55 L250,55 L260,10 L270,60" 
                  stroke="#FF3E00" 
                  strokeWidth="2" 
                />
              )}
              <circle cx="252" cy={gameState === "TRAP" ? "10" : "55"} r="3" fill={gameState === "TRAP" ? "#FF3E00" : "white"} />
            </svg>
          </div>
          <div className="flex justify-between text-[8px] uppercase tracking-tighter opacity-30 mt-2">
            <span>Entry</span>
            <span>Comfort Plateu</span>
            <span className={cn("transition-colors", gameState === "TRAP" && "text-[#FF3E00] opacity-100 font-bold")}>Anomalous Spike</span>
          </div>
        </div>

        <div className="flex items-baseline space-x-1 transition-opacity duration-500" style={{ opacity: (gameState === "PLAYING" || gameState === "TRAP") ? 1 : 0 }}>
          <span className={cn("text-8xl font-black tracking-tighter leading-none transition-colors", gameState === "TRAP" ? "text-[#FF3E00]" : "text-white")}>
            {Math.floor(score / 50).toString().padStart(2, '0')}
          </span>
          <div className="flex flex-col">
            <span className="text-xl font-bold italic tracking-tighter">SCORE_INDEX</span>
            <span className="text-[10px] opacity-40 uppercase">Validation Data</span>
          </div>
        </div>

        <div className="w-1/4 text-right flex flex-col items-end">
          {gameState === "START" ? (
             <p className="mb-4 text-[9px] opacity-30 leading-relaxed max-w-[200px]">
               Building real user intent through algorithmic empathy and controlled progression.
             </p>
          ) : (
            <button 
                onClick={() => setGameState("START")}
                className="px-8 py-3 border border-white/20 text-[10px] uppercase tracking-[0.4em] hover:bg-white hover:text-black transition-all pointer-events-auto"
            >
                Manual Override
            </button>
          )}
          <p className="mt-4 text-[9px] opacity-30 leading-relaxed">
            System optimizes for high player retention through strategic disappointment architecture.
          </p>
        </div>
      </footer>

      {/* Screens Layer */}
      <AnimatePresence mode="wait">
        {gameState === "START" && (
          <motion.div 
            key="start"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex flex-col items-center justify-center p-6 bg-[#0A0A0A]/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-center w-full max-w-2xl"
            >
              <h1 className="text-8xl md:text-9xl font-black tracking-tighter mb-8 text-white leading-none italic uppercase">
                Almost Win<br />
                <span className="text-[#FF3E00]">Trap</span>
              </h1>
              
              <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <button 
                  onClick={startGame}
                  className="px-12 py-5 bg-[#F5F5F5] text-black font-black uppercase tracking-[0.3em] text-sm hover:px-14 transition-all"
                >
                  Initiate Sequence
                </button>
                
                <button 
                  onClick={() => setShowTutorial(true)}
                  className="px-12 py-5 border border-white/20 text-white font-bold uppercase tracking-[0.3em] text-sm hover:bg-white hover:text-black transition-all"
                >
                  Diagnostics
                </button>
              </div>

              {highScore > 0 && (
                <div className="mt-12 text-[#FF3E00] text-xs font-black uppercase tracking-[0.5em] opacity-80">
                  SYNC_BEST: {highScore.toString().padStart(6, '0')}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}

        {gameState === "GAMEOVER" && (
          <motion.div 
            key="gameover"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 flex flex-col items-center justify-center p-6 bg-[#FF3E00]/10 backdrop-blur-xl"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-[#0A0A0A] border border-[#FF3E00]/30 p-12 max-w-md w-full text-center shadow-[0_0_50px_rgba(255,62,0,0.1)]"
            >
              <div className="mb-8 flex justify-center">
                <ShieldAlert size={64} className="text-[#FF3E00]" strokeWidth={1} />
              </div>
              
              <h2 className="text-5xl font-black italic tracking-tighter text-white mb-2 uppercase leading-none">Sync Severed</h2>
              <p className="text-[#FF3E00] text-[10px] font-black uppercase tracking-[0.4em] mb-12">Security Barrier Breached</p>
              
              <div className="space-y-4 mb-12">
                <div className="flex justify-between items-baseline border-b border-white/10 pb-2">
                  <span className="text-[10px] text-white opacity-40 font-bold uppercase tracking-widest">Score Data</span>
                  <span className="text-3xl font-light tracking-widest text-[#F5F5F5] tabular-nums">{score.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-baseline border-b border-white/10 pb-2">
                  <span className="text-[10px] text-white opacity-40 font-bold uppercase tracking-widest">Peak Sync</span>
                  <span className="text-2xl font-light tracking-widest text-[#FF3E00] tabular-nums">{highScore.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <button 
                  onClick={startGame}
                  className="w-full py-5 bg-[#FF3E00] hover:bg-[#FF5500] text-white font-black uppercase tracking-[0.4em] text-sm transition-all"
                >
                  Recalibrate
                </button>
                <button 
                  onClick={() => setGameState("START")}
                  className="w-full py-4 text-white opacity-40 hover:opacity-100 font-bold uppercase tracking-[0.4em] text-xs transition-opacity"
                >
                  Exit Control
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tutorial Modal */}
      <AnimatePresence>
        {showTutorial && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-black/95"
          >
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="bg-[#0A0A0A] border border-white/10 p-12 max-w-2xl w-full"
            >
              <div className="flex items-center gap-3 mb-8">
                <h3 className="text-4xl font-black italic tracking-tighter uppercase">Protocol Diagnostics</h3>
              </div>
              
              <div className="space-y-8 text-[#F5F5F5]/60 leading-relaxed text-sm uppercase tracking-widest">
                <div className="flex gap-6 items-start">
                  <div className="mt-1 w-1 h-8 bg-white opacity-20" />
                  <p><span className="text-white font-black italic">The Nexus Node:</span> Maintain the central integrity. Contact between foreign fragments and the core results in immediate sync dissociation.</p>
                </div>
                
                <div className="flex gap-6 items-start">
                  <div className="mt-1 w-1 h-8 bg-white opacity-40" />
                  <p><span className="text-white font-black italic">Interdiction:</span> Tactile interaction with moving elements neutralizes them. Each unit neutralized increases the synchronization coefficient.</p>
                </div>

                <div className="flex gap-6 items-start">
                  <div className="mt-1 w-1 h-8 bg-[#FF3E00]" />
                  <p><span className="text-[#FF3E00] font-black italic">The Deception:</span> System stability is a fabricated metric. Predictability indicates local system manipulation. Prepare for nonlinear difficulty spikes.</p>
                </div>
              </div>

              <button 
                onClick={() => setShowTutorial(false)}
                className="mt-12 w-full py-6 bg-white text-black font-black uppercase tracking-[0.5em] text-sm hover:bg-[#F5F5F5] transition-all"
              >
                Acknowledge Protocol
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute top-1/2 left-0 w-full h-[1px] bg-white opacity-[0.02] pointer-events-none" />
      <div className="absolute left-1/2 top-0 h-full w-[1px] bg-white opacity-[0.02] pointer-events-none" />
    </div>
  );
}
