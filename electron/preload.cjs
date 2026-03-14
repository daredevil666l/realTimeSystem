// Preload-скрипт — безопасный мост между Electron и React
// В нашем случае оставляем минимальным, т.к. не нужен прямой доступ к Node.js из рендерера
const { contextBridge } = require('electron');

// При необходимости можно экспортировать API:
// contextBridge.exposeInMainWorld('electronAPI', { ... });
