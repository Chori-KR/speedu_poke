import { useState } from 'react'
import Dashboard from './Dashboard'
import { clearAuth } from '../../lib/auth'

const TABS = [
  { id: 'dashboard', label: '🏠 홈' },
  { id: 'shop', label: '🛒 상점' },
  { id: 'adventure', label: '🌿 모험' },
  { id: 'box', label: '📦 박스' },
]

interface Props {
  studentName: string
  onLogout: () => void
}

export default function StudentApp({ studentName, onLogout }: Props) {
  const [tab, setTab] = useState('dashboard')

  function logout() {
    clearAuth()
    onLogout()
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="bg-poke-red text-white px-6 py-4 flex items-center justify-between shadow-md">
        <div>
          <h1 className="font-bold text-lg">⚡ 스피드 포켓몬</h1>
          <p className="text-red-200 text-sm">{studentName}</p>
        </div>
        <button onClick={logout} className="text-red-200 hover:text-white text-sm">로그아웃</button>
      </header>

      <main className="max-w-lg mx-auto p-4">
        {tab === 'dashboard' && <Dashboard />}
        {tab === 'shop' && <div className="bg-white rounded-xl p-8 text-center text-gray-400 shadow-sm border mt-4">상점 — 준비 중 (S2)</div>}
        {tab === 'adventure' && <div className="bg-white rounded-xl p-8 text-center text-gray-400 shadow-sm border mt-4">모험 — 준비 중 (S3)</div>}
        {tab === 'box' && <div className="bg-white rounded-xl p-8 text-center text-gray-400 shadow-sm border mt-4">박스 — 준비 중 (S3)</div>}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t flex shadow-lg">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 py-3 text-xs font-medium flex flex-col items-center gap-1 transition-colors ${tab === t.id ? 'text-poke-red' : 'text-gray-400'}`}
          >
            <span className="text-lg">{t.label.split(' ')[0]}</span>
            <span>{t.label.split(' ')[1]}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
