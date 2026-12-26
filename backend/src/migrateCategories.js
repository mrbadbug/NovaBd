import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function migrateCategories() {
  try {
    // Get all existing products
    const products = await prisma.product.findMany()

    // Get unique category names
    const categoryNames = [
      ...new Set(
        products
          .map(product => product.category?.trim())
          .filter(Boolean)
      ),
    ]

    console.log("Found categories:", categoryNames)

    // Create categories and connect products
    for (const name of categoryNames) {
      const category = await prisma.category.upsert({
        where: { name },
        update: {},
        create: { name },
      })

      await prisma.product.updateMany({
        where: { category: name },
        data: { categoryId: category.id },
      })

      console.log(`Connected category: ${name}`)
    }

    console.log("Category migration completed!")
  } catch (error) {
    console.error("Migration failed:", error)
  } finally {
    await prisma.$disconnect()
  }
}

migrateCategories()