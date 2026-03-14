import { Ticket, DollarSign, RotateCcw, Monitor } from 'lucide-react';

export default function StatsPanel({ totalStats, terminals, STATUSES }) {
    const onlineTerminals = terminals.filter(t => t.status === STATUSES.ONLINE).length;
    const terminalUptime = Math.round((onlineTerminals / terminals.length) * 100);

    const cards = [
        {
            label: 'Продано билетов',
            value: totalStats.tickets.toLocaleString('ru-RU'),
            icon: Ticket,
            accent: '#2563eb',
            accentBg: '#eff6ff',
            accentBorder: '#bfdbfe',
        },
        {
            label: 'Общая выручка',
            value: `${totalStats.revenue.toLocaleString('ru-RU')} ₽`,
            icon: DollarSign,
            accent: '#1DB954',
            accentBg: '#f0fdf4',
            accentBorder: '#bbf7d0',
        },
        {
            label: 'Возвратов',
            value: totalStats.returns.toLocaleString('ru-RU'),
            icon: RotateCcw,
            accent: '#d97706',
            accentBg: '#fffbeb',
            accentBorder: '#fde68a',
        },
        {
            label: 'Терминалы онлайн',
            value: `${terminalUptime}%`,
            subValue: `${onlineTerminals} из ${terminals.length}`,
            icon: Monitor,
            accent: terminalUptime === 100 ? '#1DB954' : terminalUptime >= 60 ? '#d97706' : '#dc2626',
            accentBg: terminalUptime === 100 ? '#f0fdf4' : terminalUptime >= 60 ? '#fffbeb' : '#fef2f2',
            accentBorder: terminalUptime === 100 ? '#bbf7d0' : terminalUptime >= 60 ? '#fde68a' : '#fecaca',
        },
    ];

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {cards.map((card) => {
                const Icon = card.icon;
                return (
                    <div
                        key={card.label}
                        className="card card-hover p-5"
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div
                                className="p-2.5 rounded-xl"
                                style={{ background: card.accentBg, border: `1px solid ${card.accentBorder}` }}
                            >
                                <Icon className="w-4 h-4" style={{ color: card.accent }} />
                            </div>
                        </div>
                        <div className="font-mono font-bold text-2xl lg:text-3xl text-gray-900 mb-0.5">
                            {card.value}
                        </div>
                        {card.subValue && (
                            <div className="text-xs text-gray-400 font-mono mb-1">{card.subValue}</div>
                        )}
                        <div className="notion-heading mt-1">{card.label}</div>
                    </div>
                );
            })}
        </div>
    );
}
