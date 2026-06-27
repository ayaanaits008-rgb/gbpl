-- Product Module Schema

-- 1. Bandwidth Master
CREATE TABLE IF NOT EXISTS bandwidth_masters (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    down_mbps INT NOT NULL,
    up_mbps INT NOT NULL,
    status VARCHAR(20) DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Manufacturer / Provider Master
CREATE TABLE IF NOT EXISTS provider_masters (
    id SERIAL PRIMARY KEY,
    product_type VARCHAR(50) NOT NULL, -- e.g., 'Hardware', 'Service'
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Plan Master
CREATE TABLE IF NOT EXISTS plan_masters (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) UNIQUE NOT NULL,
    plan_type VARCHAR(50) NOT NULL, -- e.g., 'Unlimited', 'FUP'
    bandwidth_id INT REFERENCES bandwidth_masters(id) ON DELETE RESTRICT,
    provider_id INT REFERENCES provider_masters(id) ON DELETE SET NULL,
    sac_code VARCHAR(20),
    plan_for VARCHAR(50), -- e.g., 'Residential', 'Commercial'
    
    -- Sales Policy
    effective_date DATE,
    validity_days INT NOT NULL,
    selling_price DECIMAL(10, 2) NOT NULL,
    tax_selection VARCHAR(50),
    is_demo BOOLEAN DEFAULT false,
    recharge_on_portal BOOLEAN DEFAULT true,
    renewable BOOLEAN DEFAULT true,
    auto_renewable BOOLEAN DEFAULT false,
    allow_reversal BOOLEAN DEFAULT true,
    
    status VARCHAR(20) DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Add-on Charges
CREATE TABLE IF NOT EXISTS addon_charges (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    refundable BOOLEAN DEFAULT false,
    occurrence_type VARCHAR(50) NOT NULL, -- 'Once', 'Recurring'
    effective_date DATE,
    expiry_date DATE,
    selling_price DECIMAL(10, 2) NOT NULL,
    tax_selection VARCHAR(50),
    disconnect_connection BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Discount Coupon Master
CREATE TABLE IF NOT EXISTS discount_coupons (
    id SERIAL PRIMARY KEY,
    code_name VARCHAR(50) UNIQUE NOT NULL,
    discount_value DECIMAL(10, 2) NOT NULL,
    discount_type VARCHAR(20) DEFAULT 'Percentage', -- 'Percentage', 'Amount'
    status VARCHAR(20) DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Note Head Master
CREATE TABLE IF NOT EXISTS note_heads (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) UNIQUE NOT NULL,
    default_value TEXT,
    status VARCHAR(20) DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
