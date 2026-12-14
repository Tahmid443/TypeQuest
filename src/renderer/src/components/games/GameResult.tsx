import { motion } from 'motion/react'

interface GameResultProps {
    gameName: string
    score: number
    accuracy: number
    wpm: number
    wordsTyped: number
    gemsEarned: number
    xpEarned: number
    onPlayAgain: () => void
    onExit: () => void
}

export default function GameResult({
    gameName, score, accuracy, wpm, wordsTyped, gemsEarned, xpEarned,
    onPlayAgain, onExit
}: GameResultProps) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-lg mx-auto rounded-xl border border-[#8B5CF6]/40 bg-[#151923] p-8"
        >
            <h2 className="text-2xl font-semibold mb-1 text-[#8B5CF6]">{gameName} — Complete</h2>
            <p className="text-sm text-gray-400 mb-6">Final score: <span className="text-white font-semibold">{score}</span></p>

            <div className="grid grid-cols-2 gap-4 text-sm mb-6">
                <div>
                    <div className="text-gray-500 text-xs uppercase">Accuracy</div>
                    <div className="text-lg font-semibold tabular-nums">{accuracy.toFixed(1)}%</div>
                </div>
                <div>
                    <div className="text-gray-500 text-xs uppercase">WPM</div>
                    <div className="text-lg font-semibold tabular-nums">{wpm.toFixed(1)}</div>
                </div>
                <div>
                    <div className="text-gray-500 text-xs uppercase">Words typed</div>
                    <div className="text-lg font-semibold tabular-nums">{wordsTyped}</div>
                </div>
                <div>
                    <div className="text-gray-500 text-xs uppercase">Rewards</div>
                    <div className="text-lg font-semibold tabular-nums">
                        <span className="text-[#38BDF8]">+{xpEarned} XP</span>{' '}
                        <span className="text-[#8B5CF6]">◆ +{gemsEarned}</span>
                    </div>
                </div>
            </div>

            <div className="flex gap-3">
                <button onClick={onPlayAgain}
                    className="px-5 py-2.5 rounded-lg bg-[#8B5CF6] hover:bg-[#7c4ee0] text-sm font-medium">
                    Play Again
                </button>
                <button onClick={onExit}
                    className="px-5 py-2.5 rounded-lg bg-[#202737] hover:bg-[#2a3345] text-sm text-gray-300">
                    Back to Arcade
                </button>
            </div>
        </motion.div>
    )
}