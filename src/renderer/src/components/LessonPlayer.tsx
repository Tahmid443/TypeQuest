import { useEffect, useRef, useState, useCallback } from 'react'
import {
    createTypingState, handleKey, finishTyping, computeResult, isComplete,
    type TypingState, type TypingResult
} from '../core/typing-engine'
import type { LessonDef } from '../core/course-engine'
import VirtualKeyboard from './VirtualKeyboard'

interface LessonPlayerProps {
    lesson: LessonDef
    onComplete: (result: TypingResult) => void
    onExit: () => void
}

const PASS_ACCURACY = 90

export default function LessonPlayer({
    lesson, onComplete, onExit
}: LessonPlayerProps) {
    const [stage, setStage] = useState<'intro' | 'practice' | 'challenge' | 'result'>('intro')
    const [state, setState] = useState<TypingState>(() => createTypingState(lesson.practiceText))
    const [result, setResult] = useState<TypingResult | null>(null)
    const [showKeyboard, setShowKeyboard] = useState(true)
    const inputRef = useRef<HTMLInputElement>(null)

    const text = stage === 'challenge' ? lesson.challengeText : lesson.practiceText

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

    const startStage = useCallback((s: 'practice' | 'challenge') => {
        setStage(s)
        setState(createTypingState(s === 'challenge' ? lesson.challengeText : lesson.practiceText))
        setResult(null)
    }, [lesson])

    useEffect(() => {
        if (stage === 'practice' || stage === 'challenge') inputRef.current?.focus()
    }, [stage])

    const onKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
        if (stage === 'intro' || stage === 'result') return
        e.preventDefault()
        const next = handleKey(state, e.key)
        if (isComplete(next)) {
            const finished = finishTyping(next)
            const computed = computeResult(finished)
            setState(finished)
            setResult(computed)
            if (stage === 'practice') {
                setTimeout(() => startStage('challenge'), 300)
            } else {
                setStage('result')
            }
        } else {
            setState(next)
        }
    }, [state, stage, startStage])

    const passed = result ? result.accuracy >= PASS_ACCURACY : false

    const finishLesson = useCallback(() => {
        if (!result) return
        onComplete(result)
    }, [result, onComplete])

    if (stage === 'intro') {
        return (
            <div className="max-w-2xl rounded-xl border border-[#202737] bg-[#151923] p-6">
                <h2 className="text-2xl font-semibold mb-1">{lesson.title}</h2>
                <p className="text-sm text-[#8B5CF6] mb-4">{lesson.objective}</p>
                <p className="text-gray-300 leading-relaxed mb-6">{lesson.explanation}</p>
                <div className="flex gap-3">
                    <button onClick={() => startStage('practice')}
                        className="px-5 py-2.5 rounded-lg bg-[#8B5CF6] hover:bg-[#7c4ee0] text-sm font-medium">
                        Start Practice
                    </button>
                    <button onClick={onExit}
                        className="px-5 py-2.5 rounded-lg bg-[#202737] hover:bg-[#2a3345] text-sm text-gray-300">
                        Back
                    </button>
                </div>
            </div>
        )
    }

    if (stage === 'result') {
        return (
            <div className="max-w-2xl rounded-xl border border-[#202737] bg-[#151923] p-6">
                <h2 className="text-2xl font-semibold mb-1">{lesson.title}</h2>
                <p className={`text-sm mb-4 ${passed ? 'text-emerald-400' : 'text-red-400'}`}>
                    {passed ? 'Passed' : `Need ${PASS_ACCURACY}% accuracy to pass`}
                </p>
                {result && (
                    <div className="grid grid-cols-2 gap-4 text-sm mb-6">
                        <div><div className="text-gray-500 text-xs">Accuracy</div><div className="text-lg font-semibold">{result.accuracy.toFixed(1)}%</div></div>
                        <div><div className="text-gray-500 text-xs">Net WPM</div><div className="text-lg font-semibold">{result.netWpm.toFixed(1)}</div></div>
                        <div><div className="text-gray-500 text-xs">Correct</div><div className="text-lg font-semibold">{result.correctChars}</div></div>
                        <div><div className="text-gray-500 text-xs">Mistakes</div><div className="text-lg font-semibold">{result.incorrectChars}</div></div>
                    </div>
                )}
                {passed ? (
                    <button onClick={finishLesson}
                        className="px-5 py-2.5 rounded-lg bg-[#8B5CF6] hover:bg-[#7c4ee0] text-sm font-medium">
                        Claim Reward &amp; Continue
                    </button>
                ) : (
                    <button onClick={() => startStage('challenge')}
                        className="px-5 py-2.5 rounded-lg bg-[#8B5CF6] hover:bg-[#7c4ee0] text-sm font-medium">
                        Retry Challenge
                    </button>
                )}
            </div>
        )
    }

    return (
        <div className="max-w-3xl">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">{lesson.title} — {stage === 'practice' ? 'Practice' : 'Challenge'}</h2>
                <button onClick={onExit} className="text-sm text-gray-400 hover:text-white">Exit</button>
            </div>

            <div className="rounded-xl border border-[#202737] bg-[#151923] p-6 font-mono text-lg leading-relaxed select-none overflow-hidden"
                onClick={() => inputRef.current?.focus()}>
                <div className="break-words whitespace-pre-wrap">
                    {text.split('').map((ch, i) => {
                        const typed = state.typed[i]
                        let cls = 'text-gray-500'
                        if (i < state.cursor) cls = typed === ch ? 'text-emerald-400' : 'text-red-400'
                        else if (i === state.cursor) cls = 'text-white bg-[#8B5CF6]/20 rounded'
                        return <span key={i} className={cls}>{ch === ' ' ? '\u00A0' : ch}</span>
                    })}
                </div>
                <input ref={inputRef} onKeyDown={onKeyDown} className="sr-only"
                    autoComplete="off" spellCheck={false} autoCapitalize="off" />
            </div>

            {showKeyboard && (
                <div className="mt-5">
                    <VirtualKeyboard
                        targetChar={state.cursor < text.length ? text[state.cursor] : undefined}
                        scale={0.85}
                    />
                </div>
            )}
        </div>
    )
}