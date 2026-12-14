import { describe, it, expect, vi, beforeEach } from 'vitest'
import { promises as fs } from 'fs'
import { join } from 'path'
import { tmpdir } from 'os'

// Mock electron's app.getPath before importing the service
const testDir = join(tmpdir(), `typequest-test-${Date.now()}`)

vi.mock('electron', () => ({
  app: {
    getPath: () => testDir
  }
}))

import { readStorage, writeStorage } from '../src/main/services/storage.service'

describe('storage.service', () => {
  beforeEach(async () => {
    await fs.rm(testDir, { recursive: true, force: true })
  })

  it('creates default file on first read', async () => {
    const data = await readStorage('progress') as Record<string, unknown>
    expect(data._version).toBe(1)
    expect(data.xp).toBe(0)
  })

  it('writes and reads back data', async () => {
    await writeStorage('settings', { _version: 1, theme: 'light' })
    const data = await readStorage('settings') as Record<string, unknown>
    expect(data.theme).toBe('light')
  })

  it('recovers from corrupted JSON by backing up and resetting', async () => {
    // Write invalid JSON directly
    await fs.mkdir(testDir, { recursive: true })
    await fs.writeFile(join(testDir, 'progress.json'), '{ invalid json', 'utf-8')

    const data = await readStorage('progress') as Record<string, unknown>
    // Should return defaults, not throw
    expect(data.xp).toBe(0)

    // Corrupt backup file should exist
    const files = await fs.readdir(testDir)
    const corruptFiles = files.filter(f => f.includes('.corrupt-'))
    expect(corruptFiles.length).toBe(1)
  })
})