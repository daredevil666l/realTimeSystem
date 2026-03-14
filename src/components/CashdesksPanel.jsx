import { User, DollarSign, Loader2, Power } from 'lucide-react';

// Метаданные статуса для светлой темы
const statusMeta = (status, STATUSES) => {
    switch (status) {
        case STATUSES.ONLINE: return { dot: 'bg-[#1DB954]', text: 'text-[#158a3e]', badge: 'bg-[#f0fdf4] text-[#158a3e] border-[#bbf7d0]', label: 'Онлайн', ring: 'border-[#e5e7eb]' };
        case STATUSES.OFFLINE: return { dot: 'bg-gray-400', text: 'text-gray-500', badge: 'bg-gray-100 text-gray-500 border-gray-200', label: 'Офлайн', ring: 'border-[#e5e7eb] opacity-70' };
        case STATUSES.ERROR: return { dot: 'bg-red-500', text: 'text-red-600', badge: 'bg-red-50 text-red-600 border-red-200', label: 'Ошибка', ring: 'border-red-200' };
        case STATUSES.NO_PAPER: return { dot: 'bg-amber-500', text: 'text-amber-600', badge: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Нет бумаги', ring: 'border-amber-200' };
        case STATUSES.REBOOTING: return { dot: 'bg-blue-400', text: 'text-blue-600', badge: 'bg-blue-50 text-blue-600 border-blue-200', label: 'Загрузка...', ring: 'border-blue-200 animate-pulse outline outline-2 outline-blue-100' };
        default: return { dot: 'bg-gray-400', text: 'text-gray-500', badge: 'bg-gray-100 text-gray-500 border-gray-200', label: status, ring: 'border-gray-200' };
    }
};

function CashdeskCard({ desk, commands, STATUSES }) {
    const meta = statusMeta(desk.status, STATUSES);
    const isOnline = desk.status === STATUSES.ONLINE;
    const isError = desk.status === STATUSES.ERROR;

    return (
        <div className={`bg-white rounded-xl border p-4 flex flex-col gap-3 transition-all duration-300 ${meta.ring}`}>
            {/* Шапка */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${meta.dot} ${isOnline ? 'animate-pulse' : ''} ${isError ? 'animate-error-flicker' : ''}`} />
                    <span className="text-sm font-semibold text-gray-800">{desk.name}</span>
                </div>
                <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${meta.badge}`}>
                    {meta.label}
                </span>
            </div>

            {/* Кассир */}
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <User className="w-3 h-3" />
                {desk.cashier}
            </div>

            {/* Метрики */}
            <div className="grid grid-cols-3 gap-1.5">
                {[
                    { label: 'Билеты', value: desk.tickets, color: 'text-blue-600' },
                    { label: 'Выручка', value: `${desk.revenue.toLocaleString('ru-RU')}₽`, color: 'text-[#1DB954]', small: true },
                    { label: 'Возвраты', value: desk.returns, color: 'text-amber-600' },
                ].map(({ label, value, color, small }) => (
                    <div key={label} className="bg-gray-50 rounded-lg py-2 text-center border border-gray-100">
                        <div className={`font-mono font-bold ${color} ${small ? 'text-xs' : 'text-sm'}`}>{value}</div>
                        <div className="text-[10px] text-gray-400 mt-0.5">{label}</div>
                    </div>
                ))}
            </div>

            {/* Кнопки */}
            <div className="flex gap-2">
                <button
                    onClick={() => commands.toggleCashdesk(desk.id)}
                    disabled={desk.processing || desk.status === STATUSES.REBOOTING}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium rounded-lg border transition-colors
            disabled:opacity-40 disabled:cursor-not-allowed
            ${isOnline
                            ? 'bg-red-50 border-red-200 text-red-600 hover:bg-red-100'
                            : 'bg-[#f0fdf4] border-[#bbf7d0] text-[#158a3e] hover:bg-[#dcfce7]'
                        }`}
                >
                    {desk.processing || desk.status === STATUSES.REBOOTING ? <Loader2 className="w-3 h-3 animate-spin" /> : <Power className="w-3 h-3" />}
                    {desk.status === STATUSES.REBOOTING ? 'Перезагрузка' : (isOnline ? 'Закрыть' : 'Открыть')}
                </button>
            </div>
        </div>
    );
}

export default function CashdesksPanel({ cashdesks, commands, STATUSES }) {
    return (
        <div className="card p-4">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-1.5 rounded-lg bg-blue-50">
                    <User className="w-4 h-4 text-blue-500" />
                </div>
                <span className="text-sm font-semibold text-gray-800">Кассы с кассирами</span>
                <span className="ml-auto notion-heading">{cashdesks.filter(c => c.status === STATUSES.ONLINE).length}/{cashdesks.length} онлайн</span>
            </div>
            <div className="flex flex-col gap-3">
                {cashdesks.map(desk => (
                    <CashdeskCard key={desk.id} desk={desk} commands={commands} STATUSES={STATUSES} />
                ))}
            </div>
        </div>
    );
}
