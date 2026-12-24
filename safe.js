// حماية العرض: أي نص جاي من قاعدة البيانات بتتبدل فيه رموز HTML بشبيهاتها، فميتنفذش كود
const MAP = { '<': '‹', '>': '›', '"': '”', "'": '’', '`': '‘' };

export function clean(v) {
  if (typeof v === 'string') return v.replace(/[<>"'`]/g, c => MAP[c]);
  if (Array.isArray(v)) return v.map(clean);
  if (v && Object.getPrototypeOf(v) === Object.prototype) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x)]));
  return v; // أرقام وتواريخ Firestore زي ما هي
}

const wrap = (d) => ({ id: d.id, ref: d.ref, exists: () => d.exists(), data: () => clean(d.data()) });
export const cleanDoc = wrap;
export function cleanQuery(s) {
  const docs = s.docs.map(wrap);
  return { docs, size: docs.length, empty: !docs.length, forEach: (f) => docs.forEach(f) };
}
