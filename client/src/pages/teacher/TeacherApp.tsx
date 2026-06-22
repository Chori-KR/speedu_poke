import { useState } from 'react'
import ClassroomTab from './ClassroomTab'
import PointsTab from './PointsTab'
import ShopManageTab from './ShopManageTab'
import { clearAuth } from '../../lib/auth'

const TABS = [
  { id: 'classroom', label: '🏫 학급', },
  { id: 'points', label: '⭐ 포인트' },
  { id: 'shop', label: '🛒 상점 관리' },
]

interface Props {
  teacherName: string
  onLogout: () => void
}

export default function TeacherApp({ teacherName, onLogout }: Props) {
  const [tab, setTab] = useState('classroom')

  function logout() {
    clearAuth()
    onLogout()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-poke-blue text-white px-6 py-4 flex items-center justify-between shadow-md">
        <div>
          <h1 className="font-bold text-lg">⚡ 스피드 포켓몬</h1>
          <p className="text-blue-200 text-sm">{teacherName} 선생님</p>
        </div>
        <button onClick={logout} className="text-blue-200 hover:text-white text-sm">로그아웃</button>
      </header>

      <nav className="bg-white border-b flex px-4">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${tab === t.id ? 'border-poke-blue text-poke-blue' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main className="max-w-4xl mx-auto p-6">
        {tab === 'classroom' && <ClassroomTab />}
        {tab === 'points' && <PointsTab />}
        {tab === 'shop' && <ShopManageTab />}
      </main>
    </div>
  )
}
