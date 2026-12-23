// إدارة الشركة: الفروع، المناديب، الشركاء (نسب بالنقطة الأساس، 100% = 10000)
const PHONE = /^01[0125]\d{8}$/;

export function validateBranch({ name, address }) {
  if ((name || '').trim().length < 2) throw new Error('اكتب اسم الفرع');
  return { name: name.trim(), address: (address || '').trim(), active: true };
}

export function validateRep({ name, phone, commissionPct = 0 }) {
  if ((name || '').trim().length < 2) throw new Error('اكتب اسم المندوب');
  if (!PHONE.test(String(phone || '').replace(/\s/g, ''))) throw new Error('رقم الموبايل غير صحيح');
  if (!(commissionPct >= 0 && commissionPct <= 100)) throw new Error('العمولة من 0 لـ 100%');
  return { name: name.trim(), phone: phone.replace(/\s/g, ''), commissionBps: Math.round(commissionPct * 100), active: true };
}

// الشركاء: نسبة الشريك بالنقطة الأساس (10000 = 100%)، ومجموع النسب لازم ما يتعداش 100%
export function validatePartner({ name, sharePct }, existing = []) {
  if ((name || '').trim().length < 2) throw new Error('اكتب اسم الشريك');
  const bps = Math.round(Number(sharePct) * 100);
  if (!Number.isInteger(bps) || bps <= 0) throw new Error('النسبة لازم تكون أكبر من صفر');
  const used = existing.reduce((s, p) => s + (p.shareBps || 0), 0);
  if (used + bps > 10000) throw new Error(`مجموع النسب هيتعدى 100% (المتاح ${(10000 - used) / 100}%)`);
  return { name: name.trim(), shareBps: bps, active: true };
}

// توزيع ربح على الشركاء بالقروش، والفرق من التقريب بيروح لأكبر شريك
export function distributeProfit(profit, partners) {
  const rows = partners.map(p => ({ name: p.name, amount: Math.floor((profit * p.shareBps) / 10000) }));
  if (!rows.length) return rows;
  const diff = profit - rows.reduce((s, r) => s + r.amount, 0);
  let big = 0;
  partners.forEach((p, i) => { if (p.shareBps > partners[big].shareBps) big = i; });
  rows[big].amount += diff;
  return rows;
}
