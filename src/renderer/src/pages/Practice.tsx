import { useEffect, useRef, useState, useCallback } from 'react'
import {
    createTypingState,
    handleKey,
    finishTyping,
    computeResult,
    isComplete,
    type TypingState,
    type TypingResult
} from '../core/typing-engine'
import type { HistoryFile, HistorySession } from '../types/history'
import VirtualKeyboard from '../components/VirtualKeyboard'

const SAMPLE_TEXT =
    'The quick brown fox jumps over the lazy dog. ' +
    'Practice typing this sentence accurately before trying to increase your speed. ' +
    'Accuracy always comes first, speed comes second.'

function generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export default function Practice() {
    const [state, setState] = useState<TypingState>(() => createTypingState(SAMPLE_TEXT))
    const [result, setResult] = useState<TypingResult | null>(null)
    const [liveStats, setLiveStats] = useState<TypingResult | null>(null)
    const [showKeyboard, setShowKeyboard] = useState(true)
    const inputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        const load = async () => {
            try {
                const s = (await window.typequest.storage.read('settings')) as { showVirtualKeyboard?: boolean }
                setShowKeyboard(s.showVirtualKeyboard ?? true)
            } catch { /* ignore */ }
        }
        load()
        const onUpdate = () => load()
        window.addEventListener('typequest:settings-updated', onUpdate)
        return () => window.removeEventListener('typequest:settings-updated', onUpdate)
    }, [])

    const reset = useCallback(() => {
        setState(createTypingState(SAMPLE_TEXT))
        setResult(null)
        setLiveStats(null)
        inputRef.current?.focus()
    }, [])

    const saveSession = useCallback(async (r: TypingResult, s: TypingState) => {
        try {
            const history = (await window.typequest.storage.read('history')) as HistoryFile
            const session: HistorySession = {
                id: generateId(),
                startedAt: s.startedAt ?? Date.now(),
                endedAt: s.finishedAt ?? Date.now(),
                targetLength: s.target.length,
                totalChars: r.totalChars,
                correctChars: r.correctChars,
                incorrectChars: r.incorrectChars,
                correctedErrors: r.correctedErrors,
                uncorrectedErrors: r.uncorrectedErrors,
                accuracy: r.accuracy,
                grossWpm: r.grossWpm,
                netWpm: r.netWpm,
                source: 'practice'
            }
            const updated: HistoryFile = {
                _version: history._version ?? 1,
                sessions: [...(history.sessions ?? []), session]
            }
            await window.typequest.storage.write('history', updated)
        } catch (err) {
            console.error('Failed to save session:', err)
        }
    }, [])

    useEffect(() => { inputRef.current?.focus() }, [])

    const onKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
        if (result) return
        e.preventDefault()
        const next = handleKey(state, e.key)
        if (isComplete(next)) {
            const finished = finishTyping(next)
            const computed = computeResult(finished)
            setState(finished)
            setResult(computed)
            saveSession(computed, finished)
        } else {
            setState(next)
            const live = computeResult({ ...next, finishedAt: Date.now() })
            setLiveStats(live)
        }
    }, [state, result, saveSession])

    const progress = state.target.length
        ? Math.min(100, (state.cursor / state.target.length) * 100)
        : 0

    return (
        <div className="max-w-3xl">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-semibold">Practice</h2>
                <button onClick={reset}
                    className="px-4 py-2 rounded-lg bg-[#202737] hover:bg-[#2a3345] text-sm text-gray-300 transition-colors">
                    Restart
                </button>
            </div>

            <div className="flex gap-6 mb-4 text-sm">
                <Stat label="WPM" value={liveStats ? liveStats.netWpm.toFixed(1) : '0.0'} />
                <Stat label="Accuracy" value={liveStats ? `${liveStats.accuracy.toFixed(1)}%` : '100%'} />
                <Stat label="Progress" value={`${progress.toFixed(0)}%`} />
            </div>

            <div
                className="relative rounded-xl border border-[#202737] bg-[#151923] p-6 text-lg leading-relaxed font-mono select-none overflow-hidden"
                onClick={() => inputRef.current?.focus()}
            >
                <div className="break-words whitespace-pre-wrap">
                    {state.target.split('').map((ch, i) => {
                        const typed = state.typed[i]
                        let cls = 'text-gray-500'
                        if (i < state.cursor) {
                            cls = typed === ch ? 'text-emerald-400' : 'text-red-400'
                        } else if (i === state.cursor) {
                            cls = 'text-white bg-[#8B5CF6]/20 rounded'
                        }
                        return <span key={i} className={cls}>{ch === ' ' ? '\u00A0' : ch}</span>
                    })}
                </div>
                <input
                    ref={inputRef}
                    onKeyDown={onKeyDown}
                    className="absolute inset-0 opacity-0 cursor-default"
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    aria-label="Typing input"
                />
            </div>

            {showKeyboard && (
                <div className="mt-6">
                    <VirtualKeyboard
                        targetChar={state.cursor < state.target.length ? state.target[state.cursor] : undefined}
                        scale={0.9}
                    />
                </div>
            )}

            {result && (
                <div className="mt-6 rounded-xl border border-[#8B5CF6]/40 bg-[#151923] p-6">
                    <h3 className="text-xl font-semibold mb-4 text-[#8B5CF6]">Session Complete</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <Stat label="Net WPM" value={result.netWpm.toFixed(1)} />
                        <Stat label="Gross WPM" value={result.grossWpm.toFixed(1)} />
                        <Stat label="Accuracy" value={`${result.accuracy.toFixed(1)}%`} />
                        <Stat label="Correct chars" value={String(result.correctChars)} />
                        <Stat label="Incorrect" value={String(result.incorrectChars)} />
                        <Stat label="Corrected" value={String(result.correctedErrors)} />
                        <Stat label="Uncorrected" value={String(result.uncorrectedErrors)} />
                        <Stat label="Time" value={`${(result.elapsedMs / 1000).toFixed(1)}s`} />
                    </div>
                    <button onClick={reset}
                        className="mt-6 px-5 py-2.5 rounded-lg bg-[#8B5CF6] hover:bg-[#7c4ee0] text-sm font-medium transition-colors">
                        Practice Again
                    </button>
                </div>
            )}
        </div>
    )
}

function Stat({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <div className="text-gray-500 text-xs uppercase tracking-wide">{label}</div>
            <div className="text-lg font-semibold tabular-nums">{value}</div>
        </div>
    )
}