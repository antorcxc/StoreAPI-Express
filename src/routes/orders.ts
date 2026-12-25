// Import routing, handlers, authentication, and Zod validation.
import { Router } from 'express';
import {
  getOrder,
  listOrders,
  patchOrder,
  postOrder,
  removeOrder,
} from '../controllers/order.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validateRequest } from '../middleware/validate.middleware';
import { z } from 'zod';

// Reject invalid IDs and unknown body fields at the API boundary.
const idParams = z.object({
  id: z.coerce.number().int().positive(),
}).strict();

const itemSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().positive(),
}).strict();

const createBody = z.object({
  clientId: z.number().int().positive(),
  deliveryId: z.number().int().positive().optional(),
  shippingAddress: z.string().trim().min(1),
  items: z.array(itemSchema).min(1).superRefine((items, context) => {
    const productIds = new Set<number>();
    items.forEach((item, index) => {
      if (productIds.has(item.productId)) {
        context.addIssue({
          code: 'custom',
          path: [index, 'productId'],
          message: 'A product may appear only once; combine its quantity into one line',
        });
      }
      productIds.add(item.productId);
    });
  }),
}).strict();

const updateBody = z.object({
  clientId: z.number().int().positive().optional(),
  deliveryId: z.number().int().positive().nullable().optional(),
  deliveredAt: z.iso.datetime().nullable().optional(),
  status: z.string().trim().min(1).optional(),
  deliveryStatus: z.string().trim().min(1).optional(),
  shippingAddress: z.string().trim().min(1).optional(),
}).strict().refine((body) => Object.keys(body).length > 0, {
  message: 'At least one order header or delivery field must be provided',
});

// Require a bearer token before registering validated Order CRUD routes.
const ordersRouter = Router();
ordersRouter.use(authenticate);
ordersRouter.get('/', listOrders);
ordersRouter.post('/', validateRequest({ body: createBody }), postOrder);
ordersRouter.get('/:id', validateRequest({ params: idParams }), getOrder);
ordersRouter.patch(
  '/:id',
  validateRequest({ params: idParams, body: updateBody }),
  patchOrder,
);
ordersRouter.delete('/:id', validateRequest({ params: idParams }), removeOrder);

// Export the router for app-level mounting.
export default ordersRouter;
