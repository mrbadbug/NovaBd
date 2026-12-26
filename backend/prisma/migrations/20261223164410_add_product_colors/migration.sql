-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN     "selectedColor" TEXT;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "colors" TEXT[] DEFAULT ARRAY[]::TEXT[];
