import { Router } from 'express'
import { requireAuth, requireTeacher } from '../middleware/auth'
import prisma from '../lib/prisma'

const router = Router()

router.get('/', requireAuth, requireTeacher, async (req, res) => {
  const classrooms = await prisma.classroom.findMany({
    where: { teacherId: req.user!.id },
    include: { _count: { select: { students: true } } },
    orderBy: { createdAt: 'asc' },
  })
  res.json(classrooms)
})

router.post('/', requireAuth, requireTeacher, async (req, res) => {
  const { name } = req.body as { name?: string }
  if (!name) return res.status(400).json({ error: '반 이름을 입력하세요' })
  const classroom = await prisma.classroom.create({ data: { name, teacherId: req.user!.id } })
  res.status(201).json(classroom)
})

router.put('/:id/settings', requireAuth, requireTeacher, async (req, res) => {
  const id = req.params.id as string
  const classroom = await prisma.classroom.findFirst({ where: { id, teacherId: req.user!.id } })
  if (!classroom) return res.status(404).json({ error: '반을 찾을 수 없습니다' })
  const updated = await prisma.classroom.update({ where: { id }, data: { settings: req.body.settings } })
  res.json(updated)
})

router.get('/:id/students', requireAuth, requireTeacher, async (req, res) => {
  const id = req.params.id as string
  const classroom = await prisma.classroom.findFirst({ where: { id, teacherId: req.user!.id } })
  if (!classroom) return res.status(404).json({ error: '반을 찾을 수 없습니다' })
  const students = await prisma.student.findMany({
    where: { classroomId: id },
    include: { _count: { select: { pokemon: true } } },
    orderBy: { name: 'asc' },
  })
  res.json(students)
})

router.post('/:id/students', requireAuth, requireTeacher, async (req, res) => {
  const id = req.params.id as string
  const classroom = await prisma.classroom.findFirst({ where: { id, teacherId: req.user!.id } })
  if (!classroom) return res.status(404).json({ error: '반을 찾을 수 없습니다' })
  const { name } = req.body as { name?: string }
  if (!name) return res.status(400).json({ error: '학생 이름을 입력하세요' })
  const code = classroom.id.slice(0, 4).toUpperCase() + Math.floor(1000 + Math.random() * 9000)
  const student = await prisma.student.create({ data: { name, loginCode: code, classroomId: id } })
  const items = await prisma.shopItem.findMany({ where: { classroomId: id, enabled: true } })
  if (items.length > 0) {
    await prisma.inventory.createMany({
      data: items.map(item => ({ studentId: student.id, itemId: item.id, quantity: 0 })),
      skipDuplicates: true,
    })
  }
  res.status(201).json(student)
})

export default router
