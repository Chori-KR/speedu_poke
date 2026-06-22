import { useState } from 'react'
import LoginPage from './pages/LoginPage'
import TeacherApp from './pages/teacher/TeacherApp'
import StudentApp from './pages/student/StudentApp'
import { loadAuth, clearAuth, type AuthUser } from './lib/auth'
import './index.css'

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(() => loadAuth())

  function handleLogin() {
    setUser(loadAuth())
  }

  function handleLogout() {
    clearAuth()
    setUser(null)
  }

  if (!user) return <LoginPage onLogin={handleLogin} />
  if (user.role === 'teacher') return <TeacherApp teacherName={user.name} onLogout={handleLogout} />
  return <StudentApp studentName={user.name} onLogout={handleLogout} />
}
