import React from 'react';
import { SessionReport } from '../types';
import HistoryChart from './HistoryChart';

interface SessionReportModalProps {
  report: SessionReport;
  history: any[];
  onClose: () => void;
}

const SessionReportModal: React.FC<SessionReportModalProps> = ({ report, history, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl relative flex flex-col">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900 sticky top-0 z-10">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Session Report</h2>
            <p className="text-slate-400 text-sm font-mono mt-1">
               DURATION: {Math.floor(report.durationSeconds / 60)}m {report.durationSeconds % 60}s
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-white"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="p-6 space-y-8">
            
            {/* Key Insight */}
            <div className="bg-gradient-to-r from-cyan-950 to-slate-900 border-l-4 border-cyan-500 p-5 rounded-r-xl">
                <h3 className="text-cyan-400 font-mono text-xs uppercase mb-2">Primary Analysis</h3>
                <p className="text-xl text-slate-100 font-light italic leading-relaxed">
                    "{report.keyInsight}"
                </p>
            </div>

            {/* Averages Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50 flex flex-col items-center">
                    <span className="text-slate-400 text-xs font-mono uppercase mb-2">Avg. Happiness</span>
                    <div className="relative w-24 h-24 flex items-center justify-center">
                         <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                            <path className="text-slate-700" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                            <path className="text-cyan-400" strokeDasharray={`${report.averageScores.happiness}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                        </svg>
                        <span className="absolute text-xl font-bold text-white">{report.averageScores.happiness.toFixed(0)}</span>
                    </div>
                </div>

                <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50 flex flex-col items-center">
                    <span className="text-slate-400 text-xs font-mono uppercase mb-2">Avg. Confidence</span>
                    <div className="relative w-24 h-24 flex items-center justify-center">
                         <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                            <path className="text-slate-700" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                            <path className="text-purple-400" strokeDasharray={`${report.averageScores.confidence}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                        </svg>
                        <span className="absolute text-xl font-bold text-white">{report.averageScores.confidence.toFixed(0)}</span>
                    </div>
                </div>

                <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50 flex flex-col items-center">
                    <span className="text-slate-400 text-xs font-mono uppercase mb-2">Avg. Excitement</span>
                    <div className="relative w-24 h-24 flex items-center justify-center">
                         <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                            <path className="text-slate-700" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                            <path className="text-amber-400" strokeDasharray={`${report.averageScores.excitement}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                        </svg>
                        <span className="absolute text-xl font-bold text-white">{report.averageScores.excitement.toFixed(0)}</span>
                    </div>
                </div>
            </div>

            {/* Full Summary */}
            <div className="bg-slate-800/30 rounded-xl p-6 border border-slate-700">
                 <h3 className="text-slate-300 font-bold mb-3 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-cyan-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                    Full Assessment
                 </h3>
                 <p className="text-slate-300 leading-relaxed text-sm md:text-base">
                    {report.summary}
                 </p>
            </div>

             {/* Chart */}
            <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700">
                <h3 className="text-slate-400 font-mono text-xs uppercase mb-4">Session Timeline</h3>
                <HistoryChart history={history} />
            </div>

        </div>

        <div className="p-6 border-t border-slate-800 bg-slate-900 sticky bottom-0 z-10 flex justify-end">
             <button 
                onClick={onClose}
                className="bg-white text-slate-900 hover:bg-slate-200 px-6 py-2 rounded-lg font-bold transition-colors"
            >
                Start New Session
            </button>
        </div>
      </div>
    </div>
  );
};

export default SessionReportModal;