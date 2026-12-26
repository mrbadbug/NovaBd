
import multer from 'multer'
import path from 'path'
import { randomUUID } from 'crypto'
import fs from 'fs'
import express from 'express'
import { prisma } from '../lib/prisma.js'
import { protect, adminOnly } from '../middleware/authMiddleware.js'

const router = express.Router()

// Ensure product upload folder exists
const productUploadDir = path.resolve(
  process.cwd(),
  'uploads',
  'products'
)

fs.mkdirSync(productUploadDir, { recursive: true })

// Product image storage
const productStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, productUploadDir)
  },

  filename: (req, file, cb) => {
    const extensions = {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
    }

    const extension = extensions[file.mimetype]

    cb(null, `${randomUUID()}${extension}`)
  },
})

// Product image uploader
const productUpload = multer({
  storage: productStorage,

  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 10,
  },

  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    if (!allowedTypes.includes(file.mimetype)) {
      return cb(
        new Error('Only JPG, PNG and WebP images are allowed.')
      )
    }

    cb(null, true)
  },
})

// Validate product colors
function validateColors(colors) {
  if (!Array.isArray(colors)) return false
  if (colors.length > 20) return false

  return colors.every(
    color =>
      typeof color === 'string' &&
      color.trim().length > 0 &&
      color.trim().length <= 40
  )
}

// Validate product image URLs
function validateImages(images) {
  if (!Array.isArray(images)) return false
  if (images.length > 10) return false

  return images.every(
    url =>
      typeof url === 'string' &&
      url.trim().length > 0 &&
      url.trim().length <= 2048
  )
}

// UPLOAD MULTIPLE PRODUCT IMAGES
router.post(
  '/upload-images',
  protect,
  adminOnly,
  (req, res, next) => {
    productUpload.array('images', 10)(req, res, error => {
      if (error) {
        return res.status(400).json({
          message: error.message || 'Image upload failed.',
        })
      }

      next()
    })
  },
  async (req, res) => {
    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          message: 'Please select at least one image.',
        })
      }

      const images = req.files.map(file => ({
        url: `${req.protocol}://${req.get('host')}/uploads/products/${file.filename}`,
        filename: file.filename,
      }))

      return res.status(201).json({
        message: 'Product images uploaded successfully.',
        images,
      })
    } catch (error) {
      console.error('Product image upload error:', error)

      return res.status(500).json({
        message: 'Could not upload product images.',
      })
    }
  }
)

// CREATE PRODUCT
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const {
      name,
      categoryId,
      description,
      price,
      image,
      images = [],
      colors = [],
    } = req.body || {}

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      !Number.isInteger(categoryId) ||
      categoryId < 1 ||
      typeof price !== 'number' ||
      !Number.isFinite(price) ||
      price <= 0 ||
      (description !== undefined &&
        description !== null &&
        typeof description !== 'string') ||
      (image !== undefined &&
        image !== null &&
        typeof image !== 'string') ||
      !validateImages(images) ||
      !validateColors(colors)
    ) {
      return res.status(400).json({
        message: 'Valid product information and colors are required.',
      })
    }

    const category = await prisma.category.findUnique({
      where: { id: categoryId },
    })

    if (!category) {
      return res.status(400).json({
        message: 'Selected category does not exist.',
      })
    }

    const uniqueImages = [
      ...new Set(images.map(url => url.trim())),
    ]

    const coverImage =
      typeof image === 'string' && image.trim()
        ? image.trim()
        : uniqueImages[0] || null

    const product = await prisma.product.create({
      data: {
        name: name.trim(),
        categoryId,
        description: description ?? null,
        price,
        image: coverImage,
        images: uniqueImages,
        colors: [...new Set(colors.map(color => color.trim()))],
      },
      include: {
        category: true,
      },
    })

    return res.status(201).json({
      message: 'Product created successfully.',
      product,
    })
  } catch (error) {
    console.error('Create product error:', error)

    return res.status(500).json({
      message: 'Could not create product.',
    })
  }
})

// GET ALL PRODUCTS
router.get('/', async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: {
        category: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return res.json(products)
  } catch (error) {
    console.error('Fetch products error:', error)

    return res.status(500).json({
      message: 'Could not fetch products.',
    })
  }
})

// GET ONE PRODUCT
router.get('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id)

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        message: 'Invalid product ID.',
      })
    }

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
      },
    })

    if (!product) {
      return res.status(404).json({
        message: 'Product not found.',
      })
    }

    return res.json(product)
  } catch (error) {
    console.error('Fetch product error:', error)

    return res.status(500).json({
      message: 'Could not fetch product.',
    })
  }
})

// UPDATE PRODUCT
router.patch('/:id', protect, adminOnly, async (req, res) => {
  try {
    const id = Number(req.params.id)

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        message: 'Invalid product ID.',
      })
    }

    const allowedFields = [
      'name',
      'categoryId',
      'description',
      'price',
      'image',
      'images',
      'colors',
    ]

    const data = {}

    for (const field of allowedFields) {
      if (Object.hasOwn(req.body || {}, field)) {
        data[field] = req.body[field]
      }
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        message: 'Provide at least one field to update.',
      })
    }

    if (
      ('name' in data &&
        (typeof data.name !== 'string' || !data.name.trim())) ||
      ('categoryId' in data &&
        (!Number.isInteger(data.categoryId) || data.categoryId < 1)) ||
      ('price' in data &&
        (typeof data.price !== 'number' ||
          !Number.isFinite(data.price) ||
          data.price <= 0)) ||
      ('description' in data &&
        data.description !== null &&
        typeof data.description !== 'string') ||
      ('image' in data &&
        data.image !== null &&
        typeof data.image !== 'string') ||
      ('images' in data && !validateImages(data.images)) ||
      ('colors' in data && !validateColors(data.colors))
    ) {
      return res.status(400).json({
        message: 'One or more product fields are invalid.',
      })
    }

    if (typeof data.name === 'string') {
      data.name = data.name.trim()
    }

    if (Array.isArray(data.images)) {
      data.images = [
        ...new Set(data.images.map(url => url.trim())),
      ]

      // If image was not explicitly provided, use the first image.
      if (!('image' in data)) {
        data.image = data.images[0] || null
      }
    }

    if (typeof data.image === 'string') {
      data.image = data.image.trim()
    }

    if (Array.isArray(data.colors)) {
      data.colors = [
        ...new Set(data.colors.map(color => color.trim())),
      ]
    }

    if ('categoryId' in data) {
      const category = await prisma.category.findUnique({
        where: {
          id: data.categoryId,
        },
      })

      if (!category) {
        return res.status(400).json({
          message: 'Selected category does not exist.',
        })
      }
    }

    const product = await prisma.product.update({
      where: { id },
      data,
      include: {
        category: true,
      },
    })

    return res.json({
      message: 'Product updated successfully.',
      product,
    })
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({
        message: 'Product not found.',
      })
    }

    console.error('Update product error:', error)

    return res.status(500).json({
      message: 'Could not update product.',
    })
  }
})

// DELETE PRODUCT
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const id = Number(req.params.id)

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        message: 'Invalid product ID.',
      })
    }

    await prisma.product.delete({
      where: { id },
    })

    return res.json({
      message: 'Product deleted successfully.',
    })
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({
        message: 'Product not found.',
      })
    }

    if (error.code === 'P2003') {
      return res.status(409).json({
        message: 'This product belongs to an existing order and cannot be deleted.',
      })
    }

    console.error('Delete product error:', error)

    return res.status(500).json({
      message: 'Could not delete product.',
    })
  }
})

export default router
