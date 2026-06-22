import { useEffect, useState } from 'react'
import { api } from '../../lib/api'

interface Classroom { id: string; name: string; _count: { students: number } }
interface Student { id: string; name: string; loginCode: string; points: number; _count: { pokemon: number } }

export default function ClassroomTab() {
  const [classrooms, setClassrooms] = useState<Classroom[]>([])
  const [selected, setSelected] = useState<Classroom | null>(null)
  const [students, setStudents] = useState<Student[]>([])
  const [newName, setNewName] = useState('')
  const [newStudent, setNewStudent] = useState('')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => { loadClassrooms() }, [])
  useEffect(() => { if (selected) loadStudents(selected.id) }, [selected])

  async function loadClassrooms() {
    const data = await api.get('/classrooms')
    setClassrooms(data)
    if (data.length && !selected) setSelected(data[0])
  }

  async function loadStudents(id: string) {
    const data = await api.get(`/classrooms/${id}/students`)
    setStudents(data)
  }

  async function createClassroom(e: React.FormEvent) {
    e.preventDefault()
    if (!newName.trim()) return
    setLoading(true)
    try {
      await api.post('/classrooms', { name: newName })
      setNewName('')
      await loadClassrooms()
    } finally { setLoading(false) }
  }

  async function addStudent(e: React.FormEvent) {
    e.preventDefault()
    if (!newStudent.trim() || !selected) return
    setLoading(true)
    try {
      const s = await api.post(`/classrooms/${selected.id}/students`, { name: newStudent })
      setMsg(`✅ ${s.name} 등록 완료! 코드: ${s.loginCode}`)
      setNewStudent('')
      await loadStudents(selected.id)
    } finally { setLoading(false) }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-5 shadow-sm border">
        <h2 className="font-bold text-lg mb-4">반 관리</h2>
        <div className="flex gap-2 flex-wrap mb-4">
          {classrooms.map(c => (
            <button
              key={c.id}
              onClick={() => setSelected(c)}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${selected?.id === c.id ? 'bg-poke-blue text-white border-poke-blue' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'}`}
            >
              {c.name} ({c._count.students}명)
            </button>
          ))}
        </div>
        <form onSubmit={createClassroom} className="flex gap-2">
          <input className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-poke-blue" placeholder="새 반 이름" value={newName} onChange={e => setNewName(e.target.value)} />
          <button disabled={loading} className="bg-poke-blue text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">반 생성</button>
        </form>
      </div>

      {selected && (
        <div className="bg-white rounded-xl p-5 shadow-sm border">
          <h2 className="font-bold text-lg mb-4">{selected.name} — 학생 목록</h2>
          {msg && <div className="bg-green-50 text-green-700 rounded-lg p-3 text-sm mb-4">{msg}</div>}

          <form onSubmit={addStudent} className="flex gap-2 mb-4">
            <input className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-poke-blue" placeholder="학생 이름" value={newStudent} onChange={e => setNewStudent(e.target.value)} />
            <button disabled={loading} className="bg-poke-red text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50">추가</button>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-gray-500">
                  <th className="text-left py-2 pr-4">이름</th>
                  <th className="text-left py-2 pr-4">로그인 코드</th>
                  <th className="text-right py-2 pr-4">포인트</th>
                  <th className="text-right py-2">포켓몬</th>
                </tr>
              </thead>
              <tbody>
                {students.map(s => (
                  <tr key={s.id} className="border-b hover:bg-gray-50">
                    <td className="py-2 pr-4 font-medium">{s.name}</td>
                    <td className="py-2 pr-4 font-mono text-poke-blue">{s.loginCode}</td>
                    <td className="py-2 pr-4 text-right">{s.points}P</td>
                    <td className="py-2 text-right">{s._count.pokemon}마리</td>
                  </tr>
                ))}
                {students.length === 0 && (
                  <tr><td colSpan={4} className="py-8 text-center text-gray-400">학생이 없습니다</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
