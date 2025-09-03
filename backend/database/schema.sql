-- AI-Enhanced Security Management System Database Schema
-- Maharashtra Prison Management System v2.0

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create custom types
CREATE TYPE user_role AS ENUM ('SUPER_ADMIN', 'ADMIN', 'WARDEN', 'OFFICER', 'GUARD', 'MEDICAL', 'COUNSELOR', 'VISITOR', 'READONLY');
CREATE TYPE prisoner_status AS ENUM ('ACTIVE', 'RELEASED', 'TRANSFERRED', 'DECEASED', 'ESCAPED');
CREATE TYPE incident_type AS ENUM ('VIOLENCE', 'ESCAPE_ATTEMPT', 'CONTRABAND', 'MEDICAL', 'SELF_HARM', 'GANG_ACTIVITY', 'RIOT', 'OTHER');
CREATE TYPE risk_level AS ENUM ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'MINIMAL');
CREATE TYPE gender AS ENUM ('MALE', 'FEMALE', 'OTHER');
CREATE TYPE visit_status AS ENUM ('SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW');

-- Users table (for staff and system users)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'READONLY',
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    department VARCHAR(100),
    badge_number VARCHAR(50) UNIQUE,
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP,
    failed_login_attempts INTEGER DEFAULT 0,
    account_locked_until TIMESTAMP,
    two_factor_enabled BOOLEAN DEFAULT false,
    two_factor_secret VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

-- Prisons table
CREATE TABLE prisons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL DEFAULT 'Maharashtra',
    pincode VARCHAR(10) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(255),
    warden_id UUID REFERENCES users(id),
    capacity INTEGER NOT NULL,
    current_occupancy INTEGER DEFAULT 0,
    security_level VARCHAR(50),
    established_date DATE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Cell blocks table
CREATE TABLE cell_blocks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    prison_id UUID REFERENCES prisons(id) ON DELETE CASCADE,
    block_name VARCHAR(50) NOT NULL,
    block_code VARCHAR(20) NOT NULL,
    floor_number INTEGER,
    capacity INTEGER NOT NULL,
    current_occupancy INTEGER DEFAULT 0,
    security_level VARCHAR(50),
    gender_restriction gender,
    is_isolation BOOLEAN DEFAULT false,
    is_medical BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(prison_id, block_code)
);

-- Cells table
CREATE TABLE cells (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    block_id UUID REFERENCES cell_blocks(id) ON DELETE CASCADE,
    cell_number VARCHAR(20) NOT NULL,
    capacity INTEGER NOT NULL DEFAULT 2,
    current_occupancy INTEGER DEFAULT 0,
    is_solitary BOOLEAN DEFAULT false,
    has_camera BOOLEAN DEFAULT true,
    has_intercom BOOLEAN DEFAULT true,
    maintenance_required BOOLEAN DEFAULT false,
    last_inspection DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(block_id, cell_number)
);

-- Prisoners table
CREATE TABLE prisoners (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    prisoner_number VARCHAR(50) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100),
    date_of_birth DATE NOT NULL,
    gender gender NOT NULL,
    aadhaar_number VARCHAR(12) UNIQUE,
    aadhaar_verified BOOLEAN DEFAULT false,
    photo_url TEXT,
    fingerprint_data BYTEA,
    iris_data BYTEA,
    
    -- Contact Information
    permanent_address TEXT,
    permanent_city VARCHAR(100),
    permanent_state VARCHAR(100),
    permanent_pincode VARCHAR(10),
    phone VARCHAR(20),
    emergency_contact VARCHAR(255),
    emergency_phone VARCHAR(20),
    
    -- Prison Information
    prison_id UUID REFERENCES prisons(id),
    cell_id UUID REFERENCES cells(id),
    admission_date DATE NOT NULL,
    expected_release_date DATE,
    actual_release_date DATE,
    status prisoner_status DEFAULT 'ACTIVE',
    
    -- Legal Information
    case_number VARCHAR(100),
    court_name VARCHAR(255),
    crime_description TEXT,
    sentence_duration_months INTEGER,
    bail_amount DECIMAL(12, 2),
    lawyer_name VARCHAR(255),
    lawyer_contact VARCHAR(20),
    
    -- Risk Assessment
    risk_level risk_level DEFAULT 'MEDIUM',
    gang_affiliation VARCHAR(100),
    violent_history BOOLEAN DEFAULT false,
    escape_risk BOOLEAN DEFAULT false,
    suicide_risk BOOLEAN DEFAULT false,
    
    -- Medical Information
    blood_group VARCHAR(10),
    medical_conditions TEXT[],
    medications TEXT[],
    allergies TEXT[],
    last_medical_checkup DATE,
    
    -- Behavioral Information
    education_level VARCHAR(100),
    occupation VARCHAR(100),
    skills TEXT[],
    behavior_notes TEXT,
    rehabilitation_programs TEXT[],
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

