import { useState, useEffect } from 'react';
import { Server, Wifi } from 'lucide-react';

/**
 * Хедер — светлый, в стиле Notion: чистая белая панель с зелёным Spotify-акцентом.
 */
export default function Header() {
    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const interval = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(interval);
    }, []);

    const hh = String(time.getHours()).padStart(2, '0');
    const mm = String(time.getMinutes()).padStart(2, '0');
    const ss = String(time.getSeconds()).padStart(2, '0');
    const dateStr = time.toLocaleDateString('ru-RU', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    return (
        <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
            {/* Тонкая зелёная полоса сверху — Spotify */}
            <div className="h-0.5 bg-gradient-to-r from-transparent via-[#1DB954] to-transparent" />

            <div className="max-w-[1800px] mx-auto px-6 py-3 flex items-center justify-between gap-4">
                {/* Логотип */}
                <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-[#1DB954] shadow-sm">
                        <Server className="w-4 h-4 text-white" />
                    </div>
                    <div>
                        <div className="notion-heading">РВС — Система реального времени</div>
                        <div className="text-sm font-semibold text-gray-800">Управление продажей автобусных билетов</div>
                    </div>
                </div>

                {/* Центр — цифровые часы */}
                <div className="flex flex-col items-center select-none">
                    <div
                        className="font-mono font-bold tracking-widest"
                        style={{ fontSize: '2.6rem', letterSpacing: '0.08em', color: '#1a1a1a' }}
                    >
                        {hh}
                        <span className="text-gray-300 animate-pulse">:</span>
                        {mm}
                        <span className="text-gray-300 animate-pulse">:</span>
                        {ss}
                    </div>
                    <div className="text-xs text-gray-400 capitalize mt-0.5">{dateStr}</div>
                </div>

                {/* Правый блок — статус сервера */}
                <div className="flex flex-col items-end gap-1.5">
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1DB954]/10 border border-[#1DB954]/25">
                        <span className="animate-live-pulse w-2 h-2 rounded-full bg-[#1DB954] inline-block" />
                        <Wifi className="w-3.5 h-3.5 text-[#1DB954]" />
                        <span className="text-xs font-semibold text-[#158a3e] tracking-wider">LIVE SERVER</span>
                    </div>
                    <div className="text-[11px] text-gray-400 font-mono">192.168.1.1:8080</div>
                </div>
            </div>
        </header>
    );
}
