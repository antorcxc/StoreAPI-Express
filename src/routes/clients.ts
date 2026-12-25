// Import Express routing, JWT authentication, validation, and CRUD handlers.
import { Router } from 'express';
import {
  getClient,
  listClients,
  patchClient,
  postClient,
  removeClient,
} from '../controllers/client.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validateRequest } from '../middleware/validate.middleware';
import { z } from 'zod';

// Define strict schemas so extra request properties cannot reach the model.
const idParams = z.object({
  id: z.coerce.number().int().positive(),
}).strict();

const createBody = z.object({
  name: z.string().trim().min(1),
  email: z.string().trim().email(),
  phone: z.string().trim().min(1),
}).strict();

const updateBody = z.object({
  name: z.string().trim().min(1).optional(),
  email: z.string().trim().email().optional(),
  phone: z.string().trim().min(1).optional(),
}).strict().refine((body) => Object.keys(body).length > 0, {
  message: 'At least one client field must be provided',
});

// Protect client contact data and register validated CRUD endpoints.
const clientsRouter = Router();
clientsRouter.use(authenticate);
clientsRouter.get('/', listClients);
clientsRouter.post('/', validateRequest({ body: createBody }), postClient);
clientsRouter.get('/:id', validateRequest({ params: idParams }), getClient);
clientsRouter.patch(
  '/:id',
  validateRequest({ params: idParams, body: updateBody }),
  patchClient,
);
clientsRouter.delete('/:id', validateRequest({ params: idParams }), removeClient);

// Export the router for mounting by the application.
export default clientsRouter;
