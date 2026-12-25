// Import routing, handlers, authentication, validation, and Zod.
import { Router } from 'express';
import {
  getProduct,
  listProducts,
  patchProduct,
  postProduct,
  removeProduct,
} from '../controllers/product.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validateRequest } from '../middleware/validate.middleware';
import { z } from 'zod';

// Reject invalid IDs, negative prices, fractional stock, and unknown fields.
const idParams = z.object({
  id: z.coerce.number().int().positive(),
}).strict();

const createBody = z.object({
  name: z.string().trim().min(1),
  sku: z.string().trim().min(1),
  salePrice: z.number().finite().nonnegative(),
  stockQuantity: z.number().int().nonnegative(),
}).strict();

const updateBody = z.object({
  name: z.string().trim().min(1).optional(),
  sku: z.string().trim().min(1).optional(),
  salePrice: z.number().finite().nonnegative().optional(),
  stockQuantity: z.number().int().nonnegative().optional(),
}).strict().refine((body) => Object.keys(body).length > 0, {
  message: 'At least one product field must be provided',
});

// Require a bearer token before registering validated Product CRUD routes.
const productsRouter = Router();
productsRouter.use(authenticate);
productsRouter.get('/', listProducts);
productsRouter.post('/', validateRequest({ body: createBody }), postProduct);
productsRouter.get('/:id', validateRequest({ params: idParams }), getProduct);
productsRouter.patch(
  '/:id',
  validateRequest({ params: idParams, body: updateBody }),
  patchProduct,
);
productsRouter.delete('/:id', validateRequest({ params: idParams }), removeProduct);

// Export the router for app-level mounting.
export default productsRouter;
