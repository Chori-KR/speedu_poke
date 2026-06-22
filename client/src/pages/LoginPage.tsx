import { useState } from 'react'
import { api } from '../lib/api'
import { saveAuth } from '../lib/auth'

interface Props {
  onLogin: () => void
}

export default function LoginPage({ onLogin }: Props) {
  const [mode, setMode] = useState<'student' | 'teacher' | 'register'>('student')
  const [form, setForm] = useState({ loginCode: '', email: '', password: '', name: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      let data
      if (mode === 'student') {
        data = await api.post('/auth/student/login', { loginCode: form.loginCode })
      } else if (mode === 'teacher') {
        data = await api.post('/auth/teacher/login', { email: form.email, password: form.password })
      } else {
        data = await api.post('/auth/teacher/register', { name: form.name, email: form.email, password: form.password })
      }
      saveAuth(data)
      onLogin()
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : '오류가 발생했습니다')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-poke-dark flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8">
        <div className="text-center mb-8">
          <div className="text-6xl mb-2">⚡</div>
          <h1 className="text-2xl font-bold text-poke-dark">스피드 포켓몬</h1>
          <p className="text-gray-500 text-sm mt-1">교육용 포켓몬 게임</p>
        </div>

        <div className="flex rounded-lg overflow-hidden border mb-6">
          {(['student', 'teacher'] as const).map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`flex-1 py-2 text-sm font-medium transition-colors ${mode === m || (mode === 'register' && m === 'teacher') ? 'bg-poke-blue text-white' : 'bg-gray-50 text-gray-600'}`}
            >
              {m === 'student' ? '학생' : '교사'}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-4">
          {mode === 'student' && (
            <input
              className="w-full border rounded-lg px-4 py-3 text-center text-xl font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-poke-blue"
              placeholder="로그인 코드 입력"
              value={form.loginCode}
              onChange={e => set('loginCode', e.target.value.toUpperCase())}
              maxLength={8}
              autoFocus
            />
          )}
          {(mode === 'teacher' || mode === 'register') && (
            <>
              {mode === 'register' && (
                <input className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-poke-blue" placeholder="이름" value={form.name} onChange={e => set('name', e.target.value)} />
              )}
              <input className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-poke-blue" type="email" placeholder="이메일" value={form.email} onChange={e => set('email', e.target.value)} />
              <input className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-poke-blue" type="password" placeholder="비밀번호" value={form.password} onChange={e => set('password', e.target.value)} />
            </>
          )}

          {error && <p className="text-red-500 text-sm text-center">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-poke-red text-white py-3 rounded-lg font-bold text-lg hover:bg-red-700 transition-colors disabled:opacity-50"
          >
            {loading ? '...' : mode === 'register' ? '가입하기' : '로그인'}
          </button>
        </form>

        {mode === 'teacher' && (
          <p className="text-center text-sm text-gray-500 mt-4">
            계정이 없으신가요?{' '}
            <button onClick={() => setMode('register')} className="text-poke-blue font-medium hover:underline">회원가입</button>
          </p>
        )}
        {mode === 'register' && (
          <p className="text-center text-sm text-gray-500 mt-4">
            <button onClick={() => setMode('teacher')} className="text-poke-blue font-medium hover:underline">← 로그인으로</button>
          </p>
        )}
      </div>
    </div>
  )
}
