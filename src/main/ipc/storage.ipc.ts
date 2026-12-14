import { ipcMain } from 'electron'
import { readStorage, writeStorage, type StorageFile } from '../services/storage.service'

const VALID_FILES: StorageFile[] = ['progress', 'settings', 'history']

function isValidFile(file: unknown): file is StorageFile {
    return typeof file === 'string' && VALID_FILES.includes(file as StorageFile)
}

export function registerStorageIpc(): void {
    ipcMain.handle('storage:read', async (_event, file: unknown) => {
        if (!isValidFile(file)) {
            throw new Error(`Invalid storage file: ${String(file)}`)
        }
        return readStorage(file)
    })

    ipcMain.handle('storage:write', async (_event, file: unknown, data: unknown) => {
        if (!isValidFile(file)) {
            throw new Error(`Invalid storage file: ${String(file)}`)
        }
        if (data === null || typeof data !== 'object') {
            throw new Error('Storage data must be an object')
        }
        await writeStorage(file, data)
        return { success: true }
    })
}