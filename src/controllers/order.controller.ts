// Import Express types, Prisma types, and the shared API error.
import type { Request, RequestHandler, Response } from 'express';
import { ApiError } from '../middleware/error.middleware';
import {
  createOrder,
  deleteOrder,
  findOrderById,
  findOrders,
  type OrderWithLines,
  type UpdateOrderInput,
  updateOrder,
} from '../models/order.model';

// Forward asynchronous controller failures to the centralized JSON error handler.
function asyncHandler(
  handler: (request: Request, response: Response) => Promise<void>,
): RequestHandler {
  return (request, response, next): void => {
    void handler(request, response).catch((error: unknown) => {
      if (hasPrismaCode(error, 'P2025')) {
        next(new ApiError(404, 'ORDER_NOT_FOUND', 'Order not found'));
        return;
      }
      next(error);
    });
  };
}

// Read Prisma error codes without exposing database internals.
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

interface OrderParams {
  id: number;
}

interface CreateOrderBody {
  clientId: number;
  deliveryId?: number;
  shippingAddress: string;
  items: Array<{ productId: number; quantity: number }>;
}

interface UpdateOrderBody {
  clientId?: number;
  deliveryId?: number | null;
  deliveredAt?: string | null;
  status?: string;
  deliveryStatus?: string;
  shippingAddress?: string;
}

// Serialize Decimal money values explicitly as exact strings.
function serializeOrder(order: OrderWithLines) {
  return {
    ...order,
    totalAmount: order.totalAmount.toString(),
    productOrders: order.productOrders.map((line) => ({
      ...line,
      unitPrice: line.unitPrice.toString(),
    })),
  };
}

// Return every order with its lines and safe product details.
export const listOrders: RequestHandler = asyncHandler(async (_request, response) => {
  const orders = await findOrders();
  response.status(200).json(orders.map(serializeOrder));
});

// Return one order or a consistent JSON not-found response.
export const getOrder: RequestHandler = asyncHandler(async (request, response) => {
  const { id } = validated<OrderParams>(request, 'params');
  const order = await findOrderById(id);
  if (!order) {
    throw new ApiError(404, 'ORDER_NOT_FOUND', 'Order not found');
  }
  response.status(200).json(serializeOrder(order));
});

// Create the order and its price-snapshotted lines in one database transaction.
export const postOrder: RequestHandler = asyncHandler(async (request, response) => {
  const input = validated<CreateOrderBody>(request, 'body');
  const order = await createOrder(input);
  response.status(201).json(serializeOrder(order));
});

// PATCH is limited to order header and delivery metadata; line items and total are immutable here.
export const patchOrder: RequestHandler = asyncHandler(async (request, response) => {
  const { id } = validated<OrderParams>(request, 'params');
  const input = validated<UpdateOrderBody>(request, 'body');
  const data: UpdateOrderInput = {};
  if (input.clientId !== undefined) data.clientId = input.clientId;
  if (input.status !== undefined) data.status = input.status;
  if (input.deliveryStatus !== undefined) data.deliveryStatus = input.deliveryStatus;
  if (input.shippingAddress !== undefined) data.shippingAddress = input.shippingAddress;
  if (input.deliveryId !== undefined) data.deliveryId = input.deliveryId;
  if (input.deliveredAt !== undefined) {
    data.deliveredAt = input.deliveredAt === null ? null : new Date(input.deliveredAt);
  }

  const order = await updateOrder(id, data);
  response.status(200).json(serializeOrder(order));
});

// Delete an order and rely on the schema's ProductOrder cascade.
export const removeOrder: RequestHandler = asyncHandler(async (request, response) => {
  const { id } = validated<OrderParams>(request, 'params');
  await deleteOrder(id);
  response.status(204).end();
});
