// Import Express types, Prisma operations, and centralized API errors.
import type { Request, RequestHandler, Response } from 'express';
import { Prisma, type Product } from '../../generated/prisma/client';
import { ApiError } from '../middleware/error.middleware';
import {
  createProduct,
  deleteProduct,
  findProductById,
  findProducts,
  updateProduct,
} from '../models/product.model';

// Wrap async handlers so rejected promises reach Express 4 error middleware.
function asyncHandler(
  handler: (request: Request, response: Response) => Promise<void>,
): RequestHandler {
  return (request, response, next): void => {
    void handler(request, response).catch((error: unknown) => {
      if (hasPrismaCode(error, 'P2002')) {
        next(new ApiError(409, 'PRODUCT_SKU_ALREADY_EXISTS', 'A product with this SKU already exists'));
        return;
      }
      if (hasPrismaCode(error, 'P2025')) {
        next(new ApiError(404, 'PRODUCT_NOT_FOUND', 'Product not found'));
        return;
      }
      next(error);
    });
  };
}

// Identify Prisma constraint errors without exposing database internals.
function hasPrismaCode(error: unknown, code: string): boolean {
  return typeof error === 'object'
    && error !== null
    && 'code' in error
    && error.code === code;
}

// Read the parsed request section stored by validation middleware.
function validated<T>(request: Request, section: 'body' | 'params'): T {
  const value = request.validated?.[section];
  if (value === undefined) {
    throw new ApiError(500, 'VALIDATION_MIDDLEWARE_ERROR', 'Request validation is not configured');
  }
  return value as T;
}

// Describe the exact fields accepted by product endpoints.
interface ProductParams {
  id: number;
}

interface ProductBody {
  name?: string;
  sku?: string;
  salePrice?: number;
  stockQuantity?: number;
}

interface CreateProductBody extends ProductBody {
  name: string;
  sku: string;
  salePrice: number;
  stockQuantity: number;
}

// Serialize Decimal prices as exact strings instead of lossy JS numbers.
function serializeProduct(product: Product) {
  return {
    id: product.id,
    name: product.name,
    sku: product.sku,
    salePrice: product.salePrice.toString(),
    stockQuantity: product.stockQuantity,
  };
}

// Return every product with only its public fields.
export const listProducts: RequestHandler = asyncHandler(async (_request, response) => {
  const products = await findProducts();
  response.status(200).json(products.map(serializeProduct));
});

// Return a product by ID or a consistent JSON not-found response.
export const getProduct: RequestHandler = asyncHandler(async (request, response) => {
  const { id } = validated<ProductParams>(request, 'params');
  const product = await findProductById(id);
  if (!product) {
    throw new ApiError(404, 'PRODUCT_NOT_FOUND', 'Product not found');
  }
  response.status(200).json(serializeProduct(product));
});

// Create a product from validated fields and convert its price to Prisma Decimal.
export const postProduct: RequestHandler = asyncHandler(async (request, response) => {
  const input = validated<CreateProductBody>(request, 'body');
  const product = await createProduct({
    name: input.name,
    sku: input.sku,
    salePrice: new Prisma.Decimal(input.salePrice),
    stockQuantity: input.stockQuantity,
  });
  response.status(201).json(serializeProduct(product));
});

// Update only validated fields, converting salePrice to Decimal when provided.
export const patchProduct: RequestHandler = asyncHandler(async (request, response) => {
  const { id } = validated<ProductParams>(request, 'params');
  const input = validated<ProductBody>(request, 'body');
  const data: Pick<Prisma.ProductUpdateInput, 'name' | 'sku' | 'salePrice' | 'stockQuantity'> = {};
  if (input.name !== undefined) data.name = input.name;
  if (input.sku !== undefined) data.sku = input.sku;
  if (input.salePrice !== undefined) data.salePrice = new Prisma.Decimal(input.salePrice);
  if (input.stockQuantity !== undefined) data.stockQuantity = input.stockQuantity;

  const product = await updateProduct(id, data);
  response.status(200).json(serializeProduct(product));
});

// Delete a validated product and return the standard empty 204 response.
export const removeProduct: RequestHandler = asyncHandler(async (request, response) => {
  const { id } = validated<ProductParams>(request, 'params');
  await deleteProduct(id);
  response.status(204).end();
});
