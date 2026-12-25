// Import Express types, Supplier operations, and shared JSON API errors.
import type { Request, RequestHandler, Response } from 'express';
import type { Prisma, Supplier } from '../../generated/prisma/client';
import { ApiError } from '../middleware/error.middleware';
import {
  createSupplier,
  deleteSupplier,
  findSupplierById,
  findSuppliers,
  updateSupplier,
} from '../models/supplier.model';

// Forward asynchronous operation failures to Express 4 error middleware.
function asyncHandler(
  handler: (request: Request, response: Response) => Promise<void>,
): RequestHandler {
  return (request, response, next): void => {
    void handler(request, response).catch((error: unknown) => {
      if (hasPrismaCode(error, 'P2002')) {
        next(new ApiError(409, 'SUPPLIER_EMAIL_ALREADY_EXISTS', 'A supplier with this contact email already exists'));
        return;
      }
      if (hasPrismaCode(error, 'P2025')) {
        next(new ApiError(404, 'SUPPLIER_NOT_FOUND', 'Supplier not found'));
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

// Describe the exact fields accepted by supplier endpoints.
interface SupplierParams {
  id: number;
}

interface CreateSupplierBody {
  name: string;
  contactEmail: string;
}

type UpdateSupplierBody = Partial<CreateSupplierBody>;

// Return every supplier using only its public model fields.
export const listSuppliers: RequestHandler = asyncHandler(async (_request, response) => {
  const suppliers: Supplier[] = await findSuppliers();
  response.status(200).json(suppliers);
});

// Return a supplier by ID or a consistent JSON not-found response.
export const getSupplier: RequestHandler = asyncHandler(async (request, response) => {
  const { id } = validated<SupplierParams>(request, 'params');
  const supplier = await findSupplierById(id);
  if (!supplier) {
    throw new ApiError(404, 'SUPPLIER_NOT_FOUND', 'Supplier not found');
  }
  response.status(200).json(supplier);
});

// Create a supplier from its validated field allowlist.
export const postSupplier: RequestHandler = asyncHandler(async (request, response) => {
  const input = validated<CreateSupplierBody>(request, 'body');
  const supplier = await createSupplier({
    name: input.name,
    contactEmail: input.contactEmail,
  });
  response.status(201).json(supplier);
});

// Update only validated supplier fields and return the changed record.
export const patchSupplier: RequestHandler = asyncHandler(async (request, response) => {
  const { id } = validated<SupplierParams>(request, 'params');
  const input = validated<UpdateSupplierBody>(request, 'body');
  const data: Pick<Prisma.SupplierUpdateInput, 'name' | 'contactEmail'> = {};
  if (input.name !== undefined) data.name = input.name;
  if (input.contactEmail !== undefined) data.contactEmail = input.contactEmail;

  const supplier = await updateSupplier(id, data);
  response.status(200).json(supplier);
});

// Delete a supplier and return the standard empty 204 response.
export const removeSupplier: RequestHandler = asyncHandler(async (request, response) => {
  const { id } = validated<SupplierParams>(request, 'params');
  await deleteSupplier(id);
  response.status(204).end();
});
