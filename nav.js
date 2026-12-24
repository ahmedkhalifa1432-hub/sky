// القائمة الجانبية بنفس ترتيب ومجموعات الفيديو. الاشتراك مستبعد لأنه مش جزء من نظامنا.
export const NAV = [
  { key: 'dashboard', label: 'الرئيسية', icon: 'grid' },
  { key: 'customers', label: 'العملاء والشؤون القانونية', icon: 'users', children: [
    { key: 'customers.list', label: 'العملاء' },
    { key: 'customers.legal', label: 'الشؤون القانونية' },
  ]},
  { key: 'sales', label: 'المبيعات', icon: 'receipt', children: [
    { key: 'sales.invoices', label: 'العقود (الفواتير)' },
    { key: 'sales.installments', label: 'الأقساط' },
    { key: 'sales.returns', label: 'مرتجعات المبيعات' },
  ]},
  { key: 'purchases', label: 'المشتريات والموردين', icon: 'cart', children: [
    { key: 'purchases.direct', label: 'المشتريات المباشرة' },
    { key: 'purchases.suppliers', label: 'الموردين' },
    { key: 'purchases.payments', label: 'دفعات الموردين' },
    { key: 'purchases.returns', label: 'مرتجعات المشتريات' },
  ]},
  { key: 'products', label: 'المنتجات', icon: 'box', children: [
    { key: 'products.items', label: 'المنتجات' },
    { key: 'products.categories', label: 'تصنيفات المنتجات' },
  ]},
  { key: 'stock', label: 'المخازن والمخزون', icon: 'warehouse', children: [
    { key: 'stock.warehouses', label: 'المخازن' },
    { key: 'stock.openingBalances', label: 'الأرصدة الافتتاحية' },
    { key: 'stock.contractIssue', label: 'صرف مخزون العقود' },
    { key: 'stock.reconcile', label: 'مطابقة المخزون' },
    { key: 'stock.adjustments', label: 'تسويات المخزون' },
    { key: 'stock.count', label: 'جرد المخزون' },
    { key: 'stock.transfers', label: 'التحويلات بين المخازن' },
    { key: 'stock.freeze', label: 'إيقاف حركات المخزون' },
    { key: 'stock.serialTrace', label: 'تتبع القطع بالرقم' },
  ]},
  { key: 'finance', label: 'المالية والخزينة', icon: 'wallet', children: [
    { key: 'finance.cashbox', label: 'الخزينة' },
    { key: 'finance.vouchers', label: 'سندات القبض والصرف' },
    { key: 'finance.expenses', label: 'المصروفات' },
  ]},
  { key: 'accounting', label: 'الحسابات', icon: 'calc', children: [
    { key: 'accounting.chart', label: 'دليل الحسابات' },
    { key: 'accounting.settings', label: 'إعدادات الحسابات' },
    { key: 'accounting.journal', label: 'قيود اليومية' },
    { key: 'accounting.reports', label: 'التقارير المحاسبية' },
    { key: 'accounting.periods', label: 'الفترات والإقفال' },
    { key: 'accounting.reconcile', label: 'المطابقات المحاسبية' },
  ]},
  { key: 'fixedAssets', label: 'الأصول الثابتة', icon: 'building', children: [
    { key: 'fixedAssets.register', label: 'سجل الأصول الثابتة' },
    { key: 'fixedAssets.purchases', label: 'مشتريات الأصول الثابتة' },
  ]},
  { key: 'reports', label: 'التقارير', icon: 'chart', children: [
    { key: 'reports.main', label: 'التقارير' },
    { key: 'reports.exports', label: 'تصديراتي' },
  ]},
  { key: 'company', label: 'إدارة الشركة', icon: 'team', children: [
    { key: 'company.team', label: 'فريق العمل' },
    { key: 'company.reps', label: 'المناديب' },
    { key: 'company.partners', label: 'الشركاء والمستثمرون' },
    { key: 'company.branches', label: 'الفروع' },
  ]},
  { key: 'settings', label: 'الإعدادات', icon: 'gear', children: [
    { key: 'settings.general', label: 'الإعدادات' },
    { key: 'settings.whatsapp', label: 'تذكيرات واتساب' },
    { key: 'settings.sms', label: 'رسائل SMS' },
    { key: 'settings.companyType', label: 'تغيير نوع الشركة' },
  ]},
  { key: 'system', label: 'النظام والتطبيق', icon: 'system', children: [
    { key: 'system.notifications', label: 'الإشعارات' },
    { key: 'system.updates', label: 'التحديثات' },
    { key: 'system.support', label: 'الدعم الفني' },
    { key: 'system.profile', label: 'الملف الشخصي' },
    { key: 'system.download', label: 'تحميل التطبيق' },
  ]},
];

// كل الأقسام الفرعية والرئيسية (اللي ليها شاشة) بالترتيب
export function flatItems() {
  const out = [];
  for (const g of NAV) {
    if (g.children) out.push(...g.children);
    else out.push(g);
  }
  return out;
}

export function findLabel(key) {
  for (const g of NAV) {
    if (g.key === key) return g.label;
    const c = (g.children || []).find(x => x.key === key);
    if (c) return c.label;
  }
  return null;
}
