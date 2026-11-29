import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';
import { db } from '../db/database.js';

export function requireAdminAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required. Missing or invalid Bearer token.'
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, ENV.JWT_SECRET);

    // Verify admin still exists in database
    const adminStmt = db.prepare('SELECT id, name, email, role FROM admins WHERE id = ?');
    const admin = adminStmt.get(decoded.id);

    if (!admin) {
      return res.status(401).json({
        success: false,
        error: 'Admin account not found or has been revoked.'
      });
    }

    req.admin = admin;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: 'Token has expired. Please sign in again.'
      });
    }
    return res.status(401).json({
      success: false,
      error: 'Invalid or forged authentication token.'
    });
  }
}
