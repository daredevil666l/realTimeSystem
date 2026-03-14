import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { TrendingUp } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-lg text-xs font-mono">
            <div className="text-gray-500 mb-1">{label}</div>
            {payload.map(p => (
                <div key={p.dataKey} style={{ color: p.color }}>
                    {p.name}: <span className="font-bold">{p.value}</span>
                </div>
            ))}
        </div>
    );
};

export default function SalesChart({ chartData }) {
    return (
        <div className="card p-5">
            <div className="flex items-center gap-2 mb-5">
                <div className="p-1.5 rounded-lg bg-[#1DB954]/10">
                    <TrendingUp className="w-4 h-4 text-[#1DB954]" />
                </div>
                <span className="text-sm font-semibold text-gray-800">Активность продаж по минутам</span>
                <span className="ml-auto notion-heading">Последние 20 мин</span>
            </div>

            <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                        <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#1DB954" stopOpacity={0.18} />
                            <stop offset="95%" stopColor="#1DB954" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="returnsGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#d97706" stopOpacity={0.18} />
                            <stop offset="95%" stopColor="#d97706" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                    <XAxis
                        dataKey="time"
                        tick={{ fill: '#9ca3af', fontSize: 10, fontFamily: 'Inter, sans-serif' }}
                        axisLine={false}
                        tickLine={false}
                        interval="preserveStartEnd"
                    />
                    <YAxis
                        tick={{ fill: '#9ca3af', fontSize: 10, fontFamily: 'Inter, sans-serif' }}
                        axisLine={false}
                        tickLine={false}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: '11px', color: '#6b7280', fontFamily: 'Inter, sans-serif' }} />
                    <Area
                        type="monotone" dataKey="sales" name="Продажи"
                        stroke="#1DB954" strokeWidth={2.5} fill="url(#salesGrad)"
                        dot={false} activeDot={{ r: 4, fill: '#1DB954', strokeWidth: 0 }}
                        isAnimationActive animationDuration={400}
                    />
                    <Area
                        type="monotone" dataKey="returns" name="Возвраты"
                        stroke="#d97706" strokeWidth={2} fill="url(#returnsGrad)"
                        dot={false} activeDot={{ r: 4, fill: '#d97706', strokeWidth: 0 }}
                        isAnimationActive animationDuration={400}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}
