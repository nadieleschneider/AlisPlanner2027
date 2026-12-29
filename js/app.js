const AR = 'area|Área|area', DT = 'data|Data|date', OBS = 'obs|Observações|textarea';
const T = {
  tarefas: ['Tarefas', 'titulo|Tarefa', AR, DT, 'hora|Hora|time', 'prioridade|Prioridade|select|Baixa,Média,Alta', 'rec|Repetir|select|Não,Diária,Semanal,Mensal', OBS],
  metas: ['Metas', 'titulo|Meta', AR, 'prazo|Prazo|date', 'mes|Mês do plano|month', 'atual|Valor atual|number', 'alvo|Valor alvo (vazio = única)|number', 'premio|Recompensa associada', OBS],
  habitos: ['Hábitos', 'titulo|Hábito', AR],
  sonhos: ['Sonhos', 'titulo|Título', AR, 'img|Imagem|file'],
  premios: ['Recompensas', 'titulo|Recompensa', 'custo|Custo em pontos|number', OBS],
  revisoes: ['Revisões', 'mes|Mês|month', 'bom|O que funcionou?|textarea', 'ruim|O que não funcionou?|textarea', 'aprendi|O que aprendi?|textarea', 'ajuste|O que vou ajustar?|textarea', 'nota|Nota (1 a 10)|number'],
  saude: ['Registros de saúde', 'titulo|Descrição (consulta, remédio, sintoma)', DT, 'peso|Peso (kg)|number', 'prof|Profissional ou local', 'retorno|Retorno|date', OBS],
  treinos: ['Treinos', 'titulo|Treino', DT, 'tipo|Tipo|select|Musculação,Caminhada,Hipismo,Outro', 'min|Minutos|number', 'int|Intensidade|select|Leve,Moderada,Forte', OBS],
  ciclo: ['Ciclo menstrual', 'titulo|Registro (início, fim, sintoma)', DT, 'fluxo|Fluxo|select|—,Leve,Médio,Intenso', 'humor|Humor', OBS],
  cuidado: ['Autocuidado', 'titulo|Rotina ou ideia', 'quando|Quando|select|Manhã,Noite,Semanal,Ideia', 'humor|Humor (1 a 5)|number', DT],
  faculdade: ['Trabalhos e horas', 'titulo|Atividade', DT, 'horas|Horas complementares|number', 'status|Status|select|Pendente,Entregue', OBS],
  materias: ['Matérias e grade', 'titulo|Matéria', 'prof|Professor', 'horario|Dia e horário', 'sala|Sala ou link', 'carga|Carga horária|number', 'limite|Faltas permitidas|number', 'faltas|Faltas usadas|number'],
  notas: ['Avaliações e notas', 'titulo|Avaliação', 'materia|Matéria', DT, 'peso|Peso|number', 'nota|Nota|number'],
  carreira: ['Carreira', 'titulo|Cargo, curso ou habilidade', 'empresa|Empresa ou instituição', DT, 'status|Status|select|Enviada,Em processo,Entrevista,Negativa,Proposta,Cursando,Concluído', OBS],
  idiomas: ['Estudo de idiomas', 'titulo|O que estudei', 'idioma|Idioma', DT, 'min|Minutos|number', OBS],
  livros: ['Leitura', 'titulo|Título', 'autor|Autor', 'status|Status|select|Quero ler,Lendo,Lido', 'pag|Página atual|number', 'total|Total de páginas|number', 'estrelas|Nota (1 a 5)|number', OBS],
  areas: ['Áreas da vida', 'nome|Nome da área']
};
const MENU = [
  ['painel', '◆ Meu Planner'], ['sonhos', '✦ Mapa dos Sonhos'], ['metas', '◈ Plano do Mês'],
  ['semana', '◇ Minha Semana'], ['tarefas', '✓ Tarefas'], ['premios', '★ Recompensas'],
  ['revisoes', '✎ Revisão Mensal'], ['evolucao', '↗ Evolução'], ['retro', '❖ Retrospectiva 2027'],
  ['relatorios', '▣ Relatórios'], ['-', 'Saúde e bem-estar'], ['saude', '♥ Saúde'],
  ['treinos', '▲ Treinos'], ['ciclo', '● Ciclo Menstrual'], ['cuidado', '❀ Autocuidado'],
  ['habitos', '◉ Hábitos'], ['-', 'Estudos e carreira'], ['faculdade', '⌘ Faculdade'],
  ['materias', '■ Matérias e Grade'], ['notas', '✍ Avaliações e Notas'], ['carreira', '◈ Carreira'],
  ['idiomas', '¶ Idiomas'], ['livros', '▤ Leitura'], ['-', ''], ['config', '⚙ Configurações']
];
let tela = 'painel', semana = 0, q = '';
const nomeDe = i => i.titulo || i.nome || dataBR(i.mes && i.mes + '-01').slice(3);
const meta = m => m.feito ? 100 : pct(+m.atual, +m.alvo);
const hojeFeito = h => (h.dias || []).includes(hojeISO());
function sequencia(h) { let d = hojeISO(), n = 0; if (!hojeFeito(h)) d = somaDias(d, -1); while ((h.dias || []).includes(d)) { n++; d = somaDias(d, -1); } return n; }

