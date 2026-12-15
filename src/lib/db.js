import { Pool, types } from 'pg';

// Return DATE columns as 'YYYY-MM-DD' strings (avoids timezone bugs)
types.setTypeParser(1082, (v) => v);

const connectionString =
  process.env.NODE_ENV === 'test' ? process.env.DATABASE_URL_TEST : process.env.DATABASE_URL;

// Reuse one pool during hot reload in dev
const pool = globalThis.pgPool || new Pool({ connectionString });
if (process.env.NODE_ENV !== 'production') globalThis.pgPool = pool;

export default pool;