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

async function run() {
    console.log("--- SYSTEM DIAGNOSTIC START ---");
    try {
        console.log("1. Checking Hospitals table...");
        const hRes = await pool.query('SELECT id, name FROM hospitals LIMIT 5');
        console.log(`Found ${hRes.rows.length} hospitals.`, hRes.rows);

        console.log("\n2. Checking Network Broadcasts table...");
        const bRes = await pool.query('SELECT id, hospital_id, blood_type, status FROM network_broadcasts ORDER BY created_at DESC LIMIT 5');
        console.log(`Found ${bRes.rows.length} broadcasts.`, bRes.rows);

        console.log("\n3. Testing the exact GET /network/broadcasts JOIN query...");
        const jRes = await pool.query(`
            SELECT b.*, h.name as hospital_name, h.governorate
            FROM network_broadcasts b
            JOIN hospitals h ON b.hospital_id = h.id
            WHERE b.status = 'OPEN'
            ORDER BY b.created_at DESC
        `);
        console.log(`Join Query returned ${jRes.rows.length} results.`);
        if (jRes.rows.length > 0) {
            console.log("Sample Result:", {
                hospital: jRes.rows[0].hospital_name,
                blood: jRes.rows[0].blood_type,
                status: jRes.rows[0].status
            });
        } else if (bRes.rows.length > 0) {
            console.error("⚠️ WARNING: Broadcasts exist but the JOIN query returned 0! The hospital_id in broadcasts might not match any hospital in the hospitals table.");
        }
    } catch(e) {
        console.error("❌ DIAGNOSTIC ERROR:", e);
    } finally {
        pool.end();
        console.log("--- SYSTEM DIAGNOSTIC END ---");
    }
}
run();
