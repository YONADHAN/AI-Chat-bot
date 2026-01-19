import express, { Request, Response } from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import { runGemini } from './gemini/gemini.client.js'
import { connectMongo } from './db/mongo.readonly.js'

import rateLimit from 'express-rate-limit'

dotenv.config()
const app = express()


const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests, please try again later.' },
})
app.use(limiter)

app.use(cors())
app.use(express.json())
console.log('GEMINI KEY EXISTS:', process.env.GEMINI_API_KEY)
console.log('GEMINI KEY PREFIX:', process.env.GEMINI_API_KEY?.slice(0, 6))

app.post('/chat', async (req: Request, res: Response) => {
  try {
    const { history, message } = req.body

    const result = await runGemini(history || [], message)

    res.json({ reply: result })
  } catch (err: any) {
    console.error(err)
    res.status(400).json({ error: err.message })
  }
})

connectMongo()

export default app
