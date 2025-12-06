export interface EmotionScores {
  happiness: number; // 0 (Sad) - 100 (Happy)
  confidence: number; // 0 (Nervous) - 100 (Confident)
  excitement: number; // 0 (Depressed) - 100 (Excited)
  feedback: string;
}

export interface AnalysisResult {
  timestamp: number;
  scores: EmotionScores;
}

export interface SessionReport {
  summary: string;
  keyInsight: string;
  averageScores: {
    happiness: number;
    confidence: number;
    excitement: number;
  };
  durationSeconds: number;
}

export enum AnalysisStatus {
  IDLE = 'IDLE',       // App loaded, waiting to start
  RUNNING = 'RUNNING', // Session active, analyzing
  PAUSED = 'PAUSED',   // Session active but paused
  ANALYZING = 'ANALYZING', // Transient state during API call
  GENERATING_REPORT = 'GENERATING_REPORT', // Finalizing session
  SHOWING_REPORT = 'SHOWING_REPORT', // Displaying results
  ERROR = 'ERROR'
}