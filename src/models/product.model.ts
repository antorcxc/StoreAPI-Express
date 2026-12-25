// Import generated Product types and the shared Prisma client.
import { Prisma, type Product } from '../../generated/prisma/client';
import { prisma } from './prisma';

// Keep reads limited to the public Product fields.
const productFields = {
  id: true,
  name: true,
  sku: true,
  salePrice: true,
  stockQuantity: true,
} satisfies Prisma.ProductSelect;

// Read all products using only the public fields in the Product model.
export function findProducts(): Promise<Product[]> {
  return prisma.product.findMany({ select: productFields });
}

// Find one product by its numeric primary key.
export function findProductById(id: number): Promise<Product | null> {
  return prisma.product.findUnique({ where: { id }, select: productFields });
}

// Create a product from the explicitly allowed fields.
export function createProduct(
  input: Pick<Prisma.ProductCreateInput, 'name' | 'sku' | 'salePrice' | 'stockQuantity'>,
): Promise<Product> {
  return prisma.product.create({
    data: {
      name: input.name,
      sku: input.sku,
      salePrice: input.salePrice,
      stockQuantity: input.stockQuantity,
    },
    select: productFields,
  });
}

// Update only provided Product fields.
export function updateProduct(
  id: number,
  input: Pick<Prisma.ProductUpdateInput, 'name' | 'sku' | 'salePrice' | 'stockQuantity'>,
): Promise<Product> {
  const data: Pick<Prisma.ProductUpdateInput, 'name' | 'sku' | 'salePrice' | 'stockQuantity'> = {};
  if (input.name !== undefined) data.name = input.name;
  if (input.sku !== undefined) data.sku = input.sku;
  if (input.salePrice !== undefined) data.salePrice = input.salePrice;
  if (input.stockQuantity !== undefined) data.stockQuantity = input.stockQuantity;

  return prisma.product.update({ where: { id }, data, select: productFields });
}

// Delete the product with the given primary key.
export function deleteProduct(id: number): Promise<Product> {
  return prisma.product.delete({ where: { id }, select: productFields });
}
