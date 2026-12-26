import express from "express"
import { prisma } from "../lib/prisma.js"
import { protect } from "../middleware/authMiddleware.js"
import multer from "multer"
import path from "path"
import { randomUUID } from "crypto"
import bcrypt from "bcryptjs"

const router = express.Router()

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.resolve(process.cwd(), "uploads"))
  },
  filename: (req, file, cb) => {
    const extension = {
      "image/jpeg": ".jpg",
      "image/png": ".png",
      "image/webp": ".webp",
    }[file.mimetype]

    cb(null, `${randomUUID()}${extension}`)
  },
})

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ]

    if (!allowedTypes.includes(file.mimetype)) {
      return cb(new Error("Only JPG, PNG and WebP images are allowed."))
    }

    cb(null, true)
  },
})

// Get the logged-in user's latest profile
router.get("/", protect, async (req, res) => {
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
      return res.status(404).json({ message: "User not found." })
    }

    return res.json({ user })
  } catch (error) {
    console.error("Profile fetch error:", error)
    return res.status(500).json({
      message: "Could not load profile.",
    })
  }
})

// Update the logged-in user's profile
router.patch("/", protect, async (req, res) => {
  try {
    const {
      name,
      email,
      avatarUrl,
      phone,
      address,
    } = req.body || {}

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "Name is required.",
      })
    }

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        message: "Email is required.",
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })

    if (existingUser && existingUser.id !== req.user.id) {
      return res.status(409).json({
        message: "This email is already in use.",
      })
    }

    const data = {
      name: name.trim(),
      email: normalizedEmail,
    }

    if (avatarUrl !== undefined) {
      if (typeof avatarUrl !== "string" || avatarUrl.length > 2048) {
        return res.status(400).json({
          message: "Invalid profile photo URL.",
        })
      }
      data.avatarUrl = avatarUrl.trim() || null
    }

    if (phone !== undefined) {
      if (typeof phone !== "string" || phone.length > 30) {
        return res.status(400).json({
          message: "Invalid phone number.",
        })
      }
      data.phone = phone.trim() || null
    }

    if (address !== undefined) {
      if (typeof address !== "string" || address.length > 500) {
        return res.status(400).json({
          message: "Invalid address.",
        })
      }
      data.address = address.trim() || null
    }

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data,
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

    return res.json({
      message: "Profile updated successfully.",
      user: updatedUser,
    })
  } catch (error) {
    console.error("Profile update error:", error)

    return res.status(500).json({
      message: "Could not update profile.",
    })
  }
})

// Upload profile photo
router.post(
  "/photo",
  protect,
  (req, res, next) => {
    upload.single("photo")(req, res, (error) => {
      if (error) {
        return res.status(400).json({
          message: error.message || "Photo upload failed.",
        })
      }
      next()
    })
  },
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: "Please select a photo.",
        })
      }

      const avatarUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`

      const user = await prisma.user.update({
        where: { id: req.user.id },
        data: { avatarUrl },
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

      return res.json({
        message: "Profile photo uploaded successfully.",
        user,
      })
    } catch (error) {
      console.error("Photo upload error:", error)

      return res.status(500).json({
        message: "Could not save profile photo.",
      })
    }
  }
)

// Change logged-in user's password
router.patch("/password", protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {}

    // Validate required fields
    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      !currentPassword ||
      !newPassword
    ) {
      return res.status(400).json({
        message: "Current password and new password are required.",
      })
    }

    // Validate new password length
    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "New password must be at least 8 characters long.",
      })
    }

    if (Buffer.byteLength(newPassword, "utf8") > 72) {
      return res.status(400).json({
        message: "New password is too long.",
      })
    }

    // Get user's existing password hash
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        password: true,
      },
    })

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      })
    }

    // Verify current password
    const passwordMatches = await bcrypt.compare(
      currentPassword,
      user.password
    )

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Current password is incorrect.",
      })
    }

    // Prevent reusing the current password
    const samePassword = await bcrypt.compare(
      newPassword,
      user.password
    )

    if (samePassword) {
      return res.status(400).json({
        message: "Your new password must be different.",
      })
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 12)

    // Save new password
    await prisma.user.update({
      where: { id: req.user.id },
      data: {
        password: hashedPassword,
      },
    })

    return res.json({
      message: "Password changed successfully.",
    })
  } catch (error) {
    console.error("Password change error:", error)

    return res.status(500).json({
      message: "Could not change password.",
    })
  }
})

export default router
