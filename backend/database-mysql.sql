CREATE DATABASE IF NOT EXISTS rental_management;
USE rental_management;

-- Drop tables if they exist to easily reset
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS bills;
DROP TABLE IF EXISTS utilities;
DROP TABLE IF EXISTS contracts;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS tenants;
DROP TABLE IF EXISTS rooms;
DROP TABLE IF EXISTS users;

-- 1. Bảng users
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('landlord', 'tenant') NOT NULL,
    phone VARCHAR(20),
    otp_code VARCHAR(10),
    otp_expires_at DATETIME
);

-- 2. Bảng rooms
CREATE TABLE rooms (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    price DECIMAL(18,2) NOT NULL,
    status ENUM('available', 'rented', 'maintenance') NOT NULL DEFAULT 'available',
    landlord_id INT NOT NULL,
    FOREIGN KEY (landlord_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. Bảng tenants (ánh xạ user_id và room_id)
CREATE TABLE tenants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    room_id INT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);

-- 4. Bảng contracts (hợp đồng thuê)
CREATE TABLE contracts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    room_id INT NOT NULL,
    start_date DATETIME NOT NULL,
    end_date DATETIME NOT NULL,
    status ENUM('active', 'expired', 'terminated') NOT NULL DEFAULT 'active',
    FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);

-- 5. Bảng utilities (chỉ số điện nước)
CREATE TABLE utilities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    room_id INT NOT NULL,
    electricity_index INT NOT NULL,
    water_index INT NOT NULL,
    month VARCHAR(20) NOT NULL,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);

-- 6. Bảng bills (hóa đơn)
CREATE TABLE bills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    room_id INT NOT NULL,
    month VARCHAR(20) NOT NULL,
    electricity DECIMAL(18,2) NOT NULL,
    water DECIMAL(18,2) NOT NULL,
    total DECIMAL(18,2) NOT NULL,
    status ENUM('unpaid', 'paid') NOT NULL DEFAULT 'unpaid',
    FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);

-- 7. Bảng payments (thanh toán)
CREATE TABLE payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    bill_id INT NOT NULL,
    amount DECIMAL(18,2) NOT NULL,
    payment_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    method VARCHAR(50) NOT NULL,
    FOREIGN KEY (bill_id) REFERENCES bills(id) ON DELETE CASCADE
);

-- 8. Bảng notifications (thông báo)
CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    user_id INT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ==========================================
-- SEED DATA
-- ==========================================

-- 1 Landlord, 2 Tenants (Mật khẩu mặc định: password123)
INSERT INTO users (name, email, password, role, phone) VALUES
('Chủ trọ Admin', 'admin@example.com', '$2a$10$D.3dOCvp9dw3ET/WQby2Su3BmrbV3O88Yqv3OkG9L7h640.cwfD9W', 'landlord', '0988888888'),
('Nguyễn Văn A', 'tenant1@example.com', '$2a$10$D.3dOCvp9dw3ET/WQby2Su3BmrbV3O88Yqv3OkG9L7h640.cwfD9W', 'tenant', '0911111111'),
('Trần Thị B', 'tenant2@example.com', '$2a$10$D.3dOCvp9dw3ET/WQby2Su3BmrbV3O88Yqv3OkG9L7h640.cwfD9W', 'tenant', '0922222222');

-- 2 Rooms (Phòng 101, Phòng 102)
INSERT INTO rooms (name, price, status, landlord_id) VALUES
('Phòng 101', 2500000, 'rented', 1),
('Phòng 102', 3000000, 'rented', 1);

-- 2 Tenants gán vào phòng
INSERT INTO tenants (user_id, room_id) VALUES
(2, 1),
(3, 2);

-- Utilities (Tháng 10/2023)
INSERT INTO utilities (room_id, electricity_index, water_index, month) VALUES
(1, 150, 20, '2023-10'),
(2, 200, 25, '2023-10');

-- 1 Bill cho Phòng 101 (Tenant 1)
INSERT INTO bills (tenant_id, room_id, month, electricity, water, total, status) VALUES
(1, 1, '2023-10', 175000, 100000, 2775000, 'unpaid');
