// Import Express types, Prisma operations, and centralized API errors.
import type { Request, RequestHandler, Response } from 'express';
import type { Client, Prisma } from '../../generated/prisma/client';
import { ApiError } from '../middleware/error.middleware';
import {
  createClient,
  deleteClient,
  findClientById,
  findClients,
  updateClient,
} from '../models/client.model';

// Wrap async handlers so rejected promises reach Express 4 error middleware.
function asyncHandler(
  handler: (request: Request, response: Response) => Promise<void>,
): RequestHandler {
  return (request, response, next): void => {
    void handler(request, response).catch((error: unknown) => {
      if (hasPrismaCode(error, 'P2002')) {
        next(new ApiError(409, 'EMAIL_ALREADY_EXISTS', 'A client with this email already exists'));
        return;
      }
      if (hasPrismaCode(error, 'P2025')) {
        next(new ApiError(404, 'CLIENT_NOT_FOUND', 'Client not found'));
        return;
      }
      next(error);
    });
  };
}

// Safely identify Prisma errors without depending on generated runtime classes.
function hasPrismaCode(error: unknown, code: string): boolean {
  return typeof error === 'object'
    && error !== null
    && 'code' in error
    && error.code === code;
}

// Read the parsed section produced by the route's validation middleware.
function validated<T>(request: Request, section: 'body' | 'params'): T {
  const value = request.validated?.[section];
  if (value === undefined) {
    throw new ApiError(500, 'VALIDATION_MIDDLEWARE_ERROR', 'Request validation is not configured');
  }
  return value as T;
}

// Define the exact input fields accepted by the client endpoints.
interface ClientParams {
  id: number;
}

interface CreateClientBody {
  name: string;
  email: string;
  phone: string;
}

type UpdateClientBody = Partial<CreateClientBody>;

// Return every client record with only model fields.
export const listClients: RequestHandler = asyncHandler(async (_request, response) => {
  const clients: Client[] = await findClients();
  response.status(200).json(clients);
});

// Return one client or a consistent not-found response.
export const getClient: RequestHandler = asyncHandler(async (request, response) => {
  const { id } = validated<ClientParams>(request, 'params');
  const client = await findClientById(id);
  if (!client) {
    throw new ApiError(404, 'CLIENT_NOT_FOUND', 'Client not found');
  }
  response.status(200).json(client);
});

// Create a client from the validated allowlist and return it with 201 status.
export const postClient: RequestHandler = asyncHandler(async (request, response) => {
  const input = validated<CreateClientBody>(request, 'body');
  const client = await createClient({
    name: input.name,
    email: input.email,
    phone: input.phone,
  });
  response.status(201).json(client);
});

// Update only validated contact fields and return the updated record.
export const patchClient: RequestHandler = asyncHandler(async (request, response) => {
  const { id } = validated<ClientParams>(request, 'params');
  const input = validated<UpdateClientBody>(request, 'body');
  const data: Pick<Prisma.ClientUpdateInput, 'name' | 'email' | 'phone'> = {};
  if (input.name !== undefined) data.name = input.name;
  if (input.email !== undefined) data.email = input.email;
  if (input.phone !== undefined) data.phone = input.phone;

  const client = await updateClient(id, data);
  response.status(200).json(client);
});

// Delete a validated client and return an empty 204 response.
export const removeClient: RequestHandler = asyncHandler(async (request, response) => {
  const { id } = validated<ClientParams>(request, 'params');
  await deleteClient(id);
  response.status(204).end();
});
