import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import productsRouter from './routes/products.js'
import usersRouter from './routes/users.js'
import ordersRouter from './routes/orders.js'
import feedbacksRouter from './routes/feedbacks.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 4000
let MONGODB_URI = process.env.MONGODB_URI
let _mongoMemoryServer = null

async function ensureMongo() {
	if (MONGODB_URI) return
	// Start an in-memory MongoDB for local development when no URI provided
	try {
		const { MongoMemoryServer } = await import('mongodb-memory-server')
		_mongoMemoryServer = await MongoMemoryServer.create()
		MONGODB_URI = _mongoMemoryServer.getUri()
		console.warn('No MONGODB_URI found — started in-memory MongoDB for development.')
	} catch (e) {
		console.error('Failed to start in-memory MongoDB. Set MONGODB_URI in .env to use a real MongoDB.', e)
		process.exit(1)
	}
}

async function main() {
	await ensureMongo()
	await mongoose.connect(MONGODB_URI, { dbName: process.env.MONGODB_DB || undefined })
	console.log('Connected to MongoDB')

	app.use(cors())
	app.use(express.json())

	app.use('/api/products', productsRouter)
	app.use('/api/users', usersRouter)
	app.use('/api/orders', ordersRouter)
	app.use('/api/feedbacks', feedbacksRouter)

	app.get('/api/health', (req, res) => res.json({ ok: true }))

	app.listen(PORT, () => console.log(`AgriCraft backend listening on http://localhost:${PORT}`))
}

main().catch((err) => {
	console.error('Failed to start server', err)
	process.exit(1)
})

process.on('SIGINT', async () => {
	try { await mongoose.disconnect() } catch (e) { /* ignore */ }
	if (_mongoMemoryServer) await _mongoMemoryServer.stop()
	process.exit(0)
})
