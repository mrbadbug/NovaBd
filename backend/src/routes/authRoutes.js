
import express from "express"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { prisma } from "../lib/prisma.js"
import { protect, adminOnly } from "../middleware/authMiddleware.js"

const router = express.Router()

// REGISTER A NEW CUSTOMER
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body || {}

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" })
    }

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({ message: "Invalid input" })
    }

    if (name.trim().length < 2 || name.trim().length > 80) {
      return res.status(400).json({
        message: "Name must be between 2 and 80 characters",
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address",
      })
    }

    if (password.length < 8 || password.length > 72) {
      return res.status(400).json({
        message: "Password must be between 8 and 72 characters",
      })
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })

    if (existingUser) {
      return res.status(409).json({
        message: "Email is already registered",
      })
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role: "CUSTOMER",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatarUrl: true,
        phone: true,
        address: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    return res.status(201).json({
      message: "Account created successfully",
      user,
    })
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        message: "Email is already registered",
      })
    }

    console.error("Registration error:", error)

    return res.status(500).json({
      message: "Something went wrong during registration",
    })
  }
})

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {}

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required",
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      })
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    )

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid email or password",
      })
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured")
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    )

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
      path: "/",
    })

    return res.json({
      message: "Login successful",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
        phone: user.phone,
        address: user.address,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    })
  } catch (error) {
    console.error("Login error:", error)

    return res.status(500).json({
      message: "Something went wrong during login",
    })
  }
})

// LOGOUT
router.post("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  })

  return res.json({ message: "Logged out successfully" })
})

// GET CURRENT LOGGED-IN USER
router.get("/me", protect, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatarUrl: true,
        phone: true,
        address: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }

    return res.json({
      message: "Authentication successful",
      user,
    })
  } catch (error) {
    console.error("Get current user error:", error)

    return res.status(500).json({
      message: "Could not retrieve user information",
    })
  }
})

// ADMIN ACCESS TEST
router.get("/admin-test", protect, adminOnly, (req, res) => {
  return res.json({
    message: "Welcome to the NOVA admin area",
  })
})

// ADMIN: GET ALL REGISTERED CUSTOMERS
router.get("/admin/customers", protect, adminOnly, async (req, res) => {
  try {
    const customers = await prisma.user.findMany({
      where: { role: "CUSTOMER" },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        _count: {
          select: { orders: true },
        },
        orders: {
          select: { totalAmount: true },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    const customerData = customers.map(customer => {
      const totalSpent = customer.orders.reduce(
        (total, order) => total + order.totalAmount,
        0
      )

      return {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        createdAt: customer.createdAt,
        orderCount: customer._count.orders,
        totalSpent,
      }
    })

    return res.json(customerData)
  } catch (error) {
    console.error("Admin customers error:", error)

    return res.status(500).json({
      message: "Could not retrieve customers.",
    })
  }
})

export default router
