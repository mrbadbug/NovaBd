
import jwt from "jsonwebtoken"

export function protect(req, res, next) {
  try {
    const token = req.cookies?.token

    if (!token) {
      return res.status(401).json({
        message: "Authentication required",
      })
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: "Authentication configuration error",
      })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    req.user = {
      id: decoded.id,
      role: decoded.role,
    }

    next()
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired authentication token",
    })
  }
}

export function adminOnly(req, res, next) {
  if (req.user?.role !== "ADMIN") {
    return res.status(403).json({
      message: "Administrator access required",
    })
  }

  next()
}
