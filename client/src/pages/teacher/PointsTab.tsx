import { useEffect, useState } from 'react'
import { api } from '../../lib/api'

interface Classroom { id: string; name: string }
interface Student { id: string; name: string; points: number }

export default function PointsTab() {
  const [classrooms, setClassrooms] = useState<Classroom[]>([])
  const [classroomId, setClassroomId] = useState('')
  const [students, setStudents] = useState<Student[]>([])
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [delta, setDelta] = useState(10)
  const [reason, setReason] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => {
    api.get('/classrooms').then(d => {
      setClassrooms(d)
      if (d.length) setClassroomId(d[0].id)
    })
  }, [])

  useEffect(() => {
    if (!classroomId) return
    api.get(`/classrooms/${classroomId}/students`).then(setStudents)
    setSelected(new Set())
  }, [classroomId])

  function toggleAll() {
    if (selected.size === students.length) setSelected(new Set())
    else setSelected(new Set(students.map(s => s.id)))
  }

  async function grant(e: React.FormEvent) {
    e.preventDefault()
    if (!selected.size || !reason) return
    try {
      const res = await api.post('/points/grant', { studentIds: [...selected], delta, reason })
      setMsg(res.message)
      setReason('')
      api.get(`/classrooms/${classroomId}/students`).then(setStudents)
    } catch (e: unknown) {
      setMsg(e instanceof Error ? e.message : '오류')
    }
  }

  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border">
      <h2 className="font-bold text-lg mb-4">포인트 지급</h2>

      <div className="flex gap-3 mb-4">
        <select className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-poke-blue" value={classroomId} onChange={e => setClassroomId(e.target.value)}>
          {classrooms.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {msg && <div className="bg-green-50 text-green-700 rounded-lg p-3 text-sm mb-4">{msg}</div>}

      <div className="border rounded-lg mb-4 overflow-hidden">
        <div className="bg-gray-50 px-4 py-2 flex items-center gap-3 border-b">
          <input type="checkbox" checked={selected.size === students.length && students.length > 0} onChange={toggleAll} className="w-4 h-4" />
          <span className="text-sm font-medium text-gray-600">전체 선택 ({selected.size}/{students.length})</span>
        </div>
        <div className="divide-y max-h-64 overflow-y-auto">
          {students.map(s => (
            <label key={s.id} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 cursor-pointer">
              <input type="checkbox" checked={selected.has(s.id)} onChange={() => {
                const n = new Set(selected)
                n.has(s.id) ? n.delete(s.id) : n.add(s.id)
                setSelected(n)
              }} className="w-4 h-4" />
              <span className="flex-1 font-medium">{s.name}</span>
              <span className="text-gray-500 text-sm">{s.points}P</span>
            </label>
          ))}
        </div>
      </div>

      <form onSubmit={grant} className="space-y-3">
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="text-sm text-gray-600 mb-1 block">포인트</label>
            <input type="number" className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-poke-blue" value={delta} onChange={e => setDelta(Number(e.target.value))} />
          </div>
          <div className="flex-1">
            <label className="text-sm text-gray-600 mb-1 block">사유</label>
            <input className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-poke-blue" placeholder="예: 수업 참여" value={reason} onChange={e => setReason(e.target.value)} />
          </div>
        </div>
        <button disabled={!selected.size || !reason} className="w-full bg-poke-yellow text-poke-dark font-bold py-3 rounded-lg hover:bg-yellow-400 disabled:opacity-40 transition-colors">
          {selected.size}명에게 {delta}P 지급
        </button>
      </form>
    </div>
  )
}
