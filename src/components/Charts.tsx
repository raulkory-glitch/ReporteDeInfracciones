import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell, Legend, AreaChart, Area 
} from 'recharts';
import { MoreHorizontal } from 'lucide-react';
import { formatCOP } from '../lib/utils';

const COLORS = ['#8b5cf6', '#c084fc', '#6366f1', '#4f46e5', '#a855f7', '#d946ef', '#ec4899', '#f43f5e'];

interface ChartProps {
  data: any[];
  title: string;
  onClick?: (value: string) => void;
}

export const SalesByDateChart: React.FC<ChartProps> = ({ data, title }) => (
  <div className="glass-card h-[400px] flex flex-col">
    <div className="flex items-center justify-between mb-6">
      <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
      <div className="flex items-center gap-2">
        <span className="text-xs text-text-secondary px-2 py-1 rounded-md bg-white/5">Estimación de Ventas</span>
        <button className="text-text-secondary hover:text-white transition-colors">
          <MoreHorizontal size={18} />
        </button>
      </div>
    </div>
    <div className="flex-1 min-h-0">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" />
          <XAxis 
            dataKey="fecha" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#71717a', fontSize: 11 }}
            dy={10}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#71717a', fontSize: 11 }}
            tickFormatter={(val) => formatCOP(val)}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#18181b', borderRadius: '12px', border: '1px solid #27272a', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.5)' }}
            itemStyle={{ color: '#ffffff' }}
            formatter={(val: number) => [formatCOP(val), 'Ventas']}
          />
          <Area type="monotone" dataKey="ventas" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  </div>
);

export const SalesByCountryChart: React.FC<ChartProps> = ({ data, title, onClick }) => (
  <div className="glass-card h-[400px] flex flex-col">
    <div className="flex items-center justify-between mb-6">
      <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
      <button className="text-text-secondary hover:text-white transition-colors">
        <MoreHorizontal size={18} />
      </button>
    </div>
    <div className="flex-1 min-h-0">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 40 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#27272a" />
          <XAxis type="number" hide />
          <YAxis 
            dataKey="name" 
            type="category" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#a1a1aa', fontSize: 12 }}
          />
          <Tooltip 
            cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
            contentStyle={{ backgroundColor: '#18181b', borderRadius: '12px', border: '1px solid #27272a', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.5)' }}
            itemStyle={{ color: '#ffffff' }}
            formatter={(val: number) => [formatCOP(val), 'Ventas']}
          />
          <Bar 
            dataKey="value" 
            fill="#8b5cf6" 
            radius={[0, 4, 4, 0]} 
            barSize={12} 
            onClick={(data) => onClick && onClick(data.name)}
            className="cursor-pointer"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  </div>
);

export const SalesByChannelChart: React.FC<ChartProps> = ({ data, title, onClick }) => (
  <div className="glass-card h-[400px] flex flex-col">
    <div className="flex items-center justify-between mb-6">
      <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
      <button className="text-text-secondary hover:text-white transition-colors">
        <MoreHorizontal size={18} />
      </button>
    </div>
    <div className="flex-1 min-h-0">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={5}
            dataKey="value"
            onClick={(data) => onClick && onClick(data.name)}
            className="cursor-pointer"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="rgba(0,0,0,0.2)" />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ backgroundColor: '#18181b', borderRadius: '12px', border: '1px solid #27272a', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.5)' }}
            itemStyle={{ color: '#ffffff' }}
            formatter={(val: number) => [formatCOP(val), 'Ventas']}
          />
          <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '12px' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  </div>
);
