// Import generated Supplier types and the shared Prisma client.
import { Prisma, type Supplier } from '../../generated/prisma/client';
import { prisma } from './prisma';

// Read all suppliers using only defined Supplier model fields.
export function findSuppliers(): Promise<Supplier[]> {
  return prisma.supplier.findMany();
}

// Find one supplier by its numeric primary key.
export function findSupplierById(id: number): Promise<Supplier | null> {
  return prisma.supplier.findUnique({ where: { id } });
}

// Create a supplier from explicitly allowed fields.
export function createSupplier(
  input: Pick<Prisma.SupplierCreateInput, 'name' | 'contactEmail'>,
): Promise<Supplier> {
  return prisma.supplier.create({
    data: {
      name: input.name,
      contactEmail: input.contactEmail,
    },
  });
}

// Update only provided supplier name and contact email fields.
export function updateSupplier(
  id: number,
  input: Pick<Prisma.SupplierUpdateInput, 'name' | 'contactEmail'>,
): Promise<Supplier> {
  const data: Pick<Prisma.SupplierUpdateInput, 'name' | 'contactEmail'> = {};
  if (input.name !== undefined) data.name = input.name;
  if (input.contactEmail !== undefined) data.contactEmail = input.contactEmail;

  return prisma.supplier.update({ where: { id }, data });
}

// Delete the supplier with the given primary key.
export function deleteSupplier(id: number): Promise<Supplier> {
  return prisma.supplier.delete({ where: { id } });
}
