import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import prisma from '../lib/prisma'

const router = Router()

// 교사 로그인
router.post('/teacher/login', async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ error: '이메일과 비밀번호를 입력하세요' })

  const teacher = await prisma.teacher.findUnique({ where: { email } })
  if (!teacher) return res.status(401).json({ error: '이메일 또는 비밀번호가 틀렸습니다' })

  const valid = await bcrypt.compare(password, teacher.passwordHash)
  if (!valid) return res.status(401).json({ error: '이메일 또는 비밀번호가 틀렸습니다' })

  const token = jwt.sign({ id: teacher.id, role: 'teacher' }, process.env.JWT_SECRET!, { expiresIn: '7d' })
  res.json({ token, name: teacher.name, role: 'teacher' })
})

// 교사 회원가입
router.post('/teacher/register', async (req, res) => {
  const { name, email, password } = req.body
  if (!name || !email || !password) return res.status(400).json({ error: '모든 항목을 입력하세요' })

  const exists = await prisma.teacher.findUnique({ where: { email } })
  if (exists) return res.status(409).json({ error: '이미 사용 중인 이메일입니다' })

  const passwordHash = await bcrypt.hash(password, 10)
  const teacher = await prisma.teacher.create({ data: { name, email, passwordHash } })

  const token = jwt.sign({ id: teacher.id, role: 'teacher' }, process.env.JWT_SECRET!, { expiresIn: '7d' })
  res.status(201).json({ token, name: teacher.name, role: 'teacher' })
})

// 학생 로그인 (간편 코드)
router.post('/student/login', async (req, res) => {
  const { loginCode } = req.body
  if (!loginCode) return res.status(400).json({ error: '로그인 코드를 입력하세요' })

  const student = await prisma.student.findUnique({
    where: { loginCode },
    include: { classroom: true },
  })
  if (!student) return res.status(401).json({ error: '코드가 올바르지 않습니다' })

  const token = jwt.sign(
    { id: student.id, role: 'student', classroomId: student.classroomId },
    process.env.JWT_SECRET!,
    { expiresIn: '7d' }
  )
  res.json({ token, name: student.name, role: 'student', classroomName: student.classroom.name })
})

export default router
