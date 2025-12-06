import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { AnalysisResult } from '../types';

interface HistoryChartProps {
  history: AnalysisResult[];
}

const HistoryChart: React.FC<HistoryChartProps> = ({ history }) => {
  // Take last 30 data points to keep chart clean
  const data = history.slice(-30).map((h, i) => ({
    time: i,
    happiness: h.scores.happiness,
    confidence: h.scores.confidence,
    excitement: h.scores.excitement
  }));

  if (data.length === 0) return null;

  return (
    <div className="w-full h-48 bg-slate-900/50 rounded-xl border border-slate-800 p-2">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorHappiness" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorConfidence" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          <XAxis dataKey="time" hide />
          <YAxis domain={[0, 100]} hide />
          <Tooltip 
            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
            itemStyle={{ padding: 0 }}
          />
          <Area 
            type="monotone" 
            dataKey="happiness" 
            stroke="#22d3ee" 
            strokeWidth={2}
            fillOpacity={1} 
            fill="url(#colorHappiness)" 
            isAnimationActive={false}
          />
          <Area 
            type="monotone" 
            dataKey="confidence" 
            stroke="#a855f7" 
            strokeWidth={2}
            fillOpacity={1} 
            fill="url(#colorConfidence)" 
            isAnimationActive={false}
          />
           <Area 
            type="monotone" 
            dataKey="excitement" 
            stroke="#f59e0b" 
            strokeWidth={2}
            fillOpacity={0} 
            fill="transparent" 
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default HistoryChart;