import jwt from 'jsonwebtoken';
import User from '../models/User.js';
export default async function auth(req, res, next) {
  try {
    const match = /^Bearer\s+(.+)$/i.exec(req.headers.authorization || '');
    if (!match) return res.status(401).json({ message: 'Authentication required' });
    const payload = jwt.verify(match[1], process.env.JWT_SECRET);
    const user = await User.findById(payload.sub).select('-password');
    if (!user || user.role !== 'admin') return res.status(401).json({ message: 'Invalid authentication' });
    req.user = user;
    next();
  } catch (error) {
    if (['JsonWebTokenError','TokenExpiredError','CastError'].includes(error.name)) return res.status(401).json({ message: 'Invalid or expired token' });
    next(error);
  }
}
