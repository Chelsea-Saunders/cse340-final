import pg from 'pg';

const { Pool } = pg;

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

// pool.query('SELECT NOW()')
//     .then(() => 
//         console.log('Connected to PostgreSQL'))
//     .catch(err => console.error(
//         'Datebase connection error:', err.message
// ));

pool.query(`
    SELECT current_database(),
           current_user,
           current_schema(),
           inet_server_addr(),
           to_regclass('public.inventory_reservations')
               AS reservation_table
`)
    .then(result => {
        console.log('Connected to PostgreSQL');
        console.log('Database info:', result.rows[0]);
    })
    .catch(err => {
        console.error('Database connection error:', err.message);
    });

export default pool;