-- Incidents table
CREATE TABLE incidents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    incident_number VARCHAR(50) UNIQUE NOT NULL,
    prison_id UUID REFERENCES prisons(id),
    incident_type incident_type NOT NULL,
    incident_date TIMESTAMP NOT NULL,
    location VARCHAR(255),
    description TEXT NOT NULL,
    severity risk_level DEFAULT 'MEDIUM',
    
    -- Involved parties
    reported_by UUID REFERENCES users(id),
    primary_prisoner_id UUID REFERENCES prisoners(id),
    involved_prisoners UUID[],
    involved_staff UUID[],
    witnesses UUID[],
    
    -- Response and resolution
    response_time_minutes INTEGER,
    actions_taken TEXT,
    injuries_reported BOOLEAN DEFAULT false,
    medical_attention_required BOOLEAN DEFAULT false,
    property_damage BOOLEAN DEFAULT false,
    
    -- Investigation
    investigation_status VARCHAR(50) DEFAULT 'PENDING',
    investigation_officer UUID REFERENCES users(id),
    investigation_notes TEXT,
    evidence_collected TEXT[],
    
    -- Outcome
    disciplinary_action TEXT,
    legal_action_required BOOLEAN DEFAULT false,
    case_filed BOOLEAN DEFAULT false,
    resolved_date TIMESTAMP,
    
    -- Blockchain
    blockchain_hash VARCHAR(255),
    blockchain_verified BOOLEAN DEFAULT false,
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

-- AI Predictions table
CREATE TABLE ai_predictions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    prisoner_id UUID REFERENCES prisoners(id),
    prediction_type VARCHAR(50) NOT NULL,
    incident_type incident_type,
    probability DECIMAL(5, 4) NOT NULL CHECK (probability >= 0 AND probability <= 1),
    confidence_score DECIMAL(5, 2) CHECK (confidence_score >= 0 AND confidence_score <= 100),
    risk_level risk_level NOT NULL,
    risk_score DECIMAL(5, 2) CHECK (risk_score >= 0 AND risk_score <= 100),
    
    -- Prediction details
    prediction_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    valid_until TIMESTAMP,
    model_version VARCHAR(50),
    model_name VARCHAR(100),
    
    -- Factors and recommendations
    contributing_factors JSONB,
    recommended_actions TEXT[],
    alert_sent BOOLEAN DEFAULT false,
    alert_acknowledged BOOLEAN DEFAULT false,
    acknowledged_by UUID REFERENCES users(id),
    acknowledged_at TIMESTAMP,
    
    -- Outcome tracking
    incident_occurred BOOLEAN,
    actual_incident_id UUID REFERENCES incidents(id),
    prediction_accuracy DECIMAL(5, 2),
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Visitors table
CREATE TABLE visitors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    aadhaar_number VARCHAR(12) UNIQUE,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255),
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    pincode VARCHAR(10),
    photo_url TEXT,
    fingerprint_data BYTEA,
    
    -- Verification
    id_verified BOOLEAN DEFAULT false,
    verification_date TIMESTAMP,
    verified_by UUID REFERENCES users(id),
    blacklisted BOOLEAN DEFAULT false,
    blacklist_reason TEXT,
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Visits table
CREATE TABLE visits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    visit_number VARCHAR(50) UNIQUE NOT NULL,
    prisoner_id UUID REFERENCES prisoners(id) NOT NULL,
    visitor_id UUID REFERENCES visitors(id) NOT NULL,
    
    -- Visit details
    scheduled_date DATE NOT NULL,
    scheduled_time TIME NOT NULL,
    actual_start_time TIMESTAMP,
    actual_end_time TIMESTAMP,
    duration_minutes INTEGER,
    visit_type VARCHAR(50) DEFAULT 'IN_PERSON',
    status visit_status DEFAULT 'SCHEDULED',
    
    -- Location and security
    visit_room VARCHAR(50),
    supervised BOOLEAN DEFAULT true,
    supervising_officer UUID REFERENCES users(id),
    items_deposited TEXT[],
    
    -- Notes and observations
    visitor_notes TEXT,
    officer_notes TEXT,
    suspicious_activity BOOLEAN DEFAULT false,
    
    -- Approval
    approved BOOLEAN DEFAULT false,
    approved_by UUID REFERENCES users(id),
    approval_date TIMESTAMP,
    rejection_reason TEXT,
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id)
);

