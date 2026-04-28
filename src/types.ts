export type GameState = "START" | "PLAYING" | "TRAP" | "GAMEOVER";

export interface Fragment {
  id: string;
  x: number;
  y: number;
  radius: number;
  angle: number;
  distance: number;
  speed: number;
  color: string;
  isHit: boolean;
  type: "normal" | "fast" | "feint";
}

export interface GameStats {
  score: number;
  highScore: number;
  survivalTime: number;
  fragmentsDefeated: number;
}
