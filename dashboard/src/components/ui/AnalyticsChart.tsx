import { useState } from 'react';
import { ResponsiveContainer, YAxis, Tooltip, AreaChart, Area, XAxis, Legend } from 'recharts';
import { ChartArea } from 'lucide-react';
import { useTerraStore } from '../../store/useTerraStore';

export const AnalyticsChart = () => {
  const [analyticsTab, setAnalyticsTab] = useState<'live'|'24h'|'7d'>('live');
  const history = useTerraStore(state => state.history);

  return (
    <div style={{ padding: '20px 28px', flexGrow: 1 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div className="section-title" style={{ margin: 0 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <ChartArea size={12} /> Analytics Center
          </span>
        </div>
        <div className="flex bg-gray-100 p-0.5 rounded-lg">
          {['live', '24h', '7d'].map(tab => (
            <button
              key={tab}
              onClick={() => setAnalyticsTab(tab as any)}
              className={`text-[9px] px-2 py-1 rounded-md font-bold transition-all ${
                analyticsTab === tab ? 'bg-white shadow-sm text-black' : 'text-gray-400'
              }`}
            >
              {tab.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
      
      <div style={{ width: '100%', height: 140, marginTop: 10 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={history}>
            <defs>
              <linearGradient id="colorMoisture" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--accent-blue)" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="var(--accent-blue)" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="time" hide />
            <YAxis yAxisId="left" hide domain={[0, 100]} />
            <YAxis yAxisId="right" orientation="right" hide domain={[0, 100]} />
            <Tooltip 
              contentStyle={{ background: '#FFF', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '10px' }}
              labelStyle={{ fontWeight: 'bold' }}
            />
            <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
            <Area 
              yAxisId="left"
              name="Moisture (%)"
              type="monotone" 
              dataKey="moisture" 
              stroke="var(--accent-blue)" 
              fillOpacity={1} 
              fill="url(#colorMoisture)" 
              strokeWidth={2}
              isAnimationActive={false}
            />
            <Area 
              yAxisId="right"
              name="Stress (%)"
              type="monotone" 
              dataKey="stress" 
              stroke="var(--accent-red)" 
              fill="transparent"
              strokeWidth={2}
              strokeDasharray="4 4"
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
