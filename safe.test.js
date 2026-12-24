import assert from 'node:assert';
import { clean, cleanQuery } from './safe.js';
assert.strictEqual(clean('<img src=x onerror="a()">').match(/[<>"']/), null);
assert.deepStrictEqual(clean({ a: ['<b>'], n: 5 }), { a: ['‹b›'], n: 5 });
const d = new Date();
assert.strictEqual(clean({ d }).d, d);
assert.strictEqual(cleanQuery({ docs: [{ id: '1', exists: () => true, data: () => ({ x: '<' }) }] }).docs[0].data().x, '‹');
console.log('✓ الحماية: تنظيف النصوص');
