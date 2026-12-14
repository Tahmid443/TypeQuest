import { app } from 'electron'
import { promises as fs } from 'fs'
import { join } from 'path'

const SCHEMA_VERSION = 1

export type StorageFile = 'progress' | 'settings' | 'history'

const DEFAULTS: Record<StorageFile, unknown> = {
    progress: {
        _version: SCHEMA_VERSION,
        xp: 0,
        gems: 0,
        level: 1,
        streak: 0,
        lastPracticeDate: null,
        completedLessons: [] as string[],
        completedPhases: [] as string[],
        lessonRecords: {} as Record<string, {
            bestAccuracy: number
            bestWpm: number
            completedAt: number
            attempts: number
        }>,
        achievements: [] as string[],
        personalRecords: { wpm: 0, accuracy: 0 },
        gemTransactions: [] as Array<{
            id: string
            amount: number
            reason: string
            timestamp: number
        }>
    },
    settings: {
        _version: SCHEMA_VERSION,
        theme: 'dark',
        accentColor: '#8B5CF6',
        soundEnabled: true,
        keypressSound: true,
        errorSound: true,
        showVirtualKeyboard: true,
        dailyGoalMinutes: 15,
        difficulty: 'normal'
    },
    history: {
        _version: SCHEMA_VERSION,
        sessions: []
    }
}

function getDataDir(): string {
    return app.getPath('userData')
}

function getFilePath(file: StorageFile): string {
    return join(getDataDir(), `${file}.json`)
}

async function ensureDir(): Promise<void> {
    await fs.mkdir(getDataDir(), { recursive: true })
}

/**
 * Atomic write: write to temp file first, then rename.
 * Prevents a crash mid-write from leaving a half-written JSON file.
 */
async function atomicWrite(filePath: string, data: unknown): Promise<void> {
    const tmpPath = `${filePath}.tmp`
    const content = JSON.stringify(data, null, 2)
    await fs.writeFile(tmpPath, content, 'utf-8')
    await fs.rename(tmpPath, filePath)
}

/**
 * Read a storage file. If missing, return defaults.
 * If corrupted (parse error), back up the bad file and return defaults.
 */
export async function readStorage<T = unknown>(file: StorageFile): Promise<T> {
    await ensureDir()
    const filePath = getFilePath(file)

    try {
        const raw = await fs.readFile(filePath, 'utf-8')
        const parsed = JSON.parse(raw) as T & { _version?: number }

        // Future migration hook: if parsed._version < SCHEMA_VERSION, migrate here
        return parsed
    } catch (err: unknown) {
        const error = err as NodeJS.ErrnoException

        if (error.code === 'ENOENT') {
            // First launch: write defaults to disk
            const defaults = DEFAULTS[file]
            await atomicWrite(filePath, defaults)
            return defaults as T
        }

        // Corrupted file: back it up, then reset
        const backupPath = `${filePath}.corrupt-${Date.now()}`
        try {
            await fs.rename(filePath, backupPath)
        } catch {
            // If backup rename fails, still proceed with defaults
        }
        const defaults = DEFAULTS[file]
        await atomicWrite(filePath, defaults)
        return defaults as T
    }
}

export async function writeStorage(file: StorageFile, data: unknown): Promise<void> {
    await ensureDir()
    const filePath = getFilePath(file)
    await atomicWrite(filePath, data)
}