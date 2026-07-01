-- Ticket Management Schema

-- Ticket Categories Master
CREATE TABLE IF NOT EXISTS ticket_categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Ticket Types Master
CREATE TABLE IF NOT EXISTS ticket_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Ticket Priority Master
CREATE TABLE IF NOT EXISTS ticket_priorities (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    level INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Ticket Status Master
CREATE TABLE IF NOT EXISTS ticket_statuses (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    color VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Main Tickets Table
CREATE TABLE IF NOT EXISTS tickets (
    id SERIAL PRIMARY KEY,
    ticket_number VARCHAR(20) UNIQUE NOT NULL,
    subscriber_id INT REFERENCES users(id) ON DELETE CASCADE,
    organization_id INT REFERENCES organizations(id) ON DELETE CASCADE,
    category_id INT REFERENCES ticket_categories(id) ON DELETE SET NULL,
    type_id INT REFERENCES ticket_types(id) ON DELETE SET NULL,
    priority_id INT REFERENCES ticket_priorities(id) ON DELETE SET NULL,
    status_id INT REFERENCES ticket_statuses(id) ON DELETE SET NULL,
    subject VARCHAR(255) NOT NULL,
    description TEXT,
    assigned_to INT REFERENCES users(id) ON DELETE SET NULL,
    created_by INT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP,
    resolution_notes TEXT
);

-- Ticket Attachments
CREATE TABLE IF NOT EXISTS ticket_attachments (
    id SERIAL PRIMARY KEY,
    ticket_id INT REFERENCES tickets(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size INT,
    file_type VARCHAR(50),
    uploaded_by INT REFERENCES users(id) ON DELETE SET NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Ticket Activity Log
CREATE TABLE IF NOT EXISTS ticket_activities (
    id SERIAL PRIMARY KEY,
    ticket_id INT REFERENCES tickets(id) ON DELETE CASCADE,
    activity_type VARCHAR(50),
    description TEXT,
    changed_by INT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default categories
INSERT INTO ticket_categories (name, description) VALUES 
('Complaint', 'Customer complaint or issue'),
('Enquiry', 'Information request or enquiry'),
('Support', 'Technical support request')
ON CONFLICT DO NOTHING;

-- Insert default types
INSERT INTO ticket_types (name, description) VALUES 
('Fiber Cut', 'Fiber connectivity issue'),
('Recharge', 'Recharge or billing issue'),
('Technical', 'Technical problem'),
('General', 'General support')
ON CONFLICT DO NOTHING;

-- Insert default priorities
INSERT INTO ticket_priorities (name, level) VALUES 
('Low', 3),
('Medium', 2),
('High', 1)
ON CONFLICT DO NOTHING;

-- Insert default statuses
INSERT INTO ticket_statuses (name, color) VALUES 
('To Do', 'yellow'),
('In Progress', 'blue'),
('Closed', 'green'),
('Pending', 'orange'),
('Completed', 'emerald')
ON CONFLICT DO NOTHING;
