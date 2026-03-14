import { useState, useEffect, useRef, useCallback } from 'react';

// ─── Константы ───────────────────────────────────────────────────────────────

const TICKET_PRICES = [150, 200, 250, 300, 350, 400, 450, 500];

const FIRST_NAMES = ['Иван', 'Алексей', 'Дмитрий', 'Мария', 'Анна', 'Елена', 'Сергей', 'Ольга', 'Михаил', 'Екатерина'];
const LAST_NAMES = ['Иванов', 'Смирнов', 'Кузнецов', 'Попов', 'Васильев', 'Петров', 'Соколова', 'Михайлова', 'Новикова', 'Морозова'];
const PAYMENT_METHODS = ['Банковская карта', 'Наличные', 'СБП', 'Банковская карта'];

const generatePassenger = () => {
    return `${LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)]} ${FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)]}`;
};

const generateTicketId = () => {
    return Math.random().toString(36).substring(2, 9).toUpperCase();
};

export const STATUSES = {
    ONLINE: 'online',
    OFFLINE: 'offline',
    ERROR: 'error',
    ERROR_SW: 'error_sw', // Программный сбой
    ERROR_HW: 'error_hw', // Аппаратный сбой
    NO_PAPER: 'no_paper',
    REBOOTING: 'rebooting', // Состояние перезагрузки
};

export const STATUS_LABELS = {
    [STATUSES.ONLINE]: 'Онлайн',
    [STATUSES.OFFLINE]: 'Офлайн',
    [STATUSES.ERROR]: 'Ошибка оборудования',
    [STATUSES.ERROR_SW]: 'Программный сбой',
    [STATUSES.ERROR_HW]: 'Аппаратный сбой',
    [STATUSES.NO_PAPER]: 'Закончилась бумага',
    [STATUSES.REBOOTING]: 'Перезагрузка...',
};

export const ROUTE_STATUSES = {
    ACTIVE: 'active',
    CANCELLED: 'cancelled',
    DEPARTED: 'departed',
};

export const BUS_TYPES = {
    SMALL: { id: 'small', name: 'Малый автобус', capacity: 20 },
    LARGE: { id: 'large', name: 'Большой автобус', capacity: 40 },
};

// Функция для генерации времени со смещением от текущего (для тестирования)
const generateTimeOffset = (minutesStr) => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + minutesStr);
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

// Начальное состояние рейсов (генерируем время относительно текущего для наглядности симуляции)
const INITIAL_ROUTES = [
    { id: 'r-1', destination: 'Москва', time: generateTimeOffset(2), type: BUS_TYPES.LARGE, status: ROUTE_STATUSES.ACTIVE, seats: Array(BUS_TYPES.LARGE.capacity).fill(null) },
    { id: 'r-2', destination: 'Санкт-Петербург', time: generateTimeOffset(5), type: BUS_TYPES.LARGE, status: ROUTE_STATUSES.ACTIVE, seats: Array(BUS_TYPES.LARGE.capacity).fill(null) },
    { id: 'r-3', destination: 'Казань', time: generateTimeOffset(12), type: BUS_TYPES.SMALL, status: ROUTE_STATUSES.ACTIVE, seats: Array(BUS_TYPES.SMALL.capacity).fill(null) },
    { id: 'r-4', destination: 'Новосибирск', time: generateTimeOffset(35), type: BUS_TYPES.LARGE, status: ROUTE_STATUSES.ACTIVE, seats: Array(BUS_TYPES.LARGE.capacity).fill(null) },
    { id: 'r-5', destination: 'Екатеринбург', time: generateTimeOffset(60), type: BUS_TYPES.SMALL, status: ROUTE_STATUSES.ACTIVE, seats: Array(BUS_TYPES.SMALL.capacity).fill(null) },
];

