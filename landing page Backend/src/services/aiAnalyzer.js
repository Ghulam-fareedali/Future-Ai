import crypto from 'crypto';
import fs from 'fs';
import { ENV } from '../config/env.js';
import { db } from '../db/database.js';

/**
 * Compute SHA-256 hash of an image file buffer for duplicate detection
 */
export function computeFileHash(filePath) {
  try {
    const fileBuffer = fs.readFileSync(filePath);
    return crypto.createHash('sha256').update(fileBuffer).digest('hex');
  } catch (err) {
    console.error('Error computing file hash:', err);
    return null;
  }
}

/**
 * Check if the payment screenshot hash already exists in registrations
 */
export function checkDuplicateScreenshot(hash, excludeRef = null) {
  if (!hash) return null;
  let query = 'SELECT reference_id, full_name, email, payment_status, created_at FROM registrations WHERE payment_proof_hash = ?';
  const params = [hash];
  if (excludeRef) {
    query += ' AND reference_id != ?';
    params.push(excludeRef);
  }
  return db.prepare(query).get(...params);
}

/**
 * Check if a transaction reference number already exists in registrations
 */
export function checkDuplicateTxRef(txRef, excludeRef = null) {
  if (!txRef || String(txRef).trim().length < 4) return null;
  const cleanRef = String(txRef).trim();
  let query = 'SELECT reference_id, full_name, email, payment_status, created_at FROM registrations WHERE extracted_tx_ref = ?';
  const params = [cleanRef];
  if (excludeRef) {
    query += ' AND reference_id != ?';
    params.push(excludeRef);
  }
  return db.prepare(query).get(...params);
}

/**
 * Analyze Payment Screenshot using Google Gemini Vision API
 * @param {string} filePath - Absolute path to uploaded receipt image
 * @param {number} expectedAmount - Expected payment amount in PKR (e.g. 49 or 4748)
 * @param {string} currentRefId - Registration reference ID
 */
