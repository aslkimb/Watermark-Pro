import { contextBridge } from 'electron';

contextBridge.exposeInMainWorld('environment', {
  platform: process.platform,
  versions: process.versions,
});
