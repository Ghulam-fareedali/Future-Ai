/**
 * Future AI — Cloudflare Worker Core Backend & Asset Gateway
 * Compatible with Cloudflare Workers + Static Assets (Wrangler v3.88+)
 * 
 * Features:
 * 1. Edge-routed Static Assets: Serves dist/ files (HTML, CSS, JS, images) via env.ASSETS
 * 2. Public Registration API: POST /api/register with multipart FormData & Gemini AI analysis
 * 3. Status Lookup: GET /api/registrations/verify/:referenceId (Ref ID or Email)
 * 4. Metrics & Settings: GET /api/workshop/stats, GET /api/workshop/config, POST /api/leads
 * 5. Admin Command Center:
 *    - POST /api/admin/login
 *    - GET /api/admin/stats
 *    - GET /api/admin/registrations
 *    - PATCH /api/admin/registrations/:id/status
 *    - GET /api/admin/export (CSV)
 * 6. Cloudflare D1 (SQL) & R2 (Receipts) support with graceful in-memory fallback
 */

// In-memory state fallback when Cloudflare D1 is not yet bound
const memoryStore = {
  registrations: [],
  leads: [],
  auditLogs: [],
  settings: {
    total_seats: '100',
    workshop_date: 'Saturday, Nov 28, 2026',
    workshop_time: '7:00 PM - 9:00 PM PKT'
  }
};

/**
 * Authoritative Meezan Bank & Pricing Constants
 */
const DEFAULT_CONFIG = {
  bankDetails: {
    bankName: 'Meezan Bank Limited',
    accountTitle: 'Future AI Labs (Pvt) Ltd',
    accountNumber: '0214 0108 9765 21',
    iban: 'PK78MEZN0002140108976521',
    raastId: '03088791910',
    branch: 'Main Boulevard, Gulberg, Lahore'
  },
  pricing: {
    basePrice: 49,
    upsellPrice: 4699,
    currency: 'PKR'
  },
  session: {
    title: 'Future AI — 2-Hour Live AI Masterclass',
    upsellTitle: 'Future AI — 7-Day AI Accelerator & Business Software Suite',
    date: 'Saturday, Nov 28, 2026',
    time: '7:00 PM - 9:00 PM PKT'
  }
};

/**
 * CORS Helper
 */
function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '*';
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
    'Access-Control-Max-Age': '86400'
  };
}

function jsonResponse(data, status = 200, request = null) {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
    'Pragma': 'no-cache',
    'Expires': '0',
    ...(request ? corsHeaders(request) : {})
  };
  return new Response(JSON.stringify(data), { status, headers });
}

/**
 * Compute SHA-256 Hash of an ArrayBuffer
 */