function item(k, i) {
  const marca = ['tarefas', 'metas', 'cuidado', 'habitos'].includes(k) ? `<input type="checkbox" aria-label="Concluir" data-a="ok" data-k="${k}" data-id="${i.id}" ${(k == 'habitos' ? hojeFeito(i) : k == 'cuidado' ? i.feito == hojeISO() : i.feito) ? 'checked' : ''}>` : '';
  let info = [i.area, dataBR(i.data || i.prazo), i.hora, i.prioridade, i.status, i.quando, i.autor, i.materia, i.nota && 'Nota ' + i.nota].filter(Boolean).map(esc).join(', ');
  if (k == 'habitos') info = `Sequência: ${sequencia(i)} dia(s)`;
  if (k == 'materias' && +i.limite) info = `Faltas ${+i.faltas || 0}/${+i.limite}${+i.faltas >= i.limite * .75 ? ' (atenção)' : ''}`;
  let extra = k == 'metas' ? barra(meta(i)) : k == 'livros' && i.total ? barra(pct(+i.pag, +i.total)) : k == 'sonhos' && i.img ? `<img src="${esc(i.img)}" alt="">` : '';
  const resg = k == 'premios' ? `<button data-a="resgatar" data-id="${i.id}" ${S.pontos < +i.custo ? 'disabled' : ''}>Resgatar (${+i.custo || 0})</button>` : '';
  return `<div class="item">${marca}<div>${esc(nomeDe(i))}<br><small>${info}</small>${extra}</div>${resg}<button data-a="editar" data-k="${k}" data-id="${i.id}">Editar</button><button data-a="apagar" data-k="${k}" data-id="${i.id}" aria-label="Excluir">✕</button></div>`;
}
const itens = (k, l = lista(k)) => l.map(i => item(k, i)).join('') || '<p class="muted">Nada por aqui ainda. Adicione o primeiro item.</p>';
const bloco = (k, l) => card(T[k][0], itens(k, l) + `<p><button class="p" data-a="novo" data-k="${k}">Adicionar</button></p>`);
function numeros() {
  const m = lista('metas'), t = lista('tarefas'), l = lista('livros');
  return [
    ['Metas concluídas', m.filter(x => meta(x) == 100).length + '/' + m.length],
    ['Tarefas concluídas', t.filter(x => x.feito).length + '/' + t.length],
    ['Livros lidos', l.filter(x => x.status == 'Lido').length + '/' + l.length],
    ['Maior sequência atual', Math.max(0, ...lista('habitos').map(sequencia)) + ' dias'],
    ['Pontos', S.pontos]
  ].map(([a, b]) => card(a, `<div class="big">${b}</div>`)).join('');
}
function areas() {
  return card('Áreas da vida', S.areas.map(a => {
    const m = lista('metas').filter(x => x.area == a.nome), p = m.length ? Math.round(m.reduce((s, x) => s + meta(x), 0) / m.length) : 0;
    return `<div>${esc(a.nome)} <span class="muted">${p}%</span>${barra(p)}</div>`;
  }).join(''));
}
const texto = (k, t) => card(t, `<textarea data-txt="${k}" aria-label="${t}">${esc(S.textos[k])}</textarea>`);

