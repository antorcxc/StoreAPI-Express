// Import Prisma types and the shared database client.
import { Prisma } from '../../generated/prisma/client';
import { ApiError } from '../middleware/error.middleware';
import { prisma } from './prisma';

// Keep order responses and relation loading limited to the public API fields.
const orderSelect = {
  id: true,
  clientId: true,
  deliveryId: true,
  status: true,
  deliveryStatus: true,
  shippingAddress: true,
  totalAmount: true,
  deliveredAt: true,
  createdAt: true,
  productOrders: {
    select: {
      productId: true,
      quantity: true,
      unitPrice: true,
      product: { select: { id: true, name: true, sku: true } },
    },
  },
} satisfies Prisma.OrderSelect;

export type OrderWithLines = Prisma.OrderGetPayload<{ select: typeof orderSelect }>;

export interface CreateOrderInput {
  clientId: number;
  deliveryId?: number;
  shippingAddress: string;
  items: Array<{ productId: number; quantity: number }>;
}

export interface UpdateOrderInput {
  clientId?: number;
  status?: string;
  deliveryStatus?: string;
  shippingAddress?: string;
  deliveryId?: number | null;
  deliveredAt?: Date | null;
}

// Fetch order headers and their line items in one selection.
export function findOrders(): Promise<OrderWithLines[]> {
  return prisma.order.findMany({ select: orderSelect });
}

// Fetch one order with its public product snapshots.
export function findOrderById(id: number): Promise<OrderWithLines | null> {
  return prisma.order.findUnique({ where: { id }, select: orderSelect });
}

// Snapshot current product prices and create the order atomically.
export function createOrder(input: CreateOrderInput): Promise<OrderWithLines> {
  return prisma.$transaction(async (transaction) => {
    const client = await transaction.client.findUnique({
      where: { id: input.clientId },
      select: { id: true },
    });
    if (!client) {
      throw new ApiError(404, 'ORDER_CLIENT_NOT_FOUND', 'Client not found');
    }

    // Load all referenced products together to avoid per-line database queries.
    const products = await transaction.product.findMany({
      where: { id: { in: input.items.map((item) => item.productId) } },
      select: { id: true, salePrice: true },
    });
    const productsById = new Map(products.map((product) => [product.id, product]));
    const missingIds = input.items
      .filter((item) => !productsById.has(item.productId))
      .map((item) => item.productId);
    if (missingIds.length > 0) {
      throw new ApiError(404, 'ORDER_PRODUCTS_NOT_FOUND', 'One or more products do not exist', {
        productIds: missingIds,
      });
    }

    let totalAmount = new Prisma.Decimal(0);
    const productOrders = input.items.map((item) => {
      const product = productsById.get(item.productId);
      if (!product) {
        throw new Error('Product lookup changed unexpectedly');
      }
      totalAmount = totalAmount.plus(product.salePrice.mul(item.quantity));
      return {
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: product.salePrice,
      };
    });

    // Total includes only unit price times quantity; no tax, discount, or shipping fees.
    return transaction.order.create({
      data: {
        clientId: input.clientId,
        deliveryId: input.deliveryId,
        shippingAddress: input.shippingAddress,
        totalAmount,
        productOrders: { create: productOrders },
      },
      select: orderSelect,
    });
  });
}

// Update only the allowlisted order header and delivery metadata.
export function updateOrder(
  id: number,
  input: UpdateOrderInput,
): Promise<OrderWithLines> {
  const data: Prisma.OrderUncheckedUpdateInput = {};
  if (input.clientId !== undefined) data.clientId = input.clientId;
  if (input.status !== undefined) data.status = input.status;
  if (input.deliveryStatus !== undefined) data.deliveryStatus = input.deliveryStatus;
  if (input.shippingAddress !== undefined) data.shippingAddress = input.shippingAddress;
  if (input.deliveryId !== undefined) data.deliveryId = input.deliveryId;
  if (input.deliveredAt !== undefined) data.deliveredAt = input.deliveredAt;

  return prisma.$transaction(async (transaction) => {
    if (input.clientId !== undefined) {
      const client = await transaction.client.findUnique({
        where: { id: input.clientId },
        select: { id: true },
      });
      if (!client) {
        throw new ApiError(404, 'ORDER_CLIENT_NOT_FOUND', 'Client not found');
      }
    }
    return transaction.order.update({ where: { id }, data, select: orderSelect });
  });
}

// Delete the order; the schema cascades deletion to its line items.
export function deleteOrder(id: number): Promise<{ id: number }> {
  return prisma.order.delete({ where: { id }, select: { id: true } });
}
