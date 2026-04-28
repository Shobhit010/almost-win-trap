import React, { useEffect, useRef, useState, useCallback } from "react";
import { type Fragment, type GameState } from "../types";
import confetti from "canvas-confetti";

interface GameCanvasProps {
  gameState: GameState;
  setGameState: (state: GameState) => void;
  onScoreUpdate: (score: number) => void;
  onGameOver: (score: number) => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  gameState,
  setGameState,
  onScoreUpdate,
  onGameOver,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(null);
  const fragmentsRef = useRef<Fragment[]>([]);
  const scoreRef = useRef(0);
  const startTimeRef = useRef(0);
  const lastSpawnTimeRef = useRef(0);
  const difficultyRef = useRef(1); // 1 = start, 0.5 = easy, 3 = trap
  
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  const spawnFragment = useCallback((width: number, height: number, time: number) => {
    const id = Math.random().toString(36).substr(2, 9);
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.max(width, height) * 0.6;
    
    // Difficulty logic
    const elapsed = (time - startTimeRef.current) / 1000;
    let type: "normal" | "fast" | "feint" = "normal";
    let speed = 2 + Math.random() * 2;

    if (elapsed < 10) {
      // Phase 1: Moderate Start
      difficultyRef.current = 1.2;
      speed = 2.5 + Math.random() * 2;
    } else if (elapsed < 35) {
      // Phase 2: The Ease (Deceptive Confidence)
      difficultyRef.current = 0.7;
      speed = 1.5 + Math.random() * 1.5;
    } else {
      // Phase 3: THE TRAP
      difficultyRef.current = 3.5;
      speed = 5 + Math.random() * 5;
      type = Math.random() > 0.6 ? "feint" : "fast";
      
      if (gameState !== "TRAP") {
        setGameState("TRAP");
      }
    }

    fragmentsRef.current.push({
      id,
      x: width / 2 + Math.cos(angle) * distance,
      y: height / 2 + Math.sin(angle) * distance,
      radius: 8 + Math.random() * 6,
      angle,
      distance,
      speed: speed * (type === "fast" ? 1.5 : 1),
      color: type === "feint" ? "#ff4d4d" : "#ffffff",
      isHit: false,
      type
    });
  }, [gameState, setGameState]);

  const update = useCallback((time: number) => {
    if (gameState !== "PLAYING" && gameState !== "TRAP") return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = canvas;
    const centerX = width / 2;
    const centerY = height / 2;

    // Clear background
    ctx.fillStyle = gameState === "TRAP" ? "rgba(10, 5, 5, 0.4)" : "rgba(10, 10, 10, 0.3)";
    ctx.fillRect(0, 0, width, height);

    // Draw Grid
    ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
    ctx.lineWidth = 1;
    const step = 50;
    for (let x = 0; x < width; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
    }
    for (let y = 0; y < height; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }

    // Draw Core
    ctx.beginPath();
    ctx.arc(centerX, centerY, 30, 0, Math.PI * 2);
    ctx.strokeStyle = gameState === "TRAP" ? "#FF3E00" : "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Pulsing core effect
    const pulse = Math.sin(time / 200) * 5;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 20 + pulse, 0, Math.PI * 2);
    ctx.fillStyle = gameState === "TRAP" ? "rgba(255, 62, 0, 0.2)" : "rgba(255, 255, 255, 0.1)";
    ctx.fill();

    // Spawn new fragments
    const spawnRate = 800 / difficultyRef.current;
    if (time - lastSpawnTimeRef.current > spawnRate) {
      spawnFragment(width, height, time);
      lastSpawnTimeRef.current = time;
    }

    // Update Fragments
    fragmentsRef.current = fragmentsRef.current.filter(f => !f.isHit);
    
    for (const f of fragmentsRef.current) {
      // Feint logic: stop momentarily then dash
      let currentSpeed = f.speed;
      if (f.type === "feint") {
        if (f.distance < 200 && f.distance > 150) {
            currentSpeed = 0.5; // slow down to bait them
        } else if (f.distance <= 150) {
            currentSpeed = f.speed * 2.5; // dash!
        }
      }

      f.distance -= currentSpeed;
      f.x = centerX + Math.cos(f.angle) * f.distance;
      f.y = centerY + Math.sin(f.angle) * f.distance;

      // Draw fragment
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
      ctx.fillStyle = f.color;
      ctx.shadowBlur = 15;
      ctx.shadowColor = f.color;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Trail
      ctx.beginPath();
      ctx.moveTo(f.x, f.y);
      ctx.lineTo(f.x + Math.cos(f.angle) * 30, f.y + Math.sin(f.angle) * 30);
      ctx.strokeStyle = `rgba(255, 255, 255, 0.1)`;
      ctx.stroke();

      // Check collision with Core
      if (f.distance < 30) {
        onGameOver(scoreRef.current);
        return;
      }
    }

    requestRef.current = requestAnimationFrame(update);
  }, [gameState, onGameOver, spawnFragment]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (gameState !== "PLAYING" && gameState !== "TRAP") return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    let hit = false;
    for (const f of fragmentsRef.current) {
      const dx = f.x - x;
      const dy = f.y - y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < f.radius + 20) { // Generous hit box
        f.isHit = true;
        scoreRef.current += Math.floor(10 * difficultyRef.current);
        onScoreUpdate(scoreRef.current);
        hit = true;
        
        // Minor visual feedback on hit
        if (Math.random() > 0.9 && gameState === "PLAYING") {
           // Subtle "Almost Win" hint through confetti
           confetti({
             particleCount: 10,
             spread: 30,
             origin: { x: x / window.innerWidth, y: y / window.innerHeight },
             colors: ['#4facfe', '#00f2fe']
           });
        }
        break;
      }
    }
  };

  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        const parent = canvasRef.current.parentElement;
        if (parent) {
          setDimensions({ width: parent.clientWidth, height: parent.clientHeight });
          canvasRef.current.width = parent.clientWidth;
          canvasRef.current.height = parent.clientHeight;
        }
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (gameState === "PLAYING" || gameState === "TRAP") {
        if (startTimeRef.current === 0) {
            startTimeRef.current = performance.now();
        }
        requestRef.current = requestAnimationFrame(update);
    } else {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
        fragmentsRef.current = [];
        scoreRef.current = 0;
        startTimeRef.current = 0;
        difficultyRef.current = 1;
    }

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState, update]);

  return (
    <div className="relative w-full h-full bg-[#0a0a0f] overflow-hidden cursor-crosshair">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        className="block w-full h-full"
      />
      
      {/* Visual Overlays for Phase Transitions */}
      {gameState === "TRAP" && (
        <div className="absolute inset-0 pointer-events-none animate-pulse bg-red-900/10 mix-blend-overlay border-4 border-red-500/20" />
      )}
    </div>
  );
};
