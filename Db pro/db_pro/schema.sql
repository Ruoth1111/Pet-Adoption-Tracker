-- Drop tables if they exist (in correct order due to foreign keys)
DROP TABLE IF EXISTS adoptions CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS pets CASCADE;

-- Users/Credentials table for authentication
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(200),
    phone VARCHAR(20),
    role VARCHAR(20) NOT NULL DEFAULT 'user', -- 'admin' or 'user'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);

-- Pets table
CREATE TABLE pets (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    age INTEGER NOT NULL,
    pet_type VARCHAR(50) NOT NULL,
    breed VARCHAR(100),
    gender VARCHAR(10),
    color VARCHAR(50),
    description TEXT,
    status VARCHAR(20) DEFAULT 'available', -- available, pending, adopted
    date_arrived DATE,
    photo_url VARCHAR(500),
    health_status VARCHAR(50),
    vaccinated BOOLEAN DEFAULT FALSE,
    spayed_neutered BOOLEAN DEFAULT FALSE,
    microchip_id VARCHAR(100),
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Adoptions table
CREATE TABLE adoptions (
    id SERIAL PRIMARY KEY,
    pet_id INTEGER REFERENCES pets(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id),
    adopter_name VARCHAR(100),
    adoption_date DATE,
    status VARCHAR(20) DEFAULT 'pending', -- pending, approved, rejected, completed
    processed_by INTEGER REFERENCES users(id),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default admin user (username: admin, password: admin123)
-- Password hash for 'admin123' using bcrypt
INSERT INTO users (username, email, password_hash, full_name, role) VALUES
('admin', 'admin@petadoption.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5voFc2vHnfT7a', 'Administrator', 'admin');

-- Insert sample regular user (username: user1, password: user123)
INSERT INTO users (username, email, password_hash, full_name, phone, role) VALUES
('user1', 'user1@example.com', '$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WKYKq4NRM4Eu8JuGOvpGm', 'John Doe', '1234567890', 'user');

-- Sample pet data
INSERT INTO pets (name, age, pet_type, breed, gender, color, description, status, date_arrived, health_status, vaccinated, spayed_neutered) VALUES
('Buddy', 2, 'Dog', 'Golden Retriever', 'Male', 'Golden', 'Friendly and energetic dog looking for a loving home', 'available', '2024-01-15', 'healthy', TRUE, TRUE),
('Mittens', 1, 'Cat', 'Persian', 'Female', 'White', 'Calm and gentle cat, perfect for families', 'available', '2024-02-01', 'healthy', TRUE, TRUE),
('Charlie', 3, 'Dog', 'Labrador', 'Male', 'Black', 'Trained and housebroken, great with kids', 'available', '2024-01-20', 'healthy', TRUE, TRUE),
('Luna', 4, 'Cat', 'Siamese', 'Female', 'Cream', 'Elegant and playful cat', 'adopted', '2024-01-10', 'healthy', TRUE, TRUE);

-- Sample adoption record
INSERT INTO adoptions (pet_id, user_id, adopter_name, adoption_date, status, processed_by) VALUES
(4, 2, 'John Doe', '2024-01-25', 'completed', 1); 