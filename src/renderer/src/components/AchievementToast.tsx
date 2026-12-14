import { motion, AnimatePresence } from 'motion/react'

interface AchievementToastProps {
    achievements: Array<{ id: string; name: string; description: string }>
    onDismiss: () => void
}

export default function AchievementToast({ achievements, onDismiss }: AchievementToastProps) {
    return (
        <AnimatePresence>
            {achievements.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 50 }}
                    className="fixed bottom-6 right-6 z-50 rounded-xl border border-[#8B5CF6]/50 bg-[#151923] p-4 shadow-2xl max-w-sm"
                >
                    <div className="flex items-start gap-3">
                        <div className="text-2xl">🏆</div>
                        <div className="flex-1">
                            <p className="text-sm font-medium text-[#8B5CF6]">
                                Achievement{achievements.length > 1 ? 's' : ''} unlocked!
                            </p>
                            {achievements.map(a => (
                                <p key={a.id} className="text-sm text-white mt-1">
                                    {a.name}
                                </p>
                            ))}
                        </div>
                        <button
                            onClick={onDismiss}
                            className="text-gray-500 hover:text-white text-sm"
                        >
                            ✕
                        </button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}