import { X, Bus, MapPin, Clock, AlertTriangle, CheckCircle, Ban } from 'lucide-react';

export default function RoutesModal({ routes, ROUTE_STATUSES, onClose, onSelectRoute, onCancelRoute }) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 lg:p-6 pb-20 sm:pb-4">
            <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={onClose} />
            
            <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/50 rounded-t-2xl">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
                            <Bus className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">Все рейсы</h2>
                            <p className="text-sm text-gray-500">Доступные направления и статус мест</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-white rounded-xl transition-all"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {routes.map((route) => {
                            const isCancelled = route.status === ROUTE_STATUSES.CANCELLED;
                            const isDeparted = route.status === ROUTE_STATUSES.DEPARTED;
                            const occupiedSeats = route.seats.filter(s => s !== null).length;
                            const totalSeats = route.type.capacity;

                            return (
                                <div 
                                    key={route.id}
                                    className={`relative p-5 rounded-xl border ${
                                        isCancelled 
                                        ? 'bg-red-50/50 border-red-100 shadow-sm' 
                                        : isDeparted
                                            ? 'bg-gray-100 border-gray-200 shadow-sm opacity-80'
                                            : 'bg-white border-gray-100 shadow-sm hover:shadow-md hover:border-blue-200'
                                    } transition-all duration-200 group flex flex-col`}
                                >
                                    {isCancelled && (
                                        <div className="absolute -top-3 -right-3 px-3 py-1 bg-red-500 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1 animate-pulse">
                                            <AlertTriangle className="w-3.5 h-3.5" />
                                            ОТМЕНЁН
                                        </div>
                                    )}
                                    {isDeparted && (
                                        <div className="absolute -top-3 -right-3 px-3 py-1 bg-gray-500 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1">
                                            <CheckCircle className="w-3.5 h-3.5" />
                                            ОТПРАВЛЕН
                                        </div>
                                    )}

                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className={`text-lg font-bold flex items-center gap-2 ${
                                                isCancelled ? 'text-red-900' : isDeparted ? 'text-gray-600' : 'text-gray-900'
                                            }`}>
                                                <MapPin className={`w-4 h-4 ${isDeparted ? 'text-gray-400' : 'text-blue-500'}`} />
                                                {route.destination}
                                            </h3>
                                            <p className="text-sm text-gray-500 flex items-center gap-1.5 mt-1">
                                                <Clock className="w-3.5 h-3.5" />
                                                {route.time}
                                            </p>
                                        </div>
                                        <div className="flex flex-col items-end gap-2">
                                            <span className="text-xs font-medium px-2.5 py-1 bg-gray-100 text-gray-600 rounded-md">
                                                {route.type.name}
                                            </span>
                                            {route.status === ROUTE_STATUSES.ACTIVE && onCancelRoute && (
                                                <button
                                                    onClick={() => {
                                                        if (window.confirm(`Вы уверены, что хотите отменить рейс ${route.time} ${route.destination}? Все билеты будут возвращены.`)) {
                                                            onCancelRoute(route.id);
                                                        }
                                                    }}
                                                    className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-2.5 py-1 rounded-md transition-colors"
                                                    title="Отменить рейс и вернуть средства"
                                                >
                                                    <Ban className="w-3 h-3" />
                                                    Отменить
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <div className="mt-auto">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="text-sm text-gray-500">Заполненность</span>
                                            <span className={`text-sm font-medium ${isCancelled ? 'text-red-500' : isDeparted ? 'text-gray-500' : 'text-gray-900'}`}>
                                                {isCancelled ? '0' : occupiedSeats} / {totalSeats}
                                            </span>
                                        </div>
                                        
                                        {!isCancelled && (
                                            <div className="w-full bg-gray-100 rounded-full h-2 mb-4 overflow-hidden">
                                                <div 
                                                    className={`${isDeparted ? 'bg-gray-400' : 'bg-blue-500'} h-2 rounded-full transition-all duration-500 ease-out`}
                                                    style={{ width: `${(occupiedSeats / totalSeats) * 100}%` }}
                                                />
                                            </div>
                                        )}

                                        <button
                                            onClick={() => onSelectRoute(route)}
                                            className={`w-full py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                                                isCancelled
                                                ? 'bg-white border border-red-200 text-red-600 hover:bg-red-50'
                                                : isDeparted
                                                    ? 'bg-gray-50 border border-gray-200 text-gray-500 hover:bg-gray-100'
                                                    : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                                            }`}
                                        >
                                            <Bus className="w-4 h-4" />
                                            Схема салона
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
