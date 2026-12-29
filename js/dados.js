const CHAVE = 'alisplanner2027_v1';
const AREAS = [
  'Saúde', 'Carreira', 'Idiomas', 'Leitura', 'Autocuidado',
  'Vida social', 'Finanças', 'Faculdade', 'Redes sociais',
  'Vida acadêmica', 'Desenvolvimento pessoal', 'Organização pessoal'
];

function novoEstado(exemplo) {
  const S = {
    cfg: { nome: '', palavra: '', sentir: '', pular: false, pTarefa: 5, pHabito: 10, pMeta: 100, pLivro: 50, media: 7 },
    pontos: 0,
    textos: {},
    areas: AREAS.map((nome, i) => ({ id: 'a' + i, nome }))
  };
  if (exemplo) {
    S.tarefas = [{ id: 'e1', ex: true, titulo: 'Exemplo: organizar a semana', data: hojeISO(), area: 'Organização pessoal', prioridade: 'Média' }];
    S.metas = [{ id: 'e2', ex: true, titulo: 'Exemplo: ler 30 livros', area: 'Leitura', atual: 0, alvo: 30 }];
    S.habitos = [{ id: 'e3', ex: true, titulo: 'Exemplo: beber água', area: 'Saúde', dias: [] }];
    S.livros = [{ id: 'e4', ex: true, titulo: 'Exemplo de livro', status: 'Quero ler' }];
  }
  return S;
}

function hojeISO(d = new Date()) {
  return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
}

let S;
try { S = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) {}
S = S || novoEstado(true);

function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(S)); }
  catch (e) { alert('Armazenamento cheio. Exporte um backup e apague imagens.'); }
}
function lista(k) { return S[k] = S[k] || []; }
function exportar() { baixar('alisplanner-backup.json', JSON.stringify(S), 'application/json'); }
function importar(arq) {
  arq.text().then(t => {
    const n = JSON.parse(t);
    if (!n.cfg || !n.areas) throw 0;
    if (confirm('Substituir os dados atuais pelo backup?')) { S = n; salvar(); location.reload(); }
  }).catch(() => alert('Arquivo de backup inválido.'));
}