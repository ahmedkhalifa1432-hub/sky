import assert from 'node:assert';
import { NAV, flatItems, findLabel } from './nav.js';

assert.strictEqual(NAV.length, 13, 'عدد المجموعات لازم 13');
const expectedGroups = ['الرئيسية','العملاء والشؤون القانونية','المبيعات','المشتريات والموردين','المنتجات','المخازن والمخزون','المالية والخزينة','الحسابات','الأصول الثابتة','التقارير','إدارة الشركة','الإعدادات','النظام والتطبيق'];
assert.deepStrictEqual(NAV.map(g => g.label), expectedGroups, 'ترتيب المجموعات');

const expectedCounts = [0,2,3,4,2,9,3,6,2,2,4,4,5];
assert.deepStrictEqual(NAV.map(g => g.children ? g.children.length : 0), expectedCounts, 'عدد الفروع في كل مجموعة');

const keys = flatItems().map(i => i.key);
assert.strictEqual(new Set(keys).size, keys.length, 'مفاتيح مكررة');
assert.ok(!NAV.some(g => g.label === 'الاشتراك'), 'الاشتراك لازم يكون مستبعد');
assert.strictEqual(findLabel('stock.count'), 'جرد المخزون');
console.log(`✓ 13 مجموعة، ${keys.length} قسم فرعي، ترتيب مطابق للفيديو، مفيش تكرار`);