export async function analyzePaymentScreenshot(filePath, expectedAmount, currentRefId = null) {
  const flags = [];
  let aiStatus = 'pending';
  let confidence = 0;
  let extracted = {
    amount: null,
    currency: 'PKR',
    transactionReference: null,
    transactionDate: null,
    senderBank: null,
    receivingBank: null,
    receiverName: null,
    receiverAccount: null,
    ibanOrRaast: null,
    isSuccessful: null,
    isReceiptLegible: null,
    confidenceScore: 0,
    inconsistencies: []
  };

  // 1. Calculate file SHA-256 hash
  const fileHash = computeFileHash(filePath);

  // 2. Check for duplicate screenshot
  const duplicateProof = checkDuplicateScreenshot(fileHash, currentRefId);
  if (duplicateProof) {
    flags.push(`DUPLICATE_RECEIPT: This exact payment screenshot was already uploaded by ${duplicateProof.full_name} (${duplicateProof.reference_id}) on ${duplicateProof.created_at}.`);
  }

  // 3. Gemini Vision API Call
  if (ENV.GEMINI_API_KEY && ENV.GEMINI_API_KEY.trim().length > 0) {
    try {
      const fileBuffer = fs.readFileSync(filePath);
      const base64Data = fileBuffer.toString('base64');
      const ext = filePath.split('.').pop().toLowerCase();
      const mimeType = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';

      const prompt = `You are a strict, world-class Pakistani banking forensics and financial audit specialist.
Inspect this bank transfer / Raast / wallet transaction screenshot (such as Meezan Bank, Easypaisa, JazzCash, HBL, UBL, SadaPay, NayaPay, Bank Alfalah, Faysal Bank, etc.).
Extract all visible transaction details with absolute precision. DO NOT hallucinate or assume missing text.

Expected Receiving Bank: ${ENV.BANK_NAME}
Expected Receiving Account Title: ${ENV.BANK_ACCOUNT_TITLE}
Expected Account / Raast / IBAN: ${ENV.BANK_ACCOUNT_NUMBER} or ${ENV.BANK_RAAST_ID} or ${ENV.BANK_IBAN}
Expected Amount: PKR ${expectedAmount}

Return ONLY a valid, parseable JSON object with the following schema:
{
  "amount": number or null,
  "currency": "PKR" or null,
  "transactionReference": "exact reference/TRX ID/STAN ID" or null,
  "transactionDate": "YYYY-MM-DD HH:MM:SS or string as printed" or null,
  "senderBank": "sending bank or wallet name" or null,
  "receivingBank": "receiving bank name" or null,
  "receiverName": "beneficiary/receiver name exactly as displayed" or null,
  "receiverAccount": "receiving account number or masked account" or null,
  "ibanOrRaast": "IBAN or Raast phone ID if visible" or null,
  "isSuccessful": boolean,
  "isReceiptLegible": boolean,
  "confidenceScore": number (0 to 100),
  "inconsistencies": ["list any anomalies, edited font signs, mismatches, or suspicious elements"]
}`;

      const url = `https://generativelanguage.googleapis.com/v1beta/models/${ENV.GEMINI_MODEL || 'gemini-1.5-flash'}:generateContent?key=${ENV.GEMINI_API_KEY}`;
      
      const payload = {
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType,
                  data: base64Data
                }
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: "application/json"
        }
      };

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`Gemini Vision API error (HTTP ${response.status}):`, errorText);
        flags.push(`AI_SERVICE_UNAVAILABLE: Gemini API returned status ${response.status}. Queued for manual verification.`);
        aiStatus = 'requires_review';
      } else {
        const data = await response.json();
        const rawJsonText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawJsonText) {
          try {
            const parsed = JSON.parse(rawJsonText);
            extracted = { ...extracted, ...parsed };
            confidence = parsed.confidenceScore || 85;
            aiStatus = 'completed';
          } catch (jsonErr) {
            console.warn('Failed to parse Gemini JSON output:', rawJsonText);
            flags.push('AI_PARSE_ERROR: Could not parse AI response JSON.');
            aiStatus = 'requires_review';
          }
        } else {
          flags.push('AI_EMPTY_RESPONSE: No analysis content returned by vision model.');
          aiStatus = 'requires_review';
        }
      }

    } catch (apiErr) {
      console.error('Gemini Vision API network failure:', apiErr);
      flags.push(`AI_NETWORK_ERROR: ${apiErr.message}. Queued for manual admin review.`);
      aiStatus = 'requires_review';
    }
  } else {
    // Gemini API key not configured in .env
    aiStatus = 'requires_review';
    flags.push('GEMINI_KEY_NOT_CONFIGURED: Add GEMINI_API_KEY to backend .env to enable instant AI Vision extraction. Queued for manual audit.');
    confidence = 50;
  }

  // 4. Check for duplicate transaction reference ID
  if (extracted.transactionReference) {
    const duplicateTx = checkDuplicateTxRef(extracted.transactionReference, currentRefId);
    if (duplicateTx) {
      flags.push(`DUPLICATE_TRANSACTION_ID: Reference ID '${extracted.transactionReference}' was already registered by ${duplicateTx.full_name} (${duplicateTx.reference_id}).`);
    }
  }

  // 5. Verification Rules Engine
  if (extracted.isReceiptLegible === false) {
    flags.push('UNREADABLE_RECEIPT: Image is too blurry, cropped, or illegible to confirm payment.');
  }

  if (extracted.isSuccessful === false) {
    flags.push('TRANSACTION_FAILED: Receipt indicates the transaction failed, was reversed, or declined.');
  }

  // Validate Amount
  if (extracted.amount !== null && extracted.amount !== undefined) {
    const numAmount = parseFloat(String(extracted.amount).replace(/[^0-9.]/g, ''));
    if (!isNaN(numAmount)) {
      if (Math.abs(numAmount - expectedAmount) > 2) {
        flags.push(`AMOUNT_MISMATCH: Extracted PKR ${numAmount} does not match expected PKR ${expectedAmount}.`);
      }
    }
  }

  // Validate Receiver Bank & Account (Lenient substring match to tolerate partial masking)
  if (extracted.receivingBank) {
    const bankClean = extracted.receivingBank.toLowerCase();
    if (!bankClean.includes('meezan') && !bankClean.includes('mbl')) {
      flags.push(`RECEIVING_BANK_MISMATCH: Sent to '${extracted.receivingBank}', but required bank is Meezan Bank.`);
    }
  }

  if (extracted.receiverName) {
    const nameClean = extracted.receiverName.toLowerCase();
    if (!nameClean.includes('future') && !nameClean.includes('fareed') && !nameClean.includes('labs')) {
      flags.push(`RECEIVER_NAME_MISMATCH: Beneficiary name shows '${extracted.receiverName}' instead of Future AI Labs.`);
    }
  }

  if (Array.isArray(extracted.inconsistencies) && extracted.inconsistencies.length > 0) {
    for (const inc of extracted.inconsistencies) {
      flags.push(`ANOMALY: ${inc}`);
    }
  }

  // Final AI Status & Recommended Payment Status
  let recommendedPaymentStatus = 'pending_verification';

  if (flags.some(f => f.startsWith('DUPLICATE_') || f.startsWith('TRANSACTION_FAILED'))) {
    aiStatus = 'rejected';
    recommendedPaymentStatus = 'requires_review';
  } else if (flags.length > 0) {
    aiStatus = 'flagged';
    recommendedPaymentStatus = 'requires_review';
  } else if (aiStatus === 'completed' && extracted.isSuccessful && extracted.isReceiptLegible) {
    aiStatus = 'passed';
    recommendedPaymentStatus = 'pending_verification'; // Always requires human admin check of Meezan bank as instructed
  }

  return {
    fileHash,
    aiStatus,
    confidence,
    flags,
    flagReasons: flags.join(' | '),
    extracted,
    recommendedPaymentStatus
  };
}
