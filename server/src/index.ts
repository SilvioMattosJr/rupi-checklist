import express from "express"
import cors from "cors"
import { errorHandler } from "./middleware/error.js"
import vehicleRoutes from "./routes/vehicles.js"
import checklistRoutes from "./routes/checklists.js"
import { migrateOnStartup } from "./database/migrateOnStartup.js"

const app = express()
const PORT = Number(process.env.PORT) || 3000

app.use(cors())
app.use(express.json())

app.use("/vehicles", vehicleRoutes)
app.use("/", checklistRoutes)

app.get("/health", (_req, res) => {
  res.json({ status: "ok" })
})

app.use(errorHandler)

async function start() {
  await migrateOnStartup()
  app.listen(PORT, () => {
    console.log(`API running on port ${PORT}`)
  })
}

start().catch((err) => {
  console.error("Failed to start server:", err)
  process.exit(1)
})

export default app
