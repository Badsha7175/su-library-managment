const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// ইউজার রেজিস্ট্রেশন
exports.register = async (req, res) => {
  const { institutional_id, name, email, password, dept_id, role } = req.body;

  try {
    const [existingUsers] = await db.query(
      'SELECT user_id FROM users WHERE email = ? OR institutional_id = ?',
      [email, institutional_id]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({ error: 'User with this ID or Email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const [result] = await db.query(
      `INSERT INTO users (institutional_id, name, email, password_hash, dept_id, role)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [institutional_id, name, email, password_hash, dept_id || null, role || 'Student']
    );

    res.status(201).json({
      message: 'User registered successfully',
      userId: result.insertId,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// ইউজার লগইন
exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = rows[0];

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { userId: user.user_id, role: user.role, deptId: user.dept_id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.user_id,
        institutional_id: user.institutional_id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};