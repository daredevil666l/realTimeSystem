import { X, UserRound, ArrowLeft } from 'lucide-react';

export default function BusLayoutModal({ route, onClose, onBack }) {
    if (!route) return null;

    const isLarge = route.type.id === 'large';
    const totalSeats = route.type.capacity;
    // For small: 20 seats -> 5 rows of 4
    // For large: 40 seats -> 10 rows of 4
    const rows = totalSeats / 4; 

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 lg:p-6 pb-20 sm:pb-4">
            <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={onClose} />
            
            <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/50 rounded-t-2xl">
                    <div className="flex items-center gap-3">
                        <button 
                            onClick={onBack}
                            className="p-2 bg-white border border-gray-200 rounded-lg text-gray-500 hover:text-gray-900 shadow-sm transition-all flex items-center justify-center"
                            title="Назад к списку рейсов"
                        >
                            <ArrowLeft className="w-4 h-4" />
                        </button>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">
                                Рейс {route.destination} ({route.time})
                            </h2>
                            <p className="text-sm text-gray-500">
                                Схема автобуса • {route.type.name}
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

                {/* Content */}
                <div className="p-6 overflow-y-auto flex-1 flex flex-col items-center">

                    {/* Bus Container */}
                    <div className="w-full max-w-sm bg-gray-100 rounded-[3rem] p-6 border-4 border-gray-200 shadow-inner relative">
                        {/* Водитель */}
                        <div className="flex justify-start mb-8 border-b-2 border-dashed border-gray-300 pb-6 w-full px-2">
                            <div className="w-12 h-12 bg-gray-300 rounded-xl flex items-center justify-center text-gray-500 shadow-sm border border-gray-400">
                                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="12" cy="12" r="10"/>
                                    <circle cx="12" cy="12" r="4"/>
                                    <path d="M12 2v20M2 12h20"/>
                                </svg>
                            </div>
                        </div>

                        {/* Места */}
                        <div className="flex flex-col gap-4">
                            {Array.from({ length: rows }).map((_, rowIndex) => (
                                <div key={rowIndex} className="flex justify-between items-center w-full relative">
                                    {/* Левый ряд */}
                                    <div className="flex gap-2">
                                        {[0, 1].map(colIndex => {
                                            const seatIndex = rowIndex * 4 + colIndex;
                                            const seatData = route.seats[seatIndex];
                                            const isOccupied = seatData !== null;
                                            
                                            return (
                                                <div 
                                                    key={seatIndex} 
                                                    className={`w-10 h-10 rounded text-xs flex items-center justify-center font-bold shadow-sm border
                                                        ${isOccupied 
                                                            ? 'bg-red-100 border-red-200 text-red-700' 
                                                            : 'bg-white border-gray-300 text-gray-400'
                                                        } transition-colors
                                                    `}
                                                    title={isOccupied ? `Куплено (Касса: ${seatData.node}, Цена: ${seatData.price} ₽)` : 'Свободно'}
                                                >
                                                    {isOccupied ? <UserRound className="w-4 h-4 opacity-50" /> : seatIndex + 1}
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Проход */}
                                    <div className="w-8 border-r border-dashed border-gray-300 h-full absolute left-1/2 -ml-4" />

                                    {/* Правый ряд */}
                                    <div className="flex gap-2">
                                        {[2, 3].map(colIndex => {
                                            const seatIndex = rowIndex * 4 + colIndex;
                                            const seatData = route.seats[seatIndex];
                                            const isOccupied = seatData !== null;
                                            
                                            return (
                                                <div 
                                                    key={seatIndex} 
                                                    className={`w-10 h-10 rounded text-xs flex items-center justify-center font-bold shadow-sm border
                                                        ${isOccupied 
                                                            ? 'bg-red-100 border-red-200 text-red-700' 
                                                            : 'bg-white border-gray-300 text-gray-400'
                                                        } transition-colors
                                                    `}
                                                    title={isOccupied ? `Куплено (Касса: ${seatData.node}, Цена: ${seatData.price} ₽)` : 'Свободно'}
                                                >
                                                    {isOccupied ? <UserRound className="w-4 h-4 opacity-50" /> : seatIndex + 1}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Легенда */}
                    <div className="mt-8 flex gap-6 text-sm text-gray-600 bg-gray-50 px-6 py-3 rounded-xl border border-gray-100">
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-white border border-gray-300 rounded shadow-sm" />
                            <span>Свободно</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-red-100 border border-red-200 rounded shadow-sm flex items-center justify-center">
                                <UserRound className="w-2.5 h-2.5 text-red-500 opacity-50" />
                            </div>
                            <span>Занято</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
