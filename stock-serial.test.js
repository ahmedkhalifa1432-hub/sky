import assert from 'node:assert';
import { parseSerials, validateSerialIssue } from './stock.js';

assert.deepStrictEqual(parseSerials('SN1\nSN2, SN3،SN1 '), ['SN1', 'SN2', 'SN3'], 'بيشيل المكرر والفواصل');
assert.deepStrictEqual(parseSerials(''), []);

const events = [
  { serial: 'A1', status: 'in_stock', warehouseId: 'w1', at: '2027-01-01' },
  { serial: 'A2', status: 'in_stock', warehouseId: 'w1', at: '2027-01-01' },
  { serial: 'A3', status: 'in_stock', warehouseId: 'w2', at: '2027-01-01' },
  { serial: 'A4', status: 'sold', warehouseId: null, at: '2027-02-01' },
];

// صنف مش بيتتبع بالسيريال
assert.deepStrictEqual(validateSerialIssue({ trackSerial: false, qty: 3, serials: [], serialEvents: events, warehouseId: 'w1' }), []);
assert.throws(() => validateSerialIssue({ trackSerial: false, qty: 1, serials: ['A1'], serialEvents: events, warehouseId: 'w1' }), /مش بيتتبع/);

// صنف بالسيريال: لازم العدد يطابق
assert.deepStrictEqual(validateSerialIssue({ trackSerial: true, qty: 2, serials: ['A1', 'A2'], serialEvents: events, warehouseId: 'w1' }), ['A1', 'A2']);
assert.throws(() => validateSerialIssue({ trackSerial: true, qty: 2, serials: ['A1'], serialEvents: events, warehouseId: 'w1' }), /لازم تكتب 2/);
assert.throws(() => validateSerialIssue({ trackSerial: true, qty: 1, serials: ['A4'], serialEvents: events, warehouseId: 'w1' }), /حالته: sold/, 'متباع مش هيتصرف تاني');
assert.throws(() => validateSerialIssue({ trackSerial: true, qty: 1, serials: ['A3'], serialEvents: events, warehouseId: 'w1' }), /مخزن تاني/);
assert.throws(() => validateSerialIssue({ trackSerial: true, qty: 1, serials: ['ZZ9'], serialEvents: events, warehouseId: 'w1' }), /مش موجود/);

console.log('✓ السيريال: تقسيم القائمة، ومنع تكرار الصرف، ومطابقة المخزن والعدد');
