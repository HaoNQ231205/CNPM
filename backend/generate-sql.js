const fs = require('fs');
const bcrypt = require('bcryptjs');

const saltRounds = 10;
const password = 'password123';
const hash = bcrypt.hashSync(password, saltRounds);

const sqlContent = `
USE master;
GO

IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = N'RentalManagement')
BEGIN
    CREATE DATABASE RentalManagement;
END
GO

USE RentalManagement;
GO

-- Xóa bảng nếu đã tồn tại để dễ reset (theo thứ tự khóa ngoại)
IF OBJECT_ID('payments', 'U') IS NOT NULL DROP TABLE payments;
IF OBJECT_ID('bills', 'U') IS NOT NULL DROP TABLE bills;
IF OBJECT_ID('utilities', 'U') IS NOT NULL DROP TABLE utilities;
IF OBJECT_ID('contracts', 'U') IS NOT NULL DROP TABLE contracts;
IF OBJECT_ID('notifications', 'U') IS NOT NULL DROP TABLE notifications;
IF OBJECT_ID('tenants', 'U') IS NOT NULL DROP TABLE tenants;
IF OBJECT_ID('rooms', 'U') IS NOT NULL DROP TABLE rooms;
IF OBJECT_ID('users', 'U') IS NOT NULL DROP TABLE users;
GO

-- 1. Bảng users
CREATE TABLE users (
    id INT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(100) NOT NULL,
    email NVARCHAR(100) NOT NULL UNIQUE,
    password NVARCHAR(255) NOT NULL,
    role NVARCHAR(20) NOT NULL CHECK (role IN ('landlord', 'tenant')),
    phone NVARCHAR(20)
);

-- 2. Bảng rooms
CREATE TABLE rooms (
    id INT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(50) NOT NULL,
    price DECIMAL(18,2) NOT NULL,
    status NVARCHAR(20) NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'rented', 'maintenance')),
    landlord_id INT NOT NULL FOREIGN KEY REFERENCES users(id)
);

-- 3. Bảng tenants (ánh xạ user_id và room_id)
CREATE TABLE tenants (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL FOREIGN KEY REFERENCES users(id),
    room_id INT NOT NULL FOREIGN KEY REFERENCES rooms(id)
);

-- 4. Bảng contracts (hợp đồng thuê)
CREATE TABLE contracts (
    id INT IDENTITY(1,1) PRIMARY KEY,
    tenant_id INT NOT NULL FOREIGN KEY REFERENCES tenants(id),
    room_id INT NOT NULL FOREIGN KEY REFERENCES rooms(id),
    start_date DATETIME NOT NULL,
    end_date DATETIME NOT NULL,
    status NVARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'terminated'))
);

-- 5. Bảng utilities (chỉ số điện nước)
CREATE TABLE utilities (
    id INT IDENTITY(1,1) PRIMARY KEY,
    room_id INT NOT NULL FOREIGN KEY REFERENCES rooms(id),
    electricity_index INT NOT NULL,
    water_index INT NOT NULL,
    month NVARCHAR(20) NOT NULL -- VD: '2023-10'
);

-- 6. Bảng bills (hóa đơn)
CREATE TABLE bills (
    id INT IDENTITY(1,1) PRIMARY KEY,
    tenant_id INT NOT NULL FOREIGN KEY REFERENCES tenants(id),
    room_id INT NOT NULL FOREIGN KEY REFERENCES rooms(id),
    month NVARCHAR(20) NOT NULL,
    electricity DECIMAL(18,2) NOT NULL,
    water DECIMAL(18,2) NOT NULL,
    total DECIMAL(18,2) NOT NULL,
    status NVARCHAR(20) NOT NULL DEFAULT 'unpaid' CHECK (status IN ('unpaid', 'paid'))
);

-- 7. Bảng payments (thanh toán)
CREATE TABLE payments (
    id INT IDENTITY(1,1) PRIMARY KEY,
    bill_id INT NOT NULL FOREIGN KEY REFERENCES bills(id),
    amount DECIMAL(18,2) NOT NULL,
    payment_date DATETIME NOT NULL DEFAULT GETDATE(),
    method NVARCHAR(50) NOT NULL
);

-- 8. Bảng notifications (thông báo)
CREATE TABLE notifications (
    id INT IDENTITY(1,1) PRIMARY KEY,
    title NVARCHAR(200) NOT NULL,
    content NVARCHAR(MAX) NOT NULL,
    user_id INT NOT NULL FOREIGN KEY REFERENCES users(id),
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    is_read BIT NOT NULL DEFAULT 0
);
GO

-- Đánh Index cho các Khóa ngoại (Tối ưu truy vấn)
CREATE INDEX IX_Rooms_LandlordId ON rooms(landlord_id);
CREATE INDEX IX_Tenants_UserId ON tenants(user_id);
CREATE INDEX IX_Tenants_RoomId ON tenants(room_id);
CREATE INDEX IX_Contracts_TenantId ON contracts(tenant_id);
CREATE INDEX IX_Contracts_RoomId ON contracts(room_id);
CREATE INDEX IX_Utilities_RoomId ON utilities(room_id);
CREATE INDEX IX_Bills_TenantId ON bills(tenant_id);
CREATE INDEX IX_Bills_RoomId ON bills(room_id);
CREATE INDEX IX_Payments_BillId ON payments(bill_id);
CREATE INDEX IX_Notifications_UserId ON notifications(user_id);
GO

-- ==========================================
-- SEED DATA
-- ==========================================

-- 1 Landlord, 2 Tenants (Mật khẩu mặc định: password123)
INSERT INTO users (name, email, password, role, phone) VALUES
(N'Chủ trọ Admin', 'admin@example.com', '${hash}', 'landlord', '0988888888'),
(N'Nguyễn Văn A', 'tenant1@example.com', '${hash}', 'tenant', '0911111111'),
(N'Trần Thị B', 'tenant2@example.com', '${hash}', 'tenant', '0922222222');

-- 2 Rooms (Phòng 101, Phòng 102)
-- Giả sử Landlord có id = 1
INSERT INTO rooms (name, price, status, landlord_id) VALUES
(N'Phòng 101', 2500000, 'rented', 1),
(N'Phòng 102', 3000000, 'rented', 1);

-- 2 Tenants gán vào phòng
-- tenant1 (id=2) -> Phòng 101 (id=1)
-- tenant2 (id=3) -> Phòng 102 (id=2)
INSERT INTO tenants (user_id, room_id) VALUES
(2, 1),
(3, 2);

-- Utilities (Tháng 10/2023)
-- Điện: 3500đ/kwh, Nước: 20000đ/khối
INSERT INTO utilities (room_id, electricity_index, water_index, month) VALUES
(1, 150, 20, '2023-10'),
(2, 200, 25, '2023-10');

-- 1 Bill cho Phòng 101 (Tenant 1)
-- Tiền phòng: 2.500.000
-- Điện: giả sử dùng 50 số (x3500 = 175.000)
-- Nước: giả sử dùng 5 khối (x20000 = 100.000)
-- Total = 2.775.000
INSERT INTO bills (tenant_id, room_id, month, electricity, water, total, status) VALUES
(1, 1, '2023-10', 175000, 100000, 2775000, 'unpaid');
GO
`;

fs.writeFileSync('database.sql', sqlContent, 'utf-8');
console.log('database.sql has been generated successfully.');