// Начальное состояние обычных касс
const INITIAL_CASHDESKS = [
    { id: 'cd-1', name: 'Касса 1', type: 'cashdesk', cashier: 'Иванова А.В.', status: STATUSES.ONLINE, tickets: 0, revenue: 0, returns: 0, processing: false },
    { id: 'cd-2', name: 'Касса 2', type: 'cashdesk', cashier: 'Петров С.К.', status: STATUSES.ONLINE, tickets: 0, revenue: 0, returns: 0, processing: false },
    { id: 'cd-3', name: 'Касса 3', type: 'cashdesk', cashier: 'Сидорова М.Н.', status: STATUSES.OFFLINE, tickets: 0, revenue: 0, returns: 0, processing: false },
];

// Начальное состояние терминалов самообслуживания
const INITIAL_TERMINALS = [
    { id: 'tm-1', name: 'Терминал 1', type: 'terminal', status: STATUSES.ONLINE, tickets: 0, revenue: 0, returns: 0, processing: false },
    { id: 'tm-2', name: 'Терминал 2', type: 'terminal', status: STATUSES.ONLINE, tickets: 0, revenue: 0, returns: 0, processing: false },
    { id: 'tm-3', name: 'Терминал 3', type: 'terminal', status: STATUSES.ONLINE, tickets: 0, revenue: 0, returns: 0, processing: false },
    { id: 'tm-4', name: 'Терминал 4', type: 'terminal', status: STATUSES.ONLINE, tickets: 0, revenue: 0, returns: 0, processing: false },
    { id: 'tm-5', name: 'Терминал 5', type: 'terminal', status: STATUSES.ERROR, tickets: 0, revenue: 0, returns: 0, processing: false },
];

// Генерация начальных данных для графика (последние 20 минут)
const generateInitialChartData = () => {
    const data = [];
    const now = new Date();
    for (let i = 19; i >= 0; i--) {
        const time = new Date(now.getTime() - i * 60_000);
        data.push({
            time: `${String(time.getHours()).padStart(2, '0')}:${String(time.getMinutes()).padStart(2, '0')}`,
            sales: Math.floor(Math.random() * 15) + 2,
            returns: Math.floor(Math.random() * 3),
        });
    }
    return data;
};

// Тип события для лога
let eventIdCounter = 0;
const makeEvent = (text, type = 'info') => ({
    id: ++eventIdCounter,
    timestamp: new Date(),
    text,
    type, // 'info' | 'sale' | 'return' | 'error' | 'command' | 'system'
});

// ─── Основной хук симуляции ───────────────────────────────────────────────────

