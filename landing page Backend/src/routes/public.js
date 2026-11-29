import express from 'express';
import crypto from 'crypto';
import path from 'path';
import { db } from '../db/database.js';
import { uploadPaymentProof } from '../middleware/upload.js';
import { registerLimiter, publicApiLimiter } from '../middleware/rateLimiter.js';
import { WORKSHOP_DEFAULTS } from '../config/workshop.js';
import { ENV } from '../config/env.js';
import { analyzePaymentScreenshot } from '../services/aiAnalyzer.js';

const router = express.Router();

/**
 * Helper: Generate unique reference code (e.g. FAI-739201)
 */
function generateReferenceId() {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `FAI-${num}`;
}

/**
 * POST /api/register
 * Handles participant registration and AI payment receipt screenshot analysis
 */
router.post('/register', registerLimiter, uploadPaymentProof.single('paymentProof'), async (req, res, next) => {
  try {
    const {
      fullName,
      email,
      phone,
      countryCode = '+92',
      workshop,
      addonSelected,
      addonName,
      couponCode,
      paymentMethod = 'bank_transfer',
      referenceId: clientRef
    } = req.body;

    // 1. Server-side Validations
    if (!fullName || typeof fullName !== 'string' || fullName.trim().length < 2) {
      return res.status(400).json({
        success: false,
        error: 'Please enter your full name (at least 2 characters).'
      });
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!email || !emailRegex.test(String(email).trim().toLowerCase())) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a valid email address.'
      });
    }

    const cleanPhone = String(phone || '').replace(/\D/g, '');
    if (!cleanPhone || cleanPhone.length < 7) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a valid WhatsApp mobile number.'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'Payment receipt screenshot is required. Please upload your bank transfer confirmation.'
      });
    }

    // 2. Server-Side Price Calculation (Never trust client total)
    const isAddon = (addonSelected === true || addonSelected === 'true' || addonSelected === 1 || addonSelected === '1') ? 1 : 0;
    const basePrice = ENV.WORKSHOP_BASE_PRICE; // 49
    const upsellPrice = ENV.WORKSHOP_UPSELL_PRICE; // 4699
    let expectedAmountNum = isAddon ? (basePrice + upsellPrice) : basePrice;

    // Optional Coupon Validation
    let discountAmount = 0;
    let validCoupon = null;
    if (couponCode && typeof couponCode === 'string') {
      const cleanCoupon = couponCode.trim().toUpperCase();
      const couponSetting = db.prepare('SELECT value FROM workshop_settings WHERE key = ?').get(`coupon_${cleanCoupon}`);
      if (couponSetting) {
        try {
          const couponData = JSON.parse(couponSetting.value);
          discountAmount = couponData.discount || 0;
          validCoupon = cleanCoupon;
          expectedAmountNum = Math.max(0, expectedAmountNum - discountAmount);
        } catch (e) {}
      }
    }

    const subtotalFormatted = `PKR ${expectedAmountNum.toLocaleString('en-US')}`;
    const totalFormatted = subtotalFormatted;
    const workshopName = workshop || WORKSHOP_DEFAULTS.session.title;
    const addonTitle = isAddon ? (addonName || WORKSHOP_DEFAULTS.pricing.upsellTitle) : null;

    // 3. Unique Reference ID
    let finalRefId = (clientRef && /^FAI-\d{6}$/.test(clientRef)) ? clientRef : generateReferenceId();
    // Ensure uniqueness in database
    let existingRef = db.prepare('SELECT id FROM registrations WHERE reference_id = ?').get(finalRefId);
    while (existingRef) {
      finalRefId = generateReferenceId();
      existingRef = db.prepare('SELECT id FROM registrations WHERE reference_id = ?').get(finalRefId);
    }

    // 4. File Metadata
    const proofFilename = req.file.filename;
    const proofPath = `/uploads/receipts/${req.file.filename}`;
    const proofSize = req.file.size;
    const proofAbsolutePath = req.file.path;

    // 5. AI Vision Screenshot Analysis & Forensics
    const analysis = await analyzePaymentScreenshot(proofAbsolutePath, expectedAmountNum, finalRefId);

    const ipAddress = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'] || '';

    // 6. Insert Complete Registration Record
    const insertStmt = db.prepare(`
      INSERT INTO registrations (
        reference_id,
        full_name,
        email,
        phone,
        country_code,
        workshop_name,
        addon_selected,
        addon_name,
        coupon_code,
        discount_amount,
        subtotal,
        total_payable,
        expected_amount_num,
        payment_method,
        payment_proof_filename,
        payment_proof_path,
        payment_proof_size,
        payment_proof_hash,
        extracted_amount,
        extracted_tx_ref,
        extracted_date,
        extracted_sender_bank,
        extracted_receiving_bank,
        extracted_receiver_name,
        extracted_receiver_account,
        extracted_iban_raast,
        extracted_status,
        extracted_raw_json,
        ai_analysis_status,
        ai_confidence_score,
        ai_flag_reasons,
        payment_status,
        registration_status,
        ip_address,
        user_agent
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
      )
    `);

    const result = insertStmt.run(
      finalRefId,
      fullName.trim(),
      email.trim().toLowerCase(),
      cleanPhone,
      countryCode,
      workshopName,
      isAddon,
      addonTitle,
      validCoupon,
      discountAmount,
      subtotalFormatted,
      totalFormatted,
      expectedAmountNum,
      paymentMethod,
      proofFilename,
      proofPath,
      proofSize,
      analysis.fileHash,
      analysis.extracted.amount !== null ? analysis.extracted.amount : null,
      analysis.extracted.transactionReference || null,
      analysis.extracted.transactionDate || null,
      analysis.extracted.senderBank || null,
      analysis.extracted.receivingBank || null,
      analysis.extracted.receiverName || null,
      analysis.extracted.receiverAccount || null,
      analysis.extracted.ibanOrRaast || null,
      analysis.extracted.isSuccessful ? 'SUCCESS' : (analysis.extracted.isSuccessful === false ? 'FAILED' : 'UNKNOWN'),
      JSON.stringify(analysis.extracted),
      analysis.aiStatus,
      analysis.confidence,
      analysis.flagReasons || null,
      analysis.recommendedPaymentStatus,
      'hold',
      String(ipAddress),
      String(userAgent)
    );

    return res.status(201).json({
      success: true,
      message: 'Registration submitted successfully. Payment screenshot queued for bank confirmation.',
      data: {
        id: result.lastInsertRowid,
        referenceId: finalRefId,
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: cleanPhone,
        countryCode,
        workshopName,
        addonSelected: Boolean(isAddon),
        expectedAmount: expectedAmountNum,
        totalPayable: totalFormatted,
        paymentStatus: analysis.recommendedPaymentStatus,
        registrationStatus: 'hold',
        paymentProofUrl: proofPath,
        aiAnalysis: {
          status: analysis.aiStatus,
          confidence: analysis.confidence,
          flags: analysis.flags,
          extracted: {
            amount: analysis.extracted.amount,
            txRef: analysis.extracted.transactionReference,
            senderBank: analysis.extracted.senderBank,
            receivingBank: analysis.extracted.receivingBank
          }
        }
      }
    });

  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/leads
 * Lead capture from homepage email reservation form
 */
