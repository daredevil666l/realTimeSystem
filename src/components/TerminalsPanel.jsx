import { Monitor, RefreshCw, Wrench, Loader2 } from 'lucide-react';

const statusMeta = (status, STATUSES) => {
    switch (status) {
        case STATUSES.ONLINE: return { dot: 'bg-[#1DB954]', badge: 'bg-[#f0fdf4] text-[#158a3e] border-[#bbf7d0]', label: 'Онлайн', ring: 'border-gray-200' };
        case STATUSES.OFFLINE: return { dot: 'bg-gray-400', badge: 'bg-gray-100 text-gray-500 border-gray-200', label: 'Офлайн', ring: 'border-gray-200 opacity-70' };
        case STATUSES.ERROR: return { dot: 'bg-red-500', badge: 'bg-red-50 text-red-600 border-red-200', label: 'Ошибка', ring: 'border-red-200' };
        case STATUSES.ERROR_SW: return { dot: 'bg-indigo-500', badge: 'bg-indigo-50 text-indigo-700 border-indigo-200', label: 'Программный сбой', ring: 'border-indigo-200' };
        case STATUSES.ERROR_HW: return { dot: 'bg-rose-600', badge: 'bg-rose-50 text-rose-700 border-rose-200', label: 'Аппаратный сбой', ring: 'border-rose-400' };
        case STATUSES.NO_PAPER: return { dot: 'bg-amber-500', badge: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Нет бумаги', ring: 'border-amber-200' };
        case STATUSES.REBOOTING: return { dot: 'bg-blue-400', badge: 'bg-blue-50 text-blue-600 border-blue-200', label: 'Загрузка...', ring: 'border-blue-200 shadow-[0_0_10px_rgba(59,130,246,0.3)] animate-pulse' };
        default: return { dot: 'bg-gray-400', badge: 'bg-gray-100 text-gray-500 border-gray-200', label: status, ring: 'border-gray-200' };
    }
};

function TerminalCard({ terminal, commands, STATUSES }) {
    const meta = statusMeta(terminal.status, STATUSES);
    const isOnline = terminal.status === STATUSES.ONLINE;
    const isBroken = !isOnline && terminal.status !== STATUSES.OFFLINE;

    return (
        <div className={`bg-white rounded-xl border p-3 flex flex-col gap-2 transition-all duration-300 ${meta.ring}`}>
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${meta.dot} ${isOnline ? 'animate-pulse' : ''} ${isBroken ? 'animate-error-flicker' : ''}`} />
                    <span className="text-xs font-semibold text-gray-800">{terminal.name}</span>
                </div>
                <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full border ${meta.badge}`}>
                    {meta.label}
                </span>
            </div>

            {/* Метрики */}
            <div className="grid grid-cols-3 gap-1">
                {[
                    { label: 'Билеты', value: terminal.tickets, color: 'text-blue-600' },
                    { label: 'Выручка', value: `${terminal.revenue.toLocaleString('ru-RU')}₽`, color: 'text-[#1DB954]', small: true },
                    { label: 'Возвраты', value: terminal.returns, color: 'text-amber-600' },
                ].map(({ label, value, color, small }) => (
                    <div key={label} className="bg-gray-50 rounded-lg py-1.5 text-center border border-gray-100">
                        <div className={`font-mono font-bold ${color} ${small ? 'text-[10px]' : 'text-xs'}`}>{value}</div>
                        <div className="text-[9px] text-gray-400 mt-0.5">{label}</div>
                    </div>
                ))}
            </div>

            {/* Кнопки */}
            <div className="flex gap-1.5">
                <button
                    onClick={() => commands.rebootTerminal(terminal.id)}
                    disabled={terminal.processing || terminal.status === STATUSES.REBOOTING || terminal.status === STATUSES.ERROR_HW || terminal.status === STATUSES.NO_PAPER || isOnline}
                    className={`flex-1 flex items-center justify-center gap-1 py-1.5 text-[11px] font-medium rounded-lg
                        transition-all duration-200
                        ${terminal.status === STATUSES.ERROR_SW 
                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
                            : 'bg-blue-50 border border-blue-200 text-blue-600 hover:bg-blue-100'}
                        disabled:opacity-20 disabled:grayscale disabled:cursor-not-allowed`}
                >
                    {terminal.processing || terminal.status === STATUSES.REBOOTING ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
                    Перезагрузить
                </button>
                <button
                    onClick={() => commands.sendTechnician(terminal.id)}
                    disabled={terminal.processing || terminal.status === STATUSES.REBOOTING || terminal.status === STATUSES.ERROR_SW || isOnline}
                    className={`flex-1 flex items-center justify-center gap-1 py-1.5 text-[11px] font-medium rounded-lg
                        transition-all duration-200
                        ${(terminal.status === STATUSES.ERROR_HW || terminal.status === STATUSES.NO_PAPER)
                            ? 'bg-orange-600 text-white shadow-lg shadow-orange-200' 
                            : 'bg-orange-50 border border-orange-200 text-orange-600 hover:bg-orange-100'}
                        disabled:opacity-20 disabled:grayscale disabled:cursor-not-allowed`}
                >
                    {terminal.processing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wrench className="w-3 h-3" />}
                    Техник
                </button>
            </div>
        </div>
    );
}

export default function TerminalsPanel({ terminals, commands, STATUSES }) {
    return (
        <div className="card p-4">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-1.5 rounded-lg" style={{ background: '#f3e8ff' }}>
                    <Monitor className="w-4 h-4" style={{ color: '#7c3aed' }} />
                </div>
                <span className="text-sm font-semibold text-gray-800">Терминалы самообслуживания</span>
                <span className="ml-auto notion-heading">{terminals.filter(t => t.status === STATUSES.ONLINE).length}/{terminals.length} онлайн</span>
            </div>
            <div className="flex flex-col gap-2">
                {terminals.map(t => (
                    <TerminalCard key={t.id} terminal={t} commands={commands} STATUSES={STATUSES} />
                ))}
            </div>
        </div>
    );
}
