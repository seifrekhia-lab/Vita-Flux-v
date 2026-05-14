-- VitaFlux Database Schema for Production

-- 1. Hospitals Table
CREATE TABLE IF NOT EXISTS hospitals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    governorate VARCHAR(100) NOT NULL,
    governorate_id INTEGER,
    city VARCHAR(100),
    address TEXT,
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Patients Table
CREATE TABLE IF NOT EXISTS patients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL,
    blood_type VARCHAR(5),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Blood Batches (Inventory)
CREATE TABLE IF NOT EXISTS blood_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_id UUID REFERENCES hospitals(id) ON DELETE CASCADE,
    blood_type VARCHAR(5) NOT NULL,
    component VARCHAR(50) NOT NULL, -- WHOLE, PLASMA, PLATELETS
    quantity INTEGER NOT NULL DEFAULT 1,
    expiry_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'AVAILABLE', -- AVAILABLE, USED, DISPOSED
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    unit_number VARCHAR(100),
    reason TEXT
);

-- 4. Network Broadcasts (Requests)
CREATE TABLE IF NOT EXISTS network_broadcasts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_id UUID REFERENCES hospitals(id) ON DELETE CASCADE,
    blood_type VARCHAR(5) NOT NULL,
    component VARCHAR(50) NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    urgency VARCHAR(20) DEFAULT 'NORMAL', -- NORMAL, URGENT, EMERGENCY
    status VARCHAR(20) DEFAULT 'OPEN', -- OPEN, FULFILLED, CANCELLED
    accepted_by_hospital_id UUID REFERENCES hospitals(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Blood Transactions (Logs)
CREATE TABLE IF NOT EXISTS blood_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_id UUID REFERENCES hospitals(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL, -- ADD, REMOVE, TRANSFER, DISPOSE
    blood_type VARCHAR(5) NOT NULL,
    component VARCHAR(50) NOT NULL,
    quantity INTEGER NOT NULL,
    reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Governorates Helper (Optional but good for selection)
CREATE TABLE IF NOT EXISTS governorates (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL
);

-- Seed Initial Governorates
INSERT INTO governorates (name) VALUES 
('Cairo'), ('Giza'), ('Alexandria'), ('Dakahlia'), ('Red Sea'), ('Sharkia'), ('Beheira'), ('Fayoum'), ('Gharbia'), ('Ismailia')
ON CONFLICT (name) DO NOTHING;
