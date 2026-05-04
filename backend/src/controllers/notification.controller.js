const { poolPromise } = require('../config/db');
const Joi = require('joi');

const notificationSchema = Joi.object({
  title: Joi.string().required(),
  content: Joi.string().required(),
  user_id: Joi.number().required() // The tenant to receive it
});

exports.getNotifications = async (req, res, next) => {
  try {
    const pool = await poolPromise;
    const [result] = await pool.query('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC', [req.userId]);

    res.json(result);
  } catch (err) {
    next(err);
  }
};

exports.createNotification = async (req, res, next) => {
  try {
    const { error, value } = notificationSchema.validate(req.body);
    if (error) return next(error);

    const pool = await poolPromise;
    
    const [result] = await pool.query(`
      INSERT INTO notifications (title, content, user_id)
      VALUES (?, ?, ?)
    `, [value.title, value.content, value.user_id]);
      
    const [newNotif] = await pool.query('SELECT * FROM notifications WHERE id = ?', [result.insertId]);
    res.status(201).json(newNotif[0]);
  } catch (err) {
    next(err);
  }
};

exports.markAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const pool = await poolPromise;
    
    await pool.query('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?', [id, req.userId]);

    res.json({ message: 'Marked as read' });
  } catch (err) {
    next(err);
  }
};
