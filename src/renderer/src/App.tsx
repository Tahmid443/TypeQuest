import { useState, useEffect } from 'react'
import {
  LayoutDashboard, BookOpen, Keyboard, Gamepad2,
  CalendarCheck, Trophy, BarChart3, Settings
} from 'lucide-react'
import Practice from './pages/Practice'
import Academy from './pages/Academy'
import Achievements from './pages/Achievements'
import Arcade from './pages/Arcade'
import DailyChallenges from './pages/DailyChallenges'
import Statistics from './pages/Statistics'
import SettingsPage from './pages/Settings'
import { levelProgress } from './core/xp-engine'
import Dashboard from './pages/Dashboard'

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'academy', label: 'Academy', icon: BookOpen },
  { id: 'practice', label: 'Practice', icon: Keyboard },
  { id: 'arcade', label: 'Arcade', icon: Gamepad2 },
  { id: 'challenges', label: 'Challenges', icon: CalendarCheck },
  { id: 'achievements', label: 'Achievements', icon: Trophy },
  { id: 'statistics', label: 'Statistics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
]

interface TopbarProgress {
  xp: number
  gems: number
  streak: number
}

function LevelChip({ xp, accent }: { xp: number; accent: string }) {
  const { level, progress } = levelProgress(xp)
  return (
    <div className="flex items-center gap-2">
      <span style={{ color: '#38BDF8' }}>Lv {level}</span>
      <div className="w-20 h-1.5 rounded-full bg-[#202737] overflow-hidden">
        <div
          className="h-full transition-all"
          style={{ width: `${progress * 100}%`, backgroundColor: accent }}
        />
      </div>
    </div>
  )
}
export default function App() {
  const [active, setActive] = useState('dashboard')
  const [topbar, setTopbar] = useState<TopbarProgress>({ xp: 0, gems: 0, streak: 0 })
  const [accentColor, setAccentColor] = useState('#8B5CF6')

  useEffect(() => {
    const load = async () => {
      try {
        const p = (await window.typequest.storage.read('progress')) as Partial<TopbarProgress>
        setTopbar({ xp: p.xp ?? 0, gems: p.gems ?? 0, streak: p.streak ?? 0 })
      } catch { /* ignore */ }
    }
    const loadSettings = async () => {
      try {
        const s = (await window.typequest.storage.read('settings')) as { accentColor?: string }
        if (s.accentColor) setAccentColor(s.accentColor)
      } catch { /* ignore */ }
    }

    load()
    loadSettings()
    const timer = setInterval(load, 1000)

    const onProgressUpdated = () => { load() }
    const onSettingsUpdated = () => { loadSettings() }
    window.addEventListener('typequest:progress-updated', onProgressUpdated)
    window.addEventListener('typequest:settings-updated', onSettingsUpdated)

    return () => {
      clearInterval(timer)
      window.removeEventListener('typequest:progress-updated', onProgressUpdated)
      window.removeEventListener('typequest:settings-updated', onSettingsUpdated)
    }
  }, [])

  return (
    <div className="flex h-screen bg-[#0B0D12] text-white font-sans">
      <aside className="w-56 flex flex-col border-r border-[#202737] bg-[#151923]">
        <div className="p-5 border-b border-[#202737]">
          <h1 className="text-xl font-bold tracking-tight">
            Type<span style={{ color: accentColor }}>Quest</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1">Accuracy first</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = active === item.id
            return (
              <button
                key={item.id}
                onClick={() => setActive(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${isActive ? 'font-medium' : 'text-gray-400 hover:text-white hover:bg-[#202737]'
                  }`}
                style={isActive ? { backgroundColor: `${accentColor}22`, color: accentColor } : undefined}
              >
                <Icon size={18} />
                {item.label}
              </button>
            )
          })}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 flex items-center justify-between px-6 border-b border-[#202737] bg-[#151923]">
          <span className="text-sm text-gray-400 capitalize">{active}</span>
          <div className="flex items-center gap-4 text-sm">
            <LevelChip xp={topbar.xp} accent={accentColor} />
            <span style={{ color: accentColor }}>◆ {topbar.gems}</span>
            {topbar.streak > 0 && (
              <span className="text-orange-400">🔥 {topbar.streak}</span>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6">
          {active === 'dashboard' ? <Dashboard onNavigate={setActive} />
          : active === 'practice' ? <Practice />
          : active === 'academy' ? <Academy />
          : active === 'achievements' ? <Achievements />
          : active === 'arcade' ? <Arcade />
          : active === 'challenges' ? <DailyChallenges />
          : active === 'statistics' ? <Statistics />
          : active === 'settings' ? <SettingsPage />
          : (
          <div className="max-w-4xl">
            <h2 className="text-2xl font-semibold mb-2">Welcome to TypeQuest</h2>
            <p className="text-gray-400 text-sm">Your typing journey starts here. Accuracy first, speed second.</p>
          </div>
                  )
          }
        </main>
      </div>
    </div>
  )
}