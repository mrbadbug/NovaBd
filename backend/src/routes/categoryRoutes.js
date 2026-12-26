import express from "express"
import { prisma } from "../lib/prisma.js"
import { protect, adminOnly } from "../middleware/authMiddleware.js"

const router = express.Router()

// GET: All categories (PUBLIC)
router.get("/", async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: { products: true },
        },
      },
      orderBy: { name: "asc" },
    })

    return res.json(categories)
  } catch (error) {
    console.error("Fetch categories error:", error)
    return res.status(500).json({
      message: "Could not fetch categories",
    })
  }
})

// CREATE: Category (ADMIN ONLY)
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { name } = req.body || {}

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "A valid category name is required",
      })
    }

    const category = await prisma.category.create({
      data: { name: name.trim() },
    })

    return res.status(201).json({
      message: "Category created successfully",
      category,
    })
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        message: "This category already exists",
      })
    }

    console.error("Create category error:", error)
    return res.status(500).json({
      message: "Could not create category",
    })
  }
})

// UPDATE: Category (ADMIN ONLY)
router.patch("/:id", protect, adminOnly, async (req, res) => {
  try {
    const id = Number(req.params.id)
    const { name } = req.body || {}

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        message: "Invalid category ID",
      })
    }

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "A valid category name is required",
      })
    }

    const category = await prisma.category.update({
      where: { id },
      data: { name: name.trim() },
    })

    return res.json({
      message: "Category updated successfully",
      category,
    })
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        message: "Category not found",
      })
    }

    if (error.code === "P2002") {
      return res.status(409).json({
        message: "This category name already exists",
      })
    }

    console.error("Update category error:", error)
    return res.status(500).json({
      message: "Could not update category",
    })
  }
})

// DELETE: Category (ADMIN ONLY)
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const id = Number(req.params.id)

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        message: "Invalid category ID",
      })
    }

    const category = await prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: { products: true },
        },
      },
    })

    if (!category) {
      return res.status(404).json({
        message: "Category not found",
      })
    }

    if (category._count.products > 0) {
      return res.status(409).json({
        message: "Move or remove this category's products before deleting it.",
      })
    }

    await prisma.category.delete({
      where: { id },
    })

    return res.json({
      message: "Category deleted successfully",
    })
  } catch (error) {
    console.error("Delete category error:", error)
    return res.status(500).json({
      message: "Could not delete category",
    })
  }
})

export default router