const TELAS = {
  painel() {
    const h = hojeISO(), m = lista('metas');
    return `<p>Olá, ${esc(S.cfg.nome || 'bem-vinda')}. Hoje é ${dataBR(h)}.</p>` +
      card('Progresso do ano', anel(m.length ? Math.round(m.reduce((s, x) => s + meta(x), 0) / m.length) : 0)) +
      `<div class="grid">${numeros()}</div>` +
      bloco('tarefas', lista('tarefas').filter(t => t.data == h)) +
      card('Próximos 7 dias', itens('tarefas', lista('tarefas').filter(t => !t.feito && t.data > h && t.data <= somaDias(h, 7)))) +
      card('Hábitos de hoje', itens('habitos')) + areas();
  },
  semana() {
    const h = hojeISO(), ini = somaDias(h, -((new Date().getDay() + 6) % 7) + semana * 7);
    return `<p><button data-a="sem" data-n="-1">Anterior</button> <button data-a="sem" data-n="0">Hoje</button> <button data-a="sem" data-n="1">Próxima</button></p><div class="grid">` +
      ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'].map((n, i) => {
        const d = somaDias(ini, i);
        return card(`${n} ${dataBR(d).slice(0, 5)} ${d == h ? '<span class="selo">HOJE</span>' : ''}`, itens('tarefas', lista('tarefas').filter(t => t.data == d)) + `<button class="p" data-a="novo" data-k="tarefas" data-data="${d}">+</button>`, d == h ? 'hoje' : '');
      }).join('') + '</div>';
  },
  metas() { return texto('foco' + hojeISO().slice(0, 7), 'Qual é o foco deste mês?') + bloco('metas'); },
  sonhos() { return texto('palavra', 'Minha palavra do ano') + texto('sentir', 'Como quero me sentir em dezembro de 2027') + bloco('sonhos'); },
  premios() { return `<p class="big">${S.pontos} pontos</p>` + bloco('premios') + card('Resgates', lista('resgates').map(r => `<p>${dataBR(r.data)}: ${esc(r.titulo)}</p>`).join('') || '<p class="muted">Nenhum resgate ainda.</p>'); },
  evolucao() {
    const ms = [...Array(12)].map((_, i) => '2027-' + String(i + 1).padStart(2, '0'));
    const n = ms.map(m => lista('tarefas').filter(t => t.feito && t.feito.startsWith(m)).length), max = Math.max(1, ...n);
    return card('Tarefas concluídas por mês em 2027', ms.map((m, i) => `<div>${m.slice(5)}/2027: ${n[i]}<div class="bar"><i style="width:${n[i] / max * 100}%"></i></div></div>`).join(''));
  },
  retro() { return `<div class="grid">${numeros()}</div>` + texto('carta', 'Carta para mim mesma no fim de 2027') + '<p><button class="p" data-a="imprimir">Imprimir / salvar PDF</button></p>'; },
  relatorios() { return areas() + '<p><button class="p" data-a="csv">Exportar CSV</button> <button class="p" data-a="imprimir">Imprimir</button></p>'; },
  notas() {
    const g = {};
    lista('notas').filter(n => n.nota !== '').forEach(n => { const x = g[n.materia] = g[n.materia] || [0, 0], p = +n.peso || 1; x[0] += n.nota * p; x[1] += p; });
    return card('Médias ponderadas', Object.entries(g).map(([m, [s, p]]) => `<p>${esc(m)}: ${(s / p).toFixed(1).replace('.', ',')} (aprovação ${S.cfg.media})</p>`).join('') || '<p class="muted">Lance notas para ver a média.</p>') + bloco('notas');
  },
  config() {
    return card('Preferências', [['nome', 'Seu nome'], ['pTarefa', 'Pontos por tarefa'], ['pHabito', 'Pontos por hábito'], ['pMeta', 'Pontos por meta'], ['pLivro', 'Pontos por livro'], ['media', 'Média de aprovação']].map(([k, r]) => `<p><label>${r} <input data-cfg="${k}" value="${esc(S.cfg[k])}"></label></p>`).join('') + `<label><input type="checkbox" data-cfg="pular" ${S.cfg.pular ? 'checked' : ''}> Pular tela de abertura</label>`) +
      bloco('areas') +
      card('Dados', '<button class="p" data-a="exp">Exportar backup</button> <label>Importar backup <input type="file" id="imp" accept=".json"></label><p><button data-a="exemplos">Limpar dados de exemplo</button> <button data-a="zerar">Apagar tudo</button></p>');
  }
};

