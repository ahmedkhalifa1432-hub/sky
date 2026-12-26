// تحسينات عرض فقط: الشريط العلوي، الجداول، التنبيهات، وتفضيل الثيم لكل مستخدم. مفيش أي لمس للبيانات أو Firebase
import { flatItems } from './nav.js';
const $ = (s) => document.querySelector(s);
const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };
const go = (key) => {
  const b = document.querySelector(`[data-key="${key}"]`);
  if (b) b.click(); else { location.hash = key; location.reload(); }
};
const bar = $('.dtop'), title = $('#title'), end = $('.dtop-end');
bar.prepend(title);
const search = Object.assign(document.createElement('input'), { className: 'tb-search', placeholder: 'ابحث عن صفحة…', type: 'search' });
search.setAttribute('list', 'tb-pages'); search.setAttribute('aria-label', 'بحث عن صفحة');
title.after(search);
bar.insertAdjacentHTML('beforeend', `<datalist id="tb-pages">${flatItems().map(i => `<option value="${i.label}">`).join('')}</datalist>`);
search.onchange = () => { const i = flatItems().find(x => x.label === search.value); if (i) { search.value = ''; go(i.key); } };
const bell = Object.assign(document.createElement('button'), { type: 'button', className: 'tb-btn', title: 'الإشعارات' });
bell.setAttribute('aria-label', 'الإشعارات');
bell.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>';
bell.onclick = () => go('system.notifications');
end.prepend(bell);
$('#user-chip').onclick = (e) => {
  e.stopPropagation();
  const old = $('.tb-menu'); if (old) return old.remove();
  const m = document.createElement('div'); m.className = 'tb-menu';
  [['الملف الشخصي', () => go('system.profile')], ['الإعدادات', () => go('settings.general')], ['تسجيل الخروج', () => $('#logout').click()]].forEach(([t, f]) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: t }); b.onclick = f; m.appendChild(b); });
  document.body.appendChild(m);
};
document.addEventListener('click', () => $('.tb-menu')?.remove());
document.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; $('.tb-menu')?.remove(); [...document.querySelectorAll('.modal-bg [data-x], .modal-bg [data-close]')].pop()?.click(); });

// رسائل alert بتظهر كتنبيه بشكل النظام
window.alert = (msg) => { $('.toast')?.remove(); const t = Object.assign(document.createElement('div'), { className: 'toast', textContent: String(msg) }); t.setAttribute('role', 'alert'); document.body.appendChild(t); setTimeout(() => t.remove(), 6000); };

// تفضيل الثيم لكل مستخدم على نفس الجهاز (بصمة للإيميل مش الإيميل نفسه)
const root = document.documentElement;
const who = () => { const s = $('#user').textContent.trim(); return s ? 'dafq-theme:' + [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) : null; };
let restored = false;
const restore = () => {
  const k = who(); if (!k || restored) return; restored = true;
  const saved = store(k);
  if (saved && saved !== root.dataset.theme) $('#theme-btn').click();
};
new MutationObserver(restore).observe($('#user'), { childList: true, characterData: true, subtree: true });
new MutationObserver(() => { const k = who(); if (k && restored) store(k, root.dataset.theme); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
restore();

const SIZE = 10;
function enhance(table) {
  const body = table.tBodies[0];
  if (!table.tHead || !body || table.dataset.ui) return;
  table.dataset.ui = 1;
  const heads = [...table.tHead.rows[0].cells];
  const label = () => [...body.rows].forEach(r => [...r.cells].forEach((td, i) => { td.dataset.label = td.colSpan > 1 ? '' : (heads[i]?.textContent.trim() || ''); }));
  table.classList.add('cards'); label();
  if (table.querySelector('input, select, textarea')) return; // جداول الإدخال: من غير فرز أو ترقيم
  let page = 0;
  const pager = document.createElement('div'); pager.className = 'pager'; table.after(pager);
  const show = () => {
    const rows = [...body.rows], pages = Math.max(1, Math.ceil(rows.length / SIZE)); page = Math.min(page, pages - 1);
    rows.forEach((r, i) => { r.style.display = i >= page * SIZE && i < (page + 1) * SIZE ? '' : 'none'; });
    pager.hidden = pages < 2; pager.style.display = pages < 2 ? 'none' : '';
    pager.innerHTML = `<button type="button" class="btn-small ghost" data-p="-1" ${page ? '' : 'disabled'}>السابق</button><span>${page + 1} من ${pages}</span><button type="button" class="btn-small ghost" data-p="1" ${page < pages - 1 ? '' : 'disabled'}>التالي</button>`;
  };
  pager.onclick = (e) => { if (e.target.dataset.p) { page += Number(e.target.dataset.p); show(); } };
  heads.forEach((th, i) => {
    if (!th.textContent.trim() || th.textContent.includes('الإجراء')) return;
    th.dataset.sort = 0;
    th.onclick = () => {
      const dir = th.dataset.sort === '1' ? -1 : 1;
      heads.forEach(c => { if (c.dataset.sort !== undefined) c.dataset.sort = 0; }); th.dataset.sort = dir;
      [...body.rows].sort((a, b) => dir * (a.cells[i]?.textContent || '').trim().localeCompare((b.cells[i]?.textContent || '').trim(), 'ar', { numeric: true })).forEach(r => body.appendChild(r));
      show();
    };
  });
  // الشاشة بتعيد رسم الصفوف مع البحث؛ الفرز بيحرّك نفس الصفوف
  new MutationObserver((list) => { if (list.some(m => [...m.addedNodes].some(n => !n.dataset?.label && n.cells && !n.cells[0]?.dataset.label))) { page = 0; label(); show(); } }).observe(body, { childList: true });
  show();
}
const scan = () => document.querySelectorAll('#view table').forEach(enhance);
new MutationObserver(scan).observe($('#view'), { childList: true, subtree: true });
scan();
