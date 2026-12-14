import { useEffect, useRef, useState, useCallback, useMemo } from 'react'
import GameResult from './GameResult'
import { computeGameReward } from '../../core/reward-engine'
import { addGemTransaction } from '../../core/progress-engine'
import type { HistoryFile, HistorySession } from '../../types/history'

interface TimeAttackProps {
    onExit: () => void
}

const DURATION_SECONDS = 60
const WORD_POOL = [
    'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'had',
    'her', 'was', 'one', 'our', 'out', 'day', 'get', 'has', 'him', 'his',
    'how', 'man', 'new', 'now', 'old', 'see', 'two', 'way', 'who', 'boy',
    'did', 'its', 'let', 'put', 'say', 'she', 'too', 'use', 'fast', 'type'
]

function randomWord(): string {
    return WORD_POOL[Math.floor(Math.random() * WORD_POOL.length)]
}

interface FinalResult {
    score: number
    accuracy: number
    wpm: number
    wordsTyped: number
    gems: number
    xp: number
}

export default function TimeAttack({ onExit }: TimeAttackProps) {
    const [currentWord, setCurrentWord] = useState(randomWord)
    const [typed, setTyped] = useState('')
    const [timeLeft, setTimeLeft] = useState(DURATION_SECONDS)
    const [wordsTyped, setWordsTyped] = useState(0)
    const [correctKeys, setCorrectKeys] = useState(0)
    const [keystrokes, setKeystrokes] = useState(0)
    const [running, setRunning] = useState(true)
    const [finalResult, setFinalResult] = useState<FinalResult | null>(null)
    const inputRef = useRef<HTMLInputElement>(null)
    const startTimeRef = useRef(Date.now())
    const recentKeysRef = useRef<Array<{ t: number; count: number }>>([])

    useEffect(() => { inputRef.current?.focus() }, [])

    // Countdown
    useEffect(() => {
        if (!running) return
        const id = setInterval(() => {
            setTimeLeft(t => {
                if (t <= 1) {
                    setRunning(false)
                    return 0
                }
                return t - 1
            })
        }, 1000)
        return () => clearInterval(id)
    }, [running])

    // Finalize ONCE when timeLeft hits 0
    useEffect(() => {
        if (timeLeft !== 0 || finalResult) return

        const accuracy = keystrokes === 0 ? 0 : (correctKeys / keystrokes) * 100
        const minutes = (Date.now() - startTimeRef.current) / 60000
        const wpm = minutes > 0 ? correctKeys / 5 / minutes : 0
        const r = computeGameReward(wordsTyped * 10, accuracy)

        setFinalResult({
            score: wordsTyped * 10,
            accuracy,
            wpm,
            wordsTyped,
            gems: r.gems,
            xp: r.xp
        })

        saveGameHistory(accuracy, wpm)
        grantReward(r)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [timeLeft])

    const saveGameHistory = async (accuracy: number, wpm: number) => {
        try {
            const history = (await window.typequest.storage.read('history')) as HistoryFile
            const session: HistorySession = {
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                startedAt: startTimeRef.current,
                endedAt: Date.now(),
                targetLength: keystrokes,
                totalChars: keystrokes,
                correctChars: correctKeys,
                incorrectChars: keystrokes - correctKeys,
                correctedErrors: 0,
                uncorrectedErrors: keystrokes - correctKeys,
                accuracy,
                grossWpm: wpm,
                netWpm: wpm,
                source: 'game',
                sourceId: 'time-attack'
            }
            const updated: HistoryFile = {
                _version: history._version ?? 1,
                sessions: [...(history.sessions ?? []), session]
            }
            await window.typequest.storage.write('history', updated)
        } catch (err) { console.error('saveGameHistory failed:', err) }
    }

    const grantReward = async (r: { gems: number; xp: number }) => {
        try {
            const raw = (await window.typequest.storage.read('progress')) as {
                xp: number; gems: number; gemTransactions?: unknown[]
            }
            const transactions = addGemTransaction(
                (raw.gemTransactions as { id: string; amount: number; reason: string; timestamp: number }[]) ?? [],
                r.gems,
                'Time Attack reward'
            )
            await window.typequest.storage.write('progress', {
                ...raw,
                xp: (raw.xp ?? 0) + r.xp,
                gems: (raw.gems ?? 0) + r.gems,
                gemTransactions: transactions
            })
            window.dispatchEvent(new Event('typequest:progress-updated'))
        } catch (err) { console.error('grantReward failed:', err) }
    }

    const onKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
        if (!running) return
        if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault()
            const attempt = typed.trim().toLowerCase()
            if (attempt.length === 0) return
            setKeystrokes(k => k + attempt.length)
            const correct = attempt === currentWord
            if (correct) {
                const now = Date.now()
                recentKeysRef.current.push({ t: now, count: attempt.length })
                setCorrectKeys(k => k + attempt.length)
                setWordsTyped(w => w + 1)
            }
            setTyped('')
            setCurrentWord(randomWord())
            return
        }
        if (e.key === 'Backspace') {
            setTyped(t => t.slice(0, -1))
            return
        }
        if (e.key.length === 1) setTyped(t => t + e.key)
    }, [typed, currentWord, running])

    const restart = useCallback(() => {
        setCurrentWord(randomWord())
        setTyped(''); setTimeLeft(DURATION_SECONDS)
        setWordsTyped(0); setCorrectKeys(0); setKeystrokes(0)
        setFinalResult(null)
        startTimeRef.current = Date.now()
        recentKeysRef.current = []
        setRunning(true)
        inputRef.current?.focus()
    }, [])

    // Rolling WPM over the last 5 seconds
    const liveWpm = useMemo(() => {
        const now = Date.now()
        const cutoff = now - 5000
        recentKeysRef.current = recentKeysRef.current.filter(e => e.t >= cutoff)
        const keysInWindow = recentKeysRef.current.reduce((s, e) => s + e.count, 0)
        const elapsedSec = Math.min(5, (now - startTimeRef.current) / 1000)
        if (elapsedSec <= 0) return 0
        return keysInWindow / 5 / (elapsedSec / 60)
    }, [correctKeys, wordsTyped, timeLeft])

    if (finalResult) {
        return (
            <GameResult
                gameName="Time Attack"
                score={finalResult.score}
                accuracy={finalResult.accuracy}
                wpm={finalResult.wpm}
                wordsTyped={finalResult.wordsTyped}
                gemsEarned={finalResult.gems}
                xpEarned={finalResult.xp}
                onPlayAgain={restart}
                onExit={onExit}
            />
        )
    }

    return (
        <div className="max-w-2xl">
            <div className="flex items-center justify-between mb-6">
                <div className="flex gap-6 text-sm">
                    <span>Time: <span className="text-white font-semibold">{timeLeft}s</span></span>
                    <span>WPM: <span className="text-[#38BDF8] font-semibold tabular-nums">{liveWpm.toFixed(1)}</span></span>
                    <span>Words: <span className="text-white font-semibold">{wordsTyped}</span></span>
                </div>
                <button onClick={onExit} className="text-sm text-gray-400 hover:text-white">Exit</button>
            </div>

            <div
                className="rounded-xl border border-[#202737] bg-[#151923] p-12 text-center cursor-pointer"
                onClick={() => inputRef.current?.focus()}
            >
                <div className="text-4xl font-mono font-semibold text-white mb-6">{currentWord}</div>
                <input
                    ref={inputRef}
                    type="text"
                    value={typed}
                    onKeyDown={onKeyDown}
                    onChange={() => { }}
                    className="w-full max-w-sm mx-auto px-4 py-3 rounded-lg bg-[#10141c] border border-[#202737] text-center text-lg font-mono focus:outline-none focus:border-[#8B5CF6]"
                    placeholder="Type and press Space"
                    autoComplete="off"
                    spellCheck={false}
                />
            </div>
        </div>
    )
}