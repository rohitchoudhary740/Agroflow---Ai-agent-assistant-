
import React from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  AreaChart, Area, XAxis, YAxis, CartesianGrid
} from 'recharts';
import { BudgetResult } from '../types';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6'];

const CustomChartTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-3 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl text-xs space-y-1">
        <p className="font-mono font-bold text-slate-500 dark:text-slate-400 mb-1">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={`tooltip-item-${index}`} className="flex items-center space-x-2 rtl:space-x-reverse">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-slate-600 dark:text-slate-300 font-medium">{entry.name}:</span>
            <span className="font-mono font-bold text-slate-900 dark:text-white">{entry.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export const BudgetPieChart: React.FC<{ data: BudgetResult['breakdown'] }> = ({ data }) => {
  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={65}
            outerRadius={100}
            paddingAngle={6}
            dataKey="value"
            nameKey="category"
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomChartTooltip />} />
          <Legend 
            verticalAlign="bottom" 
            height={36} 
            formatter={(value) => <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export const SensorTrendChart: React.FC = () => {
  // Mock data for sensor trends
  const data = [
    { day: 'Mon', moisture: 45, rainfall: 10 },
    { day: 'Tue', moisture: 42, rainfall: 0 },
    { day: 'Wed', moisture: 38, rainfall: 0 },
    { day: 'Thu', moisture: 55, rainfall: 25 },
    { day: 'Fri', moisture: 50, rainfall: 5 },
    { day: 'Sat', moisture: 48, rainfall: 0 },
    { day: 'Sun', moisture: 44, rainfall: 0 },
  ];

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
          <defs>
            <linearGradient id="colorMoisture" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.6}/>
              <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
            </linearGradient>
            <linearGradient id="colorRain" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.6}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-slate-100 dark:text-slate-800" />
          <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
          <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
          <Tooltip content={<CustomChartTooltip />} />
          <Area 
            type="monotone" 
            dataKey="moisture" 
            stroke="#10b981" 
            fillOpacity={1} 
            fill="url(#colorMoisture)" 
            strokeWidth={3} 
            name="Soil Moisture %" 
          />
          <Area 
            type="monotone" 
            dataKey="rainfall" 
            stroke="#3b82f6" 
            fillOpacity={1} 
            fill="url(#colorRain)" 
            strokeWidth={3} 
            name="Rainfall mm" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

