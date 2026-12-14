import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import VirtualKeyboard from './VirtualKeyboard'
import FingerIndicator from './FingerIndicator'
import { FINGERS, fingerForCharWithShift, type FingerId } from '../features/tutorials/fingerMap'
import { KEYBOARD_ROWS } from '../features/tutorials/keyboardLayout'
import type { Tutorial } from '../features/tutorials/tutorialSteps'

interface GuidedTutorialProps {
    tutorial: Tutorial
    onComplete?: () => void
}

/** Approximate pixel position of a key on the rendered keyboard. */
function keyPosition(key: string): { x: number; y: number } {
    const rowHeight = 44 + 6  // key height + gap
    for (let rowIdx = 0; rowIdx < KEYBOARD_ROWS.length; rowIdx++) {
        const row = KEYBOARD_ROWS[rowIdx]
        let x = (row.indent ?? 0) * 48
        for (const kd of row.keys) {
            const width = (kd.width ?? 1) * 48
            if (kd.key.toLowerCase() === key.toLowerCase()) {
                return { x: x + width / 2 - 12, y: rowIdx * rowHeight + 12 }
            }
            x += width
        }
    }
    return { x: 0, y: 0 }
}

export default function GuidedTutorial({ tutorial, onComplete }: GuidedTutorialProps) {
    const [stepIndex, setStepIndex] = useState(0)
    const [errorFlash, setErrorFlash] = useState(false)
    const inputRef = useRef<HTMLInputElement>(null)

    const step = tutorial.steps[stepIndex]
    const isLast = stepIndex === tutorial.steps.length - 1
    const finger: FingerId | null = step ? fingerForCharWithShift(step.key) : null
    const pos = step ? keyPosition(step.key) : { x: 0, y: 0 }

    useEffect(() => {
        inputRef.current?.focus()
    }, [stepIndex])

    const advance = useCallback(() => {
        if (isLast) {
            onComplete?.()
        } else {
            setStepIndex(i => i + 1)
        }
    }, [isLast, onComplete])

    const onKeyDown = useCallback(
        (e: React.KeyboardEvent<HTMLInputElement>) => {
            e.preventDefault()
            if (!step) return

            const pressed = e.key
            if (pressed === step.key) {
                advance()
            } else if (pressed.length === 1) {
                // Wrong printable key: flash red briefly
                setErrorFlash(true)
                setTimeout(() => setErrorFlash(false), 300)
            }
        },
        [step, advance]
    )

    if (!step) {
        return (
            <div className="text-center py-12">
                <h3 className="text-xl font-semibold text-[#8B5CF6] mb-2">Tutorial Complete</h3>
                <p className="text-gray-400 text-sm">{tutorial.title} finished.</p>
            </div>
        )
    }

    return (
        <div className="space-y-5">
            {/* Progress */}
            <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">
                    Step {stepIndex + 1} / {tutorial.steps.length}
                </span>
                <div className="flex-1 mx-4 h-1.5 rounded-full bg-[#202737] overflow-hidden">
                    <motion.div
                        className="h-full bg-[#8B5CF6]"
                        animate={{ width: `${((stepIndex + 1) / tutorial.steps.length) * 100}%` }}
                        transition={{ duration: 0.3 }}
                    />
                </div>
            </div>

            {/* Instruction */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={stepIndex}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className={`rounded-xl border p-5 ${errorFlash
                            ? 'border-red-500/60 bg-red-500/10'
                            : 'border-[#202737] bg-[#151923]'
                        }`}
                >
                    <p className="text-lg font-medium text-white">{step.instruction}</p>
                    {step.detail && (
                        <p className="text-sm text-gray-400 mt-2">{step.detail}</p>
                    )}
                    {finger && (
                        <div className="mt-3 flex items-center gap-2 text-sm">
                            <span
                                className="inline-block w-3 h-3 rounded-full"
                                style={{ backgroundColor: FINGERS[finger].color }}
                            />
                            <span className="text-gray-300">
                                Finger: <span className="font-semibold text-white">{FINGERS[finger].label}</span>
                            </span>
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>

            {/* Keyboard with finger indicator */}
            <div className="relative inline-block" onClick={() => inputRef.current?.focus()}>
                <VirtualKeyboard targetChar={step.key} scale={0.85} showFingerLabel={false} />
                <FingerIndicator finger={finger} positionX={pos.x} positionY={pos.y} />
            </div>

            {/* Hidden input */}
            <input
                ref={inputRef}
                onKeyDown={onKeyDown}
                className="sr-only"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                aria-label="Tutorial input"
            />

            {/* Skip button */}
            <div className="flex justify-end">
                <button
                    onClick={advance}
                    className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
                >
                    Skip this key →
                </button>
            </div>
        </div>
    )
}