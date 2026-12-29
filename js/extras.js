const DIAS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
const MESES = [...Array(12)].map((_, i) => '2027-' + String(i + 1).padStart(2, '0'));
let mes = hojeISO().startsWith('2027') ? hojeISO().slice(0, 7) : '2027-01', dia = '', filtro = { s: 'Todas', area: '', pri: '' }, comp = ['2027-01', '2027-02'], virado = false, carta = 0, arrastado = '';
const mBR = m => m.slice(5) + '/' + m.slice(0, 4);
const opc = (l, sel, f = x => x) => l.map(o => `<option value="${esc(o)}" ${o == sel ? 'selected' : ''}>${esc(f(o))}</option>`).join('');
T.vocab = ['Vocabulário', 'titulo|Palavra', 'trad|Tradução', 'exemplo|Exemplo', 'idioma|Idioma'];
T.aulas = ['Aulas', 'titulo|Matéria', 'dia|Dia|select|' + DIAS.join(), 'hora|Horário|time', 'sala|Sala'];
T.ciclo.splice(2, 0, 'marco|Marco|select|—,Início,Fim');
MENU.splice(MENU.findIndex(m => m[0] == 'relatorios') + 1, 0, ['aval', '◈ Minhas Notas']);

function calendario(marcas) {
  const p = new Date(mes + '-01T12:00'), vazio = (p.getDay() + 6) % 7, n = new Date(p.getFullYear(), p.getMonth() + 1, 0).getDate();
  return `<p><button data-x="mes" data-n="-1">‹</button> ${mBR(mes)} <button data-x="mes" data-n="1">›</button></p><div class="cal">${DIAS.map(d => `<small>${d.slice(0, 3)}</small>`).join('')}${'<span></span>'.repeat(vazio)}${[...Array(n)].map((_, i) => { const d = mes + '-' + String(i + 1).padStart(2, '0'); return `<button data-x="dia" data-d="${d}" class="${marcas.includes(d) ? 'marcado' : ''} ${d == hojeISO() ? 'hoje' : ''}">${i + 1}</button>`; }).join('')}</div>`;
}
function radar(vals) {
  const n = vals.length; if (n < 3) return '';
  const pt = (i, r) => { const a = i / n * 6.283 - 1.571; return [150 + Math.cos(a) * r, 120 + Math.sin(a) * r]; };
  return `<svg viewBox="0 0 300 240" class="graf">${[30, 60, 90].map(r => `<polygon fill="none" stroke="#22314D" points="${vals.map((_, i) => pt(i, r))}"/>`).join('')}<polygon fill="#10B98133" stroke="#10B981" points="${vals.map((v, i) => pt(i, v[1] * .9))}"/>${vals.map((v, i) => { const [x, y] = pt(i, 104); return `<text x="${x}" y="${y}" text-anchor="middle" fill="#93A4BC" font-size="7">${esc(v[0])}</text>`; }).join('')}</svg>`;
}
function linha(v) {
  const max = Math.max(1, ...v);
  return `<svg viewBox="-5 -5 310 110" class="graf"><polyline fill="none" stroke="#00D8FF" stroke-width="2" points="${v.map((y, i) => [i * 300 / Math.max(1, v.length - 1), 100 - y / max * 100])}"/></svg><small class="muted">Máximo: ${max}</small>`;
}
const pctArea = a => { const m = lista('metas').filter(x => x.area == a); return m.length ? Math.round(m.reduce((s, x) => s + meta(x), 0) / m.length) : 0; };
const noMes = (k, m) => lista(k).filter(x => String(k == 'tarefas' ? x.feito : x.concluidaEm || '').startsWith(m)).length;
const dadosMes = m => [noMes('tarefas', m), noMes('metas', m), lista('habitos').flatMap(h => h.dias || []).filter(d => d.startsWith(m)).length, noMes('livros', m)];
const doDia = () => dia ? card('Dia ' + dataBR(dia), itens('tarefas', lista('tarefas').filter(t => t.data == dia)) + `<button class="p" data-a="novo" data-k="tarefas" data-data="${dia}">Adicionar</button>`) : '';

