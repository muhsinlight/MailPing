import assert from 'node:assert/strict';
import test from 'node:test';
import { mentionsCv } from '../src/compose-rules.js';
import { normalizeIp, isTrackingPublic, clientIp } from '../src/security.js';

test('blocks CV attachment language but allows ordinary follow-ups', () => {
  assert.equal(mentionsCv('CV ekte bulunmaktadır.'), true);
  assert.equal(mentionsCv('Başvurumun durumunu öğrenebilir miyim?'), false);
});

test('normalizes mapped addresses and ignores untrusted forwarded addresses', () => {
  assert.equal(normalizeIp('::ffff:127.0.0.1'), '127.0.0.1');
  const req = { headers: { 'x-forwarded-for': '203.0.113.10' }, socket: { remoteAddress: '127.0.0.1' } };
  assert.equal(clientIp(req, false), '127.0.0.1');
});

test('limits tracking access to its expected HTTP methods', () => {
  assert.equal(isTrackingPublic({ path: '/t/example.png', method: 'GET' }), true);
  assert.equal(isTrackingPublic({ path: '/t/example.png', method: 'POST' }), false);
  assert.equal(isTrackingPublic({ path: '/api/private', method: 'GET' }), false);
});
