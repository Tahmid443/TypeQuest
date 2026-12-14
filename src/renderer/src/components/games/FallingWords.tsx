import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import GameResult from './GameResult'
import { computeGameReward } from '../../core/reward-engine'
import { addGemTransaction } from '../../core/progress-engine'
import type { HistoryFile, HistorySession } from '../../types/history'

interface Word {
    id: number
    text: string
    x: number        // percent 0–100
    y: number        // px from top
    speed: number    // px per second
}

interface FallingWordsProps {
    onExit: () => void
}

const WORD_POOL = [
    'cat', 'dog', 'sun', 'run', 'jump', 'fast', 'blue', 'tree',
    'book', 'code', 'game', 'type', 'word', 'play', 'work',
    'light', 'water', 'happy', 'quick', 'smart', 'hello', 'world',
    'learn', 'focus', 'clean', 'green', 'music', 'dream', 'power'
]

const MAX_LIVES = 3

function randomWord(used: string[]): string {
    const available = WORD_POOL.filter(w => !used.includes(w))
    const pool = available.length > 0 ? available : WORD_POOL
    return pool[Math.floor(Math.random() * pool.length)]
}

export default function FallingWords({ onExit }: FallingWordsProps) {
    const [words, setWords] = useState<Word[]>([])
    const [typed, setTyped] = useState('')
    const [lives, setLives] = useState(MAX_LIVES)
    const [score, setScore] = useState(0)
    const [wordsTyped, setWordsTyped] = useState(0)
    const [keystrokes, setKeystrokes] = useState(0)
    const [correctKeys, setCorrectKeys] = useState(0)
    const [running, setRunning] = useState(true)
    const [gameOver, setGameOver] = useState(false)
    const [reward, setReward] = useState({ gems: 0, xp: 0 })
    const inputRef = useRef<HTMLInputElement>(null)
    const containerRef = useRef<HTMLDivElement>(null)
    const nextIdRef = useRef(1)
    const startTimeRef = useRef(Date.now())

    // Spawn words
    useEffect(() => {
        if (!running) return
        const spawn = setInterval(() => {
            setWords(prev => {
                const activeTexts = prev.map(w => w.text)
                return [...prev, {
                    id: nextIdRef.current++,
                    text: randomWord(activeTexts),
                    x: 10 + Math.random() * 80,
                    y: 0,
                    speed: 40 + Math.random() * 30
                }]
            })
        }, 1400)
        return () => clearInterval(spawn)
    }, [running])

    // Fall loop
    useEffect(() => {
        if (!running) return
        let last = performance.now()
        let frame: number
        const tick = (now: number) => {
            const dt = (now - last) / 1000
            last = now
            setWords(prev => {
                const next: Word[] = []
                for (const w of prev) {
                    const ny = w.y + w.speed * dt
                    if (ny > (containerRef.current?.clientHeight ?? 400)) {
                        // missed — lose a life
                        setLives(l => l - 1)
                        continue
                    }
                    next.push({ ...w, y: ny })
                }
                return next
            })
            frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(frame)
    }, [running])

    // Lose condition
    useEffect(() => {
        if (lives <= 0 && running) {
            setRunning(false)
            setGameOver(true)
        }
    }, [lives, running])

    // Focus input
    useEffect(() => { inputRef.current?.focus() }, [])

    // Finalize game: compute result, save history, grant reward
    useEffect(() => {
        if (!gameOver) return
        const accuracy = keystrokes === 0 ? 0 : (correctKeys / keystrokes) * 100
        const minutes = (Date.now() - startTimeRef.current) / 60000
        const wpm = minutes > 0 ? correctKeys / 5 / minutes : 0
        const r = computeGameReward(score, accuracy)
        setReward(r)
        saveGameHistory('falling-words', score, accuracy, wpm, wordsTyped, keystrokes, correctKeys)
        grantReward(r)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [gameOver])

    const saveGameHistory = async (
        sourceId: string, _score: number, accuracy: number, wpm: number,
        _wordsTyped: number, totalChars: number, correctChars: number
    ) => {
        try {
            const history = (await window.typequest.storage.read('history')) as HistoryFile
            const session: HistorySession = {
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                startedAt: startTimeRef.current,
                endedAt: Date.now(),
                targetLength: totalChars,
                totalChars,
                correctChars,
                incorrectChars: totalChars - correctChars,
                correctedErrors: 0,
                uncorrectedErrors: totalChars - correctChars,
                accuracy,
                grossWpm: wpm,
                netWpm: wpm,
                source: 'game',
                sourceId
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
                'Falling Words reward'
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
            const hit = words.find(w => w.text === attempt)
            if (hit) {
                setWords(prev => prev.filter(w => w.id !== hit.id))
                setCorrectKeys(k => k + attempt.length)
                setScore(s => s + attempt.length * 10)
                setWordsTyped(w => w + 1)
            }
            setTyped('')
            return
        }
        if (e.key === 'Backspace') {
            setTyped(t => t.slice(0, -1))
            return
        }
        if (e.key.length === 1) {
            setTyped(t => t + e.key)
        }
    }, [typed, words, running])

    const restart = useCallback(() => {
        setWords([]); setTyped(''); setLives(MAX_LIVES); setScore(0)
        setWordsTyped(0); setKeystrokes(0); setCorrectKeys(0)
        setGameOver(false); setReward({ gems: 0, xp: 0 })
        startTimeRef.current = Date.now()
        setRunning(true)
        inputRef.current?.focus()
    }, [])

    if (gameOver) {
        const accuracy = keystrokes === 0 ? 0 : (correctKeys / keystrokes) * 100
        const minutes = (Date.now() - startTimeRef.current) / 60000
        const wpm = minutes > 0 ? correctKeys / 5 / minutes : 0
        return (
            <GameResult
                gameName="Falling Words"
                score={score}
                accuracy={accuracy}
                wpm={wpm}
                wordsTyped={wordsTyped}
                gemsEarned={reward.gems}
                xpEarned={reward.xp}
                onPlayAgain={restart}
                onExit={onExit}
            />
        )
    }

    return (
        <div className="max-w-4xl">
            <div className="flex items-center justify-between mb-4">
                <div className="flex gap-6 text-sm">
                    <span>Score: <span className="text-white font-semibold">{score}</span></span>
                    <span>Lives: <span className="text-red-400">{'♥'.repeat(lives)}</span></span>
                    <span>Words: <span className="text-white">{wordsTyped}</span></span>
                </div>
                <button onClick={onExit} className="text-sm text-gray-400 hover:text-white">Exit</button>
            </div>

            <div
                ref={containerRef}
                className="relative h-[480px] rounded-xl border border-[#202737] bg-[#10141c] overflow-hidden"
                onClick={() => inputRef.current?.focus()}
            >
                <AnimatePresence>
                    {words.map(w => (
                        <motion.div
                            key={w.id}
                            layout
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0, scale: 1.3 }}
                            className="absolute font-mono text-lg text-white"
                            style={{ left: `${w.x}%`, top: w.y }}
                        >
                            <span className={typed && w.text.startsWith(typed) ? 'text-[#8B5CF6]' : ''}>
                                {w.text}
                            </span>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            <div className="mt-4">
                <input
                    ref={inputRef}
                    type="text"
                    value={typed}
                    onKeyDown={onKeyDown}
                    onChange={() => { }}
                    className="w-full px-4 py-3 rounded-lg bg-[#151923] border border-[#202737] text-white font-mono focus:outline-none focus:border-[#8B5CF6]"
                    placeholder="Type a word and press Space or Enter..."
                    autoComplete="off"
                    spellCheck={false}
                />
            </div>
        </div>
    )
}