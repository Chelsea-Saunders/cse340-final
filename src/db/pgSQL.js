import pg from 'pg';

const { Pool } = pg;

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

// Verify the PostgreSQL connection
pool.query('SELECT 1')
    .then(() => {
        console.log('Connected to PostgreSQL');
    })
    .catch(err => {
        console.error('Database connection error:', err.message);
    });

export default pool;