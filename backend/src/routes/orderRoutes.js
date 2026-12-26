import express from "express"
import { prisma } from "../lib/prisma.js"
import { protect, adminOnly} from "../middleware/authMiddleware.js"

const router = express.Router()

// Create a new order
router.post("/", protect, async (req, res) => {
  try {
    const { items, shippingName, shippingEmail, shippingPhone, shippingAddress } =
      req.body || {}

    if (
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > 50
    ) {
      return res.status(400).json({
        message: "Your cart is empty or invalid.",
      })
    }

    if (
      typeof shippingName !== "string" ||
      !shippingName.trim() ||
      typeof shippingEmail !== "string" ||
      !shippingEmail.trim() ||
      typeof shippingPhone !== "string" ||
      !shippingPhone.trim() ||
      typeof shippingAddress !== "string" ||
      !shippingAddress.trim()
    ) {
      return res.status(400).json({
        message: "Please provide complete shipping information.",
      })
    }

    const quantities = new Map()

    for (const item of items) {
      const productId = Number(item.productId)
      const quantity = Number(item.quantity)

      if (
        !Number.isInteger(productId) ||
        productId <= 0 ||
        !Number.isInteger(quantity) ||
        quantity <= 0 ||
        quantity > 100
      ) {
        return res.status(400).json({
          message: "Invalid product or quantity.",
        })
      }

      quantities.set(
        productId,
        (quantities.get(productId) || 0) + quantity
      )
    }

    const productIds = [...quantities.keys()]

    const products = await prisma.product.findMany({
      where: {
        id: { in: productIds },
      },
    })

    if (products.length !== productIds.length) {
      return res.status(400).json({
        message: "One or more products are unavailable.",
      })
    }

    const productMap = new Map(
      products.map(product => [product.id, product])
    )

    const orderItems = productIds.map(productId => {
      const product = productMap.get(productId)

      return {
        productId,
        quantity: quantities.get(productId),
        price: product.price,
      }
    })

    const totalAmount = orderItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    )

    const order = await prisma.order.create({
      data: {
        userId: req.user.id,
        totalAmount,
        shippingName: shippingName.trim(),
        shippingEmail: shippingEmail.trim().toLowerCase(),
        shippingPhone: shippingPhone.trim(),
        shippingAddress: shippingAddress.trim(),
        items: {
          create: orderItems,
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    })

    return res.status(201).json({
      message: "Order placed successfully.",
      order,
    })
  } catch (error) {
    console.error("Create order error:", error)

    return res.status(500).json({
      message: "Could not place your order.",
    })
  }
})

// Get orders belonging to the logged-in customer
router.get("/my-orders", protect, async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: {
        userId: req.user.id,
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    return res.json(orders)
  } catch (error) {
    console.error("Get orders error:", error)

    return res.status(500).json({
      message: "Could not retrieve orders.",
    })
  }
})

// Admin: Get all customer orders
router.get("/admin/all", protect, adminOnly, async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    return res.json(orders)
  } catch (error) {
    console.error("Admin orders error:", error)

    return res.status(500).json({
      message: "Could not retrieve orders.",
    })
  }
})

// Admin: Update order status
router.patch("/admin/:id/status", protect, adminOnly, async (req, res) => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body || {}

    const allowedStatuses = [
      "PENDING",
      "PROCESSING",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED",
    ]

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid order ID.",
      })
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid order status.",
      })
    }

    const order = await prisma.order.update({
      where: { id },
      data: { status },
    })

    return res.json({
      message: "Order status updated successfully.",
      order,
    })
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        message: "Order not found.",
      })
    }

    console.error("Update order status error:", error)

    return res.status(500).json({
      message: "Could not update order status.",
    })
  }
})


export default router
