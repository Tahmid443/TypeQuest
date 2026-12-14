import { contextBridge, ipcRenderer } from 'electron'

const api = {
  storage: {
    read: (file: 'progress' | 'settings' | 'history') =>
      ipcRenderer.invoke('storage:read', file),
    write: (file: 'progress' | 'settings' | 'history', data: unknown) =>
      ipcRenderer.invoke('storage:write', file, data)
  }
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('typequest', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore fallback when contextIsolation is disabled (should not happen)
  window.typequest = api
}