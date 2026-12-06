const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('tabtop', {
  openUrl: (u) => ipcRenderer.invoke('open-url', u),
  openPath: (p) => ipcRenderer.invoke('open-path', p)
});
