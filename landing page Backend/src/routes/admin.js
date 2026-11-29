import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import path from 'path';
import { db, logAuditAction } from '../db/database.js';
import { requireAdminAuth } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimiter.js';
import { ENV } from '../config/env.js';

const router = express.Router();

/**
 * POST /api/admin/login
 * Admin authentication endpoint
 */
router.post('/login', loginLimiter, (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required.'
      });
    }

    const admin = db.prepare('SELECT * FROM admins WHERE email = ?').get(email.trim().toLowerCase());

    if (!admin) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password.'
      });
    }

    const isMatch = bcrypt.compareSync(password, admin.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password.'
      });
    }

    const token = jwt.sign(
      { id: admin.id, email: admin.email, name: admin.name, role: admin.role },
      ENV.JWT_SECRET,
      { expiresIn: ENV.JWT_EXPIRES_IN }
    );

    logAuditAction(admin.email, 'LOGIN', 'admin', admin.id, 'Admin logged in', req.ip);

    return res.json({
      success: true,
      message: 'Login successful.',
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/admin/me
 * Profile check for authenticated admin
 */
router.get('/me', requireAdminAuth, (req, res) => {
  return res.json({
    success: true,
    admin: req.admin
  });
});

/**
 * GET /api/admin/stats
 * Overview analytics and dashboard metrics
 */
router.get('/stats', requireAdminAuth, (req, res, next) => {
  try {
    const counts = db.prepare(`
      SELECT 
        COUNT(*) as total_registrations,
        SUM(CASE WHEN payment_status = 'pending_verification' THEN 1 ELSE 0 END) as pending_count,
        SUM(CASE WHEN payment_status = 'approved' THEN 1 ELSE 0 END) as approved_count,
        SUM(CASE WHEN payment_status = 'rejected' THEN 1 ELSE 0 END) as rejected_count,
        SUM(CASE WHEN payment_status = 'requires_review' THEN 1 ELSE 0 END) as review_count,
        SUM(CASE WHEN addon_selected = 1 THEN 1 ELSE 0 END) as total_upsell_count,
        SUM(CASE WHEN payment_status = 'approved' AND addon_selected = 1 THEN 1 ELSE 0 END) as approved_upsell_count,
        SUM(CASE WHEN payment_status = 'approved' THEN expected_amount_num ELSE 0 END) as total_confirmed_revenue,
        SUM(CASE WHEN payment_status = 'pending_verification' THEN expected_amount_num ELSE 0 END) as total_pending_revenue
      FROM registrations
    `).get();

    const totalSeatsRow = db.prepare('SELECT value FROM workshop_settings WHERE key = ?').get('total_seats');
    const totalSeats = totalSeatsRow ? parseInt(totalSeatsRow.value, 10) : ENV.TOTAL_SEATS;
    const approvedCount = counts.approved_count || 0;
    const pendingCount = counts.pending_count || 0;
    const availableSeats = Math.max(0, totalSeats - (approvedCount + pendingCount));

    const totalLeadsRow = db.prepare('SELECT COUNT(*) as count FROM leads').get();
    const totalReg = counts.total_registrations || 0;
    const upsellRate = totalReg > 0 ? ((counts.total_upsell_count / totalReg) * 100).toFixed(1) : 0;

    return res.json({
      success: true,
      data: {
        totalRegistrations: totalReg,
        pendingCount: counts.pending_count || 0,
        approvedCount: counts.approved_count || 0,
        rejectedCount: counts.rejected_count || 0,
        requiresReviewCount: counts.review_count || 0,
        confirmedRevenuePKR: counts.total_confirmed_revenue || 0,
        pendingRevenuePKR: counts.total_pending_revenue || 0,
        availableSeats,
        totalSeats,
        upsellCount: counts.total_upsell_count || 0,
        upsellConversionRate: `${upsellRate}%`,
        totalLeads: totalLeadsRow.count || 0
      }
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/admin/registrations
 * List registrations with search, filter, and pagination
 */
router.get('/registrations', requireAdminAuth, (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const offset = (page - 1) * limit;

    const { status, search, addon } = req.query;

    let whereClauses = [];
    let params = [];

    if (status && status !== 'all') {
      whereClauses.push('payment_status = ?');
      params.push(status);
    }

    if (addon === 'yes') {
      whereClauses.push('addon_selected = 1');
    } else if (addon === 'no') {
      whereClauses.push('addon_selected = 0');
    }

    if (search && search.trim()) {
      const term = `%${search.trim()}%`;
      whereClauses.push('(reference_id LIKE ? OR full_name LIKE ? OR email LIKE ? OR phone LIKE ? OR extracted_tx_ref LIKE ?)');
      params.push(term, term, term, term, term);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const countStmt = db.prepare(`SELECT COUNT(*) as total FROM registrations ${whereSql}`);
    const totalCount = countStmt.get(...params).total;

    const listStmt = db.prepare(`
      SELECT 
        id, reference_id, full_name, email, phone, country_code,
        workshop_name, addon_selected, addon_name, coupon_code, discount_amount,
        subtotal, total_payable, expected_amount_num,
        payment_method, payment_proof_filename, payment_proof_path,
        payment_proof_hash, extracted_amount, extracted_tx_ref, extracted_date,
        extracted_sender_bank, extracted_receiving_bank, extracted_receiver_name,
        extracted_receiver_account, extracted_iban_raast, extracted_status,
        ai_analysis_status, ai_confidence_score, ai_flag_reasons,
        payment_status, registration_status, admin_notes,
        created_at, verified_at, verified_by
      FROM registrations
      ${whereSql}
      ORDER BY id DESC
      LIMIT ? OFFSET ?
    `);

    const rows = listStmt.all(...params, limit, offset);

    return res.json({
      success: true,
      data: {
        registrations: rows.map(r => ({
          ...r,
          addon_selected: Boolean(r.addon_selected)
        })),
        pagination: {
          page,
          limit,
          total: totalCount,
          totalPages: Math.ceil(totalCount / limit) || 1
        }
      }
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/admin/registrations/:id
 * Retrieve single registration full details
 */
router.get('/registrations/:id', requireAdminAuth, (req, res, next) => {
  try {
    const { id } = req.params;
    const row = db.prepare('SELECT * FROM registrations WHERE id = ?').get(id);

    if (!row) {
      return res.status(404).json({
        success: false,
        error: 'Registration not found.'
      });
    }

    return res.json({
      success: true,
      data: {
        ...row,
        addon_selected: Boolean(row.addon_selected)
      }
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/admin/registrations/:id/status
 * Approve, reject, or mark for review with admin notes
 */
router.patch('/registrations/:id/status', requireAdminAuth, (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;

    const validStatuses = ['pending_verification', 'approved', 'rejected', 'requires_review'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    const reg = db.prepare('SELECT id, reference_id, email, full_name, payment_status, expected_amount_num FROM registrations WHERE id = ?').get(id);
    if (!reg) {
      return res.status(404).json({
        success: false,
        error: 'Registration not found.'
      });
    }

    const verifiedAt = (status === 'approved' || status === 'rejected') ? new Date().toISOString() : null;
    const regStatus = status === 'approved' ? 'confirmed' : (status === 'rejected' ? 'cancelled' : 'hold');

    const updateStmt = db.prepare(`
      UPDATE registrations
      SET 
        payment_status = ?,
        registration_status = ?,
        admin_notes = COALESCE(?, admin_notes),
        verified_at = ?,
        verified_by = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    updateStmt.run(status, regStatus, adminNotes || null, verifiedAt, req.admin.email, id);

    logAuditAction(
      req.admin.email,
      `STATUS_CHANGE_TO_${status.toUpperCase()}`,
      'registration',
      id,
      { previousStatus: reg.payment_status, newStatus: status, adminNotes },
      req.ip
    );

    return res.json({
      success: true,
      message: `Registration ${reg.reference_id} marked as ${status}.`,
      data: {
        id,
        referenceId: reg.reference_id,
        status,
        paymentStatus: status,
        registrationStatus: regStatus,
        verifiedAt,
        verifiedBy: req.admin.email,
        adminNotes: adminNotes || null
      }
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/admin/registrations/:id
 * Delete a registration and remove receipt file
 */
router.delete('/registrations/:id', requireAdminAuth, (req, res, next) => {
  try {
    const { id } = req.params;
    const reg = db.prepare('SELECT id, reference_id, payment_proof_filename FROM registrations WHERE id = ?').get(id);

    if (!reg) {
      return res.status(404).json({
        success: false,
        error: 'Registration not found.'
      });
    }

    if (reg.payment_proof_filename) {
      const filePath = path.join(ENV.UPLOAD_DIR, reg.payment_proof_filename);
      if (fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch (unlinkErr) {
          console.warn('Could not delete receipt file:', unlinkErr.message);
        }
      }
    }

    db.prepare('DELETE FROM registrations WHERE id = ?').run(id);

    logAuditAction(req.admin.email, 'DELETE_REGISTRATION', 'registration', id, { referenceId: reg.reference_id }, req.ip);

    return res.json({
      success: true,
      message: `Registration ${reg.reference_id} deleted successfully.`
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/admin/export
 * Export all registrations as CSV file with full AI audit metrics
 */
router.get('/export', requireAdminAuth, (req, res, next) => {
  try {
    const rows = db.prepare(`
      SELECT 
        reference_id, full_name, email, country_code, phone,
        workshop_name, addon_selected, addon_name, coupon_code, discount_amount,
        subtotal, total_payable, expected_amount_num,
        payment_method, payment_status, registration_status,
        extracted_amount, extracted_tx_ref, extracted_receiving_bank,
        extracted_receiver_name, ai_analysis_status, ai_confidence_score, ai_flag_reasons,
        payment_proof_filename, admin_notes, created_at, verified_at, verified_by
      FROM registrations
      ORDER BY id DESC
    `).all();

    const headers = [
      'Reference ID',
      'Full Name',
      'Email Address',
      'Country Code',
      'Phone / WhatsApp',
      'Workshop Title',
      'Addon Selected',
      'Addon Name',
      'Coupon Code',
      'Discount Amount',
      'Total Payable',
      'Expected PKR',
      'Payment Status',
      'Registration Status',
      'AI Status',
      'AI Extracted Amount',
      'AI Transaction Ref',
      'AI Receiving Bank',
      'AI Receiver Name',
      'AI Confidence %',
      'AI Flags',
      'Receipt Filename',
      'Admin Notes',
      'Submitted At',
      'Verified At',
      'Verified By'
    ];

    const escapeCsv = (str) => {
      if (str === null || str === undefined) return '""';
      const escaped = String(str).replace(/"/g, '""');
      return `"${escaped}"`;
    };

    const csvLines = [headers.join(',')];

    for (const r of rows) {
      const line = [
        escapeCsv(r.reference_id),
        escapeCsv(r.full_name),
        escapeCsv(r.email),
        escapeCsv(r.country_code),
        escapeCsv(r.phone),
        escapeCsv(r.workshop_name),
        escapeCsv(r.addon_selected ? 'YES' : 'NO'),
        escapeCsv(r.addon_name || 'None'),
        escapeCsv(r.coupon_code || ''),
        escapeCsv(r.discount_amount || 0),
        escapeCsv(r.total_payable),
        escapeCsv(r.expected_amount_num),
        escapeCsv(r.payment_status),
        escapeCsv(r.registration_status),
        escapeCsv(r.ai_analysis_status),
        escapeCsv(r.extracted_amount || ''),
        escapeCsv(r.extracted_tx_ref || ''),
        escapeCsv(r.extracted_receiving_bank || ''),
        escapeCsv(r.extracted_receiver_name || ''),
        escapeCsv(r.ai_confidence_score || ''),
        escapeCsv(r.ai_flag_reasons || ''),
        escapeCsv(r.payment_proof_filename || ''),
        escapeCsv(r.admin_notes || ''),
        escapeCsv(r.created_at),
        escapeCsv(r.verified_at || ''),
        escapeCsv(r.verified_by || '')
      ].join(',');
      csvLines.push(line);
    }

    const csvOutput = csvLines.join('\r\n');
    const dateStr = new Date().toISOString().split('T')[0];

    logAuditAction(req.admin.email, 'EXPORT_CSV', 'registrations', null, { rowCount: rows.length }, req.ip);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="future-ai-registrations-${dateStr}.csv"`);
    return res.send(csvOutput);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/admin/leads
 * View captured leads
 */
router.get('/leads', requireAdminAuth, (req, res, next) => {
  try {
    const rows = db.prepare('SELECT * FROM leads ORDER BY id DESC LIMIT 200').all();
    return res.json({
      success: true,
      data: rows
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/admin/audit-logs
 * View security and admin audit logs
 */
router.get('/audit-logs', requireAdminAuth, (req, res, next) => {
  try {
    const rows = db.prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 100').all();
    return res.json({
      success: true,
      data: rows
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/admin/settings
 * Update workshop configuration
 */
router.patch('/settings', requireAdminAuth, (req, res, next) => {
  try {
    const { totalSeats, workshopDate, workshopTime, basePrice, upsellPrice } = req.body;

    const upsertStmt = db.prepare(`
      INSERT INTO workshop_settings (key, value)
      VALUES (?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
    `);

    if (totalSeats !== undefined) {
      upsertStmt.run('total_seats', String(parseInt(totalSeats, 10)));
    }
    if (workshopDate !== undefined) {
      upsertStmt.run('workshop_date', String(workshopDate));
    }
    if (workshopTime !== undefined) {
      upsertStmt.run('workshop_time', String(workshopTime));
    }
    if (basePrice !== undefined) {
      upsertStmt.run('base_price', String(parseInt(basePrice, 10)));
    }
    if (upsellPrice !== undefined) {
      upsertStmt.run('upsell_price', String(parseInt(upsellPrice, 10)));
    }

    logAuditAction(req.admin.email, 'UPDATE_SETTINGS', 'settings', null, req.body, req.ip);

    return res.json({
      success: true,
      message: 'Workshop settings updated successfully.'
    });
  } catch (err) {
    next(err);
  }
});

export default router;
