import { CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

// Позиции касс и терминалов на плане
const CASHDESK_POSITIONS = [
    { id: 'cd-1', x: 8, y: 20, w: 16, h: 20 },
    { id: 'cd-2', x: 8, y: 48, w: 16, h: 20 },
    { id: 'cd-3', x: 8, y: 76, w: 16, h: 20 },
];
const TERMINAL_POSITIONS = [
    { id: 'tm-1', x: 52, y: 8, w: 11, h: 18 },
    { id: 'tm-2', x: 66, y: 8, w: 11, h: 18 },
    { id: 'tm-3', x: 80, y: 8, w: 11, h: 18 },
    { id: 'tm-4', x: 59, y: 34, w: 11, h: 18 },
    { id: 'tm-5', x: 73, y: 34, w: 11, h: 18 },
];

const statusMeta = (status, STATUSES) => {
    switch (status) {
        case STATUSES.ONLINE: return { fill: '#1DB954', stroke: '#15803d', textColor: '#14532d', label: 'Онлайн', nodeLabel: '#fff' };
        case STATUSES.OFFLINE: return { fill: '#9ca3af', stroke: '#6b7280', textColor: '#374151', label: 'Офлайн', nodeLabel: '#fff' };
        case STATUSES.ERROR: return { fill: '#ef4444', stroke: '#b91c1c', textColor: '#7f1d1d', label: 'Ошибка', nodeLabel: '#fff' };
        case STATUSES.NO_PAPER: return { fill: '#f59e0b', stroke: '#b45309', textColor: '#78350f', label: 'Нет бум.', nodeLabel: '#fff' };
        default: return { fill: '#9ca3af', stroke: '#6b7280', textColor: '#374151', label: status, nodeLabel: '#fff' };
    }
};

export default function RoomPlan({ cashdesks, terminals, STATUSES, onClose }) {
    const allNodes = [
        ...cashdesks.map((c, i) => ({ ...c, pos: CASHDESK_POSITIONS[i] })),
        ...terminals.map((t, i) => ({ ...t, pos: TERMINAL_POSITIONS[i] })),
    ];
    const broken = allNodes.filter(n => n.status !== STATUSES.ONLINE && n.status !== STATUSES.OFFLINE);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.25)', backdropFilter: 'blur(6px)' }}
            onClick={e => e.target === e.currentTarget && onClose()}
        >
            <div className="bg-white w-full max-w-3xl rounded-2xl border border-gray-200 shadow-2xl overflow-hidden">
                {/* Шапка */}
                <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100">
                    <div className="p-2 rounded-xl bg-[#f0fdf4]">
                        <svg className="w-5 h-5 text-[#1DB954]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                        </svg>
                    </div>
                    <div>
                        <div className="font-semibold text-gray-900">План помещения</div>
                        <div className="text-xs text-gray-400">Кассовый зал — вид сверху в реальном времени</div>
                    </div>
                    <button onClick={onClose} className="ml-auto p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* SVG-план */}
                <div className="p-6">
                    <div className="rounded-xl bg-gray-50 border border-gray-100 p-3 mb-4">
                        <svg viewBox="0 0 100 100" className="w-full" style={{ height: '320px' }}>
                            <defs>
                                <pattern id="lightgrid" width="5" height="5" patternUnits="userSpaceOnUse">
                                    <path d="M 5 0 L 0 0 0 5" fill="none" stroke="rgba(156,163,175,0.25)" strokeWidth="0.3" />
                                </pattern>
                                <filter id="err-glow">
                                    <feGaussianBlur stdDeviation="1.2" result="b" />
                                    <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
                                </filter>
                                <filter id="warn-glow">
                                    <feGaussianBlur stdDeviation="1" result="b" />
                                    <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
                                </filter>
                            </defs>

                            {/* Пол — светло-серый */}
                            <rect x="0" y="0" width="100" height="100" fill="#f9fafb" />
                            <rect x="0" y="0" width="100" height="100" fill="url(#lightgrid)" />
                            {/* Рамка зала */}
                            <rect x="0.5" y="0.5" width="99" height="99" fill="none" stroke="#d1d5db" strokeWidth="0.8" rx="1" />

                            {/* Вход */}
                            <rect x="43" y="97.5" width="14" height="2.5" fill="#f9fafb" />
                            <text x="50" y="99.5" textAnchor="middle" fill="#9ca3af" fontSize="2.5" fontFamily="Inter,sans-serif">вход</text>
                            <path d="M50 96.5 L47.5 94 M50 96.5 L52.5 94" stroke="#9ca3af" strokeWidth="0.7" fill="none" />

                            {/* Зона касс */}
                            <rect x="3" y="3" width="24" height="5" rx="1" fill="rgba(37,99,235,0.06)" stroke="rgba(37,99,235,0.2)" strokeWidth="0.4" />
                            <text x="15" y="6.5" textAnchor="middle" fill="#2563eb" fontSize="2.8" fontFamily="Inter,sans-serif" fontWeight="600">КАССЫ</text>

                            {/* Зона терминалов */}
                            <rect x="48" y="3" width="47" height="5" rx="1" fill="rgba(124,58,237,0.06)" stroke="rgba(124,58,237,0.2)" strokeWidth="0.4" />
                            <text x="71.5" y="6.5" textAnchor="middle" fill="#7c3aed" fontSize="2.8" fontFamily="Inter,sans-serif" fontWeight="600">ТЕРМИНАЛЫ САМООБСЛУЖИВАНИЯ</text>

                            {/* Разделитель */}
                            <line x1="36" y1="5" x2="36" y2="95" stroke="#e5e7eb" strokeWidth="0.8" strokeDasharray="2,2" />

                            {/* Рендер касс */}
                            {cashdesks.map((desk, i) => {
                                const pos = CASHDESK_POSITIONS[i];
                                const meta = statusMeta(desk.status, STATUSES);
                                const isError = desk.status === STATUSES.ERROR || desk.status === STATUSES.NO_PAPER;
                                const isOffline = desk.status === STATUSES.OFFLINE;
                                return (
                                    <g key={desk.id}>
                                        <rect x={pos.x + 0.4} y={pos.y + 0.4} width={pos.w} height={pos.h} rx="1.5" fill="rgba(0,0,0,0.06)" />
                                        <rect
                                            x={pos.x} y={pos.y} width={pos.w} height={pos.h} rx="1.5"
                                            fill={isOffline ? '#f3f4f6' : `${meta.fill}22`}
                                            stroke={meta.stroke}
                                            strokeWidth={isError ? '0.9' : '0.6'}
                                            filter={isError ? 'url(#err-glow)' : undefined}
                                        >
                                            {isError && <animate attributeName="opacity" values="1;0.5;1" dur="1.5s" repeatCount="indefinite" />}
                                        </rect>
                                        {/* Стойка кассы */}
                                        <rect x={pos.x + 2} y={pos.y + 3} width={pos.w - 4} height={3} rx="0.5" fill={meta.fill} opacity={isOffline ? 0.3 : 0.7} />
                                        <text x={pos.x + pos.w / 2} y={pos.y + 11} textAnchor="middle" fill={isOffline ? '#9ca3af' : '#1f2937'} fontSize="2.5" fontFamily="Inter,sans-serif" fontWeight="600">{desk.name}</text>
                                        <text x={pos.x + pos.w / 2} y={pos.y + 14.5} textAnchor="middle" fill={meta.fill} fontSize="2" fontFamily="Inter,sans-serif">{desk.cashier.split(' ')[0]}</text>
                                        <text x={pos.x + pos.w / 2} y={pos.y + 18} textAnchor="middle" fill={meta.fill} fontSize="2.2" fontFamily="Inter,sans-serif" fontWeight="500">{meta.label}</text>
                                        <text x={pos.x + pos.w / 2} y={pos.y - 1.5} textAnchor="middle" fill="#9ca3af" fontSize="2" fontFamily="Inter,sans-serif">{desk.tickets} бил.</text>
                                    </g>
                                );
                            })}

                            {/* Рендер терминалов */}
                            {terminals.map((term, i) => {
                                const pos = TERMINAL_POSITIONS[i];
                                const meta = statusMeta(term.status, STATUSES);
                                const isError = term.status === STATUSES.ERROR;
                                const isNoP = term.status === STATUSES.NO_PAPER;
                                const isOffline = term.status === STATUSES.OFFLINE;
                                return (
                                    <g key={term.id}>
                                        <rect x={pos.x + 0.3} y={pos.y + 0.3} width={pos.w} height={pos.h} rx="1.2" fill="rgba(0,0,0,0.05)" />
                                        <rect
                                            x={pos.x} y={pos.y} width={pos.w} height={pos.h} rx="1.2"
                                            fill={isOffline ? '#f3f4f6' : `${meta.fill}20`}
                                            stroke={meta.stroke}
                                            strokeWidth={(isError || isNoP) ? '0.8' : '0.5'}
                                            filter={isError ? 'url(#err-glow)' : isNoP ? 'url(#warn-glow)' : undefined}
                                        >
                                            {(isError || isNoP) && <animate attributeName="opacity" values="1;0.5;1" dur={isNoP ? '2s' : '1.2s'} repeatCount="indefinite" />}
                                        </rect>
                                        {/* Экран */}
                                        <rect x={pos.x + 1.2} y={pos.y + 1.2} width={pos.w - 2.4} height={pos.h - 6.5} rx="0.7" fill={`${meta.fill}25`} stroke={isOffline ? '#d1d5db' : meta.fill} strokeWidth="0.3" />
                                        {/* Кнопки */}
                                        <rect x={pos.x + 1.5} y={pos.y + pos.h - 4} width={2.5} height={1.8} rx="0.3" fill={`${meta.fill}45`} />
                                        <rect x={pos.x + 5.5} y={pos.y + pos.h - 4} width={2.5} height={1.8} rx="0.3" fill={`${meta.fill}45`} />
                                        <text x={pos.x + pos.w / 2} y={pos.y + 8.5} textAnchor="middle" fill={isOffline ? '#9ca3af' : '#1f2937'} fontSize="2.3" fontFamily="Inter,sans-serif" fontWeight="600">{term.name.replace('Терминал ', 'Т')}</text>
                                        <text x={pos.x + pos.w / 2} y={pos.y + 11.5} textAnchor="middle" fill={meta.fill} fontSize="1.9" fontFamily="Inter,sans-serif">{meta.label}</text>
                                        <text x={pos.x + pos.w / 2} y={pos.y - 1.5} textAnchor="middle" fill="#9ca3af" fontSize="1.9" fontFamily="Inter,sans-serif">{term.tickets}б</text>
                                    </g>
                                );
                            })}

                            {/* Декор: колонны */}
                            {[[37.5, 50], [37.5, 25], [37.5, 75]].map(([cx, cy], i) => (
                                <circle key={i} cx={cx} cy={cy} r="1.5" fill="#e5e7eb" stroke="#d1d5db" strokeWidth="0.5" />
                            ))}
                        </svg>
                    </div>

                    {/* Легенда */}
                    <div className="flex flex-wrap gap-4 text-xs mb-4 justify-center">
                        {[
                            { color: '#1DB954', label: 'Онлайн' },
                            { color: '#9ca3af', label: 'Офлайн' },
                            { color: '#ef4444', label: 'Ошибка' },
                            { color: '#f59e0b', label: 'Нет бумаги' },
                        ].map(({ color, label }) => (
                            <div key={label} className="flex items-center gap-1.5">
                                <span className="w-3 h-3 rounded" style={{ background: `${color}25`, border: `1.5px solid ${color}` }} />
                                <span className="text-gray-500">{label}</span>
                            </div>
                        ))}
                    </div>

                    {/* Статус */}
                    {broken.length > 0 ? (
                        <div className="rounded-xl border border-red-200 bg-red-50 p-3 space-y-1.5">
                            <div className="text-xs font-semibold text-red-600 flex items-center gap-1.5 mb-2">
                                <AlertTriangle className="w-3.5 h-3.5" />Требуют внимания ({broken.length} узлов)
                            </div>
                            {broken.map(node => {
                                const meta = statusMeta(node.status, STATUSES);
                                return (
                                    <div key={node.id} className="flex items-center gap-2 text-xs">
                                        <span className="w-2 h-2 rounded-full" style={{ background: meta.fill }} />
                                        <span className="text-gray-700 font-medium">{node.name}</span>
                                        <span style={{ color: meta.fill }}>— {meta.label}</span>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] p-3 flex items-center gap-2 text-xs text-[#158a3e]">
                            <CheckCircle className="w-4 h-4" />Все узлы функционируют штатно
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