export function useSimulation() {
    const [cashdesks, setCashdesks] = useState(INITIAL_CASHDESKS);
    const [terminals, setTerminals] = useState(INITIAL_TERMINALS);
    const [routes, setRoutes] = useState(INITIAL_ROUTES);
    const [eventLog, setEventLog] = useState([
        makeEvent('Сервер: Система запущена. Инициализация узлов...', 'system'),
        makeEvent(`Сервер: Загружено ${INITIAL_ROUTES.length} рейсов`, 'system'),
        makeEvent('Сервер: Подключено 3 кассы, 5 терминалов самообслуживания', 'system'),
        makeEvent('Касса 1: Кассир Иванова А.В. начал сеанс', 'info'),
        makeEvent('Касса 2: Кассир Петров С.К. начал сеанс', 'info'),
        makeEvent('Терминал 5: Ошибка оборудования — принтер не отвечает', 'error'),
    ]);
    const [chartData, setChartData] = useState(generateInitialChartData);
    const [totalStats, setTotalStats] = useState({ tickets: 0, revenue: 0, returns: 0 });
    const [isNetworkDown, setIsNetworkDown] = useState(false);
    const [isGlobalRebooting, setIsGlobalRebooting] = useState(false);

    // Ссылки для доступа к актуальным значениям внутри setInterval
    const cashdesksRef = useRef(cashdesks);
    const terminalsRef = useRef(terminals);
    const routesRef = useRef(routes);

    useEffect(() => { cashdesksRef.current = cashdesks; }, [cashdesks]);
    useEffect(() => { terminalsRef.current = terminals; }, [terminals]);
    useEffect(() => { routesRef.current = routes; }, [routes]);

    // Добавление события в лог (максимум 150 записей)
    const addEvent = useCallback((text, type = 'info') => {
        setEventLog(prev => [makeEvent(text, type), ...prev.slice(0, 149)]);
    }, []);

    // Обновление статистики сводной панели
    const updateStats = useCallback((deltaTickets, deltaRevenue, deltaReturns) => {
        setTotalStats(prev => ({
            tickets: prev.tickets + deltaTickets,
            revenue: prev.revenue + deltaRevenue,
            returns: prev.returns + deltaReturns,
        }));
    }, []);

    // Обновление данных графика каждую минуту
    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date();
            const label = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
            setChartData(prev => {
                const last = prev[prev.length - 1];
                if (last && last.time === label) return prev; // не дублируем метку
                return [...prev.slice(-19), { time: label, sales: 0, returns: 0 }];
            });
        }, 60_000);
        return () => clearInterval(interval);
    }, []);

    // ─── Главный движок симуляции ─────────────────────────────────────────────
    useEffect(() => {
        const tick = () => {
            // 0. Если сеть легла, ничего не делаем
            if (isNetworkDown) return;

            const now = new Date();
            const currentStringTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

            // 1. Проверка времени рейсов (отправление)
            const activeRoutes = routesRef.current.filter(r => r.status === ROUTE_STATUSES.ACTIVE);

            let updatedRoutes = false;
            let tempRoutes = [...routesRef.current];

            activeRoutes.forEach(route => {
                // Если текущее время больше или равно времени отправления (упрощенное строковое сравнение)
                if (currentStringTime >= route.time) {
                    tempRoutes = tempRoutes.map(r => r.id === route.id ? { ...r, status: ROUTE_STATUSES.DEPARTED } : r);
                    updatedRoutes = true;

                    const soldCount = route.seats.filter(s => s !== null).length;
                    addEvent(`Сервер: Рейс ${route.time} ${route.destination} ОТПРАВЛЕН (пассажиров: ${soldCount}). Продажи закрыты.`, 'system');
                }
            });

            if (updatedRoutes) {
                setRoutes(tempRoutes);
                routesRef.current = tempRoutes; // обновляем локальную ссылку для следующего шага
            }

            // Пересчитываем только ОСТАВШИЕСЯ активные рейсы после отправки
            const remainingActiveRoutes = routesRef.current.filter(r => r.status === ROUTE_STATUSES.ACTIVE);

            // 0.5% шанс на случайную отмену рейса из оставшихся активных
            if (remainingActiveRoutes.length > 0 && Math.random() < 0.005) {
                const routeToCancel = remainingActiveRoutes[Math.floor(Math.random() * remainingActiveRoutes.length)];

                let refundAmount = 0;
                let refundedTickets = 0;

                routeToCancel.seats.forEach(seat => {
                    if (seat !== null) {
                        refundAmount += seat.price;
                        refundedTickets += 1;
                    }
                });

                setRoutes(prev => prev.map(r => r.id === routeToCancel.id ? {
                    ...r,
                    status: ROUTE_STATUSES.CANCELLED,
                } : r));

                if (refundedTickets > 0) {
                    updateStats(-refundedTickets, -refundAmount, refundedTickets);
                    addEvent(`Сервер (Сбой): Рейс ${routeToCancel.time} ${routeToCancel.destination} ОТМЕНЕН! Возврат: ${refundAmount} ₽ (${refundedTickets} билетов)`, 'error');
                } else {
                    addEvent(`Сервер (Сбой): Рейс ${routeToCancel.time} ${routeToCancel.destination} ОТМЕНЕН пустой автобус.`, 'system');
                }
            }

            // --- КРИТИЧЕСКИЙ СБОЙ СЕТИ (2% шанс для тестирования) ---
            if (Math.random() < 0.00002) {
                setIsNetworkDown(true);
                addEvent('КРИТИЧЕСКАЯ ОШИБКА: ГЛОБАЛЬНЫЙ СБОЙ СЕТИ! Все операции приостановлены.', 'error');
                return;
            }

            const allNodes = [
                ...cashdesksRef.current.map(cd => ({ ...cd })),
                ...terminalsRef.current.map(tm => ({ ...tm })),
            ];

            const activeNodes = allNodes.filter(n => n.status === STATUSES.ONLINE && !n.processing);
            if (activeNodes.length === 0) return;

            // Случайно выбираем 1-3 активных узла для события
            const count = Math.min(Math.floor(Math.random() * 3) + 1, activeNodes.length);
            const selected = [...activeNodes].sort(() => Math.random() - 0.5).slice(0, count);

            selected.forEach(node => {
                const rand = Math.random();

                // 1.5% — случайный сбой терминала (редкие поломки)
                if (node.type === 'terminal' && rand < 0.015) {
                    const faults = [
                        { text: 'Ошибка принтера (Аппаратная)', status: STATUSES.ERROR_HW },
                        { text: 'Ошибка считывателя карт (Аппаратная)', status: STATUSES.ERROR_HW },
                        { text: 'Нет бумаги — принтер заблокирован', status: STATUSES.NO_PAPER },
                        { text: 'Сбой ПО — требуется перезагрузка', status: STATUSES.ERROR_SW },
                        { text: 'Внутренняя ошибка базы данных', status: STATUSES.ERROR_SW }
                    ];
                    const fault = faults[Math.floor(Math.random() * faults.length)];
                    setTerminals(prev => prev.map(t => t.id === node.id ? { ...t, status: fault.status } : t));
                    addEvent(`${node.name}: ${fault.text}`, 'error');
                    return;
                }

                // Используем только оставшиеся активные рейсы для покупок/возвратов
                const currentActiveRoutes = routesRef.current.filter(r => r.status === ROUTE_STATUSES.ACTIVE);
                if (currentActiveRoutes.length === 0) return;

                // 10% — возврат билета
                if (rand < 0.15 && node.tickets > 0) {
                    const routesWithSold = currentActiveRoutes.filter(r => r.seats.some(s => s !== null));
                    if (routesWithSold.length === 0) return;

                    const randomRoute = routesWithSold[Math.floor(Math.random() * routesWithSold.length)];
                    const soldIndices = randomRoute.seats.map((s, i) => s !== null ? i : -1).filter(i => i !== -1);
                    const seatToReturnIndex = soldIndices[Math.floor(Math.random() * soldIndices.length)];
                    const seatData = randomRoute.seats[seatToReturnIndex];

                    const price = seatData.price || TICKET_PRICES[Math.floor(Math.random() * TICKET_PRICES.length)];
                    const passengerName = seatData.passenger || 'Неизвестно';

                    setRoutes(prev => prev.map(r => r.id === randomRoute.id ? {
                        ...r,
                        seats: r.seats.map((s, i) => i === seatToReturnIndex ? null : s)
                    } : r));

                    const setter = node.type === 'cashdesk' ? setCashdesks : setTerminals;
                    setter(prev => prev.map(n => n.id === node.id ? { ...n, revenue: n.revenue - price, returns: n.returns + 1 } : n));
                    updateStats(-1, -price, 1);
                    addEvent(`${node.name}: Возврат билета (рейс ${randomRoute.destination}, место ${seatToReturnIndex + 1}, Пассажир: ${passengerName}) на сумму ${price} ₽`, 'return');
                    setChartData(prev => {
                        const next = [...prev];
                        next[next.length - 1] = { ...next[next.length - 1], returns: (next[next.length - 1].returns || 0) + 1 };
                        return next;
                    });
                    return;
                }

                // Иначе — продажа билета на случайный рейс со свободными местами
                const routesWithFree = currentActiveRoutes.filter(r => r.seats.some(s => s === null));
                if (routesWithFree.length === 0) return;

                const randomRoute = routesWithFree[Math.floor(Math.random() * routesWithFree.length)];
                const freeIndices = randomRoute.seats.map((s, i) => s === null ? i : -1).filter(i => i !== -1);
                const seatToBuyIndex = freeIndices[Math.floor(Math.random() * freeIndices.length)];

                const price = TICKET_PRICES[Math.floor(Math.random() * TICKET_PRICES.length)];
                const passenger = generatePassenger();
                const paymentMethod = PAYMENT_METHODS[Math.floor(Math.random() * PAYMENT_METHODS.length)];
                const ticketId = generateTicketId();
                const purchaseTime = new Date().toISOString();

                setRoutes(prev => prev.map(r => r.id === randomRoute.id ? {
                    ...r,
                    seats: r.seats.map((s, i) => i === seatToBuyIndex ? {
                        id: ticketId,
                        price,
                        node: node.name,
                        passenger,
                        paymentMethod,
                        purchaseTime
                    } : s)
                } : r));

                const setter = node.type === 'cashdesk' ? setCashdesks : setTerminals;
                setter(prev => prev.map(n => n.id === node.id ? { ...n, tickets: n.tickets + 1, revenue: n.revenue + price } : n));
                updateStats(1, price, 0);
                addEvent(`${node.name}: Продан билет (рейс ${randomRoute.destination}, место ${seatToBuyIndex + 1}, Пассажир: ${passenger}) на сумму ${price} ₽`, 'sale');
                setChartData(prev => {
                    const next = [...prev];
                    next[next.length - 1] = { ...next[next.length - 1], sales: (next[next.length - 1].sales || 0) + 1 };
                    return next;
                });
            });
        };

        // Интервал 1–2 сек для живого ощущения
        const interval = setInterval(tick, 1500);
        return () => clearInterval(interval);
    }, [addEvent, updateStats]);

    // ─── Команды управления ────────────────────────────────────────────────────

    // Отменить рейс вручную диспетчером
    const cancelRoute = useCallback((routeId) => {
        const route = routesRef.current.find(r => r.id === routeId);
        if (!route || route.status !== ROUTE_STATUSES.ACTIVE) return;

        let refundAmount = 0;
        let refundedTickets = 0;

        route.seats.forEach(seat => {
            if (seat !== null) {
                refundAmount += seat.price;
                refundedTickets += 1;
            }
        });

        setRoutes(prev => prev.map(r => r.id === routeId ? {
            ...r,
            status: ROUTE_STATUSES.CANCELLED,
            // очищаем места
            seats: Array(r.type.capacity).fill(null)
        } : r));

        if (refundedTickets > 0) {
            updateStats(-refundedTickets, -refundAmount, refundedTickets);
            addEvent(`Диспетчер отменил рейс ${route.time} ${route.destination}. Оформлен возврат ${refundAmount} ₽ (${refundedTickets} билетов)`, 'error');
        } else {
            addEvent(`Диспетчер отменил рейс ${route.time} ${route.destination}. Билетов продано не было.`, 'system');
        }
    }, [addEvent, updateStats]);

    // Отменить конкретный билет вручную диспетчером
    const cancelUserTicket = useCallback((routeId, seatIndex) => {
        const route = routesRef.current.find(r => r.id === routeId);
        if (!route || route.status !== ROUTE_STATUSES.ACTIVE) return;

        const seat = route.seats[seatIndex];
        if (!seat) return;

        const price = seat.price;
        const passengerName = seat.passenger;

        setRoutes(prev => prev.map(r => r.id === routeId ? {
            ...r,
            seats: r.seats.map((s, i) => i === seatIndex ? null : s)
        } : r));

        updateStats(-1, -price, 1);
        addEvent(`Диспетчер: Оформлен возврат билета (${passengerName}, рейс ${route.destination}, место ${seatIndex + 1}) на сумму ${price} ₽ ✓`, 'return');
    }, [addEvent, updateStats]);

    // Перезагрузка терминала (с задержкой 2–4 сек)
    const rebootTerminal = useCallback((terminalId) => {
        const terminal = terminalsRef.current.find(t => t.id === terminalId);
        if (!terminal || terminal.processing) return;

        setTerminals(prev => prev.map(t => t.id === terminalId ? { ...t, processing: true } : t));
        addEvent(`Сервер: Команда «Перезагрузить» → ${terminal.name}. Ожидание ответа...`, 'command');

        const delay = 2000 + Math.random() * 2000;
        setTimeout(() => {
            setTerminals(prev => prev.map(t => t.id === terminalId ? { ...t, status: STATUSES.ONLINE, processing: false } : t));
            addEvent(`${terminal.name}: Перезагрузка выполнена. Статус: Онлайн ✓`, 'system');
        }, delay);
    }, [addEvent]);

    // Перезагрузка всей сети
    const rebootNetwork = useCallback(() => {
        setIsNetworkDown(false);
        setIsGlobalRebooting(true);
        addEvent('Диспетчер: Инициализация перезагрузки сети...', 'command');

        // Все узлы уходят в перезагрузку
        setCashdesks(prev => prev.map(n => ({ ...n, status: STATUSES.REBOOTING })));
        setTerminals(prev => prev.map(n => ({ ...n, status: STATUSES.REBOOTING })));

        setTimeout(() => {
            setCashdesks(prev => prev.map(n => ({ ...n, status: STATUSES.ONLINE })));
            setTerminals(prev => prev.map(n => ({ ...n, status: STATUSES.ONLINE })));
            setIsGlobalRebooting(false);
            addEvent('Сервер: Сеть восстановлена. Все узлы онлайн ✓', 'system');
        }, 5000);
    }, [addEvent]);

    // Отправить техника к терминалу
    const sendTechnician = useCallback((terminalId) => {
        const terminal = terminalsRef.current.find(t => t.id === terminalId);
        if (!terminal || terminal.processing) return;

        setTerminals(prev => prev.map(t => t.id === terminalId ? { ...t, processing: true } : t));
        addEvent(`Сервер: Команда «Отправить техника» → ${terminal.name}`, 'command');

        const delay = 3000 + Math.random() * 3000;
        setTimeout(() => {
            setTerminals(prev => prev.map(t => t.id === terminalId ? { ...t, status: STATUSES.ONLINE, processing: false } : t));
            addEvent(`${terminal.name}: Техник устранил неисправность. Статус: Онлайн ✓`, 'system');
        }, delay);
    }, [addEvent]);

    // Открыть / закрыть кассу
    const toggleCashdesk = useCallback((cashdeskId) => {
        const cashdesk = cashdesksRef.current.find(c => c.id === cashdeskId);
        if (!cashdesk || cashdesk.processing) return;

        const isOnline = cashdesk.status === STATUSES.ONLINE;
        setCashdesks(prev => prev.map(c => c.id === cashdeskId ? { ...c, processing: true } : c));
        addEvent(`Сервер: Команда «${isOnline ? 'Закрыть' : 'Открыть'}» → ${cashdesk.name}`, 'command');

        const delay = 1500 + Math.random() * 1000;
        setTimeout(() => {
            const newStatus = isOnline ? STATUSES.OFFLINE : STATUSES.ONLINE;
            setCashdesks(prev => prev.map(c => c.id === cashdeskId ? { ...c, status: newStatus, processing: false } : c));
            addEvent(`${cashdesk.name}: ${isOnline ? 'Закрыта' : 'Открыта'} ✓`, 'system');
        }, delay);
    }, [addEvent]);

    return {
        cashdesks,
        terminals,
        routes,
        setRoutes,
        eventLog,
        chartData,
        totalStats,
        isNetworkDown,
        isGlobalRebooting,
        commands: { cancelRoute, cancelUserTicket, rebootTerminal, sendTechnician, toggleCashdesk, rebootNetwork },
        STATUS_LABELS,
        STATUSES,
        ROUTE_STATUSES,
        BUS_TYPES,
    };
}
