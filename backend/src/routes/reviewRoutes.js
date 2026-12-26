import express from "express"
import { prisma } from "../lib/prisma.js"
import { protect } from "../middleware/authMiddleware.js"

const router = express.Router()

// GET /api/reviews/product/:productId
// Get reviews and average rating for a product
router.get("/product/:productId", async (req, res) => {
  try {
    const productId = Number(req.params.productId)

    if (!Number.isInteger(productId) || productId < 1) {
      return res.status(400).json({ message: "Invalid product ID." })
    }

    const reviews = await prisma.review.findMany({
      where: { productId },
      include: {
        user: {
          select: { id: true, name: true, avatarUrl: true },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    const rating = await prisma.review.aggregate({
      where: { productId },
      _avg: { rating: true },
      _count: { rating: true },
    })

    res.json({
      reviews,
      averageRating: rating._avg.rating || 0,
      totalReviews: rating._count.rating,
    })
  } catch (error) {
    console.error("Get reviews error:", error)
    res.status(500).json({ message: "Could not load reviews." })
  }
})

// POST /api/reviews/:productId
// Only customers who purchased the product can review it
router.post("/:productId", protect, async (req, res) => {
  try {
    const productId = Number(req.params.productId)
    const { rating, comment } = req.body || {}
    const numericRating = Number(rating)

    if (!Number.isInteger(productId) || productId < 1) {
      return res.status(400).json({ message: "Invalid product ID." })
    }

    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5." })
    }

    if (comment !== undefined && comment !== null && typeof comment !== "string") {
      return res.status(400).json({ message: "Invalid review comment." })
    }

    if (typeof comment === "string" && comment.length > 1000) {
      return res.status(400).json({ message: "Review must be 1000 characters or fewer." })
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true },
    })

    if (!product) {
      return res.status(404).json({ message: "Product not found." })
    }

    const purchase = await prisma.orderItem.findFirst({
      where: {
        productId,
        order: {
          userId: req.user.id,
          status: "DELIVERED",
        },
      },
    })

    if (!purchase) {
      return res.status(403).json({
        message: "You can review this product after its order is delivered.",
      })
    }

    const review = await prisma.review.upsert({
      where: {
        userId_productId: {
          userId: req.user.id,
          productId,
        },
      },
      update: {
        rating: numericRating,
        comment: comment?.trim() || null,
      },
      create: {
        userId: req.user.id,
        productId,
        rating: numericRating,
        comment: comment?.trim() || null,
      },
      include: {
        user: {
          select: { id: true, name: true, avatarUrl: true },
        },
      },
    })

    res.status(200).json({
      message: "Review saved successfully.",
      review,
    })
  } catch (error) {
    console.error("Create review error:", error)
    res.status(500).json({ message: "Could not save review." })
  }
})

// DELETE /api/reviews/:reviewId
// Customers can delete only their own reviews
router.delete("/:reviewId", protect, async (req, res) => {
  try {
    const reviewId = Number(req.params.reviewId)

    if (!Number.isInteger(reviewId) || reviewId < 1) {
      return res.status(400).json({ message: "Invalid review ID." })
    }

    const review = await prisma.review.findUnique({
      where: { id: reviewId },
    })

    if (!review) {
      return res.status(404).json({ message: "Review not found." })
    }

    if (review.userId !== req.user.id) {
      return res.status(403).json({ message: "You cannot delete this review." })
    }

    await prisma.review.delete({
      where: { id: reviewId },
    })

    res.json({ message: "Review deleted successfully." })
  } catch (error) {
    console.error("Delete review error:", error)
    res.status(500).json({ message: "Could not delete review." })
  }
})

export default router
