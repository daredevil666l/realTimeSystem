const { app, BrowserWindow, shell } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

// Определяем, находимся ли мы в режиме разработки
const isDev = process.env.NODE_ENV === 'development';

let mainWindow;
let viteProcess;

/**
 * Создаём главное окно приложения.
 */
function createWindow() {
    mainWindow = new BrowserWindow({
        // Размер окна — под полноэкранный дашборд
        width: 1440,
        height: 900,
        minWidth: 1100,
        minHeight: 700,
        // macOS — нативная рамка без стандартного заголовка (красивее)
        titleBarStyle: 'hiddenInset',
        // Иконка (будет использоваться при сборке)
        // icon: path.join(__dirname, '../public/icon.png'),
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.cjs'),
        },
        // Начинаем с тёмным фоном, чтобы не было белой вспышки
        backgroundColor: '#0a0e1a',
        // Показываем окно только когда готово
        show: false,
    });

    // Загружаем URL — dev-сервер в режиме разработки, иначе собранный build
    const startUrl = isDev
        ? 'http://localhost:5173'
        : `file://${path.join(__dirname, '../dist/index.html')}`;

    mainWindow.loadURL(startUrl);

    // Показываем окно сразу после того как страница готова (без белой вспышки)
    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
        // В dev-режиме можно открыть DevTools
        if (isDev) {
            // mainWindow.webContents.openDevTools();
        }
    });

    // Открываем внешние ссылки в браузере, а не в приложении
    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
        shell.openExternal(url);
        return { action: 'deny' };
    });

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

// Ждём готовности Electron
app.whenReady().then(() => {
    createWindow();

    // macOS: пересоздаём окно при клике на иконку в доке
    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

// Завершаем приложение при закрытии всех окон (Windows/Linux)
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});
