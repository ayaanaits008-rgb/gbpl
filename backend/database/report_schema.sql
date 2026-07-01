-- Report Module Schema

CREATE TABLE IF NOT EXISTS report_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS report_policies (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS report_compositions (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS report_share_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS report_templates (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    report_type_id INT REFERENCES report_types(id) ON DELETE SET NULL,
    organization_id INT REFERENCES organizations(id) ON DELETE SET NULL,
    policy_id INT REFERENCES report_policies(id) ON DELETE SET NULL,
    plan_id INT REFERENCES plan_masters(id) ON DELETE SET NULL,
    composition_id INT REFERENCES report_compositions(id) ON DELETE SET NULL,
    share_type_id INT REFERENCES report_share_types(id) ON DELETE SET NULL,
    selected_columns JSONB,
    date_range_type VARCHAR(50) DEFAULT 'This Month',
    start_date DATE,
    end_date DATE,
    is_default BOOLEAN DEFAULT false,
    created_by INT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS scheduled_reports (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    template_id INT REFERENCES report_templates(id) ON DELETE CASCADE,
    schedule_type VARCHAR(50) NOT NULL, -- 'Daily', 'Weekly', 'Monthly'
    timezone VARCHAR(100) DEFAULT 'UTC',
    start_date DATE,
    end_date DATE,
    email_delivery BOOLEAN DEFAULT true,
    emails TEXT, -- comma separated list
    status VARCHAR(20) DEFAULT 'Active',
    created_by INT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS report_history (
    id SERIAL PRIMARY KEY,
    template_id INT REFERENCES report_templates(id) ON DELETE SET NULL,
    report_type_id INT REFERENCES report_types(id) ON DELETE SET NULL,
    generated_by INT REFERENCES users(id) ON DELETE SET NULL,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total_records INT DEFAULT 0,
    status VARCHAR(50) DEFAULT 'Success'
);

CREATE TABLE IF NOT EXISTS report_plan_meta (
    id SERIAL PRIMARY KEY,
    plan_id INT REFERENCES plan_masters(id) ON DELETE CASCADE,
    organization_id INT REFERENCES organizations(id) ON DELETE SET NULL,
    policy_id INT REFERENCES report_policies(id) ON DELETE SET NULL,
    composition_id INT REFERENCES report_compositions(id) ON DELETE SET NULL,
    share_type_id INT REFERENCES report_share_types(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (plan_id, organization_id, policy_id, composition_id, share_type_id)
);

-- Seed report module defaults
INSERT INTO report_types (name, description) VALUES
('Product Detail', 'Detailed report for product and plan performance'),
('Subscriber Summary', 'Summary report for subscriber business analytics'),
('Financial Overview', 'Financial and revenue performance report')
ON CONFLICT DO NOTHING;

INSERT INTO report_policies (name, description) VALUES
('Standard Policy', 'Standard ISP product policy'),
('Premium Policy', 'Premium product policy with higher margins'),
('Custom Policy', 'Custom financial policy')
ON CONFLICT DO NOTHING;

INSERT INTO report_compositions (name, description) VALUES
('Fixed Share', 'Fixed contribution composition'),
('Variable Share', 'Variable revenue share composition'),
('Hybrid Share', 'Combined fixed and variable composition')
ON CONFLICT DO NOTHING;

INSERT INTO report_share_types (name, description) VALUES
('Revenue Share', 'Revenue share based distribution'),
('Margin Share', 'Margin based distribution'),
('Commission Share', 'Commission capped share')
ON CONFLICT DO NOTHING;

-- Customization Module Schema

CREATE TABLE IF NOT EXISTS filter_configurations (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    filters JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS column_configurations (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    columns JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS saved_layouts (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    filter_config_id INT REFERENCES filter_configurations(id) ON DELETE SET NULL,
    column_config_id INT REFERENCES column_configurations(id) ON DELETE SET NULL,
    is_default BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_preferences (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE UNIQUE,
    default_layout_id INT REFERENCES saved_layouts(id) ON DELETE SET NULL,
    theme_prefs JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
