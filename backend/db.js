import pg from 'pg';

// A pool keeps a few database connections open and shares them.
// It reads PGHOST, PGPORT, PGDATABASE, PGUSER and PGPASSWORD from .env.
const pool = new pg.Pool({ connectionTimeoutMillis: 5000 });

// If an unused connection breaks, show the problem but keep the server running.
pool.on('error', (error) => {
  console.error('Database connection problem:', error.message);
});

export default pool;
