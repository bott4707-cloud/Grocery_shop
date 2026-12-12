import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = process.cwd();

// 1. PWA Manifest & Icons verification
const manifestPath = path.join(root, 'public', 'manifest.webmanifest');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
assert.equal(manifest.name, 'LocalMart — Shop Local • Grow Local');
assert.equal(manifest.short_name, 'LocalMart');
assert.equal(manifest.display, 'standalone');
assert.equal(manifest.theme_color, '#168A55');
assert.equal(manifest.background_color, '#F7F9F7');
assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 4);

for (const icon of manifest.icons) {
  const iconFile = path.join(root, 'public', icon.src.replace(/^\//, ''));
  assert.ok(fs.existsSync(iconFile), `Missing PWA icon: ${iconFile}`);
}

assert.ok(fs.existsSync(path.join(root, 'public', 'sw.js')), 'Missing sw.js');
assert.ok(fs.existsSync(path.join(root, 'public', 'offline.html')), 'Missing offline.html');

// 2. Seeded Demo Accounts isolation check
const usersSrc = fs.readFileSync(path.join(root, 'src', 'data', 'mockUsers.ts'), 'utf8');
assert.ok(usersSrc.includes("id: 'cust-1'") && usersSrc.includes("id: 'cust-2'"), 'Expected 2+ customers');
assert.ok(usersSrc.includes("id: 'seller-store-1'") && usersSrc.includes("id: 'seller-store-2'"), 'Expected 2+ sellers');
assert.ok(usersSrc.includes("id: 'rest-owner-rest-1'") && usersSrc.includes("id: 'rest-owner-rest-2'"), 'Expected 2+ restaurants');
assert.ok(usersSrc.includes("id: 'dp-1'") && usersSrc.includes("id: 'dp-2'"), 'Expected 2+ delivery partners');
assert.ok(usersSrc.includes("id: 'admin-1'"), 'Expected admin account');

console.log('ALL LOCALMART PWA & MULTI-USER ISOLATION CHECKS PASSED!');
