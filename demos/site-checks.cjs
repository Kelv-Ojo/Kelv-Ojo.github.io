const assert = require('node:assert/strict');
const path = require('node:path');

function validateIcon(file, declaredType, bytes) {
  const extension = path.extname(file).toLowerCase();
  const expected = { '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png' }[extension];
  assert.ok(expected, `Unsupported favicon extension: ${file}`);
  assert.equal(declaredType, expected, `Favicon MIME type does not match ${file}`);
  const matches = extension === '.svg'
    ? /^(?:\uFEFF)?\s*(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*<svg\b/.test(bytes.toString('utf8'))
    : expected === 'image/jpeg'
      ? bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
      : bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  assert.ok(matches, `Favicon bytes do not match ${file}`);
}

module.exports = { validateIcon };
