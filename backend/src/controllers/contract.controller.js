const { poolPromise } = require('../config/db');
const Joi = require('joi');

const contractSchema = Joi.object({
  tenant_id: Joi.number().required(),
  room_id: Joi.number().required(),
  start_date: Joi.date().required(),
  end_date: Joi.date().required(),
  status: Joi.string().valid('active', 'expired', 'terminated').default('active')
});

exports.getContracts = async (req, res, next) => {
  try {
    const pool = await poolPromise;
    const [result] = await pool.query(`
      SELECT c.*, r.name as room_name, u.name as tenant_name
      FROM contracts c
      JOIN rooms r ON c.room_id = r.id
      JOIN tenants t ON c.tenant_id = t.id
      JOIN users u ON t.user_id = u.id
      WHERE r.landlord_id = ?
    `, [req.userId]);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

exports.createContract = async (req, res, next) => {
  try {
    const { error, value } = contractSchema.validate(req.body);
    if (error) return next(error);

    const pool = await poolPromise;
    
    // Check if room belongs to this landlord
    const [roomCheck] = await pool.query('SELECT * FROM rooms WHERE id = ? AND landlord_id = ?', [value.room_id, req.userId]);
      
    if (roomCheck.length === 0) return res.status(403).json({ error: 'Not your room' });

    const [result] = await pool.query(`
      INSERT INTO contracts (tenant_id, room_id, start_date, end_date, status)
      VALUES (?, ?, ?, ?, ?)
    `, [value.tenant_id, value.room_id, value.start_date, value.end_date, value.status || 'active']);
      
    const [newContract] = await pool.query('SELECT * FROM contracts WHERE id = ?', [result.insertId]);
    res.status(201).json(newContract[0]);
  } catch (err) {
    next(err);
  }
};

exports.updateContract = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { error, value } = contractSchema.validate(req.body);
    if (error) return next(error);

    const pool = await poolPromise;
    
    // Validate ownership
    const [check] = await pool.query(`
      SELECT c.* FROM contracts c
      JOIN rooms r ON c.room_id = r.id
      WHERE c.id = ? AND r.landlord_id = ?
    `, [id, req.userId]);
    if (check.length === 0) return res.status(404).json({ error: 'Contract not found' });

    await pool.query(
      'UPDATE contracts SET start_date = ?, end_date = ?, status = ? WHERE id = ?',
      [value.start_date, value.end_date, value.status, id]
    );

    res.json({ message: 'Contract updated successfully' });
  } catch (err) {
    next(err);
  }
};

exports.deleteContract = async (req, res, next) => {
  try {
    const { id } = req.params;
    const pool = await poolPromise;

    // Validate ownership
    const [check] = await pool.query(`
      SELECT c.* FROM contracts c
      JOIN rooms r ON c.room_id = r.id
      WHERE c.id = ? AND r.landlord_id = ?
    `, [id, req.userId]);
    if (check.length === 0) return res.status(404).json({ error: 'Contract not found' });

    await pool.query('DELETE FROM contracts WHERE id = ?', [id]);

    res.json({ message: 'Contract deleted successfully' });
  } catch (err) {
    next(err);
  }
};
