const { poolPromise } = require('../config/db');
const Joi = require('joi');

// --- ROOMS ---
exports.getRooms = async (req, res, next) => {
  try {
    const pool = await poolPromise;
    const [result] = await pool.query('SELECT * FROM rooms WHERE landlord_id = ?', [req.userId]);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

const roomSchema = Joi.object({
  name: Joi.string().required(),
  price: Joi.number().required(),
  status: Joi.string().valid('available', 'occupied', 'rented', 'maintenance').default('available')
});

exports.createRoom = async (req, res, next) => {
  try {
    const { error, value } = roomSchema.validate(req.body);
    if (error) return next(error);

    const pool = await poolPromise;
    const [result] = await pool.query(
      'INSERT INTO rooms (name, price, status, landlord_id) VALUES (?, ?, ?, ?)',
      [value.name, value.price, value.status || 'available', req.userId]
    );
      
    const [newRoom] = await pool.query('SELECT * FROM rooms WHERE id = ?', [result.insertId]);
    res.status(201).json(newRoom[0]);
  } catch (err) {
    next(err);
  }
};

exports.updateRoom = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { error, value } = roomSchema.validate(req.body);
    if (error) return next(error);

    const pool = await poolPromise;
    const [check] = await pool.query('SELECT * FROM rooms WHERE id = ? AND landlord_id = ?', [id, req.userId]);
    if (check.length === 0) return res.status(404).json({ error: 'Room not found' });

    await pool.query(
      'UPDATE rooms SET name = ?, price = ?, status = ? WHERE id = ?',
      [value.name, value.price, value.status, id]
    );

    res.json({ message: 'Room updated successfully' });
  } catch (err) {
    next(err);
  }
};

