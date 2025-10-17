-- Create Database
CREATE DATABASE IF NOT EXISTS kisan_connect;
USE kisan_connect;

-- Users Table (Common for both Farmers and Buyers)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    mobile VARCHAR(15) UNIQUE NOT NULL,
    email VARCHAR(255),
    password_hash VARCHAR(255),
    user_type ENUM('farmer', 'buyer') NOT NULL,
    language_preference ENUM('hi', 'en', 'ta', 'te', 'bn') DEFAULT 'hi',
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_mobile (mobile),
    INDEX idx_user_type (user_type)
);

-- Farmer Profiles Table
CREATE TABLE farmer_profiles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    farm_name VARCHAR(255) NOT NULL,
    farm_description TEXT,
    profile_image VARCHAR(255),
    
    -- Location Details
    address TEXT,
    village_town VARCHAR(255),
    district VARCHAR(255),
    state VARCHAR(255),
    pincode VARCHAR(10),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    
    -- Farm Details
    total_land_area DECIMAL(8, 2), -- in acres
    farming_type ENUM('organic', 'natural', 'traditional', 'mixed') DEFAULT 'traditional',
    years_farming INT,
    
    -- Certifications and Documents
    has_fssai BOOLEAN DEFAULT FALSE,
    fssai_number VARCHAR(100),
    has_organic_certification BOOLEAN DEFAULT FALSE,
    organic_certification_type ENUM('India Organic', 'PGS', 'Other'),
    other_certifications JSON,
    
    -- Contact Information
    alternate_phone VARCHAR(15),
    whatsapp_number VARCHAR(15),
    
    -- Verification Status
    is_document_verified BOOLEAN DEFAULT FALSE,
    verified_by INT,
    verified_at TIMESTAMP NULL,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_state (state),
    INDEX idx_district (district),
    INDEX idx_location (latitude, longitude)
);

-- Product Categories Table
CREATE TABLE product_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name_en VARCHAR(255) NOT NULL,
    name_hi VARCHAR(255),
    name_ta VARCHAR(255),
    name_te VARCHAR(255),
    name_bn VARCHAR(255),
    image_url VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products Table
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    farmer_id INT NOT NULL,
    category_id INT NOT NULL,
    
    -- Product Basic Info
    name_en VARCHAR(255) NOT NULL,
    name_hi VARCHAR(255),
    name_ta VARCHAR(255),
    name_te VARCHAR(255),
    name_bn VARCHAR(255),
    
    description_en TEXT,
    description_hi TEXT,
    description_ta TEXT,
    description_te TEXT,
    description_bn TEXT,
    
    -- Pricing and Units
    price_per_unit DECIMAL(10, 2) NOT NULL,
    unit_type ENUM('kg', 'quintal', 'dozen', 'piece', 'bundle', 'litre') DEFAULT 'kg',
    min_order_quantity DECIMAL(8, 2) DEFAULT 1,
    available_quantity DECIMAL(8, 2) NOT NULL,
    
    -- Quality and Certification
    quality_grade ENUM('A1', 'A2', 'Fancy', 'Standard', 'Economy') DEFAULT 'Standard',
    is_organic BOOLEAN DEFAULT FALSE,
    is_pesticide_free BOOLEAN DEFAULT FALSE,
    certification_details JSON,
    
    -- Availability and Harvest
    harvest_date DATE,
    is_available BOOLEAN DEFAULT TRUE,
    availability_start_date DATE,
    availability_end_date DATE,
    
    -- Images
    image_urls JSON,
    
    -- Location (for search optimization)
    state VARCHAR(255),
    district VARCHAR(255),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (farmer_id) REFERENCES farmer_profiles(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES product_categories(id),
    
    INDEX idx_farmer (farmer_id),
    INDEX idx_category (category_id),
    INDEX idx_availability (is_available),
    INDEX idx_location_state (state),
    INDEX idx_harvest_date (harvest_date),
    FULLTEXT idx_search_en (name_en, description_en),
    FULLTEXT idx_search_hi (name_hi, description_hi)
);

-- Orders Table
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    buyer_id INT NOT NULL,
    farmer_id INT NOT NULL,
    
    -- Order Details
    total_amount DECIMAL(10, 2) NOT NULL,
    delivery_charge DECIMAL(8, 2) DEFAULT 0,
    final_amount DECIMAL(10, 2) NOT NULL,
    
    -- Status and Timeline
    status ENUM('pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    confirmed_at TIMESTAMP NULL,
    delivered_at TIMESTAMP NULL,
    
    -- Delivery Information
    delivery_address TEXT,
    delivery_pincode VARCHAR(10),
    delivery_instructions TEXT,
    
    -- Payment Information
    payment_method ENUM('cash_on_delivery', 'upi', 'bank_transfer', 'card') DEFAULT 'cash_on_delivery',
    payment_status ENUM('pending', 'paid', 'failed', 'refunded') DEFAULT 'pending',
    payment_id VARCHAR(255),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (buyer_id) REFERENCES users(id),
    FOREIGN KEY (farmer_id) REFERENCES farmer_profiles(id),
    
    INDEX idx_buyer (buyer_id),
    INDEX idx_farmer (farmer_id),
    INDEX idx_status (status),
    INDEX idx_order_date (order_date)
);

