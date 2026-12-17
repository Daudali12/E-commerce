import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body || {};
    if (typeof name !== 'string' || !name.trim() || name.trim().length > 80) {
      return res.status(400).json({ message: 'Name is required (max 80 characters)' });
    }
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || email.length > 254) {
      return res.status(400).json({ message: 'Valid email is required' });
    }
    if (typeof password !== 'string' || password.length < 8 || password.length > 200) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }
    const cleanEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }
    const user = await User.create({ name: name.trim(), email: cleanEmail, password, role: 'customer' });
    const token = jwt.sign({ role: user.role }, process.env.JWT_SECRET, { subject: String(user._id), expiresIn: '8h' });
    const payload = { id: user._id, name: user.name, email: user.email, role: user.role };
    res.status(201).json({ token, user: payload });
  } catch (error) { next(error); }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password || email.length > 254 || password.length > 200) return res.status(400).json({ message: 'Email and password are required' });
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: 'Invalid email or password' });
    const token = jwt.sign({ role: user.role }, process.env.JWT_SECRET, { subject: String(user._id), expiresIn: '8h' });
    const payload = { id: user._id, name: user.name, email: user.email, role: user.role };
    res.json({ token, admin: payload, user: payload });
  } catch (error) { next(error); }
}