exports.deleteRoom = async (req, res, next) => {
  try {
    const { id } = req.params;
    const pool = await poolPromise;
    const [check] = await pool.query('SELECT * FROM rooms WHERE id = ? AND landlord_id = ?', [id, req.userId]);
    if (check.length === 0) return res.status(404).json({ error: 'Room not found' });

    // Assuming we delete tenants first or handle cascading?
    // We already set ON DELETE CASCADE in database-mysql.sql, so we just delete the room
    await pool.query('DELETE FROM rooms WHERE id = ?', [id]);

    res.json({ message: 'Room deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// --- TENANTS & ASSIGNMENTS ---
const assignSchema = Joi.object({
  user_id: Joi.number().required(),
  room_id: Joi.number().required()
});

exports.assignTenant = async (req, res, next) => {
  try {
    const { error, value } = assignSchema.validate(req.body);
    if (error) return next(error);

    const pool = await poolPromise;
    
    // Check if room belongs to this landlord
    const [roomCheck] = await pool.query('SELECT * FROM rooms WHERE id = ? AND landlord_id = ?', [value.room_id, req.userId]);
      
    if (roomCheck.length === 0) return res.status(403).json({ error: 'Not your room' });

    // Check if this user is already assigned to this room
    const [existCheck] = await pool.query(
      'SELECT * FROM tenants WHERE user_id = ? AND room_id = ?',
      [value.user_id, value.room_id]
    );
    if (existCheck.length > 0) return res.status(400).json({ error: 'Người thuê này đã được gán vào phòng này rồi' });

    // Assign
    await pool.query('INSERT INTO tenants (user_id, room_id) VALUES (?, ?)', [value.user_id, value.room_id]);
      
    // Update room status
    await pool.query("UPDATE rooms SET status = 'rented' WHERE id = ?", [value.room_id]);

    res.json({ message: 'Tenant assigned successfully' });
  } catch (err) {
    next(err);
  }
};

exports.getTenants = async (req, res, next) => {
  try {
    const pool = await poolPromise;
    const [result] = await pool.query(`
      SELECT t.id as tenant_id, u.id as user_id, u.name as tenant_name, u.email, u.phone, r.id as room_id, r.name as room_name
      FROM tenants t
      JOIN users u ON t.user_id = u.id
      JOIN rooms r ON t.room_id = r.id
      WHERE r.landlord_id = ?
    `, [req.userId]);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

// Lấy danh sách user role='tenant' chưa được gán vào phòng nào (hoặc tất cả tenant users)
exports.getAvailableTenantUsers = async (req, res, next) => {
  try {
    const pool = await poolPromise;
    const [result] = await pool.query(`
      SELECT u.id, u.name, u.email, u.phone
      FROM users u
      WHERE u.role = 'tenant'
      ORDER BY u.name
    `);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

// Cập nhật thông tin người thuê (tên, email, phone)
const updateTenantSchema = Joi.object({
  name: Joi.string().required(),
  email: Joi.string().email().required(),
  phone: Joi.string().allow('', null)
});

exports.updateTenant = async (req, res, next) => {
  try {
    const { tenant_id } = req.params;
    const { error, value } = updateTenantSchema.validate(req.body);
    if (error) return next(error);

    const pool = await poolPromise;

    // Kiểm tra tenant thuộc phòng của landlord này
    const [check] = await pool.query(`
      SELECT t.user_id FROM tenants t
      JOIN rooms r ON t.room_id = r.id
      WHERE t.id = ? AND r.landlord_id = ?
    `, [tenant_id, req.userId]);
    
    if (check.length === 0) return res.status(404).json({ error: 'Tenant not found' });

    const userId = check[0].user_id;

    // Kiểm tra email không trùng với user khác
    const [emailCheck] = await pool.query(
      'SELECT id FROM users WHERE email = ? AND id != ?',
      [value.email, userId]
    );
    if (emailCheck.length > 0) return res.status(400).json({ error: 'Email đã được sử dụng bởi tài khoản khác' });

    await pool.query(
      'UPDATE users SET name = ?, email = ?, phone = ? WHERE id = ?',
      [value.name, value.email, value.phone || null, userId]
    );

    res.json({ message: 'Tenant updated successfully' });
  } catch (err) {
    next(err);
  }
};

exports.deleteTenantAssignment = async (req, res, next) => {
  try {
    const { tenant_id } = req.params;
    const pool = await poolPromise;

    const [check] = await pool.query(`
      SELECT t.* FROM tenants t
      JOIN rooms r ON t.room_id = r.id
      WHERE t.id = ? AND r.landlord_id = ?
    `, [tenant_id, req.userId]);
      
    if (check.length === 0) return res.status(404).json({ error: 'Tenant assignment not found' });
    const roomId = check[0].room_id;

    await pool.query('DELETE FROM tenants WHERE id = ?', [tenant_id]);

    const [tenantsLeft] = await pool.query('SELECT COUNT(*) as count FROM tenants WHERE room_id = ?', [roomId]);
    
    if (tenantsLeft[0].count === 0) {
      await pool.query("UPDATE rooms SET status = 'available' WHERE id = ?", [roomId]);
    }

    res.json({ message: 'Tenant removed from room' });
  } catch (err) {
    next(err);
  }
};

// --- UTILITIES & BILLS ---

// Lấy chỉ số điện nước mới nhất của một phòng
exports.getLatestUtility = async (req, res, next) => {
  try {
    const { room_id } = req.params;
    const pool = await poolPromise;

    // Kiểm tra phòng thuộc landlord
    const [roomCheck] = await pool.query('SELECT * FROM rooms WHERE id = ? AND landlord_id = ?', [room_id, req.userId]);
    if (roomCheck.length === 0) return res.status(404).json({ error: 'Room not found' });

    const [result] = await pool.query(`
      SELECT electricity_index, water_index, month
      FROM utilities
      WHERE room_id = ?
      ORDER BY month DESC
      LIMIT 1
    `, [room_id]);

    res.json(result.length > 0 ? result[0] : { electricity_index: 0, water_index: 0, month: null });
  } catch (err) {
    next(err);
  }
};

// Lưu chỉ số mới + tự động tạo hóa đơn cho tất cả tenant trong phòng
const utilityAndBillSchema = Joi.object({
  room_id: Joi.number().required(),
  month: Joi.string().required(),
  electricity_old: Joi.number().required(),
  electricity_new: Joi.number().required(),
  water_old: Joi.number().required(),
  water_new: Joi.number().required(),
  electricity_price: Joi.number().default(3500),
  water_price: Joi.number().default(15000),
});

exports.createUtilityAndBills = async (req, res, next) => {
  try {
    const { error, value } = utilityAndBillSchema.validate(req.body);
    if (error) return next(error);

    const pool = await poolPromise;

    // Kiểm tra phòng thuộc landlord
    const [roomCheck] = await pool.query('SELECT * FROM rooms WHERE id = ? AND landlord_id = ?', [value.room_id, req.userId]);
    if (roomCheck.length === 0) return res.status(404).json({ error: 'Room not found' });

    const roomPrice = Number(roomCheck[0].price);

    // Tính tiền điện nước
    const elecUsage = Math.max(0, value.electricity_new - value.electricity_old);
    const waterUsage = Math.max(0, value.water_new - value.water_old);
    const elecCost = elecUsage * value.electricity_price;
    const waterCost = waterUsage * value.water_price;

    // Lưu chỉ số mới vào bảng utilities
    await pool.query(
      'INSERT INTO utilities (room_id, electricity_index, water_index, month) VALUES (?, ?, ?, ?)',
      [value.room_id, value.electricity_new, value.water_new, value.month]
    );

    // Lấy tất cả tenant trong phòng
    const [tenants] = await pool.query(
      'SELECT id FROM tenants WHERE room_id = ?',
      [value.room_id]
    );

    if (tenants.length === 0) {
      return res.status(400).json({ error: 'Phòng chưa có người thuê, không thể tạo hóa đơn' });
    }

    const SERVICE_FEE_PER_PERSON = 50000;
    const totalServiceFee = SERVICE_FEE_PER_PERSON * tenants.length;

    const total = roomPrice + elecCost + waterCost + totalServiceFee;
    let billsCreated = 0;

    // Tạo hóa đơn cho từng tenant
    for (const tenant of tenants) {
      // Kiểm tra chưa có bill tháng này cho tenant này
      const [existBill] = await pool.query(
        'SELECT id FROM bills WHERE tenant_id = ? AND room_id = ? AND month = ?',
        [tenant.id, value.room_id, value.month]
      );
      if (existBill.length === 0) {
        // Lưu ý: Nếu database có cột service_fee, bạn có thể thêm vào query. 
        // Hiện tại schema của bills là: tenant_id, room_id, month, electricity, water, total, status
        await pool.query(
          `INSERT INTO bills (tenant_id, room_id, month, electricity, water, total, status)
           VALUES (?, ?, ?, ?, ?, ?, 'unpaid')`,
          [tenant.id, value.room_id, value.month, elecCost, waterCost, total]
        );
        billsCreated++;
      }
    }

    res.status(201).json({
      message: `Đã lưu chỉ số và tạo ${billsCreated} hóa đơn`,
      bills_created: billsCreated,
      electricity_cost: elecCost,
      water_cost: waterCost,
      total
    });
  } catch (err) {
    next(err);
  }
};

// Giữ lại hàm cũ cho backward compat
const utilitySchema = Joi.object({
  room_id: Joi.number().required(),
  electricity_index: Joi.number().required(),
  water_index: Joi.number().required(),
  month: Joi.string().required()
});

exports.createUtility = async (req, res, next) => {
  try {
    const { error, value } = utilitySchema.validate(req.body);
    if (error) return next(error);

    const pool = await poolPromise;
    await pool.query(
      'INSERT INTO utilities (room_id, electricity_index, water_index, month) VALUES (?, ?, ?, ?)',
      [value.room_id, value.electricity_index, value.water_index, value.month]
    );
      
    res.status(201).json({ message: 'Utility added' });
  } catch (err) {
    next(err);
  }
};

const billSchema = Joi.object({
  tenant_id: Joi.number().required(),
  room_id: Joi.number().required(),
  month: Joi.string().required(),
  electricity: Joi.number().required(),
  water: Joi.number().required()
});

exports.createBill = async (req, res, next) => {
  try {
    const { error, value } = billSchema.validate(req.body);
    if (error) return next(error);

    const pool = await poolPromise;
    
    // Get room price
    const [roomResult] = await pool.query('SELECT price FROM rooms WHERE id = ?', [value.room_id]);
      
    if (roomResult.length === 0) return res.status(404).json({ error: 'Room not found' });
    const roomPrice = roomResult[0].price;

    const total = Number(roomPrice) + Number(value.electricity) + Number(value.water);

    await pool.query(`
      INSERT INTO bills (tenant_id, room_id, month, electricity, water, total, status)
      VALUES (?, ?, ?, ?, ?, ?, 'unpaid')
    `, [value.tenant_id, value.room_id, value.month, value.electricity, value.water, total]);

    res.status(201).json({ message: 'Bill created successfully', total });
  } catch (err) {
    next(err);
  }
};

exports.getBills = async (req, res, next) => {
  try {
    const pool = await poolPromise;
    const [result] = await pool.query(`
      SELECT b.*, r.name as room_name, u.name as tenant_name
      FROM bills b
      JOIN rooms r ON b.room_id = r.id
      JOIN tenants t ON b.tenant_id = t.id
      JOIN users u ON t.user_id = u.id
      WHERE r.landlord_id = ?
      ORDER BY b.id DESC
    `, [req.userId]);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

exports.deleteBill = async (req, res, next) => {
  try {
    const { id } = req.params;
    const pool = await poolPromise;
    
    // Kiểm tra bill có thuộc landlord không
    const [check] = await pool.query(`
      SELECT b.* FROM bills b
      JOIN rooms r ON b.room_id = r.id
      WHERE b.id = ? AND r.landlord_id = ?
    `, [id, req.userId]);
      
    if (check.length === 0) return res.status(404).json({ error: 'Bill not found or you do not have permission' });
    
    // Nếu bill đã paid thì không cho xóa (hoặc cho phép nếu muốn, nhưng thường thì không nên)
    if (check[0].status === 'paid') {
      return res.status(400).json({ error: 'Cannot delete a paid bill' });
    }

    await pool.query('DELETE FROM bills WHERE id = ?', [id]);
    res.json({ message: 'Bill deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// --- REPORTS ---
exports.getReports = async (req, res, next) => {
  try {
    const pool = await poolPromise;
    // Sử dụng subquery để chỉ lấy 1 bill cho mỗi phòng trong mỗi tháng (tránh nhân đôi doanh thu do 1 phòng có nhiều người thuê)
    const [result] = await pool.query(`
      SELECT month, SUM(total) as revenue
      FROM (
        SELECT DISTINCT b.room_id, b.month, b.total
        FROM bills b
        JOIN rooms r ON b.room_id = r.id
        WHERE r.landlord_id = ? AND b.status = 'paid'
      ) as unique_bills
      GROUP BY month
      ORDER BY month DESC
    `, [req.userId]);
    res.json(result);
  } catch (err) {
    next(err);
  }
};
