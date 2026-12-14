import { motion } from 'motion/react'
import { FINGERS, type FingerId } from '../features/tutorials/fingerMap'

interface FingerIndicatorProps {
    finger: FingerId | null
    /** Position from 0 to 1 across the keyboard width. */
    positionX: number
    /** Vertical position in px from the top of the keyboard. */
    positionY: number
}

/**
 * A small colored dot that glides to the active finger's position.
 * Purely visual — the keyboard itself already highlights the target key.
 */
export default function FingerIndicator({ finger, positionX, positionY }: FingerIndicatorProps) {
    if (!finger) return null
    const info = FINGERS[finger]

    return (
        <motion.div
            className="pointer-events-none absolute z-20"
            initial={{ opacity: 0, x: positionX, y: positionY }}
            animate={{ opacity: 1, x: positionX, y: positionY }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        >
            <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-black"
                style={{ backgroundColor: info.color, boxShadow: `0 0 12px ${info.color}` }}
            >
                {info.label.split(' ').map(w => w[0]).join('')}
            </div>
        </motion.div>
    )
}