import { useRef, useEffect } from 'react';
import { ScrollText, Ticket, RotateCcw, AlertTriangle, Zap, Terminal, Server } from 'lucide-react';

const EVENT_CONFIG = {
    sale: { color: 'text-[#1DB954]', border: 'border-l-[#1DB954]', Icon: Ticket, bg: 'hover:bg-[#f0fdf4]' },
    return: { color: 'text-amber-600', border: 'border-l-amber-400', Icon: RotateCcw, bg: 'hover:bg-amber-50' },
    error: { color: 'text-red-500', border: 'border-l-red-400', Icon: AlertTriangle, bg: 'hover:bg-red-50' },
    command: { color: 'text-violet-600', border: 'border-l-violet-400', Icon: Zap, bg: 'hover:bg-violet-50' },
    system: { color: 'text-blue-600', border: 'border-l-blue-400', Icon: Server, bg: 'hover:bg-blue-50' },
    info: { color: 'text-gray-600', border: 'border-l-gray-300', Icon: Terminal, bg: 'hover:bg-gray-50' },
};

export default function EventLog({ events }) {
    const listRef = useRef(null);

    useEffect(() => {
        if (listRef.current) listRef.current.scrollTop = 0;
    }, [events.length]);

    return (
        <div className="card h-full min-h-0 relative flex flex-col">
            {/* Заголовок */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-100 flex-shrink-0">
                <div className="p-1.5 rounded-lg bg-gray-100">
                    <ScrollText className="w-4 h-4 text-gray-500" />
                </div>
                <span className="text-sm font-semibold text-gray-800">Лог событий сервера</span>
                <span className="ml-auto notion-heading">{events.length} записей</span>
                {/* Мигающий курсор */}
                <span className="w-1.5 h-4 bg-[#1DB954] animate-pulse rounded-sm" />
            </div>

            {/* Список */}
            <div className="flex-1 relative min-h-0">
                <div ref={listRef} className="absolute inset-0 overflow-y-auto p-2 space-y-0.5">
                    {events.map((event, index) => {
                        const config = EVENT_CONFIG[event.type] || EVENT_CONFIG.info;
                        const Icon = config.Icon;
                        const isNew = index === 0;
                        const ts = event.timestamp;
                        const timeStr = `${String(ts.getHours()).padStart(2, '0')}:${String(ts.getMinutes()).padStart(2, '0')}:${String(ts.getSeconds()).padStart(2, '0')}`;

                        return (
                            <div
                                key={event.id}
                                className={`flex items-start gap-2 px-2.5 py-1.5 rounded-r-lg border-l-2 transition-colors
                                    ${config.border} ${config.bg}
                                    ${isNew ? 'animate-log-entry' : ''}
                                `}
                            >
                                <span className="text-[11px] text-gray-400 shrink-0 pt-0.5 font-mono">{timeStr}</span>
                                <Icon className={`w-3 h-3 mt-0.5 shrink-0 ${config.color}`} />
                                <span className={`text-[12px] leading-relaxed ${config.color}`}>{event.text}</span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