router.post('/leads', publicApiLimiter, (req, res, next) => {
  try {
    const { email, name, phone, source = 'landing_page_cta' } = req.body;

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!email || !emailRegex.test(String(email).trim().toLowerCase())) {
      return res.status(400).json({
        success: false,
        error: 'A valid email address is required.'
      });
    }

    const insertLeadStmt = db.prepare(`
      INSERT INTO leads (email, name, phone, source)
      VALUES (?, ?, ?, ?)
    `);

    insertLeadStmt.run(
      email.trim().toLowerCase(),
      name ? String(name).trim() : null,
      phone ? String(phone).trim() : null,
      String(source).trim()
    );

    return res.status(201).json({
      success: true,
      message: 'Interest recorded successfully. You will receive priority workshop updates.'
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/workshop/stats
 * Dynamic live remaining seats & registration metrics
 */
router.get('/workshop/stats', publicApiLimiter, (req, res, next) => {
  try {
    const totalSeatsRow = db.prepare('SELECT value FROM workshop_settings WHERE key = ?').get('total_seats');
    const totalSeats = totalSeatsRow ? parseInt(totalSeatsRow.value, 10) : ENV.TOTAL_SEATS;

    const statsRow = db.prepare(`
      SELECT 
        COUNT(*) as total_registered,
        SUM(CASE WHEN payment_status = 'approved' THEN 1 ELSE 0 END) as approved_count,
        SUM(CASE WHEN payment_status = 'pending_verification' THEN 1 ELSE 0 END) as pending_count
      FROM registrations
    `).get();

    const totalRegistered = statsRow.total_registered || 0;
    const approvedCount = statsRow.approved_count || 0;
    const pendingCount = statsRow.pending_count || 0;

    const computedRemaining = Math.max(3, totalSeats - (approvedCount + pendingCount));

    const dateRow = db.prepare('SELECT value FROM workshop_settings WHERE key = ?').get('workshop_date');
    const timeRow = db.prepare('SELECT value FROM workshop_settings WHERE key = ?').get('workshop_time');

    return res.json({
      success: true,
      data: {
        totalSeats,
        seatsRemaining: computedRemaining,
        totalRegistered,
        approvedCount,
        pendingCount,
        workshopDate: dateRow ? dateRow.value : WORKSHOP_DEFAULTS.session.date,
        workshopTime: timeRow ? timeRow.value : WORKSHOP_DEFAULTS.session.time,
        currency: WORKSHOP_DEFAULTS.pricing.currency,
        basePrice: ENV.WORKSHOP_BASE_PRICE,
        upsellPrice: ENV.WORKSHOP_UPSELL_PRICE
      }
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/workshop/config
 * Public workshop metadata & Meezan Bank accounts
 */
router.get('/workshop/config', publicApiLimiter, (req, res) => {
  return res.json({
    success: true,
    data: {
      ...WORKSHOP_DEFAULTS,
      pricing: {
        ...WORKSHOP_DEFAULTS.pricing,
        basePrice: ENV.WORKSHOP_BASE_PRICE,
        upsellPrice: ENV.WORKSHOP_UPSELL_PRICE
      },
      bankDetails: {
        bankName: ENV.BANK_NAME,
        accountTitle: ENV.BANK_ACCOUNT_TITLE,
        accountNumber: ENV.BANK_ACCOUNT_NUMBER,
        iban: ENV.BANK_IBAN,
        raastId: ENV.BANK_RAAST_ID,
        branch: WORKSHOP_DEFAULTS.bankDetails.branch
      }
    }
  });
});

/**
 * GET /api/registrations/verify/:referenceId
 * Public lookup for attendee to check their seat verification status
 */
router.get('/registrations/verify/:referenceId', publicApiLimiter, (req, res, next) => {
  try {
    const { referenceId } = req.params;
    const cleanRef = referenceId.trim().toUpperCase();
    const row = db.prepare(`
      SELECT reference_id, full_name, email, phone, workshop_name, addon_selected, addon_name,
             payment_status, registration_status, total_payable, expected_amount_num,
             extracted_amount, extracted_tx_ref, ai_analysis_status,
             created_at, verified_at
      FROM registrations
      WHERE reference_id = ? OR email = ?
    `).get(cleanRef, cleanRef.toLowerCase());

    if (!row) {
      return res.status(404).json({
        success: false,
        error: `No registration found for '${referenceId}'. Please check your Reference ID or Email.`
      });
    }

    return res.json({
      success: true,
      data: {
        referenceId: row.reference_id,
        fullName: row.full_name,
        workshopName: row.workshop_name,
        addonSelected: Boolean(row.addon_selected),
        addonName: row.addon_name,
        totalPayable: row.total_payable,
        expectedAmount: row.expected_amount_num,
        paymentStatus: row.payment_status,
        registrationStatus: row.registration_status,
        aiStatus: row.ai_analysis_status,
        submittedAt: row.created_at,
        verifiedAt: row.verified_at
      }
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/calendar/ics
 * Download calendar event (.ics file)
 */
router.get('/calendar/ics', publicApiLimiter, (req, res) => {
  const icsData = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Future AI//AI Masterclass//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'SUMMARY:Future AI: 2-Hour Live AI Masterclass (Fareed Ali)',
    'DESCRIPTION:Live 2-Hour AI Masterclass with Fareed Ali.\\n\\nMeeting Link dispatched via WhatsApp & Email 1 hr prior.\\n\\nTopics: Generative AI, AI Agent Swarms, Prompt Engineering & Vibe Coding.',
    'LOCATION:Live Interactive Stream / Private Zoom Room',
    'DTSTART:20261128T140000Z',
    'DTEND:20261128T160000Z',
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="future-ai-workshop-reservation.ics"');
  res.send(icsData);
});

export default router;
