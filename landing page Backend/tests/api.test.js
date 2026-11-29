import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'http';
import { app } from '../src/app.js';
import { ENV } from '../src/config/env.js';
import { seedDatabase } from '../src/db/seed.js';

let server;
let baseUrl;
let adminToken = '';
let createdRefId = '';
let createdRegId = null;

describe('Future AI Backend API Test Suite', () => {
  before(async () => {
    await seedDatabase();
    await new Promise((resolve) => {
      // Listen on random port (0) for tests
      server = app.listen(0, () => {
        const port = server.address().port;
        baseUrl = `http://localhost:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  test('GET /api/health should return online status', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'online');
    assert.equal(data.system, 'Future AI Core API');
  });

  test('GET /api/workshop/stats should return dynamic seat numbers', async () => {
    const res = await fetch(`${baseUrl}/api/workshop/stats`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.data.totalSeats >= 100);
    assert.ok(data.data.seatsRemaining > 0);
  });

  test('POST /api/leads should record interested user lead', async () => {
    const res = await fetch(`${baseUrl}/api/leads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'testlead@example.com',
        name: 'Test Lead User',
        source: 'homepage_test'
      })
    });
    assert.equal(res.status, 201);
    const data = await res.json();
    assert.equal(data.success, true);
  });

  test('POST /api/register should reject submission without payment receipt', async () => {
    const formData = new FormData();
    formData.append('fullName', 'Ali Khan');
    formData.append('email', 'ali.khan@example.com');
    formData.append('phone', '3001234567');
    formData.append('countryCode', '+92');

    const res = await fetch(`${baseUrl}/api/register`, {
      method: 'POST',
      body: formData
    });
    assert.equal(res.status, 400);
    const data = await res.json();
    assert.equal(data.success, false);
    assert.match(data.error, /Payment.*screenshot is required/i);
  });

  test('POST /api/register should succeed with valid data and image screenshot', async () => {
    const formData = new FormData();
    formData.append('fullName', 'Fareed Test Attendee');
    formData.append('email', 'attendee.test@futureai.education');
    formData.append('phone', '3081234567');
    formData.append('countryCode', '+92');
    formData.append('addonSelected', 'true');
    formData.append('totalPayable', 'PKR 499');

    // Create a 1x1 dummy PNG in memory
    const dummyPngBytes = new Uint8Array([
      137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82,
      0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0, 31, 21, 196, 137,
      0, 0, 0, 10, 73, 68, 65, 84, 120, 156, 99, 0, 1, 0, 0, 5,
      0, 1, 13, 10, 45, 180, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130
    ]);
    const file = new File([dummyPngBytes], 'test_bank_receipt.png', { type: 'image/png' });
    formData.append('paymentProof', file);

    const res = await fetch(`${baseUrl}/api/register`, {
      method: 'POST',
      body: formData
    });

    assert.equal(res.status, 201);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.data.referenceId.startsWith('FAI-'));
    assert.ok(['pending_verification', 'requires_review'].includes(data.data.paymentStatus));
    assert.equal(data.data.addonSelected, true);

    createdRefId = data.data.referenceId;
    createdRegId = data.data.id;
  });

  test('GET /api/registrations/verify/:referenceId should find the registered attendee', async () => {
    assert.ok(createdRefId);
    const res = await fetch(`${baseUrl}/api/registrations/verify/${createdRefId}`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.data.referenceId, createdRefId);
    assert.ok(['pending_verification', 'requires_review'].includes(data.data.paymentStatus));
  });

  test('POST /api/admin/login should fail with invalid credentials', async () => {
    const res = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: ENV.DEFAULT_ADMIN_EMAIL,
        password: 'WrongPassword123'
      })
    });
    assert.equal(res.status, 401);
    const data = await res.json();
    assert.equal(data.success, false);
  });

  test('POST /api/admin/login should authenticate default admin', async () => {
    const res = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: ENV.DEFAULT_ADMIN_EMAIL,
        password: ENV.DEFAULT_ADMIN_PASSWORD
      })
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.token);
    adminToken = data.token;
  });

  test('GET /api/admin/stats should return analytics with admin token', async () => {
    const res = await fetch(`${baseUrl}/api/admin/stats`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.data.totalRegistrations >= 1);
    assert.ok(data.data.pendingCount >= 0);
  });

  test('PATCH /api/admin/registrations/:id/status should approve registration', async () => {
    assert.ok(createdRegId);
    const res = await fetch(`${baseUrl}/api/admin/registrations/${createdRegId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        status: 'approved',
        adminNotes: 'Payment verified from Meezan Bank receipt'
      })
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.data.status, 'approved');
  });

  test('GET /api/admin/export should return CSV download', async () => {
    const res = await fetch(`${baseUrl}/api/admin/export`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type'), /text\/csv/);
    const csv = await res.text();
    assert.ok(csv.includes('Reference ID,Full Name'));
    assert.ok(csv.includes(createdRefId));
  });

  test('GET /api/calendar/ics should return downloadable iCalendar event', async () => {
    const res = await fetch(`${baseUrl}/api/calendar/ics`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type'), /text\/calendar/);
    const ics = await res.text();
    assert.ok(ics.includes('BEGIN:VCALENDAR'));
    assert.ok(ics.includes('Future AI: 2-Hour Live AI Masterclass'));
  });
});
