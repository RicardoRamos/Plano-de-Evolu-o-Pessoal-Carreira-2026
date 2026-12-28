import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rules = fs.readFileSync('firestore.rules', 'utf8');
const blueprint = JSON.parse(fs.readFileSync('firebase-blueprint.json', 'utf8')) as {
  entities: Record<string, { required: string[]; properties: Record<string, { maxLength?: number }> }>;
  firestore: Record<string, unknown>;
};

test('firestore.rules enforces rules_version 2 and default-deny catch-all', () => {
  assert.match(rules, /rules_version\s*=\s*'2';/);
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
});

test('firestore.rules covers every collection declared in firebase-blueprint.json', () => {
  assert.ok(blueprint.firestore['/users/{userId}']);
  assert.ok(blueprint.firestore['/accessRequests/{requestId}']);
  assert.ok(blueprint.firestore['/admins/{adminId}']);
  assert.ok(blueprint.firestore['/appSettings/{settingId}']);

  assert.match(rules, /match \/users\/\{userId\}/);
  assert.match(rules, /match \/accessRequests\/\{requestId\}/);
  assert.match(rules, /match \/admins\/\{adminId\}/);
  assert.match(rules, /match \/appSettings\/\{settingId\}/);
});

test('Dirty Dozen guards: verified email, no self-approval, no role escalation, strict keys & sizes', () => {
  // Email verification required for admin and standard writes
  assert.match(rules, /request\.auth\.token\.email_verified == true/);
  // Bootstrapped admin email gated behind isVerifiedUser()
  assert.match(rules, /function isAdmin\(\)\s*\{\s*return isVerifiedUser\(\)/);
  // No self-approval or role escalation on user creation
  assert.match(rules, /incoming\(\)\.status == 'pending'/);
  assert.match(rules, /incoming\(\)\.role == 'user'/);
  // Strict key allowlist (shadow field rejection)
  assert.match(rules, /data\.keys\(\)\.hasOnly\(\['uid', 'email', 'displayName', 'status', 'role', 'notes', 'moduleAccess', 'createdAt', 'updatedAt'\]\)/);
  assert.match(rules, /function isValidModuleAccessMap\(mapData\)/);
  assert.match(rules, /!\('moduleAccess' in incoming\(\)\)/);
  assert.match(rules, /affectedKeys\(\)\.hasOnly\(\['status', 'notes', 'displayName', 'moduleAccess', 'updatedAt'\]\)/);
  assert.match(rules, /data\.keys\(\)\.hasOnly\(\['uid', 'name', 'email', 'whatsapp', 'interest', 'message', 'status', 'createdAt', 'updatedAt'\]\)/);
  assert.match(rules, /function isValidAccessPolicyConfig\(data\)/);
  // Action-based affectedKeys allowlists on updates
  assert.match(rules, /affectedKeys\(\)\.hasOnly\(\['displayName', 'updatedAt'\]\)/);
  assert.match(rules, /affectedKeys\(\)\.hasOnly\(\['name', 'whatsapp', 'interest', 'message', 'updatedAt'\]\)/);
  // Global policy locked to single doc ID and admin-only writes with no list/delete
  assert.match(rules, /allow get: if settingId == 'accessPolicy';/);
  assert.match(rules, /allow list: if false;/);
  assert.match(rules, /allow delete: if false;/);
  // Terminal state lock on accessRequests
  assert.match(rules, /existing\(\)\.status == 'pending'/);
  // Server timestamps and immutable fields enforced
  assert.match(rules, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rules, /incoming\(\)\.updatedAt == request\.time/);
  assert.match(rules, /incoming\(\)\.createdAt == existing\(\)\.createdAt/);
  // PII isolation: no blanket list for non-admins
  assert.doesNotMatch(rules, /allow list:\s*if isSignedIn\(\)/);
  // Blueprint size bounds synchronized verbatim
  assert.match(rules, /data\.displayName\.size\(\) <= 120/);
  assert.match(rules, /data\.notes\.size\(\) <= 300/);
  assert.match(rules, /data\.message\.size\(\) <= 500/);
});
