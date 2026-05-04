const { poolPromise } = require('../config/db');
const Joi = require('joi');

exports.getMyRoom = async (req, res, next) => {
  try {
    const pool = await poolPromise;
    const [result] = await pool.query(`
      SELECT r.id, r.name, r.price, r.status, u.name as landlord_name, u.phone as landlord_phone
      FROM tenants t
      JOIN rooms r ON t.room_id = r.id
      JOIN users u ON r.landlord_id = u.id
      WHERE t.user_id = ?
    `, [req.userId]);

    if (result.length === 0) {
      return res.status(404).json({ message: 'You have not been assigned to any room yet.' });
    }

    const room = result[0];

    // Lấy danh sách tất cả người thuê cùng phòng
    const [tenants] = await pool.query(`
      SELECT u.id, u.name, u.email, u.phone
      FROM tenants t
      JOIN users u ON t.user_id = u.id
      WHERE t.room_id = ?
      ORDER BY u.name
    `, [room.id]);

    // Lấy chỉ số điện nước mới nhất
    const [utilities] = await pool.query(`
      SELECT electricity_index, water_index, month
      FROM utilities
      WHERE room_id = ?
      ORDER BY month DESC
      LIMIT 1
    `, [room.id]);

    room.tenants = tenants;
    room.latest_utility = utilities.length > 0 ? utilities[0] : null;

    res.json(room);
  } catch (err) {
    next(err);
  }
};

exports.getMyBills = async (req, res, next) => {
  try {
    const pool = await poolPromise;
    const [tenantResult] = await pool.query('SELECT id FROM tenants WHERE user_id = ?', [req.userId]);

    if (tenantResult.length === 0) {
      return res.status(404).json({ message: 'Tenant not found' });
    }

    const tenantId = tenantResult[0].id;

    const [billsResult] = await pool.query('SELECT * FROM bills WHERE tenant_id = ? ORDER BY id DESC', [tenantId]);

    res.json(billsResult);
  } catch (err) {
    next(err);
  }
};

const paySchema = Joi.object({
  bill_id: Joi.number().required(),
  method: Joi.string().required()
});

exports.payBill = async (req, res, next) => {
  try {
    const { error, value } = paySchema.validate(req.body);
    if (error) return next(error);

    const pool = await poolPromise;
    const conn = await pool.getConnection();

    try {
      await conn.beginTransaction();

      const [billResult] = await conn.query('SELECT * FROM bills WHERE id = ? FOR UPDATE', [value.bill_id]);
      const bill = billResult[0];

      if (!bill) {
        await conn.rollback();
        return res.status(404).json({ error: 'Bill not found' });
      }
      if (bill.status === 'paid') {
        await conn.rollback();
        return res.status(400).json({ error: 'Bill is already paid' });
      }

      await conn.query(
        'INSERT INTO payments (bill_id, amount, method) VALUES (?, ?, ?)',
        [bill.id, bill.total, value.method]
      );

      // Khi một người thanh toán, cập nhật trạng thái 'paid' cho tất cả các hóa đơn của phòng đó trong tháng đó
      // (vì mỗi người thuê trong phòng đều nhận được 1 bản sao của hóa đơn)
      await conn.query(
        'UPDATE bills SET status = "paid" WHERE room_id = ? AND month = ?',
        [bill.room_id, bill.month]
      );

      await conn.commit();
      res.json({ message: 'Payment successful' });
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  } catch (err) {
    next(err);
  }
};
