import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const defaults = [
  ['cat-work', 'Product & Work', '#7563df'],
  ['cat-design', 'Creative Studio', '#e36552'],
  ['cat-personal', 'Personal', '#2f855a'],
  ['cat-learning', 'Learning', '#c07a1a']
];

function makeToken(user) {
  return jwt.sign({ sub: String(user.id), email: user.email }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
}
function publicUser(row) {
  return { id: row.id, name: row.name, email: row.email };
}

router.post('/register', async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) {
      return res.status(400).json({ message: 'Enter a name, valid email, and password with at least 8 characters.' });
    }
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length) return res.status(409).json({ message: 'An account with this email already exists.' });

    const hash = await bcrypt.hash(password, 12);
    const [result] = await pool.query('INSERT INTO users (name,email,password_hash) VALUES (?,?,?)', [name,email,hash]);
    const userId = result.insertId;
    for (const [id, categoryName, color] of defaults) {
      await pool.query('INSERT INTO categories (id,user_id,name,color) VALUES (?,?,?,?)', [id,userId,categoryName,color]);
    }
    await pool.query('INSERT INTO user_settings (user_id,user_name) VALUES (?,?)', [userId,name]);
    const user = { id: userId, name, email };
    res.status(201).json({ message: 'Account created.', user, token: makeToken(user) });
  } catch (err) { next(err); }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const [rows] = await pool.query('SELECT id,name,email,password_hash FROM users WHERE email = ?', [email]);
    if (!rows.length || !(await bcrypt.compare(password, rows[0].password_hash))) {
      return res.status(401).json({ message: 'Email or password is incorrect.' });
    }
    const user = publicUser(rows[0]);
    res.json({ message: 'Login successful.', user, token: makeToken(user) });
  } catch (err) { next(err); }
});

router.get('/me', requireAuth, async (req,res,next) => {
  try {
    const [rows] = await pool.query('SELECT id,name,email FROM users WHERE id=?', [req.user.id]);
    if (!rows.length) return res.status(404).json({message:'User not found.'});
    res.json({ user: rows[0] });
  } catch(err) { next(err); }
});

router.put('/change-password', requireAuth, async (req,res,next) => {
  try {
    const current = String(req.body.currentPassword || '');
    const nextPassword = String(req.body.newPassword || '');
    if (nextPassword.length < 8) return res.status(400).json({message:'New password must contain at least 8 characters.'});
    const [rows] = await pool.query('SELECT password_hash FROM users WHERE id=?',[req.user.id]);
    if (!rows.length || !(await bcrypt.compare(current,rows[0].password_hash))) {
      return res.status(400).json({message:'Current password is incorrect.'});
    }
    const hash = await bcrypt.hash(nextPassword,12);
    await pool.query('UPDATE users SET password_hash=? WHERE id=?',[hash,req.user.id]);
    res.json({message:'Password updated successfully.'});
  } catch(err) { next(err); }
});

export default router;
