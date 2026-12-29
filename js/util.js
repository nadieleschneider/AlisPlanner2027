const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const dataBR = d => d ? d.split('-').reverse().join('/') : '';
const pct = (a, b) => b ? Math.min(100, Math.round(a / b * 100)) : 0;
const barra = p => `<div class="bar"><i class="${p == 100 ? 'full' : ''}" style="width:${p}%"></i></div>`;
const anel = p => `<svg class="anel" viewBox="0 0 36 36" role="img" aria-label="${p}%"><circle cx="18" cy="18" r="15.9" fill="none" stroke="#133142" stroke-width="3"/><circle cx="18" cy="18" r="15.9" fill="none" stroke="#00D8FF" stroke-width="3" pathLength="100" stroke-dasharray="${p} 100" transform="rotate(-90 18 18)"/><text x="18" y="20" text-anchor="middle" fill="#EAF4F8" font-size="7">${p}%</text></svg>`;
const card = (t, c, x = '') => `<section class="card ${x}"><h3>${t}</h3>${c}</section>`;
const somaDias = (iso, n) => { const d = new Date(iso + 'T12:00'); d.setDate(d.getDate() + n); return hojeISO(d); };
function baixar(nome, conteudo, tipo) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  a.download = nome;
  a.click();
}