import { useEffect, useState } from 'react'
import { api } from '../../lib/api'

interface Classroom { id: string; name: string }
interface ShopItem { id: string; type: string; name: string; price: number; effect: Record<string, unknown>; enabled: boolean }

const DEFAULTS = [
  { type: 'ball', name: '몬스터볼', price: 10, effect: { multiplier: 1.0 } },
  { type: 'ball', name: '슈퍼볼', price: 25, effect: { multiplier: 1.5 } },
  { type: 'ball', name: '하이퍼볼', price: 50, effect: { multiplier: 2.0 } },
  { type: 'potion', name: '상처약', price: 15, effect: { healHp: 20 } },
  { type: 'candy', name: '경험치 사탕', price: 30, effect: { expGain: 100 } },
]

export default function ShopManageTab() {
  const [classrooms, setClassrooms] = useState<Classroom[]>([])
  const [classroomId, setClassroomId] = useState('')
  const [items, setItems] = useState<ShopItem[]>([])
  const [form, setForm] = useState({ type: 'ball', name: '', price: 10 })
  const [msg, setMsg] = useState('')

  useEffect(() => {
    api.get('/classrooms').then(d => {
      setClassrooms(d)
      if (d.length) setClassroomId(d[0].id)
    })
  }, [])

  useEffect(() => { if (classroomId) load() }, [classroomId])

  async function load() {
    const data = await api.get(`/shop/${classroomId}`)
    setItems(data)
  }

  async function addDefault() {
    for (const d of DEFAULTS) {
      await api.post('/shop', { classroomId, ...d })
    }
    setMsg('기본 아이템 5종 추가 완료')
    load()
  }

  async function addItem(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name) return
    await api.post('/shop', { classroomId, ...form, effect: {} })
    setForm({ type: 'ball', name: '', price: 10 })
    load()
  }

  async function toggleItem(id: string, enabled: boolean) {
    await api.put(`/shop/${id}`, { enabled: !enabled })
    load()
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-5 shadow-sm border">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg">상점 관리</h2>
          <select className="border rounded-lg px-3 py-2 text-sm" value={classroomId} onChange={e => setClassroomId(e.target.value)}>
            {classrooms.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        {msg && <div className="bg-green-50 text-green-700 rounded-lg p-3 text-sm mb-4">{msg}</div>}

        {items.length === 0 && (
          <div className="text-center py-6">
            <p className="text-gray-500 mb-3">등록된 아이템이 없습니다</p>
            <button onClick={addDefault} className="bg-poke-blue text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
              기본 아이템 5종 자동 추가
            </button>
          </div>
        )}

        <div className="divide-y">
          {items.map(item => (
            <div key={item.id} className="py-3 flex items-center gap-4">
              <div className="flex-1">
                <span className="font-medium">{item.name}</span>
                <span className="text-gray-400 text-sm ml-2">({item.type})</span>
              </div>
              <span className="text-poke-blue font-bold">{item.price}P</span>
              <label className="flex items-center gap-2 cursor-pointer">
                <div
                  onClick={() => toggleItem(item.id, item.enabled)}
                  className={`w-10 h-6 rounded-full transition-colors relative ${item.enabled ? 'bg-green-400' : 'bg-gray-300'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${item.enabled ? 'translate-x-5' : 'translate-x-1'}`} />
                </div>
                <span className="text-sm text-gray-500">{item.enabled ? '판매중' : '숨김'}</span>
              </label>
            </div>
          ))}
        </div>

        {items.length > 0 && (
          <form onSubmit={addItem} className="mt-4 pt-4 border-t flex gap-2">
            <select className="border rounded-lg px-3 py-2 text-sm" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
              <option value="ball">볼</option>
              <option value="potion">약</option>
              <option value="candy">사탕</option>
            </select>
            <input className="flex-1 border rounded-lg px-3 py-2 text-sm" placeholder="아이템 이름" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            <input type="number" className="w-20 border rounded-lg px-3 py-2 text-sm" value={form.price} onChange={e => setForm(f => ({ ...f, price: Number(e.target.value) }))} />
            <button className="bg-poke-blue text-white px-4 py-2 rounded-lg text-sm font-medium">추가</button>
          </form>
        )}
      </div>
    </div>
  )
}
