import React from 'react';
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
  Area
} from 'recharts';
import { ScenarioResult } from '../types';

interface ScenarioChartProps {
  data: ScenarioResult[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 border border-slate-200 shadow-lg rounded-lg text-sm">
        <p className="font-bold text-slate-700 mb-2">{`成团率: ${label}%`}</p>
        <div className="space-y-1">
          <p className="text-emerald-600">{`实际净利: €${payload[0]?.value?.toLocaleString()}`}</p>
          <p className="text-blue-600">{`总营收: €${payload[1]?.value?.toLocaleString()}`}</p>
          <p className="text-slate-500">{`综合毛利率: ${payload[0]?.payload?.grossMargin}%`}</p>
        </div>
      </div>
    );
  }
  return null;
};

export const ScenarioChart: React.FC<ScenarioChartProps> = ({ data }) => {
  const maxProfit = Math.max(...data.map(d => d.grossProfit));
  const minProfit = Math.min(...data.map(d => d.grossProfit));

  return (
    <div className="w-full h-[400px] bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-800 mb-4">不同成团率下的盈亏模型</h3>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={data}
          margin={{
            top: 20,
            right: 20,
            bottom: 20,
            left: 20,
          }}
        >
          <CartesianGrid stroke="#f1f5f9" vertical={false} />
          <XAxis 
            dataKey="successRate" 
            unit="%" 
            label={{ value: '成团率 (Success Rate)', position: 'insideBottom', offset: -10 }} 
            tick={{ fontSize: 12 }}
          />
          <YAxis 
            yAxisId="left" 
            orientation="left" 
            stroke="#64748b" 
            tickFormatter={(val) => `€${val/1000}k`}
          />
          <YAxis 
            yAxisId="right" 
            orientation="right" 
            stroke="#94a3b8" 
            tickFormatter={(val) => `€${val/1000}k`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ paddingTop: '20px' }} />
          
          <ReferenceLine y={0} yAxisId="left" stroke="#ef4444" strokeDasharray="3 3" label="盈亏平衡线" />

          {/* Background Area for Profit/Loss */}
          <Area 
            yAxisId="left"
            type="monotone" 
            dataKey="grossProfit" 
            fill="url(#colorProfit)" 
            stroke="none" 
            opacity={0.1}
          />
          <defs>
            <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0.8}/>
            </linearGradient>
          </defs>

          <Bar 
            yAxisId="right" 
            dataKey="totalRevenue" 
            name="总营收 (Revenue)" 
            barSize={20} 
            fill="#cbd5e1" 
            radius={[4, 4, 0, 0]}
          />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="grossProfit"
            name="实际净利 (Net Profit)"
            stroke="#0f172a"
            strokeWidth={3}
            dot={{ r: 4, fill: '#0f172a', strokeWidth: 2, stroke: '#fff' }}
            activeDot={{ r: 6 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};