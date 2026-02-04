import { configDotenv } from 'dotenv';
import { defineConfig } from 'drizzle-kit';

configDotenv();

export default defineConfig({
  schema: './src/database/schema/index.ts',
  out: './src/database/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
  migrations: {
    table: 'drizzle_migrations',
    schema: 'public',
  },
  casing: 'snake_case',
  verbose: true,
  strict: true,
});
