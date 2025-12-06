import React from 'react';

interface ScoreGaugeProps {
  label: string;
  subLabelLeft: string;
  subLabelRight: string;
  score: number;
  color: string; // Tailwind color class prefix (e.g., 'cyan', 'rose', 'amber')
}

const ScoreGauge: React.FC<ScoreGaugeProps> = ({ label, subLabelLeft, subLabelRight, score, color }) => {
  // Normalize score 0-100
  const normalizedScore = Math.min(100, Math.max(0, score));
  
  // Dynamic color selection based on score magnitude if we wanted, but props passed is cleaner
  // We'll use the passed color for the bar
  
  return (
    <div className="flex flex-col w-full mb-6 group">
      <div className="flex justify-between items-end mb-2">
        <span className="text-sm font-bold text-slate-400 tracking-wider uppercase">{label}</span>
        <span className={`text-2xl font-mono font-bold text-${color}-400`}>
            {normalizedScore.toFixed(0)}<span className="text-sm text-slate-600">%</span>
        </span>
      </div>
      
      {/* Progress Bar Container */}
      <div className="relative h-4 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
        {/* Background Grid Lines for 'Ruler' effect */}
        <div className="absolute inset-0 flex justify-between px-1">
            {[...Array(11)].map((_, i) => (
                <div key={i} className="h-full w-px bg-slate-900/50"></div>
            ))}
        </div>

        {/* Fill Bar */}
        <div 
            className={`h-full bg-gradient-to-r from-${color}-900 to-${color}-500 transition-all duration-700 ease-out shadow-[0_0_10px_rgba(0,0,0,0.5)]`}
            style={{ width: `${normalizedScore}%` }}
        ></div>
        
        {/* Current Marker */}
        <div 
            className="absolute top-0 bottom-0 w-1 bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)] transition-all duration-700 ease-out opacity-80"
            style={{ left: `${normalizedScore}%` }}
        ></div>
      </div>

      <div className="flex justify-between mt-1 text-[10px] text-slate-500 font-mono uppercase">
        <span>{subLabelLeft}</span>
        <span>{subLabelRight}</span>
      </div>
    </div>
  );
};

export default ScoreGauge;