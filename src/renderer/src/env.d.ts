/// <reference types="vite/client" />
export interface TypeQuestAPI {
    storage: {
        read: (file: 'progress' | 'settings' | 'history') => Promise<unknown>
        write: (file: 'progress' | 'settings' | 'history', data: unknown) => Promise<{ success: boolean }>
    }
}

declare global {
    interface Window {
        typequest: TypeQuestAPI
    }
}