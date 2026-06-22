import { Router } from 'express'
import { requireAuth, requireTeacher } from '../middleware/auth'
import prisma from '../lib/prisma'

const router = Router()

router.post('/grant', requireAuth, requireTeacher, async (req, res) => {
  const { studentIds, delta, reason } = req.body as { studentIds?: string[]; delta?: number; reason?: string }
  if (!studentIds?.length || delta == null || !reason) {
    return res.status(400).json({ error: '학생, 포인트, 사유를 모두 입력하세요' })
  }
  await prisma.$transaction([
    ...studentIds.map(id => prisma.student.update({ where: { id }, data: { points: { increment: delta } } })),
    prisma.pointLedger.createMany({
      data: studentIds.map(id => ({ studentId: id, delta, reason, createdBy: req.user!.id })),
    }),
  ])
  res.json({ message: `${studentIds.length}명에게 ${delta}P 지급 완료` })
})

router.get('/history/:classroomId', requireAuth, requireTeacher, async (req, res) => {
  const classroomId = req.params.classroomId as string
  const classroom = await prisma.classroom.findFirst({ where: { id: classroomId, teacherId: req.user!.id } })
  if (!classroom) return res.status(404).json({ error: '반을 찾을 수 없습니다' })
  const history = await prisma.pointLedger.findMany({
    where: { student: { classroomId } },
    include: { student: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
    take: 100,
  })
  res.json(history)
})

router.get('/my', requireAuth, async (req, res) => {
  if (req.user?.role !== 'student') return res.status(403).json({ error: '권한 없음' })
  const history = await prisma.pointLedger.findMany({
    where: { studentId: req.user.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })
  res.json(history)
})

export default router