-- Order Items Table
CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity DECIMAL(8, 2) NOT NULL,
    unit_price DECIMAL(8, 2) NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id),
    
    INDEX idx_order (order_id)
);

-- Reviews and Ratings Table
CREATE TABLE reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    farmer_id INT NOT NULL,
    buyer_id INT NOT NULL,
    product_id INT NOT NULL,
    
    -- Multi-dimensional Ratings
    quality_rating TINYINT CHECK (quality_rating BETWEEN 1 AND 5),
    packaging_rating TINYINT CHECK (packaging_rating BETWEEN 1 AND 5),
    delivery_rating TINYINT CHECK (delivery_rating BETWEEN 1 AND 5),
    communication_rating TINYINT CHECK (communication_rating BETWEEN 1 AND 5),
    overall_rating DECIMAL(2, 1) NOT NULL,
    
    review_text TEXT,
    review_text_language ENUM('en', 'hi', 'ta', 'te', 'bn'),
    
    is_verified_purchase BOOLEAN DEFAULT TRUE,
    is_approved BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (farmer_id) REFERENCES farmer_profiles(id),
    FOREIGN KEY (buyer_id) REFERENCES users(id),
    FOREIGN KEY (product_id) REFERENCES products(id),
    
    UNIQUE KEY unique_order_review (order_id),
    INDEX idx_farmer_rating (farmer_id, overall_rating),
    INDEX idx_product_rating (product_id, overall_rating)
);

-- Messages Table (for communication between farmers and buyers)
CREATE TABLE messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sender_id INT NOT NULL,
    receiver_id INT NOT NULL,
    order_id INT,
    
    message_type ENUM('text', 'voice', 'image') DEFAULT 'text',
    message_text TEXT,
    voice_note_url VARCHAR(255),
    image_url VARCHAR(255),
    
    language ENUM('en', 'hi', 'ta', 'te', 'bn'),
    is_read BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (sender_id) REFERENCES users(id),
    FOREIGN KEY (receiver_id) REFERENCES users(id),
    FOREIGN KEY (order_id) REFERENCES orders(id),
    
    INDEX idx_conversation (sender_id, receiver_id),
    INDEX idx_order_messages (order_id),
    INDEX idx_created_at (created_at)
);

-- SMS Logs Table (for feature phone support)
CREATE TABLE sms_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    mobile_number VARCHAR(15) NOT NULL,
    message_type ENUM('incoming', 'outgoing') NOT NULL,
    message_text TEXT NOT NULL,
    processed BOOLEAN DEFAULT FALSE,
    processed_response TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_mobile (mobile_number),
    INDEX idx_processed (processed),
    INDEX idx_created_at (created_at)
);

-- Farmer Availability Calendar
CREATE TABLE farmer_availability (
    id INT AUTO_INCREMENT PRIMARY KEY,
    farmer_id INT NOT NULL,
    product_id INT NOT NULL,
    available_date DATE NOT NULL,
    available_quantity DECIMAL(8, 2) NOT NULL,
    booked_quantity DECIMAL(8, 2) DEFAULT 0,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (farmer_id) REFERENCES farmer_profiles(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    
    UNIQUE KEY unique_farmer_product_date (farmer_id, product_id, available_date),
    INDEX idx_availability_date (available_date)
);

-- Insert Default Categories
INSERT INTO product_categories (name_en, name_hi, name_ta, name_te, name_bn) VALUES
('Vegetables', 'सब्जियां', 'காய்கறிகள்', 'కూరగాయలు', 'সবজি'),
('Fruits', 'फल', 'பழங்கள்', 'పండ్లు', 'ফল'),
('Grains & Pulses', 'अनाज और दालें', 'தானியங்கள் & பருப்பு வகைகள்', 'ధాన్యాలు & పప్పులు', 'শস্য ও ডাল'),
('Dairy Products', 'डेयरी उत्पाद', 'பால் பொருட்கள்', 'పాడి ఉత్పత్తులు', 'দুগ্ধজাত পণ্য'),
('Spices', 'मसाले', 'மசாலாப் பொருட்கள்', 'మసాలా దినుసులు', 'মসলা'),
('Flowers', 'फूल', 'மலர்கள்', 'పువ్వులు', 'ফুল'),
('Herbs', 'जड़ी बूटियाँ', 'மூலிகைகள்', 'మూలికలు', 'ভেষজ'),
('Other', 'अन्य', 'மற்றவை', 'ఇతర', 'অন্যান্য');