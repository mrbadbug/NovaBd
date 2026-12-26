import profileRoutes from "./routes/profileRoutes.js"
import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"
import "dotenv/config"
import productRoutes from "./routes/productRoutes.js"
import authRoutes from "./routes/authRoutes.js"
import orderRoutes from "./routes/orderRoutes.js"
import categoryRoutes from "./routes/categoryRoutes.js"
import path from "path"
import reviewRoutes from "./routes/reviewRoutes.js"

const app = express()

// Middleware must come before routes
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}))

app.use(express.json())
app.post("/test-body", (req, res) => {
  console.log("Received body:", req.body)

  res.json({
    message: "Body received successfully",
    data: req.body,
  })
})
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())
app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")))

// Test route
app.get("/", (req, res) => {
  res.json({ message: "Welcome to NOVA API!" })
})

// API routes
app.use("/api/products", productRoutes)
app.use("/api/auth", authRoutes)
app.use("/api/profile", profileRoutes)
app.use("/api/orders", orderRoutes)
app.use("/api/categories", categoryRoutes)
app.use("/api/reviews", reviewRoutes)

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`NOVA backend running on port ${PORT}`)
})
