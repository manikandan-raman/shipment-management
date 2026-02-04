import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '../../database/schema';

type PGDatabase = NodePgDatabase<typeof schema>;

type Transaction = Parameters<Parameters<(typeof db)['transaction']>[0]>[0];
