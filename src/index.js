import express from 'express'
import "dotenv/config"
import authRoutes from './routes/authRoutes.js'
import bookRoutes from './routes/bookRoutes.js'
import { connectDb } from './lib/db.js'
import cors from "cors"
//import job from "./lib/cron.js"

const app = express()

const PORT = process.env.PORT || 3001

// job.start() 
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cors())

app.use("/api/auth", authRoutes)
app.use("/api/books", bookRoutes)




const startServer = async () => {
    await connectDb()
    app.listen(PORT, () => {
        console.log(`Server running on port: ${PORT}`)
    })
}

startServer()