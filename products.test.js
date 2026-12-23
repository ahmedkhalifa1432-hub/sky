import assert from 'node:assert';
import { validateProduct, marginOf } from './products.js';

let r = validateProduct({ name: 'تلفزيون 43', unit: 'جهاز', costPrice: '4500', sellPrice: '5200', category: 'إلكترونيات', trackSerial: true });
assert.strictEqual(r.ok, true);
assert.strictEqual(r.product.costPrice, 450000, 'التكلفة بالقروش');
assert.strictEqual(r.product.sellPrice, 520000);
assert.strictEqual(r.product.trackSerial, true);
assert.strictEqual(marginOf(r.product), 70000, 'هامش الربح بالقروش');

r = validateProduct({ name: 'أ', unit: 'قطعة', costPrice: '10', sellPrice: '20' });
assert.ok(r.errors.name, 'اسم قصير يترفض');

r = validateProduct({ name: 'كابل', unit: 'مش موجودة', costPrice: '10', sellPrice: '20' });
assert.ok(r.errors.unit, 'وحدة غلط تترفض');

r = validateProduct({ name: 'كابل', unit: 'قطعة', costPrice: '-5', sellPrice: '20' });
assert.ok(r.errors.costPrice);

r = validateProduct({ name: 'كابل', unit: 'قطعة', costPrice: '50', sellPrice: '20' });
assert.ok(r.errors.sellPrice, 'البيع أقل من التكلفة يتنبه');

r = validateProduct({ name: 'كابل', unit: 'قطعة', costPrice: '0', sellPrice: '0' });
assert.strictEqual(r.ok, true, 'صفر مسموح');

console.log('✓ المنتجات: التحقق من الاسم والوحدة والأسعار، وتحويل القروش، وهامش الربح');
