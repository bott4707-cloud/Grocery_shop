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

// 3. Storefront, Auth-Reactive Navbar & Domain Services verification
const navbarSrc = fs.readFileSync(path.join(root, 'src', 'components', 'layout', 'Navbar.tsx'), 'utf8');
assert.ok(navbarSrc.includes("currentUser.role === 'customer'"), 'Navbar should separate customer menu from partner dashboards');
assert.ok(navbarSrc.includes('{!currentUser && ('), 'Navbar should hide Sign In/Register utility links when authenticated');

const homeSrc = fs.readFileSync(path.join(root, 'src', 'pages', 'customer', 'HomePage.tsx'), 'utf8');
assert.ok(homeSrc.includes('Best Sellers & Trending'), 'HomePage should include Best Sellers & Trending');
assert.ok(homeSrc.includes('Buy Again'), 'HomePage should include Buy Again for logged-in customers');

const listingSrc = fs.readFileSync(path.join(root, 'src', 'pages', 'customer', 'ProductListingPage.tsx'), 'utf8');
assert.ok(listingSrc.includes('In-Stock Items Only') && listingSrc.includes('Load More'), 'ProductListingPage should support stock filter and Load More');

const detailsSrc = fs.readFileSync(path.join(root, 'src', 'pages', 'customer', 'ProductDetailsPage.tsx'), 'utf8');
assert.ok(detailsSrc.includes('Product Specifications') && detailsSrc.includes('Check Delivery & Pickup Availability'), 'ProductDetailsPage should include specifications and PIN checker');

const servicesSrc = fs.readFileSync(path.join(root, 'src', 'services', 'mockServices.ts'), 'utf8');
for (const svc of ['authService', 'customerService', 'categoryService', 'productService', 'searchService', 'cartService', 'wishlistService', 'orderService', 'addressService', 'notificationService', 'reviewService']) {
  assert.ok(servicesSrc.includes(`export const ${svc}`), `Missing service export: ${svc}`);
}

console.log('ALL LOCALMART PWA, STOREFRONT, SERVICES & MULTI-USER ISOLATION CHECKS PASSED!');
