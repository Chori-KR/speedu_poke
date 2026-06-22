export interface AuthUser {
  token: string
  name: string
  role: 'teacher' | 'student'
  classroomName?: string
}

export function saveAuth(user: AuthUser) {
  localStorage.setItem('token', user.token)
  localStorage.setItem('user', JSON.stringify(user))
}

export function loadAuth(): AuthUser | null {
  const raw = localStorage.getItem('user')
  return raw ? JSON.parse(raw) : null
}

export function clearAuth() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}
