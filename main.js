const { app, BrowserWindow, ipcMain, shell, Menu } = require('electron');
const path = require('path');

Menu.setApplicationMenu(null); // никакой верхней панели

const windowed = process.argv.includes('--windowed');
let win;

function createMain() {
  win = new BrowserWindow({
    fullscreen: !windowed,
    width: 1280,
    height: 800,
    frame: false,
    autoHideMenuBar: true,
    backgroundColor: '#111111',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  // Выход из лаунчера: Ctrl+Shift+Q (или Alt+F4)
  win.webContents.on('before-input-event', (e, i) => {
    if (i.type === 'keyDown' && i.control && i.shift && i.key.toLowerCase() === 'q') app.quit();
  });
}

// Сайты открываются в своём окне внутри TabTop
ipcMain.handle('open-url', (_e, url) => {
  let u;
  try { u = new URL(url); } catch { return false; }
  if (!/^https?:$/.test(u.protocol)) return false;
  const w = new BrowserWindow({
    width: 1100, height: 760, autoHideMenuBar: true,
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false }
  });
  w.setMenu(null);
  w.loadURL(u.href);
  return true;
});

// Программы Windows: путь вида C:\Program Files\App\app.exe
ipcMain.handle('open-path', async (_e, p) => {
  if (typeof p !== 'string' || !/^([a-zA-Z]:\\|\\\\)/.test(p)) return 'bad path';
  return shell.openPath(p); // '' = успех, иначе текст ошибки
});

app.whenReady().then(createMain);
app.on('window-all-closed', () => app.quit());
