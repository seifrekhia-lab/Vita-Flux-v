require('dotenv').config();
const { Pool } = require('pg');
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASS ? String(process.env.DB_PASS) : undefined,
    ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false 
});

pool.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'blood_batches'")
    .then(r => console.log("Blood Batches Columns:", r.rows.map(row => row.column_name)))
    .catch(e => console.error(e))
    .finally(() => pool.end());