-- Staff shifts table
CREATE TABLE staff_shifts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    staff_id UUID REFERENCES users(id) NOT NULL,
    prison_id UUID REFERENCES prisons(id) NOT NULL,
    shift_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    actual_start TIMESTAMP,
    actual_end TIMESTAMP,
    post_location VARCHAR(255),
    duties TEXT[],
    overtime_hours DECIMAL(4, 2) DEFAULT 0,
    status VARCHAR(50) DEFAULT 'SCHEDULED',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Audit logs table
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    session_id VARCHAR(255),
    success BOOLEAN DEFAULT true,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notifications table
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL,
    priority VARCHAR(20) DEFAULT 'NORMAL',
    related_entity_type VARCHAR(50),
    related_entity_id UUID,
    read BOOLEAN DEFAULT false,
    read_at TIMESTAMP,
    sent_via VARCHAR(50)[],
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Blockchain records table
CREATE TABLE blockchain_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    transaction_hash VARCHAR(255) UNIQUE NOT NULL,
    block_number BIGINT,
    block_hash VARCHAR(255),
    from_address VARCHAR(255),
    to_address VARCHAR(255),
    gas_used BIGINT,
    status VARCHAR(50) DEFAULT 'PENDING',
    data_hash VARCHAR(255),
    timestamp TIMESTAMP NOT NULL,
    verified BOOLEAN DEFAULT false,
    verification_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_prisoners_status ON prisoners(status);
CREATE INDEX idx_prisoners_prison ON prisoners(prison_id);
CREATE INDEX idx_prisoners_risk ON prisoners(risk_level);
CREATE INDEX idx_incidents_date ON incidents(incident_date);
CREATE INDEX idx_incidents_type ON incidents(incident_type);
CREATE INDEX idx_incidents_prison ON incidents(prison_id);
CREATE INDEX idx_predictions_prisoner ON ai_predictions(prisoner_id);
CREATE INDEX idx_predictions_date ON ai_predictions(prediction_date);
CREATE INDEX idx_predictions_risk ON ai_predictions(risk_level);
CREATE INDEX idx_visits_date ON visits(scheduled_date);
CREATE INDEX idx_visits_prisoner ON visits(prisoner_id);
CREATE INDEX idx_visits_visitor ON visits(visitor_id);
CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_date ON audit_logs(created_at);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(read);

-- Create triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_prisoners_updated_at BEFORE UPDATE ON prisoners
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_incidents_updated_at BEFORE UPDATE ON incidents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_prisons_updated_at BEFORE UPDATE ON prisons
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create views for common queries
CREATE VIEW active_prisoners_summary AS
SELECT 
    p.id,
    p.prisoner_number,
    p.first_name || ' ' || p.last_name AS full_name,
    p.risk_level,
    pr.name AS prison_name,
    cb.block_name,
    c.cell_number,
    p.admission_date,
    p.expected_release_date
FROM prisoners p
LEFT JOIN prisons pr ON p.prison_id = pr.id
LEFT JOIN cells c ON p.cell_id = c.id
LEFT JOIN cell_blocks cb ON c.block_id = cb.id
WHERE p.status = 'ACTIVE';

CREATE VIEW recent_incidents_view AS
SELECT 
    i.id,
    i.incident_number,
    i.incident_type,
    i.severity,
    i.incident_date,
    pr.name AS prison_name,
    p.prisoner_number,
    p.first_name || ' ' || p.last_name AS prisoner_name
FROM incidents i
LEFT JOIN prisons pr ON i.prison_id = pr.id
LEFT JOIN prisoners p ON i.primary_prisoner_id = p.id
WHERE i.incident_date > CURRENT_DATE - INTERVAL '30 days'
ORDER BY i.incident_date DESC;

-- Seed initial data
INSERT INTO users (username, email, password_hash, role, first_name, last_name, badge_number)
VALUES 
    ('admin', 'admin@maharashtra-prisons.gov.in', '$2b$10$YourHashedPasswordHere', 'SUPER_ADMIN', 'System', 'Administrator', 'ADMIN001'),
    ('warden1', 'warden1@maharashtra-prisons.gov.in', '$2b$10$YourHashedPasswordHere', 'WARDEN', 'Rajesh', 'Kumar', 'WARD001');

-- Grant permissions
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO prison_admin;
GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA public TO prison_user;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO prison_readonly;
