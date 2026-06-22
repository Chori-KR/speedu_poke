import { Router } from 'express'
import { requireAuth, requireTeacher } from '../middleware/auth'
import prisma from '../lib/prisma'

const router = Router()

router.get('/:classroomId', requireAuth, async (req, res) => {
  const classroomId = req.params.classroomId as string
  const items = await prisma.shopItem.findMany({ where: { classroomId, enabled: true }, orderBy: { price: 'asc' } })
  res.json(items)
})

router.post('/buy', requireAuth, async (req, res) => {
  if (req.user?.role !== 'student') return res.status(403).json({ error: '학생만 구매 가능합니다' })
  const { itemId, quantity = 1 } = req.body as { itemId?: string; quantity?: number }
  if (!itemId) return res.status(400).json({ error: '아이템을 선택하세요' })
  const [student, item] = await Promise.all([
    prisma.student.findUnique({ where: { id: req.user.id } }),
    prisma.shopItem.findUnique({ where: { id: itemId } }),
  ])
  if (!student || !item) return res.status(404).json({ error: '정보를 찾을 수 없습니다' })
  if (!item.enabled) return res.status(400).json({ error: '판매 중이 아닌 아이템입니다' })
  const totalCost = item.price * quantity
  if (student.points < totalCost) return res.status(400).json({ error: `포인트가 부족합니다 (필요: ${totalCost}P)` })
  await prisma.$transaction([
    prisma.student.update({ where: { id: student.id }, data: { points: { decrement: totalCost } } }),
    prisma.inventory.upsert({
      where: { studentId_itemId: { studentId: student.id, itemId } },
      update: { quantity: { increment: quantity } },
      create: { studentId: student.id, itemId, quantity },
    }),
    prisma.pointLedger.create({
      data: { studentId: student.id, delta: -totalCost, reason: `상점: ${item.name} ×${quantity} 구매`, createdBy: student.id },
    }),
  ])
  res.json({ message: `${item.name} ${quantity}개 구매 완료`, remaining: student.points - totalCost })
})

router.post('/', requireAuth, requireTeacher, async (req, res) => {
  const { classroomId, type, name, price, effect } = req.body as Record<string, unknown>
  if (!classroomId || !type || !name || price == null) return res.status(400).json({ error: '모든 항목을 입력하세요' })
  const classroom = await prisma.classroom.findFirst({ where: { id: classroomId as string, teacherId: req.user!.id } })
  if (!classroom) return res.status(404).json({ error: '반을 찾을 수 없습니다' })
  const item = await prisma.shopItem.create({
    data: { classroomId: classroomId as string, type: type as string, name: name as string, price: price as number, effect: effect ?? {} },
  })
  res.status(201).json(item)
})

router.put('/:id', requireAuth, requireTeacher, async (req, res) => {
  const id = req.params.id as string
  const item = await prisma.shopItem.findUnique({ where: { id } })
  if (!item) return res.status(404).json({ error: '아이템을 찾을 수 없습니다' })
  const classroom = await prisma.classroom.findFirst({ where: { id: item.classroomId, teacherId: req.user!.id } })
  if (!classroom) return res.status(403).json({ error: '권한 없음' })
  const { name, price, effect, enabled } = req.body as Record<string, unknown>
  const updated = await prisma.shopItem.update({ where: { id }, data: { name: name as string, price: price as number, effect: effect as object, enabled: enabled as boolean } })
  res.json(updated)
})

router.delete('/:id', requireAuth, requireTeacher, async (req, res) => {
  const id = req.params.id as string
  const item = await prisma.shopItem.findUnique({ where: { id } })
  if (!item) return res.status(404).json({ error: '아이템을 찾을 수 없습니다' })
  const classroom = await prisma.classroom.findFirst({ where: { id: item.classroomId, teacherId: req.user!.id } })
  if (!classroom) return res.status(403).json({ error: '권한 없음' })
  await prisma.shopItem.update({ where: { id }, data: { enabled: false } })
  res.json({ message: '삭제 완료' })
})

export default router
