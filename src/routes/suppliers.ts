// Import the router, CRUD handlers, authentication, validation, and Zod.
import { Router } from 'express';
import {
  getSupplier,
  listSuppliers,
  patchSupplier,
  postSupplier,
  removeSupplier,
} from '../controllers/supplier.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validateRequest } from '../middleware/validate.middleware';
import { z } from 'zod';

// Reject invalid IDs, malformed emails, empty values, and unknown fields.
const idParams = z.object({
  id: z.coerce.number().int().positive(),
}).strict();

const createBody = z.object({
  name: z.string().trim().min(1),
  contactEmail: z.string().trim().email(),
}).strict();

const updateBody = z.object({
  name: z.string().trim().min(1).optional(),
  contactEmail: z.string().trim().email().optional(),
}).strict().refine((body) => Object.keys(body).length > 0, {
  message: 'At least one supplier field must be provided',
});

// Require a bearer token before registering validated supplier CRUD routes.
const suppliersRouter = Router();
suppliersRouter.use(authenticate);
suppliersRouter.get('/', listSuppliers);
suppliersRouter.post('/', validateRequest({ body: createBody }), postSupplier);
suppliersRouter.get('/:id', validateRequest({ params: idParams }), getSupplier);
suppliersRouter.patch(
  '/:id',
  validateRequest({ params: idParams, body: updateBody }),
  patchSupplier,
);
suppliersRouter.delete('/:id', validateRequest({ params: idParams }), removeSupplier);

// Export the router for app-level mounting.
export default suppliersRouter;
