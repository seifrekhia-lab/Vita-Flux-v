const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'VF',
    password: process.env.DB_PASSWORD || '12345',
    port: process.env.DB_PORT || 5432,
});

const seed = async () => {
    try {
        console.log('🌱 Seeding database...');

        // 1. Recreate Table to ensure consistency
        await pool.query('DROP TABLE IF EXISTS governorates CASCADE');
        await pool.query(`
            CREATE TABLE governorates (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL UNIQUE
            );
        `);

        // 2. Insert Governorates
        const govs = [
            'Cairo', 'Alexandria', 'Giza', 'Sharqia', 'Dakahlia', 
            'Beheira', 'Minya', 'Qalyubia', 'Sohag', 'Gharbia', 
            'Asyut', 'Monufia', 'Faiyum', 'Kafr El Sheikh', 'Qena', 
            'Damietta', 'Aswan', 'Ismailia', 'Luxor', 'Suez', 
            'Port Said', 'Red Sea', 'Matrouh', 'North Sinai', 'South Sinai'
        ];

        for (const gov of govs) {
            await pool.query('INSERT INTO governorates (name) VALUES ($1) ON CONFLICT (name) DO NOTHING', [gov]);
        }
        console.log('✅ Governorates seeded.');

        // 3. Ensure hospitals have the correct governorate data
        await pool.query('UPDATE hospitals SET governorate = $1 WHERE governorate IS NULL OR governorate = $2', ['Cairo', '']);

        console.log('🚀 Seeding completed successfully!');
        process.exit(0);
    } catch (e) {
        console.error('❌ Seeding failed:', e.message);
        process.exit(1);
    }
};

seed();
