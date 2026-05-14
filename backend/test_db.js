require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
});

pool.connect()
    .then(() => {
        console.log('✅ Connection Successful');
        process.exit(0);
    })
    .catch(e => {
        console.error('❌ Connection Failed:', e.message);
        process.exit(1);
    });
