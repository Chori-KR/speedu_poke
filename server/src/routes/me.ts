import { Router } from 'express'
import { requireAuth } from '../middleware/auth'
import prisma from '../lib/prisma'

const router = Router()

// 내 정보 (학생용)
router.get('/', requireAuth, async (req, res) => {
  if (req.user?.role !== 'student') return res.status(403).json({ error: '학생 전용' })

  const student = await prisma.student.findUnique({
    where: { id: req.user.id },
    include: {
      classroom: { select: { id: true, name: true, settings: true } },
      inventory: { include: { item: true } },
      pokemon: { orderBy: { caughtAt: 'desc' }, take: 6 },
      encounters: { where: { date: new Date().toISOString().slice(0, 10) } },
    },
  })
  if (!student) return res.status(404).json({ error: '학생을 찾을 수 없습니다' })

  const settings = student.classroom.settings as { dailyEncounterLimit: number }
  const todayCount = student.encounters[0]?.count ?? 0

  res.json({
    id: student.id,
    name: student.name,
    points: student.points,
    classroom: student.classroom,
    inventory: student.inventory,
    recentPokemon: student.pokemon,
    todayEncounters: todayCount,
    encountersLeft: Math.max(0, settings.dailyEncounterLimit - todayCount),
  })
})

export default router
