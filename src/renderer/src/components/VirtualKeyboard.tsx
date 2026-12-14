import { motion } from 'motion/react'
import { KEYBOARD_ROWS } from '../features/tutorials/keyboardLayout'
import {fingerForCharWithShift, FINGERS, type FingerId } from '../features/tutorials/fingerMap'

interface VirtualKeyboardProps {
    /** The next character the user should type. Lowercase; the component handles Shift detection. */
    targetChar?: string
    /** If true, the target key pulses to draw attention. */
    highlight?: boolean
    /** If true, show a small label naming the responsible finger. */
    showFingerLabel?: boolean
    /** Optional size multiplier. */
    scale?: number
}

function fingerColorFor(key: string): string | null {
    const finger = fingerForCharWithShift(key)
    if (!finger) return null
    return FINGERS[finger].color
}

function isTargetMatch(keyDef: { key: string; shifted?: string }, targetChar?: string): boolean {
    if (!targetChar) return false
    const lower = targetChar.toLowerCase()
    if (keyDef.key.toLowerCase() === lower) return true
    if (keyDef.shifted && keyDef.shifted === targetChar) return true
    return false
}

export default function VirtualKeyboard({
    targetChar,
    highlight = true,
    showFingerLabel = true,
    scale = 1
}: VirtualKeyboardProps) {
    const targetFinger: FingerId | null = targetChar ? fingerForCharWithShift(targetChar) : null

    return (
        <div
            className="select-none"
            style={{ transform: `scale(${scale})`, transformOrigin: 'top left' }}
        >
            <div className="flex flex-col gap-1.5">
                {KEYBOARD_ROWS.map((row, rowIdx) => (
                    <div
                        key={rowIdx}
                        className="flex gap-1.5"
                        style={{ marginLeft: `${(row.indent ?? 0) * 48}px` }}
                    >
                        {row.keys.map((kd) => {
                            const isTarget = isTargetMatch(kd, targetChar)
                            const fingerColor = fingerColorFor(kd.key)
                            const isWide = (kd.width ?? 1) > 1.4

                            return (
                                <motion.div
                                    key={kd.key}
                                    layout
                                    className={`h-11 rounded-md border flex items-center justify-center text-xs font-medium relative ${isTarget
                                            ? 'border-white z-10'
                                            : 'border-[#202737]'
                                        }`}
                                    style={{
                                        width: `${(kd.width ?? 1) * 48 - 6}px`,
                                        backgroundColor: isTarget
                                            ? fingerColor ?? '#8B5CF6'
                                            : fingerColor
                                                ? `${fingerColor}22`
                                                : '#151923',
                                        boxShadow: isTarget && highlight
                                            ? `0 0 0 2px ${fingerColor ?? '#8B5CF6'}, 0 0 16px ${fingerColor ?? '#8B5CF6'}88`
                                            : 'none'
                                    }}
                                    animate={
                                        isTarget && highlight
                                            ? { scale: [1, 1.06, 1] }
                                            : { scale: 1 }
                                    }
                                    transition={
                                        isTarget && highlight
                                            ? { duration: 0.9, repeat: Infinity, ease: 'easeInOut' }
                                            : { duration: 0.15 }
                                    }
                                >
                                    <span className={isTarget ? 'text-white' : 'text-gray-300'}>
                                        {kd.label ?? (kd.shifted && kd.shifted !== kd.key
                                            ? kd.shifted.toUpperCase()
                                            : kd.key.toUpperCase())}
                                    </span>
                                    {!isWide && kd.shifted && kd.shifted !== kd.key && !kd.label && (
                                        <span className="absolute bottom-0.5 right-1 text-[8px] text-gray-500">
                                            {kd.shifted}
                                        </span>
                                    )}
                                </motion.div>
                            )
                        })}
                    </div>
                ))}
            </div>

            {showFingerLabel && targetFinger && (
                <div className="mt-3 flex items-center gap-2 text-sm">
                    <span
                        className="inline-block w-3 h-3 rounded-full"
                        style={{ backgroundColor: FINGERS[targetFinger].color }}
                    />
                    <span className="text-gray-300">
                        Use your <span className="font-semibold text-white">{FINGERS[targetFinger].label}</span>
                        {' '}finger
                    </span>
                </div>
            )}
        </div>
    )
}