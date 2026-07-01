-- Master Configuration Tables

-- City & Area
CREATE TABLE IF NOT EXISTS cities (
    id SERIAL PRIMARY KEY,
    code VARCHAR(20) NOT NULL,
    name VARCHAR(100) NOT NULL,
    district_id INT REFERENCES districts(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS areas (
    id SERIAL PRIMARY KEY,
    code VARCHAR(20) NOT NULL,
    name VARCHAR(100) NOT NULL,
    pincode VARCHAR(20),
    city_id INT REFERENCES cities(id) ON DELETE CASCADE,
    organization_id INT REFERENCES organizations(id) ON DELETE CASCADE
);

-- Bank Master
CREATE TABLE IF NOT EXISTS banks (
    id SERIAL PRIMARY KEY,
    bank_code VARCHAR(50) UNIQUE NOT NULL, -- IFSC etc.
    bank_name VARCHAR(150) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Document Masters
CREATE TABLE IF NOT EXISTS document_categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    file_path VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS document_heads (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    category_id INT REFERENCES document_categories(id) ON DELETE CASCADE
);

-- GST Master
CREATE TABLE IF NOT EXISTS gst_masters (
    id SERIAL PRIMARY KEY,
    gstin VARCHAR(15) UNIQUE NOT NULL,
    registration_date DATE,
    organization_id INT REFERENCES organizations(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Salutation Master
CREATE TABLE IF NOT EXISTS salutations (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
