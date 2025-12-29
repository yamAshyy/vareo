const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    // Agora usando invoke para suportar o "await"
    chamarImpressao: () => ipcRenderer.invoke('imprimir-pedido-silencioso'),
    
    setFullscreen: (value) => ipcRenderer.send('set-fullscreen', value),
    getPrinters: () => ipcRenderer.invoke('get-printers'),
    on: (channel, func) => ipcRenderer.on(channel, (event, ...args) => func(...args)),
    removeListener: (channel) => ipcRenderer.removeAllListeners(channel),

    checkForUpdates: () => ipcRenderer.send('check-for-updates'),
  onUpdateStatus: (callback) => ipcRenderer.on('app_update', (event, value) => callback(value)),
  removeUpdateListener: () => ipcRenderer.removeAllListeners('app_update')
});