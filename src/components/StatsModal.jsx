import { useState, useMemo } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
    ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';
import { X, BarChart2, Monitor, User, TrendingUp, Ticket, DollarSign, RotateCcw } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-lg text-xs font-mono">
            <div className="text-gray-500 mb-1">{label}</div>
            {payload.map(p => (
                <div key={p.dataKey} style={{ color: p.color }}>
                    {p.name}: <span className="font-bold">{p.value.toLocaleString('ru-RU')}</span>
                </div>
            ))}
        </div>
    );
};

const MetricCard = ({ label, cashVal, termVal, icon: Icon, colorA = '#2563eb', colorB = '#7c3aed', format = v => v }) => (
    <div className="bg-gray-50 rounded-xl border border-gray-100 p-4">
        <div className="flex items-center gap-2 mb-3 notion-heading">
            <Icon className="w-3.5 h-3.5" />{label}
        </div>
        <div className="grid grid-cols-2 gap-3">
            <div className="text-center">
                <div className="notion-heading mb-1 flex items-center justify-center gap-1">
                    <User className="w-3 h-3" /> Кассы
                </div>
                <div className="text-xl font-bold font-mono" style={{ color: colorA }}>{format(cashVal)}</div>
            </div>
            <div className="text-center">
                <div className="notion-heading mb-1 flex items-center justify-center gap-1">
                    <Monitor className="w-3 h-3" /> Терминалы
                </div>
                <div className="text-xl font-bold font-mono" style={{ color: colorB }}>{format(termVal)}</div>
            </div>
        </div>
    </div>
);

