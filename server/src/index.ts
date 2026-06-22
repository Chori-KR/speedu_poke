import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

import authRouter from './routes/auth'
import classroomRouter from './routes/classroom'
import pointsRouter from './routes/points'
import shopRouter from './routes/shop'
import meRouter from './routes/me'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 4000

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
app.use(express.json())

app.use('/api/auth', authRouter)
app.use('/api/classrooms', classroomRouter)
app.use('/api/points', pointsRouter)
app.use('/api/shop', shopRouter)
app.use('/api/me', meRouter)

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }))

app.listen(PORT, () => console.log(`서버 실행 중: http://localhost:${PORT}`))
