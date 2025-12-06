import React, { useState, useCallback, useRef } from 'react';
import VideoFeed from './components/VideoFeed';
import ScoreGauge from './components/ScoreGauge';
import HistoryChart from './components/HistoryChart';
import SessionReportModal from './components/SessionReportModal';
import { analyzeFaceFromFrame, generateSessionReport } from './services/geminiService';
import { EmotionScores, AnalysisResult, AnalysisStatus, SessionReport } from './types';

const INITIAL_SCORES: EmotionScores = {
  happiness: 0,
  confidence: 0,
  excitement: 0,
  feedback: "System Ready. Initiate Session."
};

const App: React.FC = () => {
  const [currentScores, setCurrentScores] = useState<EmotionScores>(INITIAL_SCORES);
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [sessionReport, setSessionReport] = useState<SessionReport | null>(null);
  const [startTime, setStartTime] = useState<number | null>(null);
  
  const isAnalyzingRef = useRef(false);

  const handleStartSession = () => {
    setHistory([]);
    setCurrentScores(INITIAL_SCORES);
    setStartTime(Date.now());
    setStatus(AnalysisStatus.RUNNING);
    setSessionReport(null);
  };

  const handlePauseSession = () => {
    setStatus(prev => prev === AnalysisStatus.RUNNING ? AnalysisStatus.PAUSED : AnalysisStatus.RUNNING);
  };

  const handleEndSession = async () => {
    if (status === AnalysisStatus.IDLE) return;
    
    setStatus(AnalysisStatus.GENERATING_REPORT);
    
    const endTime = Date.now();
    const durationSeconds = startTime ? (endTime - startTime) / 1000 : 0;
    
    // Calculate Averages
    const totalFrames = history.length;
    let avgScores = { happiness: 0, confidence: 0, excitement: 0 };
    
    if (totalFrames > 0) {
        const sums = history.reduce((acc, curr) => ({
            happiness: acc.happiness + curr.scores.happiness,
            confidence: acc.confidence + curr.scores.confidence,
            excitement: acc.excitement + curr.scores.excitement
        }), { happiness: 0, confidence: 0, excitement: 0 });
        
        avgScores = {
            happiness: sums.happiness / totalFrames,
            confidence: sums.confidence / totalFrames,
            excitement: sums.excitement / totalFrames
        };
    }

    try {
        const aiSummary = await generateSessionReport(history);
        
        setSessionReport({
            ...aiSummary,
            averageScores: avgScores,
            durationSeconds
        });
        
        setStatus(AnalysisStatus.SHOWING_REPORT);
    } catch (e) {
        console.error("Report generation failed", e);
        setStatus(AnalysisStatus.ERROR);
    }
  };

  const handleCloseReport = () => {
    setStatus(AnalysisStatus.IDLE);
    setSessionReport(null);
    setHistory([]);
    setCurrentScores(INITIAL_SCORES);
  };

  const handleFrameCapture = useCallback(async (base64Frame: string) => {
    if (isAnalyzingRef.current || status !== AnalysisStatus.RUNNING) return;

    isAnalyzingRef.current = true;
    // Transient status change for UI feedback, but we keep logic as RUNNING
    // We could add a separate 'isFetching' state if we wanted distinct UI for network requests
    
    try {
      const scores = await analyzeFaceFromFrame(base64Frame);
      
      setCurrentScores(scores);
      
      setHistory(prev => {
        const newHistory = [...prev, { timestamp: Date.now(), scores }];
        // Keep more history for session report, maybe cap at 1000 for memory
        return newHistory.slice(-500); 
      });

    } catch (error) {
      console.error("Analysis failed", error);
      // Don't stop the session on one frame error
    } finally {
      // Small delay to prevent API flooding
      setTimeout(() => {
        isAnalyzingRef.current = false;
      }, 500); 
    }
  }, [status]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-4 md:p-8 flex flex-col items-center font-inter">
      
      {sessionReport && status === AnalysisStatus.SHOWING_REPORT && (
          <SessionReportModal 
            report={sessionReport} 
            history={history} 
            onClose={handleCloseReport} 
          />
      )}

      {status === AnalysisStatus.GENERATING_REPORT && (
         <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-sm">
             <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4"></div>
             <p className="text-cyan-400 font-mono tracking-widest animate-pulse">GENERATING SESSION REPORT...</p>
         </div>
      )}

      <header className="w-full max-w-6xl mb-8 flex flex-col md:flex-row justify-between items-center border-b border-slate-800 pb-6 gap-4">
        <div>
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-600 tracking-tighter">
            FaceMood<span className="font-light text-slate-500">CV</span>
          </h1>
          <p className="text-xs text-slate-500 font-mono mt-1 tracking-widest">REAL-TIME EMOTIONAL TELEMETRY</p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3 bg-slate-900/50 p-2 rounded-xl border border-slate-800">
            {status === AnalysisStatus.IDLE ? (
                <button 
                    onClick={handleStartSession}
                    className="flex items-center px-6 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-lg font-bold shadow-[0_0_20px_rgba(6,182,212,0.3)] transition-all transform hover:scale-105"
                >
                    <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    START SESSION
                </button>
            ) : (
                <>
                    <button 
                        onClick={handlePauseSession}
                        className={`p-3 rounded-lg border transition-all ${status === AnalysisStatus.PAUSED 
                            ? 'bg-amber-500/10 border-amber-500/50 text-amber-500' 
                            : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'}`}
                    >
                         {status === AnalysisStatus.PAUSED ? (
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                         ) : (
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                         )}
                    </button>
                    
                    <button 
                        onClick={handleEndSession}
                        className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/50 rounded-lg font-bold transition-all flex items-center"
                    >
                        <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" /></svg>
                        END SESSION
                    </button>
                </>
            )}
        </div>
      </header>

      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Video Feed */}
        <div className="lg:col-span-7 flex flex-col space-y-4">
          <div className="relative aspect-video w-full rounded-2xl overflow-hidden shadow-[0_0_40px_-10px_rgba(34,211,238,0.15)] bg-slate-900 border border-slate-800">
            <VideoFeed 
              onFrameCapture={handleFrameCapture} 
              status={status} 
            />
          </div>
          
          {/* Feedback Console */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 font-mono text-sm shadow-lg">
            <div className="flex justify-between items-center mb-2">
                 <div className="text-slate-500 text-xs uppercase">System Log</div>
                 {status === AnalysisStatus.RUNNING && <div className="text-green-500 text-[10px] animate-pulse">● LIVE DATA STREAM</div>}
            </div>
            <div className="flex items-start space-x-2 h-12 overflow-hidden">
                <span className="text-cyan-500 mt-0.5">{'>'}</span>
                <span className="text-cyan-300 typing-effect">
                    {status === AnalysisStatus.IDLE ? "Waiting for session start..." : 
                     status === AnalysisStatus.PAUSED ? "Session paused. Resuming..." :
                     currentScores.feedback}
                </span>
            </div>
          </div>

          {/* History Chart */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
             <div className="flex justify-between items-end mb-2">
                 <div className="text-slate-500 text-xs uppercase font-mono">Real-time Trend Analysis</div>
                 <div className="text-[10px] text-slate-600 font-mono">LAST 30 DATAPOINTS</div>
             </div>
             <HistoryChart history={history} />
          </div>
        </div>

        {/* Right Column: Metrics Dashboard */}
        <div className="lg:col-span-5 flex flex-col bg-slate-900/40 backdrop-blur-sm border border-slate-800 rounded-2xl p-6 lg:h-full relative overflow-hidden">
            {/* Background decorative glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl -z-10"></div>
            
            <h2 className="text-lg font-bold text-white mb-8 flex items-center">
                <svg className="w-5 h-5 mr-2 text-cyan-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Biometric Scores
            </h2>

            <div className={`flex-1 flex flex-col justify-center transition-opacity duration-500 ${status === AnalysisStatus.IDLE ? 'opacity-30 blur-[2px]' : 'opacity-100'}`}>
                <ScoreGauge 
                    label="Happiness Index" 
                    subLabelLeft="Sadness / Grief" 
                    subLabelRight="Euphoria / Joy" 
                    score={currentScores.happiness}
                    color="cyan"
                />
                
                <ScoreGauge 
                    label="Confidence Level" 
                    subLabelLeft="Anxiety / Nervousness" 
                    subLabelRight="Assurance / Power" 
                    score={currentScores.confidence}
                    color="purple"
                />

                <ScoreGauge 
                    label="Excitement Metric" 
                    subLabelLeft="Depression / Lethargy" 
                    subLabelRight="High Arousal / Energy" 
                    score={currentScores.excitement}
                    color="amber"
                />
            </div>

            <div className="mt-8 pt-6 border-t border-slate-800">
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-800/50 p-3 rounded-lg text-center border border-slate-700/50">
                        <div className="text-2xl font-bold text-white font-mono">{history.length}</div>
                        <div className="text-[10px] text-slate-500 uppercase tracking-widest">Frames Analyzed</div>
                    </div>
                    <div className="bg-slate-800/50 p-3 rounded-lg text-center border border-slate-700/50">
                        <div className="text-2xl font-bold text-white font-mono">
                            {status === AnalysisStatus.RUNNING ? (
                                <span className="text-green-400">ACTIVE</span>
                            ) : status === AnalysisStatus.PAUSED ? (
                                <span className="text-amber-400">PAUSED</span>
                            ) : (
                                <span className="text-slate-500">IDLE</span>
                            )}
                        </div>
                         <div className="text-[10px] text-slate-500 uppercase tracking-widest">System Status</div>
                    </div>
                </div>
            </div>
            
            {status === AnalysisStatus.IDLE && (
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                         <p className="text-slate-400 text-sm mb-2">Press Start to Begin Analysis</p>
                    </div>
                </div>
            )}
        </div>

      </main>
    </div>
  );
};

export default App;