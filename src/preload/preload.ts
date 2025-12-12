import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  openFileDialog: () => ipcRenderer.invoke('dialog:openFile'),
  saveFileDialog: () => ipcRenderer.invoke('dialog:saveFile'),
  alignImages: (params: any) => ipcRenderer.invoke('image:align', params),
  saveImage: (sourcePath: string, destinationPath: string) => ipcRenderer.invoke('image:save', sourcePath, destinationPath),
});
