import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  sendNotification: (title: string, body: string) => {
    ipcRenderer.send('send-notification', { title, body });
  },
  onRefreshForecast: (callback: () => void) => {
    ipcRenderer.on('refresh-forecast', callback);
  },
});