export default function StatsModal({ cashdesks, terminals, STATUSES, onClose }) {
    const [activeTab, setActiveTab] = useState('overview');

    const cashStats = useMemo(() => ({
        tickets: cashdesks.reduce((s, c) => s + c.tickets, 0),
        revenue: cashdesks.reduce((s, c) => s + c.revenue, 0),
        returns: cashdesks.reduce((s, c) => s + c.returns, 0),
        online: cashdesks.filter(c => c.status === STATUSES.ONLINE).length,
        total: cashdesks.length,
    }), [cashdesks, STATUSES]);

    const termStats = useMemo(() => ({
        tickets: terminals.reduce((s, t) => s + t.tickets, 0),
        revenue: terminals.reduce((s, t) => s + t.revenue, 0),
        returns: terminals.reduce((s, t) => s + t.returns, 0),
        online: terminals.filter(t => t.status === STATUSES.ONLINE).length,
        total: terminals.length,
    }), [terminals, STATUSES]);

    const barData = useMemo(() => [...cashdesks, ...terminals].map(n => ({
        name: n.name.replace('Касса ', 'К').replace('Терминал ', 'Т'),
        tickets: n.tickets, revenue: n.revenue, returns: n.returns, type: n.type,
    })), [cashdesks, terminals]);

    const radarData = useMemo(() => {
        const tT = (cashStats.tickets + termStats.tickets) || 1;
        const tR = (cashStats.revenue + termStats.revenue) || 1;
        const tRe = (cashStats.returns + termStats.returns) || 1;
        return [
            { subject: 'Билеты', Кассы: Math.round((cashStats.tickets / tT) * 100), Терминалы: Math.round((termStats.tickets / tT) * 100) },
            { subject: 'Выручка', Кассы: Math.round((cashStats.revenue / tR) * 100), Терминалы: Math.round((termStats.revenue / tR) * 100) },
            { subject: 'Возвраты', Кассы: Math.round((cashStats.returns / tRe) * 100), Терминалы: Math.round((termStats.returns / tRe) * 100) },
            { subject: 'Аптайм %', Кассы: Math.round((cashStats.online / cashStats.total) * 100), Терминалы: Math.round((termStats.online / termStats.total) * 100) },
        ];
    }, [cashStats, termStats]);

    const tabs = [{ id: 'overview', label: 'Сводка' }, { id: 'compare', label: 'По узлам' }, { id: 'radar', label: 'Доли' }];

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(6px)' }}
            onClick={e => e.target === e.currentTarget && onClose()}
        >
            <div className="bg-white w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl border border-gray-200 shadow-2xl overflow-hidden">
                {/* Шапка */}
                <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100">
                    <div className="p-2 rounded-xl bg-[#f0fdf4]">
                        <BarChart2 className="w-5 h-5 text-[#1DB954]" />
                    </div>
                    <div>
                        <div className="font-semibold text-gray-900">Детальная статистика</div>
                        <div className="text-xs text-gray-500">Сравнение касс и терминалов самообслуживания</div>
                    </div>
                    <button onClick={onClose} className="ml-auto p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Табы */}
                <div className="flex gap-1 px-6 pt-4 flex-shrink-0">
                    {tabs.map(t => (
                        <button
                            key={t.id}
                            onClick={() => setActiveTab(t.id)}
                            className={`px-4 py-1.5 text-xs font-medium rounded-lg transition-all ${activeTab === t.id
                                ? 'bg-[#1DB954] text-white shadow-sm'
                                : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100'
                                }`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {/* ── Сводка ── */}
                    {activeTab === 'overview' && (
                        <>
                            <div className="grid grid-cols-2 gap-3">
                                {[
                                    { label: 'Кассы', node: cashStats, color: '#2563eb', bg: '#eff6ff', Icon: User },
                                    { label: 'Терминалы', node: termStats, color: '#7c3aed', bg: '#f3e8ff', Icon: Monitor },
                                ].map(({ label, node, color, bg, Icon }) => (
                                    <div key={label} className="bg-gray-50 rounded-xl border border-gray-100 p-4 flex items-center gap-4">
                                        <div className="p-3 rounded-xl" style={{ background: bg }}>
                                            <Icon className="w-5 h-5" style={{ color }} />
                                        </div>
                                        <div>
                                            <div className="notion-heading mb-0.5">{label}</div>
                                            <div className="font-mono text-sm font-bold" style={{ color }}>Онлайн: {node.online}/{node.total}</div>
                                            <div className="text-xs text-gray-500 font-mono">Аптайм: {Math.round((node.online / node.total) * 100)}%</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                <MetricCard label="Продано билетов" cashVal={cashStats.tickets} termVal={termStats.tickets} icon={Ticket} format={v => v.toLocaleString('ru-RU')} />
                                <MetricCard label="Выручка" cashVal={cashStats.revenue} termVal={termStats.revenue} icon={DollarSign} colorA="#1DB954" colorB="#7c3aed" format={v => `${v.toLocaleString('ru-RU')} ₽`} />
                                <MetricCard label="Возвраты" cashVal={cashStats.returns} termVal={termStats.returns} icon={RotateCcw} colorA="#d97706" colorB="#ef4444" format={v => v.toLocaleString('ru-RU')} />
                            </div>
                            {cashStats.tickets + termStats.tickets > 0 && (
                                <div className="bg-gray-50 rounded-xl border border-gray-100 p-4">
                                    <div className="notion-heading mb-3 flex items-center gap-2">
                                        <TrendingUp className="w-3.5 h-3.5 text-[#1DB954]" />Топ по продажам
                                    </div>
                                    <div className="space-y-2">
                                        {[...cashdesks, ...terminals].sort((a, b) => b.revenue - a.revenue).slice(0, 5).map((node, i) => {
                                            const max = Math.max(...[...cashdesks, ...terminals].map(n => n.revenue)) || 1;
                                            return (
                                                <div key={node.id} className="flex items-center gap-3">
                                                    <span className="text-xs text-gray-400 font-mono w-4">{i + 1}</span>
                                                    <span className="text-xs text-gray-700 w-28 truncate">{node.name}</span>
                                                    <div className="flex-1 bg-gray-200 rounded-full h-1.5 overflow-hidden">
                                                        <div className="h-full rounded-full" style={{ width: `${(node.revenue / max) * 100}%`, background: node.type === 'cashdesk' ? '#2563eb' : '#7c3aed' }} />
                                                    </div>
                                                    <span className="text-xs font-mono text-gray-500 w-20 text-right">{node.revenue.toLocaleString('ru-RU')} ₽</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    {/* ── По узлам ── */}
                    {activeTab === 'compare' && (
                        <div className="space-y-4">
                            <p className="text-xs text-gray-500">Количество проданных билетов по каждому узлу</p>
                            <ResponsiveContainer width="100%" height={220}>
                                <BarChart data={barData} margin={{ top: 5, right: 10, left: -15, bottom: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                                    <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 10 }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fill: '#9ca3af', fontSize: 10 }} axisLine={false} tickLine={false} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Bar dataKey="tickets" name="Билеты" fill="#1DB954" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                            <table className="w-full text-xs">
                                <thead>
                                    <tr className="text-gray-400 border-b border-gray-100 notion-heading">
                                        <th className="text-left py-2 pl-2">Узел</th>
                                        <th className="text-left py-2">Тип</th>
                                        <th className="text-right py-2">Билеты</th>
                                        <th className="text-right py-2">Выручка</th>
                                        <th className="text-right py-2 pr-2">Возвраты</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[...cashdesks, ...terminals].map(node => (
                                        <tr key={node.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                                            <td className="py-2 pl-2 text-gray-800 font-medium">{node.name}</td>
                                            <td className="py-2">
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${node.type === 'cashdesk' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}`}>
                                                    {node.type === 'cashdesk' ? 'Касса' : 'Терминал'}
                                                </span>
                                            </td>
                                            <td className="py-2 text-right text-blue-600 font-mono">{node.tickets}</td>
                                            <td className="py-2 text-right text-[#1DB954] font-mono">{node.revenue.toLocaleString('ru-RU')} ₽</td>
                                            <td className="py-2 pr-2 text-right text-amber-600 font-mono">{node.returns}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* ── Доли ── */}
                    {activeTab === 'radar' && (
                        <div className="space-y-4">
                            <p className="text-xs text-gray-500">Доля каждой группы в общих показателях (%)</p>
                            <ResponsiveContainer width="100%" height={300}>
                                <RadarChart data={radarData}>
                                    <PolarGrid stroke="#e5e7eb" />
                                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#6b7280', fontSize: 11 }} />
                                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#9ca3af', fontSize: 9 }} />
                                    <Radar name="Кассы" dataKey="Кассы" stroke="#2563eb" fill="#2563eb" fillOpacity={0.15} />
                                    <Radar name="Терминалы" dataKey="Терминалы" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.15} />
                                    <Legend wrapperStyle={{ fontSize: '11px', color: '#6b7280' }} />
                                    <Tooltip content={<CustomTooltip />} />
                                </RadarChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
