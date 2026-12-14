import { useEffect, useState, useCallback, useRef } from 'react'

interface SettingsData {
    theme: 'dark' | 'light'
    accentColor: string
    soundEnabled: boolean
    keypressSound: boolean
    errorSound: boolean
    showVirtualKeyboard: boolean
    dailyGoalMinutes: number
    difficulty: string
}

const DEFAULTS: SettingsData = {
    theme: 'dark',
    accentColor: '#8B5CF6',
    soundEnabled: true,
    keypressSound: true,
    errorSound: true,
    showVirtualKeyboard: true,
    dailyGoalMinutes: 15,
    difficulty: 'normal'
}

export default function Settings() {
    const [settings, setSettings] = useState<SettingsData>(DEFAULTS)
    const [loaded, setLoaded] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const load = useCallback(async () => {
        try {
            const raw = (await window.typequest.storage.read('settings')) as Partial<SettingsData>
            setSettings({
                theme: raw.theme === 'light' ? 'light' : 'dark',
                accentColor: typeof raw.accentColor === 'string' ? raw.accentColor : DEFAULTS.accentColor,
                soundEnabled: raw.soundEnabled ?? DEFAULTS.soundEnabled,
                keypressSound: raw.keypressSound ?? DEFAULTS.keypressSound,
                errorSound: raw.errorSound ?? DEFAULTS.errorSound,
                showVirtualKeyboard: raw.showVirtualKeyboard ?? DEFAULTS.showVirtualKeyboard,
                dailyGoalMinutes: typeof raw.dailyGoalMinutes === 'number' ? raw.dailyGoalMinutes : DEFAULTS.dailyGoalMinutes,
                difficulty: typeof raw.difficulty === 'string' ? raw.difficulty : DEFAULTS.difficulty
            })
        } catch (err) {
            console.error('settings load failed:', err)
            setError(err instanceof Error ? err.message : String(err))
        } finally {
            setLoaded(true)
        }
    }, [])

    useEffect(() => { load() }, [load])

    const update = useCallback(async (patch: Partial<SettingsData>) => {
        const next = { ...settings, ...patch }
        setSettings(next)
        try {
            const result = await window.typequest.storage.write('settings', next)
            console.log('[Settings] saved', patch, result)
            window.dispatchEvent(new Event('typequest:settings-updated'))
        } catch (err) {
            console.error('[Settings] save failed:', err)
            setError(err instanceof Error ? err.message : String(err))
        }
    }, [settings])

    const exportBackup = useCallback(async () => {
        try {
            const [progress, history, settingsData] = await Promise.all([
                window.typequest.storage.read('progress'),
                window.typequest.storage.read('history'),
                window.typequest.storage.read('settings')
            ])
            const blob = new Blob(
                [JSON.stringify({ progress, history, settings: settingsData, exportedAt: Date.now() }, null, 2)],
                { type: 'application/json' }
            )
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `typequest-backup-${new Date().toISOString().slice(0, 10)}.json`
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            URL.revokeObjectURL(url)
        } catch (err) {
            console.error('export failed:', err)
            alert('Export failed: ' + (err instanceof Error ? err.message : String(err)))
        }
    }, [])

    const importBackup = useCallback(async (file: File) => {
        try {
            const text = await file.text()
            const data = JSON.parse(text)
            if (!data.progress || !data.history || !data.settings) {
                alert('Invalid backup file.')
                return
            }
            if (!window.confirm('Importing this backup will overwrite current data. Continue?')) return
            await Promise.all([
                window.typequest.storage.write('progress', data.progress),
                window.typequest.storage.write('history', data.history),
                window.typequest.storage.write('settings', data.settings)
            ])
            window.dispatchEvent(new Event('typequest:progress-updated'))
            window.dispatchEvent(new Event('typequest:settings-updated'))
            alert('Backup imported.')
            load()
        } catch (err) {
            console.error('import failed:', err)
            alert('Import failed: ' + (err instanceof Error ? err.message : String(err)))
        }
    }, [load])

    const resetProgress = useCallback(async () => {
        if (!window.confirm('Erase all progress, lessons, achievements, and history? Settings preserved.')) return
        const defaults = {
            _version: 1,
            xp: 0, gems: 0, level: 1, streak: 0,
            lastPracticeDate: null,
            completedLessons: [], completedPhases: [], paidPhases: [],
            lessonRecords: {}, personalRecords: { wpm: 0, accuracy: 0 },
            achievements: [], gemTransactions: [], dailyChallengeRecords: []
        }
        await Promise.all([
            window.typequest.storage.write('progress', defaults),
            window.typequest.storage.write('history', { _version: 1, sessions: [] })
        ])
        window.dispatchEvent(new Event('typequest:progress-updated'))
        alert('Progress reset.')
    }, [])

    if (!loaded) return <div className="text-gray-400">Loading…</div>

    return (
        <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold mb-6">Settings</h2>

            {error && (
                <div className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
                    Error: {error}
                </div>
            )}

            <Section title="Appearance">
                <Row label="Theme">
                    <select
                        value={settings.theme}
                        disabled
                        className="bg-[#10141c] border border-[#202737] rounded-lg px-3 py-1.5 text-sm text-gray-500 cursor-not-allowed"
                    >
                        <option value="dark">Dark (only option for now)</option>
                    </select>
                </Row>
            </Section>

            <Section title="Typing">
                <Toggle label="Show virtual keyboard" checked={settings.showVirtualKeyboard}
                    onChange={v => update({ showVirtualKeyboard: v })} />
                {/* <Toggle label="Sound effects" checked={settings.soundEnabled}
                    onChange={v => update({ soundEnabled: v })} />
                <Toggle label="Keypress sound" checked={settings.keypressSound}
                    onChange={v => update({ keypressSound: v })} />
                <Toggle label="Error sound" checked={settings.errorSound}
                    onChange={v => update({ errorSound: v })} /> */}
            </Section>

            <Section title="Learning">
                <Row label="Daily typing goal (minutes)">
                    <input
                        type="number" min={1} max={120}
                        value={settings.dailyGoalMinutes}
                        onChange={e => update({ dailyGoalMinutes: Number(e.target.value) || 15 })}
                        className="w-20 bg-[#10141c] border border-[#202737] rounded-lg px-3 py-1.5 text-sm text-white"
                    />
                </Row>
            </Section>

            <Section title="Data management">
                <div className="flex flex-col gap-3">
                    <button onClick={exportBackup}
                        className="px-4 py-2 rounded-lg bg-[#202737] hover:bg-[#2a3345] text-sm text-left">
                        Export backup (.json)
                    </button>
                    <button onClick={() => fileInputRef.current?.click()}
                        className="px-4 py-2 rounded-lg bg-[#202737] hover:bg-[#2a3345] text-sm text-left">
                        Import backup
                    </button>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="application/json"
                        className="hidden"
                        onChange={e => {
                            const f = e.target.files?.[0]
                            if (f) importBackup(f)
                            e.target.value = ''
                        }}
                    />
                    <button onClick={resetProgress}
                        className="px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/40 text-red-400 hover:bg-red-500/20 text-sm text-left">
                        Reset progress
                    </button>
                </div>
            </Section>
        </div>
    )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className="mb-6">
            <h3 className="text-sm uppercase tracking-wide text-gray-500 mb-3">{title}</h3>
            <div className="rounded-xl border border-[#202737] bg-[#151923] p-4 space-y-3">
                {children}
            </div>
        </div>
    )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="flex items-center justify-between">
            <span className="text-sm text-gray-300">{label}</span>
            {children}
        </div>
    )
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
    return (
        <div className="flex items-center justify-between">
            <span className="text-sm text-gray-300">{label}</span>
            <button
                onClick={() => onChange(!checked)}
                className={`w-10 h-5 rounded-full transition-colors relative ${checked ? 'bg-[#8B5CF6]' : 'bg-[#202737]'}`}
            >
                <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${checked ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </button>
        </div>
    )
}