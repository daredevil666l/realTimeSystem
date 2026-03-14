import { useState } from 'react';
import { BarChart2, Map, Bus } from 'lucide-react';
import { useSimulation } from './hooks/useSimulation';
import Header from './components/Header';
import StatsPanel from './components/StatsPanel';
import SalesChart from './components/SalesChart';
import CashdesksPanel from './components/CashdesksPanel';
import TerminalsPanel from './components/TerminalsPanel';
import EventLog from './components/EventLog';
import StatsModal from './components/StatsModal';
import RoomPlan from './components/RoomPlan';
import RoutesModal from './components/RoutesModal';
import BusLayoutModal from './components/BusLayoutModal';
import TicketsModal from './components/TicketsModal';
import { Ticket } from 'lucide-react';

/**
 * Главный компонент приложения — компонует все панели дашборда.
 * Структура:
 *   Header (часы + статус сервера)
 *   Toolbar (кнопки модальных окон)
 *   └─ Основная область:
 *       ├─ Левая колонка: Кассы
 *       ├─ Центральная колонка: Статистика + График + Лог
 *       └─ Правая колонка: Терминалы
 */
export default function App() {
    const {
        cashdesks,
        terminals,
        routes,
        eventLog,
        chartData,
        totalStats,
        isNetworkDown,
        isGlobalRebooting,
        commands,
        STATUS_LABELS,
        STATUSES,
        ROUTE_STATUSES,
    } = useSimulation();

    // Управление модальными окнами
    const [showStats, setShowStats] = useState(false);
    const [showRoom, setShowRoom] = useState(false);
    const [showRoutes, setShowRoutes] = useState(false);
    const [showTickets, setShowTickets] = useState(false);
    const [selectedRoute, setSelectedRoute] = useState(null);

    // Количество сломанных узлов для бейджа на кнопке «Помещение»
    const brokenCount = [...cashdesks, ...terminals].filter(
        n => n.status !== STATUSES.ONLINE && n.status !== STATUSES.OFFLINE
    ).length;

    return (
        <div className="min-h-screen bg-[#f5f5f0] text-gray-900 flex flex-col">
            {/* Сканирующая линия */}
            <div className="scan-line" />

            {/* Хедер с часами */}
            <Header />

            {/* Тулбар — кнопки модальных окон */}
            <div className="border-b border-gray-200 bg-white px-4 lg:px-6 py-2.5 flex items-center gap-2">
                <span className="text-xs text-gray-400 font-medium mr-2 uppercase tracking-wider">Управление:</span>

                <button
                    onClick={() => setShowStats(true)}
                    className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg
            bg-blue-50 border border-blue-200 text-blue-600 hover:bg-blue-100
            transition-all duration-200"
                >
                    <BarChart2 className="w-3.5 h-3.5" />
                    Статистика
                </button>

                <button
                    onClick={() => setShowRoom(true)}
                    className="relative flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg
            bg-[#f0fdf4] border border-[#bbf7d0] text-[#158a3e] hover:bg-[#dcfce7]
            transition-all duration-200"
                >
                    <Map className="w-3.5 h-3.5" />
                    Помещение
                    {brokenCount > 0 && (
                        <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                            {brokenCount}
                        </span>
                    )}
                </button>

                <button
                    onClick={() => setShowRoutes(true)}
                    className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg
            bg-purple-50 border border-purple-200 text-purple-600 hover:bg-purple-100
            transition-all duration-200 ml-auto"
                >
                    <Bus className="w-3.5 h-3.5" />
                    Все рейсы
                </button>

                <button
                    onClick={() => setShowTickets(true)}
                    className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg
            bg-indigo-50 border border-indigo-200 text-indigo-600 hover:bg-indigo-100
            transition-all duration-200"
                >
                    <Ticket className="w-3.5 h-3.5" />
                    Купленные билеты
                </button>
            </div>

            {/* Основная область */}
            <main className="flex-1 p-4 lg:p-6 max-w-[1800px] mx-auto w-full flex flex-col gap-4">
                {/* Строка 1 — KPI метрики */}
                <StatsPanel totalStats={totalStats} terminals={terminals} STATUSES={STATUSES} />

                {/* Строка 2 — основной контент */}
                <div className="flex gap-4 flex-1 min-h-0" style={{ minHeight: '600px' }}>
                    {/* Левая колонка — кассы */}
                    <div className="w-72 flex-shrink-0">
                        <CashdesksPanel cashdesks={cashdesks} commands={commands} STATUSES={STATUSES} />
                    </div>

                    {/* Центральная колонка — граф + лог */}
                    <div className="flex-1 flex flex-col gap-4 min-w-0">
                        <SalesChart chartData={chartData} />
                        <div className="flex-1 min-h-0" style={{ minHeight: '300px' }}>
                            <EventLog events={eventLog} />
                        </div>
                    </div>

                    {/* Правая колонка — терминалы */}
                    <div className="w-72 flex-shrink-0 overflow-y-auto">
                        <TerminalsPanel terminals={terminals} commands={commands} STATUSES={STATUSES} />
                    </div>
                </div>
            </main>

            {/* Нижняя строка статуса */}
            <footer className="border-t border-gray-200 bg-white px-6 py-2 flex items-center justify-between text-xs font-mono text-gray-400">
                <span>РВС «АвтобусТикет» v1.2.0 — Симулятор системы реального времени</span>
                <span>Узлов: {cashdesks.length + terminals.length} | Онлайн: {[...cashdesks, ...terminals].filter(n => n.status === STATUSES.ONLINE).length}</span>
            </footer>

            {/* Модальное окно статистики */}
            {showStats && (
                <StatsModal
                    cashdesks={cashdesks}
                    terminals={terminals}
                    STATUSES={STATUSES}
                    onClose={() => setShowStats(false)}
                />
            )}

            {/* Модальное окно плана помещения */}
            {showRoom && (
                <RoomPlan
                    cashdesks={cashdesks}
                    terminals={terminals}
                    STATUSES={STATUSES}
                    onClose={() => setShowRoom(false)}
                />
            )}

            {/* Модальное окно рейсов */}
            {showRoutes && (
                <RoutesModal
                    routes={routes}
                    ROUTE_STATUSES={ROUTE_STATUSES}
                    onClose={() => setShowRoutes(false)}
                    onSelectRoute={(route) => {
                        setSelectedRoute(route);
                        setShowRoutes(false);
                    }}
                    onCancelRoute={commands.cancelRoute}
                />
            )}

            {/* Модальное окно схемы автобуса */}
            {selectedRoute && (
                <BusLayoutModal
                    route={routes.find(r => r.id === selectedRoute.id)}
                    onClose={() => setSelectedRoute(null)}
                    onBack={() => {
                        setSelectedRoute(null);
                        setShowRoutes(true);
                    }}
                />
            )}

            {/* Модальное окно купленных билетов */}
            {showTickets && (
                <TicketsModal
                    routes={routes}
                    ROUTE_STATUSES={ROUTE_STATUSES}
                    onClose={() => setShowTickets(false)}
                    onCancelTicket={commands.cancelUserTicket}
                />
            )}

            {/* ГЛОБАЛЬНЫЙ ОКНО СБОЯ СЕТИ */}
            {isNetworkDown && (
                <div className="fixed inset-0 z-[100] bg-red-600/90 backdrop-blur-xl flex items-center justify-center p-6 text-white text-center">
                    <div className="max-w-md w-full animate-in fade-in zoom-in duration-300">
                        <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
                            <span className="text-4xl">⚠️</span>
                        </div>
                        <h1 className="text-4xl font-black mb-4 uppercase tracking-tighter">Критический сбой сети</h1>
                        <p className="text-red-100 mb-8 font-medium">
                            Все системы реального времени отключены. Координация с узлами потеряна.
                            Требуется полная инициализация сетевого стека.
                        </p>
                        <button
                            onClick={() => commands.rebootNetwork()}
                            className="w-full py-4 bg-white text-red-600 rounded-xl font-bold text-lg 
                                     hover:bg-red-50 active:scale-95 transition-all shadow-2xl"
                        >
                            ПЕРЕЗАГРУЗИТЬ СЕТЬ
                        </button>
                    </div>
                </div>
            )}

            {/* ИНДИКАТОР ГЛОБАЛЬНОЙ ПЕРЕЗАГРУЗКИ */}
            {isGlobalRebooting && (
                <div className="fixed inset-0 z-[100] bg-blue-900/40 backdrop-blur-md flex items-center justify-center text-white">
                    <div className="text-center">
                        <div className="inline-block w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin mb-4" />
                        <h2 className="text-2xl font-bold tracking-widest uppercase">Система перезагружается...</h2>
                        <p className="text-blue-200 mt-2 font-mono text-sm leading-relaxed">
                            Инициализация протоколов...<br />
                            Проверка целостности узлов...<br />
                            Восстановление связи с сервером...
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
