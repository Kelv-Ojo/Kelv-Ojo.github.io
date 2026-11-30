const test = require('node:test');
const assert = require('node:assert/strict');
const { validateIcon } = require('./site-checks.cjs');

test('SVG favicon declaration matches its bytes', () => {
  validateIcon('star.svg', 'image/svg+xml', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>'));
});
test('reject the committed JPEG path declared as SVG', () => {
  assert.throws(() => validateIcon('mii-profile.jpg', 'image/svg+xml', Buffer.from([0xff, 0xd8, 0xff])), /MIME/);
});
test('reject a renamed JPEG masquerading as an SVG', () => {
  assert.throws(() => validateIcon('star.svg', 'image/svg+xml', Buffer.from([0xff, 0xd8, 0xff])), /bytes/);
});
test('permit a correctly declared JPEG icon', () => {
  validateIcon('photo.jpg', 'image/jpeg', Buffer.from([0xff, 0xd8, 0xff]));
});
