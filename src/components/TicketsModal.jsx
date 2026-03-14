import { useState } from 'react';
import { X, Ticket, Search, User, CreditCard, Ban, AlertTriangle } from 'lucide-react';

export default function TicketsModal({ routes, ROUTE_STATUSES, onClose, onCancelTicket }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [confirmDialog, setConfirmDialog] = useState(null);

    // Собираем все проданные билеты со всех активных и отправленных рейсов
    const allTickets = routes.flatMap(route => 
        route.seats
            .map((seat, index) => ({ seat, index }))
            .filter(({ seat }) => seat !== null)
            .map(({ seat, index }) => ({
                ...seat,
                seatIndex: index,
                routeId: route.id,
                destination: route.destination,
                time: route.time,
                routeStatus: route.status
            }))
    );

    // Сортируем билеты по времени покупки (сначала новые)
    allTickets.sort((a, b) => new Date(b.purchaseTime) - new Date(a.purchaseTime));

    // Фильтрация по поиску
    const filteredTickets = allTickets.filter(ticket => 
        ticket.passenger?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.destination?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.id?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 lg:p-6 pb-20 sm:pb-4">
            <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={onClose} />
            
            <div className="relative w-full max-w-5xl bg-white rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/50 rounded-t-2xl">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-600">
                            <Ticket className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">Проданные билеты</h2>
                            <p className="text-sm text-gray-500">
                                Всего билетов: {allTickets.length} | На сумму: {allTickets.reduce((acc, t) => acc + t.price, 0).toLocaleString('ru-RU')} ₽
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-white rounded-xl transition-all"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Search Bar */}
                <div className="p-4 border-b border-gray-100 bg-white">
                    <div className="relative max-w-md">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Поиск по пассажиру, рейсу или ID билета..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-xl text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                        />
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-0">
                    {filteredTickets.length > 0 ? (
                        <div className="min-w-full inline-block align-middle">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50 sticky top-0 z-10 shadow-sm">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            ID / Пассажир
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Рейс
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Место
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Оплата
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Сумма
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Действия
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-100">
                                    {filteredTickets.map((ticket, idx) => {
                                        const isDeparted = ticket.routeStatus === ROUTE_STATUSES.DEPARTED;
                                        
                                        return (
                                            <tr key={`${ticket.routeId}-${ticket.seatIndex}-${idx}`} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <div className="flex-shrink-0 h-10 w-10 bg-gray-100 rounded-full flex items-center justify-center">
                                                            <User className="h-5 w-5 text-gray-500" />
                                                        </div>
                                                        <div className="ml-4">
                                                            <div className="text-sm font-medium text-gray-900">{ticket.passenger}</div>
                                                            <div className="text-xs text-gray-500 font-mono">{ticket.id || 'Нет ID'}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900 font-medium">{ticket.destination}</div>
                                                    <div className="text-sm text-gray-500">{ticket.time}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-md bg-blue-100 text-blue-800">
                                                        Место {ticket.seatIndex + 1}
                                                    </span>
                                                    <div className="text-xs text-gray-500 mt-1">
                                                        Продан: {ticket.node}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center text-sm text-gray-500">
                                                        <CreditCard className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                                                        {ticket.paymentMethod}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    {ticket.price.toLocaleString('ru-RU')} ₽
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    {isDeparted ? (
                                                        <span className="text-xs text-gray-400">Рейс отправлен</span>
                                                    ) : (
                                                        <button
                                                            onClick={() => {
                                                                setConfirmDialog({
                                                                    ticket,
                                                                    routeId: ticket.routeId,
                                                                    seatIndex: ticket.seatIndex
                                                                });
                                                            }}
                                                            className="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors inline-flex items-center gap-1.5"
                                                        >
                                                            <Ban className="w-3.5 h-3.5" />
                                                            Возврат
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-16 px-4">
                            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                                <Ticket className="w-8 h-8 text-gray-300" />
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 mb-1">Билеты не найдены</h3>
                            <p className="text-gray-500 text-sm text-center max-w-sm">
                                {searchTerm ? `По запросу «${searchTerm}» ничего не найдено.` : 'Пока нет проданных билетов. Они появятся здесь, когда кассы или терминалы совершат продажи.'}
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Custom Confirmation Dialog */}
            {confirmDialog && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setConfirmDialog(null)} />
                    <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md p-6 animate-in fade-in zoom-in duration-200">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                                <AlertTriangle className="w-6 h-6 text-red-600" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">Подтверждение возврата</h3>
                                <p className="text-sm text-gray-500 mt-1">
                                    Отменить билет пассажира <span className="font-semibold text-gray-900">{confirmDialog.ticket.passenger}</span> на рейс {confirmDialog.ticket.time} {confirmDialog.ticket.destination}?
                                </p>
                            </div>
                        </div>
                        
                        <div className="bg-gray-50 rounded-lg p-4 mb-6 border border-gray-100">
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-500">Сумма к возврату:</span>
                                <span className="font-bold text-gray-900 text-lg">{confirmDialog.ticket.price.toLocaleString('ru-RU')} ₽</span>
                            </div>
                        </div>

                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => setConfirmDialog(null)}
                                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 transition-colors"
                            >
                                Отмена
                            </button>
                            <button
                                onClick={() => {
                                    onCancelTicket(confirmDialog.routeId, confirmDialog.seatIndex);
                                    setConfirmDialog(null);
                                }}
                                className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-red-600 hover:bg-red-700 transition-colors flex items-center gap-2 shadow-sm shadow-red-200"
                            >
                                <Ban className="w-4 h-4" />
                                Оформить возврат
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
