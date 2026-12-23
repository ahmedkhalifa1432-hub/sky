// الأصناف والمنتجات: تحقق من البيانات قبل الحفظ (كل الأسعار بالقروش)
const UNITS = ['قطعة', 'كرتونة', 'متر', 'كيلو', 'لتر', 'جهاز'];

export function validateProduct(f) {
  const errors = {};
  const name = (f.name || '').trim();
  const cost = f.costPrice === '' || f.costPrice == null ? NaN : Number(f.costPrice);
  const price = f.sellPrice === '' || f.sellPrice == null ? NaN : Number(f.sellPrice);
  const unit = UNITS.includes(f.unit) ? f.unit : null;

  if (name.length < 2) errors.name = 'اكتب اسم الصنف';
  if (!unit) errors.unit = 'اختار الوحدة';
  if (!(cost >= 0)) errors.costPrice = 'سعر التكلفة لازم يكون صفر أو أكتر';
  if (!(price >= 0)) errors.sellPrice = 'سعر البيع لازم يكون صفر أو أكتر';
  if (!errors.costPrice && !errors.sellPrice && price < cost) errors.sellPrice = 'سعر البيع أقل من التكلفة (لو مقصود قولي)';
  if (Object.keys(errors).length) return { ok: false, errors };

  return {
    ok: true,
    errors: {},
    product: {
      name,
      category: (f.category || '').trim(),
      unit,
      costPrice: Math.round(cost * 100),
      sellPrice: Math.round(price * 100),
      trackSerial: !!f.trackSerial,
      active: true,
    },
  };
}

export function marginOf(product) {
  if (!product.sellPrice) return 0;
  return product.sellPrice - product.costPrice;
}

export { UNITS };
