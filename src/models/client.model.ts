// Import the generated Client types and the shared Prisma database client.
import { Prisma, type Client } from '../../generated/prisma/client';
import { prisma } from './prisma';

// Read all client records using only the fields defined in the Client model.
export function findClients(): Promise<Client[]> {
  return prisma.client.findMany();
}

// Find one client by its numeric primary key.
export function findClientById(id: number): Promise<Client | null> {
  return prisma.client.findUnique({ where: { id } });
}

// Create a client from explicitly allowed contact fields.
export function createClient(input: Pick<Prisma.ClientCreateInput, 'name' | 'email' | 'phone'>): Promise<Client> {
  return prisma.client.create({
    data: {
      name: input.name,
      email: input.email,
      phone: input.phone,
    },
  });
}

// Update only provided, allowed contact fields.
export function updateClient(
  id: number,
  input: Pick<Prisma.ClientUpdateInput, 'name' | 'email' | 'phone'>,
): Promise<Client> {
  const data: Pick<Prisma.ClientUpdateInput, 'name' | 'email' | 'phone'> = {};
  if (input.name !== undefined) data.name = input.name;
  if (input.email !== undefined) data.email = input.email;
  if (input.phone !== undefined) data.phone = input.phone;

  return prisma.client.update({ where: { id }, data });
}

// Delete the client with the given primary key.
export function deleteClient(id: number): Promise<Client> {
  return prisma.client.delete({ where: { id } });
}