TELAS.metas = () => texto('foco' + mes, 'Qual é o foco deste mês?') + card('Calendário', calendario(lista('tarefas').map(t => t.data))) + doDia() + card('Metas de ' + mBR(mes), S.areas.map(a => { const l = lista('metas').filter(m => m.area == a.nome && (!m.mes || m.mes == mes)); return l.length ? `<h4>${esc(a.nome)} (${l.filter(m => meta(m) == 100).length}/${l.length})</h4>` + itens('metas', l) : ''; }).join('') + '<p><button class="p" data-a="novo" data-k="metas">Adicionar meta</button></p>');
TELAS.tarefas = () => {
  const h = hojeISO(), f = { Todas: () => 1, Hoje: t => t.data == h, 'Esta semana': t => t.data >= h && t.data <= somaDias(h, 6), Atrasadas: t => !t.feito && t.data && t.data < h, Concluídas: t => t.feito };
  return `<p><select data-f="s" aria-label="Período">${opc(Object.keys(f), filtro.s)}</select> <select data-f="area" aria-label="Área">${opc(['', ...S.areas.map(a => a.nome)], filtro.area, x => x || 'Todas as áreas')}</select> <select data-f="pri" aria-label="Prioridade">${opc(['', 'Baixa', 'Média', 'Alta'], filtro.pri, x => x || 'Todas as prioridades')}</select></p>` + bloco('tarefas', lista('tarefas').filter(t => f[filtro.s](t) && (!filtro.area || t.area == filtro.area) && (!filtro.pri || t.prioridade == filtro.pri)));
};
const painel = TELAS.painel;
TELAS.painel = () => painel() + card('Água hoje (meta: 8 copos)', [...Array(8)].map((_, i) => `<button data-x="agua" data-n="${i + 1}" class="${i < ((S.agua || {})[hojeISO()] || 0) ? 'p' : ''}" aria-label="${i + 1} copos">💧</button>`).join(' '));
TELAS.treinos = () => card('Dias treinados', calendario(lista('treinos').map(t => t.data)) + `<p>${lista('treinos').filter(t => String(t.data).startsWith(mes)).length} treino(s) no mês</p>`) + bloco('treinos');
TELAS.ciclo = () => {
  const i = [...new Set(lista('ciclo').filter(c => c.marco == 'Início' && c.data).map(c => c.data))].sort().slice(-7);
  let prev = 'Registre ao menos dois inícios para ver a previsão.';
  if (i.length > 1) { const m = Math.round((new Date(i.at(-1)) - new Date(i[0])) / 864e5 / (i.length - 1)); prev = `Ciclo médio: ${m} dias. Próximo início estimado: ${dataBR(somaDias(i.at(-1), m))}.`; }
  return card('Previsão', `<p>${prev}</p><small class="muted">É só uma estimativa e não serve como método contraceptivo.</small>`) + card('Calendário', calendario(lista('ciclo').map(c => c.data))) + bloco('ciclo');
};
TELAS.habitos = () => bloco('habitos') + lista('habitos').map(h => card(esc(h.titulo), calendario(h.dias || []))).join('');
TELAS.materias = () => card('Grade semanal', `<div class="grade">${DIAS.map(d => `<div><b>${d.slice(0, 3)}</b>${lista('aulas').filter(a => a.dia == d).sort((a, b) => String(a.hora).localeCompare(b.hora)).map(a => `<p style="border-left:3px solid hsl(${[...a.titulo].reduce((s, c) => s + c.charCodeAt(0), 0) % 360} 60% 55%)">${esc(a.hora)}<br>${esc(a.titulo)}</p>`).join('')}</div>`).join('')}</div>`) + bloco('aulas') + bloco('materias');
TELAS.idiomas = () => {
  const v = lista('vocab'), c = v[carta % v.length];
  const sem = [...Array(8)].map((_, i) => { const fim = somaDias(hojeISO(), -7 * (7 - i)), ini = somaDias(fim, -6); return lista('idiomas').filter(x => x.data >= ini && x.data <= fim).reduce((s, x) => s + (+x.min || 0), 0); });
  return card('Minutos por semana (últimas 8)', linha(sem)) + (c ? card('Revisão de vocabulário', `<button class="flash" data-x="virar">${virado ? esc(c.trad) + '<br><small>' + esc(c.exemplo) + '</small>' : esc(c.titulo)}</button> <button data-x="prox">Próximo</button>`) : '') + bloco('idiomas') + bloco('vocab');
};
TELAS.aval = () => {
  S.aval = S.aval || {};
  const v = S.areas.map(a => [a.nome, +S.aval[a.nome] || 0]);
  return card('Geral', `<div class="big">${Math.round(v.reduce((s, x) => s + x[1], 0) / (v.length || 1))}%</div>` + radar(v)) + card('Como está cada área', v.map(([a, n]) => `<label>${esc(a)}: ${n}%<input type="range" min="0" max="100" value="${n}" data-aval="${esc(a)}"></label>`).join('') + '<p><button class="p" data-x="salvaval">Salvar avaliação</button></p>');
};
TELAS.evolucao = () => {
  const d = MESES.map(dadosMes), nomes = ['Tarefas', 'Metas', 'Dias de hábito', 'Livros'];
  let ac = 0;
  return nomes.slice(0, 2).map((n, j) => card(n + ' por mês em 2027', linha(d.map(x => x[j])))).join('') +
    card('Tarefas acumuladas', linha(d.map(x => ac += x[0]))) +
    card('Por trimestre', [0, 1, 2, 3].map(t => `<p>${t + 1}º: ${d.slice(t * 3, t * 3 + 3).reduce((s, x) => s + x[0], 0)} tarefas</p>`).join('')) +
    card('Comparar meses', comp.map((m, i) => `<select data-comp="${i}">${opc(MESES, m, mBR)}</select>`).join(' x ') + nomes.map((n, j) => `<p>${n}: ${dadosMes(comp[0])[j]} x ${dadosMes(comp[1])[j]}</p>`).join('')) +
    card('Autoavaliações salvas', lista('avals').map(a => `<p>${dataBR(a.data)}: ${a.geral}%</p>`).join('') || '<p class="muted">Salve a primeira em Minhas Notas.</p>');
};
const retro = TELAS.retro;
TELAS.retro = () => {
  const t = MESES.map(m => noMes('tarefas', m)), mx = Math.max(...t), a = S.areas.map(x => [x.nome, pctArea(x.nome)]).sort((a, b) => b[1] - a[1])[0];
  const maior = Math.max(0, ...lista('habitos').map(h => { let r = 0, m = 0, ant = ''; [...(h.dias || [])].sort().forEach(d => { r = ant && somaDias(ant, 1) == d ? r + 1 : 1; ant = d; m = Math.max(m, r); }); return m; }));
  return card('Destaques do ano', [['Mês mais produtivo', mx ? mBR(MESES[t.indexOf(mx)]) : '—'], ['Área mais avançada', a && a[1] ? a[0] : '—'], ['Maior sequência', maior ? maior + ' dias' : '—'], ['Horas complementares', lista('faculdade').reduce((s, x) => s + (+x.horas || 0), 0) || '—'], ['Recompensas resgatadas', lista('resgates').length || '—']].map(([r, v]) => `<p>${r}: <b>${esc(v)}</b></p>`).join('')) + retro();
};
TELAS.relatorios = () => card('Roda da vida (metas)', radar(S.areas.map(a => [a.nome, pctArea(a.nome)]))) + areas() + '<p><button class="p" data-a="csv">Exportar CSV</button> <button class="p" data-a="imprimir">Imprimir</button></p>';