async function computeSha256(buffer) {
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * ArrayBuffer to Base64
 */
function arrayBufferToBase64(buffer) {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Minimal HMAC-SHA256 JWT Token Implementation for Cloudflare Workers
 */
async function signJwt(payload, secret) {
  const encoder = new TextEncoder();
  const header = { alg: 'HS256', typ: 'JWT' };
  const encodedHeader = btoa(JSON.stringify(header)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const encodedPayload = btoa(JSON.stringify(payload)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const dataToSign = `${encodedHeader}.${encodedPayload}`;

  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(dataToSign));
  const signatureArray = Array.from(new Uint8Array(signature));
  const encodedSignature = btoa(String.fromCharCode.apply(null, signatureArray))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return `${dataToSign}.${encodedSignature}`;
}

async function verifyJwt(token, secret) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [headerB64, payloadB64, signatureB64] = parts;
    const dataToVerify = `${headerB64}.${payloadB64}`;

    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );

    // Convert signature from base64url to Uint8Array
    const binarySig = atob(signatureB64.replace(/-/g, '+').replace(/_/g, '/'));
    const sigBytes = new Uint8Array(binarySig.length);
    for (let i = 0; i < binarySig.length; i++) {
      sigBytes[i] = binarySig.charCodeAt(i);
    }

    const isValid = await crypto.subtle.verify('HMAC', key, sigBytes, encoder.encode(dataToVerify));
    if (!isValid) return null;

    const payloadJson = atob(payloadB64.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(payloadJson);
  } catch (e) {
    return null;
  }
}

/**
 * Gemini Vision AI Analysis via REST API
 */
async function analyzeReceiptWithGemini(fileBuffer, mimeType, expectedAmount, env) {
  const apiKey = env.GEMINI_API_KEY;
  const model = env.GEMINI_MODEL || 'gemini-3.8-flash';

  const defaultExtracted = {
    amount: null,
    transactionReference: null,
    transactionDate: null,
    senderBank: null,
    receivingBank: null,
    receiverName: null,
    receiverAccount: null,
    ibanOrRaast: null,
    isSuccessful: null,
    isReceiptLegible: true,
    confidenceScore: 50,
    inconsistencies: []
  };

  if (!apiKey) {
    return {
      aiStatus: 'flagged',
      confidence: 50,
      flags: ['GEMINI_KEY_NOT_CONFIGURED: Add GEMINI_API_KEY secret to Cloudflare Worker to enable instant AI OCR extraction.'],
      flagReasons: 'GEMINI_KEY_NOT_CONFIGURED',
      extracted: defaultExtracted,
      recommendedPaymentStatus: 'requires_review'
    };
  }

  try {
    const base64Data = arrayBufferToBase64(fileBuffer);
    const prompt = `You are a strict financial forensic OCR system inspecting Pakistani banking receipts for Meezan Bank transfers.
Analyze this payment receipt screenshot and extract:
- amount (number)
- transactionReference (string or null)
- transactionDate (string or null)
- senderBank (string or null)
- receivingBank (string or null)
- receiverName (string or null)
- receiverAccount (string or null)
- ibanOrRaast (string or null)
- isSuccessful (boolean)
- isReceiptLegible (boolean)
- confidenceScore (integer 0-100)
- inconsistencies (array of strings)

Expected Beneficiary: "Future AI Labs (Pvt) Ltd" or "Future AI"
Expected Receiving Bank: "Meezan Bank Limited" or "MBL"
Expected Amount: PKR ${expectedAmount}

Return ONLY valid JSON with no markdown wrapping.`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    const payload = {
      contents: [{
        parts: [
          { text: prompt },
          { inline_data: { mime_type: mimeType || 'image/jpeg', data: base64Data } }
        ]
      }],
      generationConfig: {
        temperature: 0.1,
        response_mime_type: 'application/json'
      }
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      return {
        aiStatus: 'flagged',
        confidence: 40,
        flags: [`AI_API_STATUS_${res.status}: Queued for manual admin verification.`],
        flagReasons: `AI_SERVICE_UNAVAILABLE_${res.status}`,
        extracted: defaultExtracted,
        recommendedPaymentStatus: 'requires_review'
      };
    }

    const data = await res.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    let extracted = defaultExtracted;
    if (rawText) {
      try {
        extracted = { ...defaultExtracted, ...JSON.parse(rawText) };
      } catch (e) {}
    }

    const flags = [];
    if (extracted.isReceiptLegible === false) {
      flags.push('UNREADABLE_RECEIPT: Image is too blurry or illegible.');
    }
    if (extracted.isSuccessful === false) {
      flags.push('TRANSACTION_FAILED: Receipt indicates transaction failed or declined.');
    }
    if (extracted.amount && Math.abs(extracted.amount - expectedAmount) > 2) {
      flags.push(`AMOUNT_MISMATCH: Extracted PKR ${extracted.amount} differs from expected PKR ${expectedAmount}.`);
    }
    if (extracted.receivingBank) {
      const b = extracted.receivingBank.toLowerCase();
      if (!b.includes('meezan') && !b.includes('mbl')) {
        flags.push(`RECEIVING_BANK_MISMATCH: Sent to ${extracted.receivingBank} instead of Meezan Bank.`);
      }
    }

    let aiStatus = 'completed';
    let recommendedStatus = 'pending_verification';

    if (flags.length > 0) {
      aiStatus = 'flagged';
      recommendedStatus = 'requires_review';
    } else {
      aiStatus = 'passed';
      recommendedStatus = 'pending_verification';
    }

    return {
      aiStatus,
      confidence: extracted.confidenceScore || 85,
      flags,
      flagReasons: flags.join(' | '),
      extracted,
      recommendedPaymentStatus: recommendedStatus
    };

  } catch (err) {
    return {
      aiStatus: 'flagged',
      confidence: 30,
      flags: [`AI_ERROR: ${err.message}. Queued for manual verification.`],
      flagReasons: 'AI_NETWORK_ERROR',
      extracted: defaultExtracted,
      recommendedPaymentStatus: 'requires_review'
    };
  }
}

/**
 * Cloudflare Worker Export
 */
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const pathname = url.pathname;

    // Handle CORS Preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders(request) });
    }

    // =========================================================================
    // 1. PUBLIC APIS (/api/*)
    // =========================================================================

    // GET /api/health
    if (pathname === '/api/health') {
      return jsonResponse({
        status: 'online',
        system: 'Future AI Cloudflare Edge Engine',
        version: '1.0.0',
        environment: env.ENVIRONMENT || 'production',
        database: env.DB ? 'Cloudflare D1 (Connected)' : 'In-Memory Edge Store (D1 pending)',
        storage: env.RECEIPTS_BUCKET ? 'Cloudflare R2 (Connected)' : 'Edge Buffer'
      }, 200, request);
    }

    // GET /api/workshop/stats
    if (pathname === '/api/workshop/stats') {
      const totalSeats = parseInt(env.TOTAL_SEATS || '100', 10);
      let totalRegistered = memoryStore.registrations.length;
      let approvedCount = memoryStore.registrations.filter(r => r.payment_status === 'approved').length;
      let pendingCount = memoryStore.registrations.filter(r => r.payment_status === 'pending_verification' || r.payment_status === 'requires_review').length;

      if (env.DB) {
        try {
          const stats = await env.DB.prepare(`
            SELECT 
              COUNT(*) as total,
              SUM(CASE WHEN payment_status = 'approved' THEN 1 ELSE 0 END) as approved,
              SUM(CASE WHEN payment_status IN ('pending_verification', 'requires_review') THEN 1 ELSE 0 END) as pending
            FROM registrations
          `).first();
          if (stats) {
            totalRegistered = stats.total || 0;
            approvedCount = stats.approved || 0;
            pendingCount = stats.pending || 0;
          }
        } catch (e) {}
      }

      const seatsRemaining = Math.max(3, totalSeats - (approvedCount + pendingCount));

      return jsonResponse({
        success: true,
        data: {
          totalSeats,
          seatsRemaining,
          totalRegistered,
          approvedCount,
          pendingCount,
          workshopDate: DEFAULT_CONFIG.session.date,
          workshopTime: DEFAULT_CONFIG.session.time,
          currency: DEFAULT_CONFIG.pricing.currency,
          basePrice: parseInt(env.WORKSHOP_BASE_PRICE || '49', 10),
          upsellPrice: parseInt(env.WORKSHOP_UPSELL_PRICE || '4699', 10)
        }
      }, 200, request);
    }

    // GET /api/workshop/config
    if (pathname === '/api/workshop/config') {
      return jsonResponse({
        success: true,
        data: {
          ...DEFAULT_CONFIG,
          pricing: {
            basePrice: parseInt(env.WORKSHOP_BASE_PRICE || '49', 10),
            upsellPrice: parseInt(env.WORKSHOP_UPSELL_PRICE || '4699', 10),
            currency: 'PKR'
          },
          bankDetails: {
            bankName: env.BANK_NAME || DEFAULT_CONFIG.bankDetails.bankName,
            accountTitle: env.BANK_ACCOUNT_TITLE || DEFAULT_CONFIG.bankDetails.accountTitle,
            accountNumber: env.BANK_ACCOUNT_NUMBER || DEFAULT_CONFIG.bankDetails.accountNumber,
            iban: env.BANK_IBAN || DEFAULT_CONFIG.bankDetails.iban,
            raastId: env.BANK_RAAST_ID || DEFAULT_CONFIG.bankDetails.raastId,
            branch: DEFAULT_CONFIG.bankDetails.branch
          }
        }
      }, 200, request);
    }

    // POST /api/leads
    if (pathname === '/api/leads' && request.method === 'POST') {
      try {
        const body = await request.json();
        const { email, name, phone, source = 'landing_page_cta' } = body;
        if (!email || !email.includes('@')) {
          return jsonResponse({ success: false, error: 'Valid email required.' }, 400, request);
        }

        if (env.DB) {
          await env.DB.prepare('INSERT INTO leads (email, name, phone, source) VALUES (?, ?, ?, ?)')
            .bind(email.trim().toLowerCase(), name || null, phone || null, source)
            .run();
        } else {
          memoryStore.leads.push({ email, name, phone, source, created_at: new Date().toISOString() });
        }

        return jsonResponse({ success: true, message: 'Priority reservation recorded.' }, 201, request);
      } catch (err) {
        return jsonResponse({ success: false, error: err.message }, 500, request);
      }
    }

    // POST /api/register
    if (pathname === '/api/register' && request.method === 'POST') {
      try {
        const formData = await request.formData();
        const fullName = formData.get('fullName');
        const email = formData.get('email');
        const phone = formData.get('phone');
        const countryCode = formData.get('countryCode') || '+92';
        const workshop = formData.get('workshop') || DEFAULT_CONFIG.session.title;
        const addonSelected = formData.get('addonSelected') === 'true' || formData.get('addonSelected') === true;
        const clientRef = formData.get('referenceId');
        const paymentProof = formData.get('paymentProof');

        if (!fullName || fullName.trim().length < 2) {
          return jsonResponse({ success: false, error: 'Full name (min 2 characters) is required.' }, 400, request);
        }
        if (!email || !email.includes('@')) {
          return jsonResponse({ success: false, error: 'Valid email address is required.' }, 400, request);
        }
        if (!phone || String(phone).replace(/\D/g, '').length < 7) {
          return jsonResponse({ success: false, error: 'Valid WhatsApp mobile number is required.' }, 400, request);
        }
        if (!paymentProof || typeof paymentProof === 'string') {
          return jsonResponse({ success: false, error: 'Payment receipt screenshot is required.' }, 400, request);
        }

        const basePrice = parseInt(env.WORKSHOP_BASE_PRICE || '49', 10);
        const upsellPrice = parseInt(env.WORKSHOP_UPSELL_PRICE || '4699', 10);
        const expectedAmount = addonSelected ? (basePrice + upsellPrice) : basePrice;
        const formattedTotal = `PKR ${expectedAmount.toLocaleString('en-US')}`;

        const refCode = (clientRef && /^FAI-\d{6}$/.test(clientRef)) ? clientRef : `FAI-${Math.floor(100000 + Math.random() * 900000)}`;

        const fileBuffer = await paymentProof.arrayBuffer();
        const fileHash = await computeSha256(fileBuffer);
        const filename = `receipt-${Date.now()}-${refCode.toLowerCase()}.png`;

        // Store screenshot in R2 if available
        let proofPath = `/uploads/receipts/${filename}`;
        if (env.RECEIPTS_BUCKET) {
          await env.RECEIPTS_BUCKET.put(filename, fileBuffer, {
            httpMetadata: { contentType: paymentProof.type || 'image/png' }
          });
          proofPath = `/api/admin/receipts/${filename}`;
        }

        // Run Gemini Vision OCR Forensics
        const analysis = await analyzeReceiptWithGemini(fileBuffer, paymentProof.type, expectedAmount, env);

        // Check duplicate hash
        let isDuplicate = memoryStore.registrations.some(r => r.payment_proof_hash === fileHash);
        if (env.DB) {
          try {
            const existing = await env.DB.prepare('SELECT id FROM registrations WHERE payment_proof_hash = ?').bind(fileHash).first();
            if (existing) isDuplicate = true;
          } catch (e) {}
        }

        if (isDuplicate) {
          analysis.flags.push('DUPLICATE_RECEIPT: This exact receipt screenshot was already uploaded by another student.');
          analysis.aiStatus = 'rejected';
          analysis.recommendedPaymentStatus = 'requires_review';
        }

        const regRecord = {
          reference_id: refCode,
          full_name: fullName.trim(),
          email: email.trim().toLowerCase(),
          phone: String(phone).replace(/\D/g, ''),
          country_code: countryCode,
          workshop_name: workshop,
          addon_selected: addonSelected ? 1 : 0,
          addon_name: addonSelected ? DEFAULT_CONFIG.session.upsellTitle : null,
          total_payable: formattedTotal,
          expected_amount_num: expectedAmount,
          payment_method: 'bank_transfer',
          payment_proof_filename: filename,
          payment_proof_path: proofPath,
          payment_proof_size: fileBuffer.byteLength,
          payment_proof_hash: fileHash,
          extracted_amount: analysis.extracted.amount,
          extracted_tx_ref: analysis.extracted.transactionReference,
          extracted_status: analysis.extracted.isSuccessful ? 'SUCCESS' : 'UNKNOWN',
          ai_analysis_status: analysis.aiStatus,
          ai_confidence_score: analysis.confidence,
          ai_flag_reasons: analysis.flags.join(' | '),
          payment_status: analysis.recommendedPaymentStatus,
          registration_status: 'hold',
          created_at: new Date().toISOString()
        };

        if (env.DB) {
          try {
            await env.DB.prepare(`
              INSERT INTO registrations (
                reference_id, full_name, email, phone, country_code, workshop_name,
                addon_selected, addon_name, total_payable, expected_amount_num,
                payment_method, payment_proof_filename, payment_proof_path, payment_proof_size, payment_proof_hash,
                extracted_amount, extracted_tx_ref, extracted_status,
                ai_analysis_status, ai_confidence_score, ai_flag_reasons,
                payment_status, registration_status, created_at
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).bind(
              regRecord.reference_id, regRecord.full_name, regRecord.email, regRecord.phone, regRecord.country_code, regRecord.workshop_name,
              regRecord.addon_selected, regRecord.addon_name, regRecord.total_payable, regRecord.expected_amount_num,
              regRecord.payment_method, regRecord.payment_proof_filename, regRecord.payment_proof_path, regRecord.payment_proof_size, regRecord.payment_proof_hash,
              regRecord.extracted_amount || null, regRecord.extracted_tx_ref || null, regRecord.extracted_status || null,
              regRecord.ai_analysis_status, regRecord.ai_confidence_score, regRecord.ai_flag_reasons,
              regRecord.payment_status, regRecord.registration_status, regRecord.created_at
            ).run();
          } catch (d1Err) {
            console.error('D1 insert failed, storing in memory:', d1Err);
            memoryStore.registrations.unshift({ id: Date.now(), ...regRecord });
          }
        } else {
          memoryStore.registrations.unshift({ id: Date.now(), ...regRecord });
        }

        return jsonResponse({
          success: true,
          message: 'Registration submitted successfully. Payment screenshot queued for bank confirmation.',
          data: {
            referenceId: refCode,
            fullName: fullName.trim(),
            email: email.trim().toLowerCase(),
            phone: regRecord.phone,
            totalPayable: formattedTotal,
            paymentStatus: analysis.recommendedPaymentStatus,
            registrationStatus: 'hold',
            paymentProofUrl: proofPath,
            aiAnalysis: {
              status: analysis.aiStatus,
              confidence: analysis.confidence,
              flags: analysis.flags
            }
          }
        }, 201, request);

      } catch (err) {
        return jsonResponse({ success: false, error: err.message }, 500, request);
      }
    }

    // GET /api/registrations/verify/:referenceId
    if (pathname.startsWith('/api/registrations/verify/')) {
      const param = decodeURIComponent(pathname.replace('/api/registrations/verify/', '')).trim();
      let record = null;

      if (env.DB) {
        try {
          record = await env.DB.prepare(`
            SELECT reference_id, full_name, email, phone, workshop_name, addon_selected, addon_name,
                   total_payable, expected_amount_num, payment_status, registration_status, ai_analysis_status, created_at, verified_at
            FROM registrations
            WHERE reference_id = ? OR email = ?
          `).bind(param.toUpperCase(), param.toLowerCase()).first();
        } catch (e) {}
      }

      if (!record) {
        record = memoryStore.registrations.find(r => 
          r.reference_id?.toUpperCase() === param.toUpperCase() || 
          r.email?.toLowerCase() === param.toLowerCase()
        );
      }

      if (!record) {
        return jsonResponse({ success: false, error: `No registration found for '${param}'.` }, 404, request);
      }

      return jsonResponse({
        success: true,
        data: {
          referenceId: record.reference_id,
          fullName: record.full_name,
          workshopName: record.workshop_name,
          addonSelected: Boolean(record.addon_selected),
          addonName: record.addon_name,
          totalPayable: record.total_payable,
          expectedAmount: record.expected_amount_num,
          paymentStatus: record.payment_status,
          registrationStatus: record.registration_status,
          aiStatus: record.ai_analysis_status,
          submittedAt: record.created_at,
          verifiedAt: record.verified_at
        }
      }, 200, request);
    }

    // GET /api/calendar/ics
    if (pathname === '/api/calendar/ics') {
      const icsData = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Future AI//Live Masterclass//EN',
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

      return new Response(icsData, {
        headers: {
          'Content-Type': 'text/calendar; charset=utf-8',
          'Content-Disposition': 'attachment; filename="future-ai-workshop-reservation.ics"',
          ...corsHeaders(request)
        }
      });
    }

    // =========================================================================
    // 2. ADMIN APIS (/api/admin/*)
    // =========================================================================

    // POST /api/admin/login
    if (pathname === '/api/admin/login' && request.method === 'POST') {
      try {
        const body = await request.json();
        const { email, password } = body;
        const defaultEmail = env.DEFAULT_ADMIN_EMAIL || 'admin@futureai.education';
        const defaultPassword = env.DEFAULT_ADMIN_PASSWORD || 'FutureAI@2026!';
        const jwtSecret = env.JWT_SECRET || 'future_ai_super_secret_jwt_key_2026';

        if (email === defaultEmail && password === defaultPassword) {
          const token = await signJwt({ email, role: 'admin', iat: Math.floor(Date.now() / 1000) }, jwtSecret);
          return jsonResponse({
            success: true,
            message: 'Authentication successful.',
            token,
            admin: { name: 'Future AI Admin', email, role: 'admin' }
          }, 200, request);
        }

        return jsonResponse({ success: false, error: 'Invalid admin credentials.' }, 401, request);
      } catch (err) {
        return jsonResponse({ success: false, error: err.message }, 500, request);
      }
    }

    // Admin Auth Middleware
    if (pathname.startsWith('/api/admin/')) {
      const authHeader = request.headers.get('Authorization') || '';
      const token = authHeader.replace('Bearer ', '').trim();
      const jwtSecret = env.JWT_SECRET || 'future_ai_super_secret_jwt_key_2026';
      const decoded = await verifyJwt(token, jwtSecret);

      if (!decoded) {
        return jsonResponse({ success: false, error: 'Unauthorized admin access. Please log in.' }, 401, request);
      }

      // GET /api/admin/stats
      if (pathname === '/api/admin/stats') {
        let total = memoryStore.registrations.length;
        let pending = memoryStore.registrations.filter(r => r.payment_status === 'pending_verification').length;
        let requiresReview = memoryStore.registrations.filter(r => r.payment_status === 'requires_review').length;
        let approved = memoryStore.registrations.filter(r => r.payment_status === 'approved').length;
        let revenue = memoryStore.registrations.filter(r => r.payment_status === 'approved').reduce((acc, cur) => acc + (cur.expected_amount_num || 0), 0);
        let upsellCount = memoryStore.registrations.filter(r => r.addon_selected).length;
        let leadsCount = memoryStore.leads.length;

        if (env.DB) {
          try {
            const s = await env.DB.prepare(`
              SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN payment_status = 'pending_verification' THEN 1 ELSE 0 END) as pending,
                SUM(CASE WHEN payment_status = 'requires_review' THEN 1 ELSE 0 END) as review,
                SUM(CASE WHEN payment_status = 'approved' THEN 1 ELSE 0 END) as approved,
                SUM(CASE WHEN payment_status = 'approved' THEN expected_amount_num ELSE 0 END) as rev,
                SUM(CASE WHEN addon_selected = 1 THEN 1 ELSE 0 END) as upsell
              FROM registrations
            `).first();
            if (s) {
              total = s.total || 0;
              pending = s.pending || 0;
              requiresReview = s.review || 0;
              approved = s.approved || 0;
              revenue = s.rev || 0;
              upsellCount = s.upsell || 0;
            }
          } catch (e) {}
        }

        const totalSeats = parseInt(env.TOTAL_SEATS || '100', 10);
        const availableSeats = Math.max(0, totalSeats - approved);
        const upsellRate = total > 0 ? `${Math.round((upsellCount / total) * 100)}%` : '0%';

        return jsonResponse({
          success: true,
          data: {
            totalRegistrations: total,
            pendingCount: pending,
            requiresReviewCount: requiresReview,
            approvedCount: approved,
            approvedRevenue: `PKR ${revenue.toLocaleString('en-US')}`,
            availableSeats,
            upsellCount,
            upsellConversionRate: upsellRate,
            totalLeads: leadsCount
          }
        }, 200, request);
      }

      // GET /api/admin/registrations
      if (pathname === '/api/admin/registrations') {
        const statusFilter = url.searchParams.get('status') || '';
        const search = url.searchParams.get('search') || '';

        let list = [...memoryStore.registrations];

        if (env.DB) {
          try {
            let query = 'SELECT * FROM registrations WHERE 1=1';
            const bindings = [];
            if (statusFilter) {
              query += ' AND payment_status = ?';
              bindings.push(statusFilter);
            }
            if (search) {
              query += ' AND (full_name LIKE ? OR email LIKE ? OR reference_id LIKE ?)';
              bindings.push(`%${search}%`, `%${search}%`, `%${search}%`);
            }
            query += ' ORDER BY id DESC LIMIT 50';
            const stmt = env.DB.prepare(query);
            const res = await (bindings.length > 0 ? stmt.bind(...bindings).all() : stmt.all());
            if (res && res.results) list = res.results;
          } catch (e) {}
        } else {
          if (statusFilter) list = list.filter(r => r.payment_status === statusFilter);
          if (search) list = list.filter(r => r.full_name?.toLowerCase().includes(search.toLowerCase()) || r.email?.toLowerCase().includes(search.toLowerCase()));
        }

        return jsonResponse({
          success: true,
          data: {
            registrations: list,
            pagination: { total: list.length, page: 1, limit: 50, totalPages: 1 }
          }
        }, 200, request);
      }

      // PATCH /api/admin/registrations/:id/status
      if (pathname.match(/^\/api\/admin\/registrations\/[^\/]+\/status$/) && request.method === 'PATCH') {
        const id = pathname.split('/')[4];
        const body = await request.json();
        const { status, adminNotes } = body;

        if (env.DB) {
          try {
            await env.DB.prepare(`
              UPDATE registrations
              SET payment_status = ?, admin_notes = COALESCE(?, admin_notes), verified_at = CURRENT_TIMESTAMP
              WHERE id = ? OR reference_id = ?
            `).bind(status, adminNotes || null, id, id).run();
          } catch (e) {}
        }

        const memItem = memoryStore.registrations.find(r => String(r.id) === String(id) || r.reference_id === id);
        if (memItem) {
          memItem.payment_status = status;
          memItem.admin_notes = adminNotes || memItem.admin_notes;
          memItem.verified_at = new Date().toISOString();
        }

        return jsonResponse({
          success: true,
          message: `Registration marked as ${status}.`,
          data: { id, status, paymentStatus: status }
        }, 200, request);
      }

      // GET /api/admin/export
      if (pathname === '/api/admin/export') {
        let list = memoryStore.registrations;
        if (env.DB) {
          try {
            const res = await env.DB.prepare('SELECT * FROM registrations ORDER BY id DESC').all();
            if (res && res.results) list = res.results;
          } catch (e) {}
        }

        const headersRow = 'Reference ID,Full Name,Email,Phone,Workshop,Addon,Payable,Payment Status,AI Status,Submitted At\n';
        const rows = list.map(r => 
          `"${r.reference_id}","${r.full_name}","${r.email}","${r.country_code || '+92'}${r.phone}","${r.workshop_name}","${r.addon_selected ? 'Yes' : 'No'}","${r.total_payable}","${r.payment_status}","${r.ai_analysis_status || ''}","${r.created_at}"`
        ).join('\n');

        return new Response(headersRow + rows, {
          headers: {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': `attachment; filename="future_ai_registrations_${new Date().toISOString().slice(0, 10)}.csv"`,
            ...corsHeaders(request)
          }
        });
      }
    }

    // =========================================================================
    // 3. STATIC ASSETS & NESTED HTML PAGES VIA env.ASSETS
    // =========================================================================

    // If request has an asset binding (Cloudflare Workers Static Assets standard)
    if (env.ASSETS) {
      // Normalize /admin to /admin/
      if (pathname === '/admin') {
        return Response.redirect(`${url.origin}/admin/`, 301);
      }

      const assetRes = await env.ASSETS.fetch(request);
      
      // If asset was found, apply production-grade edge caching policy
      if (assetRes.status >= 200 && assetRes.status < 300) {
        const newHeaders = new Headers(assetRes.headers);
        
        // 1. Versioned/fingerprinted CSS and JS bundles in /assets/
        if (pathname.startsWith('/assets/')) {
          newHeaders.set('Cache-Control', 'public, max-age=31536000, immutable');
        } 
        // 2. Static images & WebP graphics in /images/
        else if (pathname.startsWith('/images/')) {
          newHeaders.set('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
        } 
        // 3. HTML pages (Root, register, legal pages, admin)
        else if (pathname.endsWith('.html') || !pathname.includes('.')) {
          newHeaders.set('Cache-Control', 'public, max-age=0, must-revalidate');
        }

        return new Response(assetRes.body, {
          status: assetRes.status,
          statusText: assetRes.statusText,
          headers: newHeaders
        });
      }

      return assetRes;
    }

    // Fallback if env.ASSETS is undefined during test/preview
    return new Response('Future AI Edge Worker Running. Static assets binding pending.', {
      headers: { 'Content-Type': 'text/plain' }
    });
  }
};
