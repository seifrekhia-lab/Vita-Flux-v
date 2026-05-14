require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "*", methods: ["GET", "POST"] }
});

app.use(cors());
app.use(express.json());

io.on('connection', (socket) => {
    console.log('⚡ User connected:', socket.id);
    socket.on('disconnect', () => console.log('👋 User disconnected'));
});

// Make io accessible globally
global.io = io;

// ── DB CONNECTION ─────────────────────────────────────────
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASS ? String(process.env.DB_PASS) : undefined,
    ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false 
});

pool.connect()
    .then(async () => {
        console.log('✅ PostgreSQL connected (VitaFlux Engine)');
        
        // ── DB SCHEMA ──────────────────────────────────────────────
        await pool.query(`
            CREATE TABLE IF NOT EXISTS hospitals (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                governorate VARCHAR(100) DEFAULT 'Cairo',
                address TEXT,
                phone VARCHAR(20) DEFAULT '+20 2 1234 5678',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS admins (
                id SERIAL PRIMARY KEY,
                hospital_id INTEGER REFERENCES hospitals(id),
                full_name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                role VARCHAR(50) DEFAULT 'admin',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS blood_batches (
                id SERIAL PRIMARY KEY,
                hospital_id INTEGER REFERENCES hospitals(id),
                unit_number VARCHAR(50),
                blood_type VARCHAR(10) NOT NULL,
                component VARCHAR(50) DEFAULT 'WHOLE',
                quantity INTEGER DEFAULT 1,
                status VARCHAR(20) DEFAULT 'AVAILABLE', 
                reason TEXT, 
                expiry_date DATE NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS blood_transactions (
                id SERIAL PRIMARY KEY,
                hospital_id INTEGER REFERENCES hospitals(id),
                type VARCHAR(20),
                blood_type VARCHAR(10),
                component VARCHAR(50),
                quantity INTEGER,
                reason TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS network_broadcasts (
                id SERIAL PRIMARY KEY,
                hospital_id INTEGER REFERENCES hospitals(id),
                blood_type VARCHAR(10),
                component VARCHAR(50),
                quantity INTEGER,
                urgency VARCHAR(20),
                status VARCHAR(20) DEFAULT 'OPEN',
                accepted_by_hospital_id INTEGER REFERENCES hospitals(id),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS patients (
                id SERIAL PRIMARY KEY,
                full_name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                phone VARCHAR(20) NOT NULL,
                password_hash TEXT NOT NULL,
                blood_type VARCHAR(10),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // Migration for existing columns
        try {
            await pool.query("ALTER TABLE hospitals ADD COLUMN IF NOT EXISTS governorate VARCHAR(100) DEFAULT 'Cairo'");
            await pool.query("ALTER TABLE hospitals ADD COLUMN IF NOT EXISTS phone VARCHAR(20) DEFAULT '+20 2 1234 5678'");
            await pool.query("ALTER TABLE blood_batches ADD COLUMN IF NOT EXISTS unit_number VARCHAR(50)");
            await pool.query("ALTER TABLE blood_batches ADD COLUMN IF NOT EXISTS reason TEXT");
        } catch (e) { /* ignore */ }
    })
    .catch(e => console.error('❌ DB Error:', e.message));

// ── PATIENT AUTH (MOBILE APP) ────────────────────────────
app.post('/patient/register', async (req, res) => {
    const { full_name, email, phone, password, blood_type } = req.body;
    try {
        const hashed = await bcrypt.hash(password, 10);
        const { rows } = await pool.query(
            'INSERT INTO patients (full_name, email, phone, password_hash, blood_type) VALUES ($1,$2,$3,$4,$5) RETURNING id, full_name, email, blood_type',
            [full_name, email, phone, hashed, blood_type]
        );
        const token = jwt.sign({ id: rows[0].id, role: 'patient' }, process.env.JWT_SECRET, { expiresIn: '7d' });
        res.status(201).json({ success: true, token, patient: rows[0] });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/patient/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const { rows } = await pool.query('SELECT * FROM patients WHERE email = $1', [email]);
        if (!rows.length) return res.status(401).json({ error: 'Patient not found' });
        const valid = await bcrypt.compare(password, rows[0].password_hash);
        if (!valid) return res.status(401).json({ error: 'Wrong password' });
        const token = jwt.sign({ id: rows[0].id, role: 'patient' }, process.env.JWT_SECRET, { expiresIn: '7d' });
        res.json({ success: true, token, patient: { id: rows[0].id, full_name: rows[0].full_name, email: rows[0].email, blood_type: rows[0].blood_type } });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── PUBLIC B2C (MOBILE APP) ──────────────────────────────
app.get('/public/search-blood', async (req, res) => {
    const { blood_type, governorate } = req.query;
    try {
        let query = `
            SELECT 
                h.id as hospital_id, h.name as hospital_name, h.phone, h.address, h.city, h.governorate,
                SUM(b.quantity) as available_units
            FROM blood_batches b
            JOIN hospitals h ON b.hospital_id = h.id
            WHERE b.status = 'AVAILABLE'
        `;
        const params = [];
        let paramCount = 1;

        if (blood_type) {
            query += ` AND b.blood_type = $${paramCount}`;
            params.push(blood_type);
            paramCount++;
        }
        if (governorate) {
            query += ` AND h.governorate = $${paramCount}`;
            params.push(governorate);
            paramCount++;
        }

        query += `
            GROUP BY h.id, h.name, h.phone, h.address, h.city, h.governorate
            HAVING SUM(b.quantity) > 0
            ORDER BY available_units DESC
        `;

        const { rows } = await pool.query(query, params);
        res.json({ success: true, count: rows.length, data: rows });
    } catch (e) {
        console.error("Public Search Error:", e);
        res.status(500).json({ error: e.message });
    }
});

// ── AUTH MIDDLEWARE ───────────────────────────────────────
const auth = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token' });
    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch { res.status(401).json({ error: 'Invalid token' }); }
};

// ── HEALTH & UTILS ────────────────────────────────────────
app.get('/', (_, res) => res.json({ status: '🩸 VitaFlux Predictive API Running' }));

app.get('/governorates', async (_, res) => {
    try {
        const { rows } = await pool.query('SELECT * FROM governorates ORDER BY id ASC').catch(() => ({ rows: [] }));
        if (rows.length > 0) {
            res.json({ success: true, data: rows });
        } else {
            const staticGovs = [
                { id: 1, name: 'Cairo' }, { id: 2, name: 'Alexandria' }, 
                { id: 3, name: 'Giza' }, { id: 4, name: 'Sharqia' },
                { id: 5, name: 'Dakahlia' }, { id: 6, name: 'Beheira' }
            ];
            res.json({ success: true, data: staticGovs });
        }
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── HOSPITAL AUTH ─────────────────────────────────────────
app.post('/hospital/register', async (req, res) => {
    const { name, governorate, address, phone, email, password } = req.body;
    try {
        const hashed = await bcrypt.hash(password, 10);
        
        // Handle both governorate name string or object from frontend
        const govName = typeof governorate === 'object' ? (governorate.name_en || governorate.name) : governorate;

        const hospital = await pool.query(
            'INSERT INTO hospitals (name, governorate, address, phone, email, password_hash) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
            [name, govName || 'Cairo', address, phone, email, hashed]
        );
        
        const admin = await pool.query(
            'INSERT INTO admins (full_name, email, password_hash, role, hospital_id) VALUES ($1,$2,$3,$4,$5) RETURNING id, full_name, email, role, hospital_id',
            [name, email, hashed, 'ADMIN', hospital.rows[0].id]
        );

        const token = jwt.sign(
            { id: admin.rows[0].id, email: admin.rows[0].email, role: admin.rows[0].role, hospital_id: hospital.rows[0].id },
            process.env.JWT_SECRET, { expiresIn: '24h' }
        );
        res.status(201).json({
            success: true,
            token,
            admin: { ...admin.rows[0], hospital_name: hospital.rows[0].name }
        });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/hospital/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const { rows } = await pool.query(
            'SELECT a.*, h.name AS hospital_name FROM admins a JOIN hospitals h ON a.hospital_id = h.id WHERE a.email = $1',
            [email]
        );
        if (!rows.length) return res.status(401).json({ error: 'Admin not found' });
        const valid = await bcrypt.compare(password, rows[0].password_hash);
        if (!valid) return res.status(401).json({ error: 'Wrong password' });
        const token = jwt.sign(
            { id: rows[0].id, email: rows[0].email, role: rows[0].role, hospital_id: rows[0].hospital_id },
            process.env.JWT_SECRET, { expiresIn: '24h' }
        );
        res.json({
            success: true, token,
            admin: { id: rows[0].id, full_name: rows[0].full_name, email: rows[0].email, role: rows[0].role, hospital_id: rows[0].hospital_id, hospital_name: rows[0].hospital_name }
        });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── BLOOD BATCHES ─────────────────────────────────────────
app.get('/batches', auth, async (req, res) => {
    try {
        const { rows } = await pool.query(`
            SELECT * FROM blood_batches
            WHERE hospital_id = $1 AND status = 'AVAILABLE'
            ORDER BY expiry_date ASC
        `, [req.user.hospital_id]);
        res.json({ success: true, data: rows });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/batches', auth, async (req, res) => {
    const { unit_number, blood_type, component, quantity, expiry_date } = req.body;
    try {
        const { rows } = await pool.query(`
            INSERT INTO blood_batches (hospital_id, unit_number, blood_type, component, quantity, expiry_date, created_at)
            VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP) RETURNING *
        `, [req.user.hospital_id, unit_number, blood_type, component, quantity, expiry_date]);

        await pool.query(`
            INSERT INTO blood_transactions (hospital_id, type, blood_type, component, quantity, reason)
            VALUES ($1,'ADD',$2,$3,$4,'SUPPLY')
        `, [req.user.hospital_id, blood_type, component, quantity]);

        io.emit('inventory_updated', { hospital_id: req.user.hospital_id });
        res.status(201).json({ success: true, data: rows[0] });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/batches/auto-dispose', auth, async (req, res) => {
    try {
        const { rows } = await pool.query(`
            UPDATE blood_batches 
            SET status = 'DISPOSED', reason = 'EXPIRED'
            WHERE hospital_id = $1 AND status = 'AVAILABLE' AND expiry_date < CURRENT_DATE
            RETURNING *
        `, [req.user.hospital_id]);

        if (rows.length > 0) {
            io.emit('inventory_updated', { hospital_id: req.user.hospital_id });
        }
        res.json({ success: true, count: rows.length });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.patch('/batches/:id', auth, async (req, res) => {
    const { status, reason } = req.body;
    try {
        const { rows } = await pool.query(`
            UPDATE blood_batches SET status = $1 WHERE id = $2 AND hospital_id = $3 RETURNING *
        `, [status, req.params.id, req.user.hospital_id]);

        if (rows.length) {
            const type = status === 'USED' ? 'REMOVE' : 'DISPOSE';
            const finalReason = status === 'DISPOSED' ? (reason || 'EXPIRED') : (reason || 'USAGE');

            await pool.query(`
                INSERT INTO blood_transactions (hospital_id, type, blood_type, component, quantity, reason)
                VALUES ($1,$2,$3,$4,$5,$6)
            `, [req.user.hospital_id, type, rows[0].blood_type, rows[0].component, rows[0].quantity, finalReason]);
        }

        io.emit('inventory_updated', { hospital_id: req.user.hospital_id });
        res.json({ success: true, data: rows[0] });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── NETWORK BROADCASTS ────────────────────────────────────
app.get('/network/my-broadcasts', auth, async (req, res) => {
    try {
        const { rows } = await pool.query(`
            SELECT b.*, h.name as hospital_name 
            FROM network_broadcasts b
            LEFT JOIN hospitals h ON b.accepted_by_hospital_id = h.id
            WHERE b.hospital_id = $1
            ORDER BY b.created_at DESC
        `, [req.user.hospital_id]);
        res.json({ success: true, data: rows });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/network/broadcasts', auth, async (req, res) => {
    try {
        const { rows } = await pool.query(`
            SELECT b.*, h.name as hospital_name, h.governorate
            FROM network_broadcasts b
            JOIN hospitals h ON b.hospital_id = h.id
            WHERE b.hospital_id != $1 AND b.status = 'OPEN'
            ORDER BY b.created_at DESC
        `, [req.user.hospital_id]);
        res.json({ success: true, data: rows });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.patch('/network/broadcasts/:id/cancel', auth, async (req, res) => {
    try {
        const { rows } = await pool.query(`
            UPDATE network_broadcasts 
            SET status = 'CANCELLED' 
            WHERE id = $1 AND hospital_id = $2
            RETURNING *
        `, [req.params.id, req.user.hospital_id]);
        
        if (rows.length > 0) {
            io.emit('new_broadcast', { force_refresh: true }); // Notify others to remove it
        }
        res.json({ success: true, data: rows[0] });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/network/broadcasts', auth, async (req, res) => {
    const { blood_type, component, quantity, urgency } = req.body;
    try {
        const hospital = await pool.query('SELECT name FROM hospitals WHERE id = $1', [req.user.hospital_id]);
        const { rows } = await pool.query(`
            INSERT INTO network_broadcasts (hospital_id, blood_type, component, quantity, urgency)
            VALUES ($1, $2, $3, $4, $5) RETURNING *
        `, [req.user.hospital_id, blood_type, component, quantity, urgency]);

        io.emit('new_broadcast', { ...rows[0], hospital_name: hospital.rows[0].name }); 
        res.status(201).json({ success: true, data: rows[0] });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.patch('/network/broadcasts/:id/accept', auth, async (req, res) => {
    try {
        const { rows } = await pool.query(`
            UPDATE network_broadcasts 
            SET status = 'FULFILLED', accepted_by_hospital_id = $1 
            WHERE id = $2 AND hospital_id != $1 AND status = 'OPEN'
            RETURNING *
        `, [req.user.hospital_id, req.params.id]);

        if (rows.length === 0) return res.status(400).json({ error: 'Cannot accept this request' });

        const accepter = await pool.query('SELECT name FROM hospitals WHERE id = $1', [req.user.hospital_id]);

        io.emit('broadcast_accepted', {
            broadcast_id: req.params.id,
            sender_hospital_id: rows[0].hospital_id,
            blood_type: rows[0].blood_type,
            accepter_name: accepter.rows[0].name
        });
        res.json({ success: true, data: rows[0] });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── STATS & DASHBOARD ─────────────────────────────────────
app.get('/stats', auth, async (req, res) => {
    try {
        const basicStats = await pool.query(`
            SELECT
                SUM(quantity) FILTER (WHERE status = 'AVAILABLE') as total_units,
                COUNT(*) FILTER (WHERE status = 'AVAILABLE' AND expiry_date < CURRENT_DATE + INTERVAL '7 days') as expiring_soon,
                SUM(quantity) FILTER (WHERE created_at::date = CURRENT_DATE) as added_today
            FROM blood_batches
            WHERE hospital_id = $1
        `, [req.user.hospital_id]);

        const stockRows = await pool.query(`
            SELECT blood_type, SUM(quantity) as total 
            FROM blood_batches 
            WHERE hospital_id = $1 AND status = 'AVAILABLE'
            GROUP BY blood_type
        `, [req.user.hospital_id]);

        const allTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
        const criticalStock = allTypes.map(type => {
            const batch = stockRows.rows.find(r => r.blood_type === type);
            const total = batch ? parseInt(batch.total) : 0;
            return { blood_type: type, total, status: total < 5 ? 'LOW' : 'NORMAL' };
        }).filter(item => item.total < 5);

        res.json({
            success: true,
            data: {
                total_units: parseInt(basicStats.rows[0].total_units || 0),
                expiring_soon: parseInt(basicStats.rows[0].expiring_soon || 0),
                added_today: parseInt(basicStats.rows[0].added_today || 0),
                critical_stock: criticalStock,
                critical_alerts: criticalStock.length
            }
        });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── PUBLIC APIs FOR PATIENT APP ───────────────────────────
app.get('/public/hospitals', async (req, res) => {
    try {
        const { governorate, search } = req.query;
        let query = "SELECT id, name, address, phone, governorate FROM hospitals WHERE 1=1";
        const params = [];

        if (governorate) {
            params.push(governorate);
            query += ` AND governorate = $${params.length}`;
        }
        if (search) {
            params.push(`%${search}%`);
            query += ` AND name ILIKE $${params.length}`;
        }

        const { rows } = await pool.query(query, params);
        res.json({ success: true, data: rows });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/public/hospitals/:id/inventory', async (req, res) => {
    try {
        const hospitalId = req.params.id;
        const { rows } = await pool.query(`
            SELECT blood_type, SUM(quantity) as total
            FROM blood_batches
            WHERE hospital_id = $1 AND status = 'AVAILABLE'
            GROUP BY blood_type
        `, [hospitalId]);

        const types = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
        const inventoryStatus = types.map(type => {
            const batch = rows.find(r => r.blood_type === type);
            const total = batch ? parseInt(batch.total) : 0;
            let status = 'Not Available';
            if (total > 5) status = 'Available';
            else if (total > 0) status = 'Low';
            return { blood_type: type, status, total };
        });

        res.json({ success: true, data: inventoryStatus });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`✅ VitaFlux Server running on port ${PORT}`);
});