function desenhar() {
  $('#menu').innerHTML =
    '<div class="brand-box"><span class="brand-title">AlisPlanner</span><span class="brand-sub">ALISLAB</span></div>' +
    MENU.map(([k, n]) => k == '-' ? `<small>${n}</small>` : `<button data-a="ir" data-k="${k}" class="${k == tela ? 'on' : ''}">${n}</button>`).join('');
  $('#titulo').textContent = MENU.find(m => m[0] == tela)[1].slice(2);
  if (q) {
    const r = Object.keys(T).map(k => { const l = lista(k).filter(i => JSON.stringify({ ...i, img: '' }).toLowerCase().includes(q)); return l.length ? card(T[k][0], itens(k, l)) : ''; }).join('');
    $('#tela').innerHTML = r || '<p>Nada encontrado.</p>';
    return;
  }
  $('#tela').innerHTML = TELAS[tela] ? TELAS[tela]() : bloco(tela);
}

function formulario(k, i = {}) {
  const d = $('#modal');
  d.innerHTML = `<form method="dialog"><h3>${T[k][0]}</h3>` + T[k].slice(1).map((c, n) => {
    const [nome, rot, tipo = 'text', op] = c.split('|'), v = esc(i[nome]), a = `name="${nome}" ${n ? '' : 'required'}`;
    const campo = tipo == 'textarea' ? `<textarea ${a}>${v}</textarea>` : tipo == 'select' || tipo == 'area' ? `<select ${a}>${(op ? op.split(',') : S.areas.map(x => x.nome)).map(o => `<option ${o == i[nome] ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>` : tipo == 'file' ? `<input type="file" name="${nome}" accept="image/*">` : `<input ${a} type="${tipo}" step="any" value="${v}">`;
    return `<label>${rot}${campo}</label>`;
  }).join('') + '<button class="p" value="ok">Salvar</button> <button value="x" formnovalidate>Cancelar</button></form>';
  d.querySelector('form').onsubmit = async e => {
    if (e.submitter.value != 'ok') return;
    e.preventDefault();
    const o = { ...i };
    for (const [n, v] of new FormData(e.target)) {
      if (v instanceof File) {
        if (v.size) {
          if (v.size > 1e6 && !confirm('Imagem grande, pode encher o armazenamento. Continuar?')) return;
          o[n] = await new Promise(r => { const f = new FileReader; f.onload = () => r(f.result); f.readAsDataURL(v); });
        }
      } else o[n] = v;
    }
    if (k == 'metas' || k == 'livros') premiar(o, k);
    if (o.id) Object.assign(lista(k).find(x => x.id == o.id), o); else lista(k).push({ ...o, id: Date.now().toString(36) });
    d.close(); salvar(); desenhar();
  };
  d.showModal();
}

function premiar(o, k) {
  const ok = k == 'metas' ? meta(o) == 100 : o.status == 'Lido';
  if (ok && !o.premiado) { o.premiado = true; S.pontos += +(k == 'metas' ? S.cfg.pMeta : S.cfg.pLivro); }
}

function concluir(k, i) {
  if (k == 'habitos') { const h = hojeISO(), f = hojeFeito(i); i.dias = f ? i.dias.filter(d => d != h) : [...(i.dias || []), h]; S.pontos += (f ? -1 : 1) * S.cfg.pHabito; }
  else if (k == 'cuidado') i.feito = i.feito == hojeISO() ? '' : hojeISO();
  else if (k == 'metas') { i.feito = !i.feito; premiar(i, k); }
  else {
    i.feito = i.feito ? '' : hojeISO(); S.pontos += (i.feito ? 1 : -1) * S.cfg.pTarefa;
    if (i.feito && i.rec && i.rec != 'Não' && !i.gerou) {
      i.gerou = true;
      const b = i.data || hojeISO(), d = new Date(b + 'T12:00');
      if (i.rec == 'Mensal') { const dia = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + 1); d.setDate(Math.min(dia, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); }
      lista('tarefas').push({ ...i, id: Date.now().toString(36), feito: '', gerou: false, data: i.rec == 'Mensal' ? hojeISO(d) : somaDias(b, i.rec == 'Diária' ? 1 : 7) });
    }
  }
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const { a, k, id, n } = b.dataset, i = id && lista(k || 'premios').find(x => x.id == id);
  if (a == 'ir') { tela = k; q = ''; $('#busca').value = ''; $('#menu').classList.remove('ab'); }
  if (a == 'novo') return formulario(k, b.dataset.data ? { data: b.dataset.data } : {});
  if (a == 'editar') return formulario(k, i);
  if (a == 'apagar' && confirm('Excluir este item?')) S[k] = S[k].filter(x => x.id != id);
  if (a == 'ok') concluir(k, i);
  if (a == 'sem') semana = +n ? semana + +n : 0;
  if (a == 'resgatar' && confirm('Resgatar ' + i.titulo + '?')) { S.pontos -= +i.custo || 0; lista('resgates').push({ titulo: i.titulo, data: hojeISO() }); }
  if (a == 'imprimir') return print();
  if (a == 'exp') return exportar();
  if (a == 'csv') return baixar('alisplanner.csv', '\ufeffTipo;Título;Status\n' + ['metas', 'tarefas', 'livros'].flatMap(k => lista(k).map(i => [k, i.titulo, k == 'livros' ? i.status : (k == 'metas' ? meta(i) + '%' : i.feito ? 'Concluída' : 'Pendente')].map(v => `"${String(v).replace(/"/g, '""')}"`).join(';'))).join('\n'), 'text/csv');
  if (a == 'exemplos' && confirm('Remover os itens de exemplo?')) ['tarefas', 'metas', 'habitos', 'livros'].forEach(k => S[k] = lista(k).filter(x => !x.ex));
  if (a == 'zerar') { if (prompt('Digite APAGAR para confirmar') != 'APAGAR' || !confirm('Tem certeza?')) return; S = novoEstado(false); }
  salvar(); desenhar();
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id == 'imp') return importar(t.files[0]);
  if (t.dataset.cfg) { S.cfg[t.dataset.cfg] = t.type == 'checkbox' ? t.checked : t.value; salvar(); }
});
document.addEventListener('input', e => { const k = e.target.dataset.txt; if (k) { S.textos[k] = e.target.value; salvar(); } });
$('#busca').oninput = e => { q = e.target.value.toLowerCase(); desenhar(); };
$('#novo').onclick = () => formulario(T[tela] ? tela : 'tarefas');
$('#abre').onclick = () => $('#menu').classList.toggle('ab');
$('#entrar').onclick = () => $('#capa').classList.add('off');
if (S.cfg.pular) $('#capa').classList.add('off');
salvar(); desenhar();