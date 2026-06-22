import { useEffect, useState } from 'react'
import { api } from '../../lib/api'

interface StudentInfo {
  name: string
  points: number
  classroom: { name: string; settings: { dailyEncounterLimit: number } }
  encountersLeft: number
  todayEncounters: number
  recentPokemon: Array<{ id: string; pokedexId: number; nickname?: string; level: number }>
}

export default function Dashboard() {
  const [info, setInfo] = useState<StudentInfo | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/me').then(setInfo).catch(e => setError(e.message))
  }, [])

  if (error) return <div className="text-red-500 text-center mt-8">{error}</div>
  if (!info) return <div className="text-center mt-8 text-gray-400">불러오는 중...</div>

  return (
    <div className="space-y-4 mt-4">
      <div className="bg-gradient-to-br from-poke-blue to-blue-700 rounded-2xl p-6 text-white shadow-lg">
        <p className="text-blue-200 text-sm">{info.classroom.name}</p>
        <h2 className="text-2xl font-bold mt-1">{info.name}</h2>
        <div className="mt-4 flex items-center gap-2">
          <span className="text-3xl font-black">{info.points}</span>
          <span className="text-blue-200">포인트</span>
        </div>
      </div>

      <div className="bg-white rounded-xl p-5 shadow-sm border">
        <h3 className="font-bold text-gray-800 mb-3">오늘의 모험</h3>
        <div className="flex items-center gap-3">
          {Array.from({ length: info.classroom.settings.dailyEncounterLimit }).map((_, i) => (
            <div
              key={i}
              className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${i < (info.classroom.settings.dailyEncounterLimit - info.encountersLeft) ? 'bg-gray-200' : 'bg-green-100'}`}
            >
              {i < (info.classroom.settings.dailyEncounterLimit - info.encountersLeft) ? '✅' : '🌿'}
            </div>
          ))}
          <span className="text-sm text-gray-500 ml-2">오늘 {info.encountersLeft}회 남음</span>
        </div>
      </div>

      {info.recentPokemon.length > 0 && (
        <div className="bg-white rounded-xl p-5 shadow-sm border">
          <h3 className="font-bold text-gray-800 mb-3">내 포켓몬</h3>
          <div className="flex gap-3 flex-wrap">
            {info.recentPokemon.map(p => (
              <div key={p.id} className="flex flex-col items-center">
                <img
                  src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p.pokedexId}.png`}
                  alt={`포켓몬 #${p.pokedexId}`}
                  className="w-16 h-16 image-rendering-pixelated"
                />
                <span className="text-xs text-gray-500">Lv.{p.level}</span>
                {p.nickname && <span className="text-xs font-medium">{p.nickname}</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {info.recentPokemon.length === 0 && (
        <div className="bg-white rounded-xl p-8 shadow-sm border text-center">
          <div className="text-5xl mb-3">🔴</div>
          <p className="text-gray-500">아직 포켓몬이 없어요</p>
          <p className="text-sm text-gray-400 mt-1">모험 탭에서 포켓몬을 만나보세요!</p>
        </div>
      )}
    </div>
  )
}
