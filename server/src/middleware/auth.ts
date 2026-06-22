import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

export interface AuthPayload {
  id: string
  role: 'teacher' | 'student'
  classroomId?: string
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload
    }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ error: '인증 필요' })

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET!) as AuthPayload
    next()
  } catch {
    res.status(401).json({ error: '유효하지 않은 토큰' })
  }
}

export function requireTeacher(req: Request, res: Response, next: NextFunction) {
  if (req.user?.role !== 'teacher') return res.status(403).json({ error: '교사 권한 필요' })
  next()
}

export function requireStudent(req: Request, res: Response, next: NextFunction) {
  if (req.user?.role !== 'student') return res.status(403).json({ error: '학생 권한 필요' })
  next()
}
