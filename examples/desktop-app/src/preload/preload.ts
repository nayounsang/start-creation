import { contextBridge, ipcRenderer } from 'electron';
import { ipcChannels } from '../shared/contracts/ipc.js';

const desktopApi = {
  getAppVersion: (): Promise<string> =>
    ipcRenderer.invoke(ipcChannels.appVersion),
  openExternal: (url: string): Promise<boolean> =>
    ipcRenderer.invoke(ipcChannels.openExternal, url),
};

contextBridge.exposeInMainWorld('desktop', desktopApi);