function confete() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  for (let i = 0; i < 50; i++) {
    const c = document.createElement('i');
    c.className = 'confete';
    c.style.cssText = `left:${Math.random() * 100}vw;background:${i % 2 ? '#10B981' : '#F2B866'};animation-delay:${Math.random() / 2}s`;
    document.body.append(c);
    setTimeout(() => c.remove(), 2500);
  }
}
const premiarBase = premiar;
premiar = (o, k) => { const antes = o.premiado; premiarBase(o, k); if (!antes && o.premiado) { o.concluidaEm = hojeISO(); confete(); } };

const desenharBase = desenhar;
desenhar = () => {
  desenharBase();
  if (!['semana', 'sonhos'].includes(tela) || q) return;
  document.querySelectorAll('#tela .item').forEach(el => { el.draggable = true; el.dataset.arr = el.querySelector('[data-id]').dataset.id; });
};
document.addEventListener('dragstart', e => { arrastado = e.target.closest?.('[data-arr]')?.dataset.arr || ''; e.dataTransfer.setData('text', arrastado); });
document.addEventListener('dragover', e => { if (arrastado) e.preventDefault(); });
document.addEventListener('drop', e => {
  if (!arrastado) return; e.preventDefault();
  if (tela == 'semana') { const d = e.target.closest('.card')?.querySelector('[data-data]'), t = lista('tarefas').find(x => x.id == arrastado); if (d && t) t.data = d.dataset.data; }
  if (tela == 'sonhos') { const alvo = e.target.closest('[data-arr]')?.dataset.arr, l = lista('sonhos'), de = l.findIndex(x => x.id == arrastado), para = l.findIndex(x => x.id == alvo); if (de >= 0 && para >= 0) l.splice(para, 0, ...l.splice(de, 1)); }
  arrastado = ''; salvar(); desenhar();
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-x]'); if (!b) return;
  const { x, n, d } = b.dataset;
  if (x == 'mes') { const i = MESES.indexOf(mes) + +n; mes = MESES[Math.max(0, Math.min(11, i))]; dia = ''; }
  if (x == 'dia') { dia = d; if (tela == 'habitos') return; }
  if (x == 'agua') { S.agua = S.agua || {}; S.agua[hojeISO()] = S.agua[hojeISO()] == +n ? n - 1 : +n; }
  if (x == 'virar') virado = !virado;
  if (x == 'prox') { carta++; virado = false; }
  if (x == 'salvaval') { const v = S.areas.map(a => +(S.aval || {})[a.nome] || 0); lista('avals').push({ data: hojeISO(), geral: Math.round(v.reduce((s, y) => s + y, 0) / (v.length || 1)), notas: { ...S.aval } }); alert('Avaliação salva.'); }
  salvar(); desenhar();
});
document.addEventListener('change', e => {
  const { f, comp: c, aval } = e.target.dataset, v = e.target.value;
  if (f) filtro[f] = v; else if (c) comp[c] = v; else if (aval) { S.aval[aval] = +v; salvar(); } else return;
  desenhar();
});
desenhar();