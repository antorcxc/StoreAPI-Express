// Load local environment settings and the Prisma 7 SQLite driver adapter.
import 'dotenv/config';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from '../../generated/prisma/client';
import path from 'node:path';

// Resolve SQLite URLs from the Prisma schema directory like the CLI does.
const datasourceUrl = process.env.DATABASE_URL;
if (!datasourceUrl?.startsWith('file:')) {
  throw new Error('DATABASE_URL must contain a SQLite file URL');
}
const databasePath = path.resolve(
  process.cwd(),
  'prisma',
  datasourceUrl.slice('file:'.length),
);

// Share one typed Prisma client across model operations.
export const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: `file:${databasePath}` }),
});
