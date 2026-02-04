import { DB_CONNECTION_TOKEN } from '@/utils/constants';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { PGDatabase } from '../shared/types/database';
import * as schema from './schema';

@Module({
  providers: [
    {
      provide: DB_CONNECTION_TOKEN,
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const pool = new Pool({
          connectionString: configService.get<string>('DATABASE_URL'),
        });
        return drizzle(pool, {
          logger: false,
          schema,
          casing: 'snake_case',
        }) as PGDatabase;
      },
    },
  ],
  exports: [DB_CONNECTION_TOKEN],
})
export class DatabaseModule {}
