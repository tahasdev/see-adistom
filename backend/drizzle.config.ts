import { defineConfig } from 'drizzle-kit';
import * as dotenv from 'dotenv';
dotenv.config();

const rawUrl = process.env.DATABASE_DIRECT_URL || process.env.DB_BASE_URL || '';
const dbUrl = (rawUrl.includes(':5432') || rawUrl.includes(':6543') || rawUrl.includes('/postgres'))
  ? rawUrl
  : `${rawUrl}:5432/postgres`;

export default defineConfig({
  schema: './supabase/functions/_shared/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: dbUrl,
  },
});
