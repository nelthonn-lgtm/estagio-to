/* Estágio TO — diário de estágio de Terapia Ocupacional (CER III Caicó)
   App independente. Dados só no aparelho (localStorage 'estagioto.v1'). */
'use strict';
const DEMO = /[?&]demo=1/.test(location.search);
const KEY = DEMO ? 'estagioto.demo' : 'estagioto.v1'; // modo demonstração (guia) usa dados separados
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nl = s => esc(s).replace(/\n/g, '<br>');
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const hoje = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const dBR = iso => iso ? iso.split('-').reverse().join('/') : '';
const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const diaSem = iso => DIAS[new Date(iso + 'T12:00').getDay()];
const horasEntre = (a, b) => { if (!a || !b) return 0; const [h1, m1] = a.split(':').map(Number), [h2, m2] = b.split(':').map(Number); const m = (h2 * 60 + m2) - (h1 * 60 + m1); return m > 0 ? Math.round(m / 6) / 10 : 0; };
const fmtH = h => (Math.round(h * 10) / 10).toString().replace('.', ',') + ' h';
function semanaDe(iso) { const d = new Date(iso + 'T12:00'); const dia = (d.getDay() + 6) % 7; d.setDate(d.getDate() - dia); return d.toISOString().slice(0, 10); } // segunda-feira
const diasAte = iso => Math.round((new Date(iso + 'T12:00') - new Date(hoje() + 'T12:00')) / 864e5);

/* ---------- dados ---------- */
const MODALIDADES = ['Física', 'Intelectual', 'Auditiva', 'Geral / equipe'];
const ATIVIDADES = ['Observação', 'Acolhimento / recepção', 'Avaliação', 'Intervenção individual', 'Grupo', 'Orientação à família', 'Discussão de caso', 'Reunião de equipe', 'Tecnologia assistiva / órtese', 'Visita / articulação com a rede', 'Registro / prontuário'];
const FAIXAS = ['0 a 5 anos', '6 a 11 anos', '12 a 17 anos', '18 a 59 anos', '60 anos ou mais'];
const CAMPOS_DIARIO = [
  ['observei', 'O que observei / fiz', 'Fatos, sem interpretação. Use só o código do usuário.'],
  ['perfil', 'Perfil ocupacional (AOTA)', 'O que importa para o usuário e a família; ocupações que quer ou precisa realizar.'],
  ['desempenho', 'Análise do desempenho', 'AVD/AIVD, habilidades, padrões, contexto.'],
  ['cif', 'CIF', 'Funções (b) · Estruturas (s) · Atividades e participação (d) · Fatores ambientais (e): barreiras e facilitadores.'],
  ['plano', 'Objetivos e plano da supervisora', 'Objetivo ocupacional, abordagem, atividades graduadas, TA, orientações. (É registro dela.)'],
  ['intervencao', 'Intervenção e reavaliação', 'O que foi feito, como respondeu, o que será reavaliado e quando.'],
  ['etica', 'Ética e sigilo', 'Cuidado com sigilo, consentimento ou limite do estagiário (Res. COFFITO 425/2013 e 415/2012).'],
  ['curso', 'Relação com o curso', 'Conteúdo da graduação que apareceu (neurologia, sistema sensorial, idoso, ética…).'],
  ['duvida', 'Dúvida para a supervisora', ''],
  ['reflexao', 'O que eu pensei (reflexão pessoal)', 'Separado do que a supervisora decidiu.'],
];
const SEMANA_CAMPOS = [['aprendi', 'O que aprendi'], ['surpreendeu', 'O que me surpreendeu'], ['raciocinio', 'Uma situação em que usei avaliação → objetivos → plano → intervenção → reavaliação'], ['etica', 'Uma dúvida ética'], ['proxima', 'O que levo para a próxima semana']];

const INICIO_PADRAO = '2027-02-01', FIM_PADRAO = '2027-03-12';
const somaDias = (iso, n) => { const d = new Date(iso + 'T12:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const sextaDe = iso => somaDias(semanaDe(iso), 4);
const maxData = (...ds) => ds.filter(Boolean).sort().pop();
/* Cronograma calculado a partir do início e do fim do campo */
function cronograma(inicio = INICIO_PADRAO, fim = FIM_PADRAO) {
  const t = (data, titulo, grupo = 'Cronograma', obs = '') => ({ id: uid(), data, titulo, grupo, obs, feito: false });
  const hj = hoje();
  const visita = maxData(hj, somaDias(semanaDe(inicio), -10)); // sexta de duas semanas antes
  const assin = maxData(hj, somaDias(semanaDe(inicio), -3));   // sexta anterior ao início
  const L = [
    t(maxData(hj, '2026-12-30'), 'Conferir no AVA: prazo do PDF único, carga horária do Estágio II e regras do relatório'),
    t(maxData(hj, '2026-12-30'), 'Enviar a mensagem ao setor de Convênio e à direção do CER III (rascunho no Drive, 17/11)'),
    t(visita, 'Visita ao CER III: representante legal, supervisora (nome e CREFITO), dias, horários e carga horária'),
    t(visita, 'Preencher Plano Geral, Carta de Aceite e Ficha Cadastral com os dados da visita'),
    t(assin, 'Colher assinaturas: Convênio, Compromisso, Plano Geral, Ficha e Carta de Aceite'),
    t(assin, 'Entregar cópia dos termos assinados ao setor de Convênio'),
    t(inicio, 'Início do campo — só com o Termo de Compromisso assinado'),
  ];
  if (inicio <= '2027-02-10' && fim >= '2027-02-08') L.push(t('2027-02-05', 'Carnaval (08 a 10/02): confirmar com o CER se haverá atendimento e repor as horas, se preciso'));
  for (let f = sextaDe(inicio); f <= sextaDe(fim); f = somaDias(f, 7))
    L.push(t(f, 'Rubrica da semana no Formulário 1 + fechamento da semana no app', 'Semanal'));
  const pdf = somaDias(fim, 16);
  L.push(
    t(fim, 'Supervisora preenche o Formulário 02 (notas 1 e 2)'),
    t(somaDias(fim, 9), 'Relatório final: rascunho e revisão'),
    t(pdf, 'Formulário 3, montagem e envio do PDF único (meta)'),
    t(maxData('2027-03-31', somaDias(pdf, 7)), 'Limite seguro para correção ou reenvio — confirmar no AVA'),
  );
  return L;
}
function checklistPDF() {
  const pdf = ['Termo de Convênio — assinado pela ABEU e pelo concedente, com carimbo', 'Termo de Compromisso — três assinaturas; período igual ao do Plano Geral', 'Ficha Cadastral — responsável técnico preenchido', 'Apólice — vigência cobre todo o campo (até 12/05/2027)', 'Plano Geral — supervisor completo, carga horária, assinaturas', 'Carta de Aceite do supervisor — CREFITO e assinatura legíveis', 'Carta de Apresentação — data e assinatura', 'Formulário 1 (frequência) — todas as linhas rubricadas; total = carga do plano', 'Formulário 02 (notas 1 e 2) — datas, assinatura e carimbo do supervisor', 'Formulário 3 (ficha final) — períodos e horas batem com o Formulário 1', 'Relatório final — formato do AVA; nenhum dado que identifique usuários', 'Conferência final — um único PDF legível, na ordem, tamanho aceito, sem nomes nem rostos'];
  return pdf.map((p, i) => ({ id: uid(), data: '', titulo: `${i + 1}. ${p}`, grupo: 'PDF único', obs: '', feito: false }));
}
function tarefasPadrao() { return [...cronograma(), ...checklistPDF()]; }
/* Troca só as tarefas automáticas (Cronograma e Semanal), mantendo o que já foi marcado como feito e as tarefas próprias */
function recalcularCronograma() {
  const feitos = new Set(S.tarefas.filter(t => t.feito && (t.grupo === 'Cronograma' || t.grupo === 'Semanal')).map(t => t.titulo + '|' + t.grupo));
  const novas = cronograma(S.cfg.inicio || INICIO_PADRAO, S.cfg.fim || FIM_PADRAO);
  novas.forEach(t => { if (t.grupo === 'Cronograma' && feitos.has(t.titulo + '|' + t.grupo)) t.feito = true; });
  S.tarefas = [...novas, ...S.tarefas.filter(t => t.grupo !== 'Cronograma' && t.grupo !== 'Semanal')];
}
function novoEstado() {
  return { v: 3, cfg: { nome: '', matricula: '', supervisora: '', crefito: '', local: 'CER III Caicó', cargaTotal: '', inicio: INICIO_PADRAO, fim: FIM_PADRAO, horario: '', diasSemana: '2', horasDia: '5' }, entradas: [], usuarios: [], materiais: [], tarefas: tarefasPadrao(), semanas: {}, notas: [], pin: null, criado: Date.now() };
}
let S;
try { S = JSON.parse(localStorage.getItem(KEY)) || novoEstado(); } catch { S = novoEstado(); }
/* Migração v1 → v2: estágio passou a começar em fevereiro */
if ((S.v || 1) < 2) {
  if (S.cfg.inicio === '2027-01-18') S.cfg.inicio = INICIO_PADRAO;
  if (S.cfg.fim === '2027-02-26') S.cfg.fim = FIM_PADRAO;
  recalcularCronograma(); S.v = 2;
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {}
}
if (!Array.isArray(S.tarefas)) S.tarefas = tarefasPadrao();
if (!S.semanas) S.semanas = {};
/* Migração v2 → v3: ritmo semanal (dias de campo e horas por dia) */
if (S.v < 3) {
  if (S.cfg.diasSemana == null) S.cfg.diasSemana = '2';
  if (S.cfg.horasDia == null) S.cfg.horasDia = '5';
  S.v = 3; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {}
}
function salvar() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Não consegui salvar: memória cheia?'); } }

/* ---------- utilidades de UI ---------- */
let toastT;
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms); }
function modal(html) { const m = $('#modal'); m.innerHTML = `<div>${html}</div>`; m.classList.add('open'); return m.firstChild; }
function fecharModal() { const m = $('#modal'); m.classList.remove('open'); m.innerHTML = ''; }
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') fecharModal(); });
function confirmar(msg, ok = 'Confirmar', perigo = false) {
  return new Promise(res => {
    const d = modal(`<h2>Confirmar</h2><p>${msg}</p><div class="row gap" style="margin-top:14px"><button class="btn ghost" data-n>Cancelar</button><button class="btn ${perigo ? 'danger' : ''}" data-s>${ok}</button></div>`);
    d.querySelector('[data-n]').onclick = () => { fecharModal(); res(false); };
    d.querySelector('[data-s]').onclick = () => { fecharModal(); res(true); };
  });
}
function chips(nome, opcoes, sel = [], multi = true) {
  return `<div class="chips" data-chips="${nome}" data-multi="${multi ? 1 : 0}">${opcoes.map(o => `<span class="chip ${sel.includes(o) ? 'on' : ''}" data-v="${esc(o)}">${esc(o)}</span>`).join('')}</div>`;
}
function ligarChips(root) {
  $$('[data-chips]', root).forEach(g => g.addEventListener('click', e => {
    const c = e.target.closest('.chip'); if (!c) return;
    if (g.dataset.multi === '0') $$('.chip', g).forEach(x => x !== c && x.classList.remove('on'));
    c.classList.toggle('on');
  }));
}
const lerChips = (root, nome) => $$(`[data-chips="${nome}"] .chip.on`, root).map(c => c.dataset.v);

/* Verificação de sigilo: avisa sobre possíveis dados identificáveis */
const PERMITIDAS = new Set(['CER', 'III', 'CIF', 'AOTA', 'COFFITO', 'TO', 'AVD', 'AIVD', 'TA', 'TEA', 'SUS', 'UBS', 'CAPS', 'CREFITO', 'ABEU', 'AVA', 'Usuário', 'Usuária', 'Caicó', 'Seridó', 'Terapia', 'Ocupacional', 'Hospital', 'Estrutura', 'Prática', 'Rede', 'Cuidados', 'Pessoa', 'Deficiência', 'Formulário', 'Plano', 'Geral', 'Termo', 'Estágio', 'Supervisionado', 'Estagiário', 'Estagiária', 'Supervisora', 'Unifaveni', 'UNIFAVENI', 'Paraíba', 'Comandante', 'Ezequiel', 'Portaria', 'Lei', 'Resolução', 'Atividades', 'Modalidades', 'Local', 'Período']);
function checarSigilo(txt) {
  const avisos = [];
  if (/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/.test(txt)) avisos.push('parece haver um CPF');
  if (/\(?\b\d{2}\)?\s?9?\d{4}[-\s]?\d{4}\b/.test(txt)) avisos.push('parece haver um telefone');
  if (/\b(nasc|nascid[oa]|DN)[:\s]*\d{1,2}\/\d{1,2}\/\d{2,4}/i.test(txt)) avisos.push('parece haver data de nascimento');
  if (/\b(rua|av\.?|avenida|travessa)\s+[A-ZÁÉÍÓÚ]/i.test(txt)) avisos.push('parece haver um endereço');
  if (/\b(cart[aã]o sus|cns|prontu[aá]rio n)/i.test(txt)) avisos.push('parece haver número de cartão SUS ou prontuário');
  const nomes = new Set();
  // duas palavras capitalizadas seguidas, que não estejam após ponto
  const re = /(?:^|[^.!?\n]\s)([A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]{2,})\s+([A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]{2,})/g;
  const proprios = new Set(`${S.cfg.nome} ${S.cfg.supervisora}`.split(/\s+/).filter(Boolean));
  let m; while ((m = re.exec(txt))) { if (!PERMITIDAS.has(m[1]) && !PERMITIDAS.has(m[2]) && !proprios.has(m[1]) && !proprios.has(m[2])) nomes.add(m[1] + ' ' + m[2]); }
  if (nomes.size) avisos.push('possível nome próprio: ' + [...nomes].slice(0, 3).join(', '));
  return avisos;
}

/* ---------- cálculos ---------- */
const contaHora = e => e.tipo !== 'doc';
const totalHoras = () => S.entradas.filter(contaHora).reduce((s, e) => s + (e.horas || 0), 0);
const num = x => parseFloat(String(x ?? '').replace(',', '.')) || 0;
const APOLICE_ATE = '2027-05-12';
/* Previsão de término pelas horas que faltam e pelo ritmo semanal */
function previsao(cfg = S.cfg) {
  const ritmo = num(cfg.diasSemana) * num(cfg.horasDia), meta = num(cfg.cargaTotal);
  if (!ritmo || !meta) return { ritmo, meta };
  const feitas = totalHoras(), resta = Math.max(0, meta - feitas);
  const sem0 = semanaDe(maxData(hoje(), cfg.inicio || INICIO_PADRAO));
  const semanas = Math.ceil(resta / ritmo);
  let fimPrev = semanas ? sextaDe(somaDias(sem0, (semanas - 1) * 7)) : hoje();
  let carnaval = false;
  if (semanas && sem0 <= '2027-02-08' && fimPrev >= '2027-02-08') { fimPrev = somaDias(fimPrev, 7); carnaval = true; }
  return { ritmo, meta, feitas, resta, semanas: semanas + (carnaval ? 1 : 0), fimPrev, carnaval, passaApolice: fimPrev > APOLICE_ATE };
}
const ritmoTxt = c => `${num(c.diasSemana)} dia(s) × ${fmtH(num(c.horasDia))} = ${fmtH(num(c.diasSemana) * num(c.horasDia))}/semana`;
function horasSemana(segunda) { return S.entradas.filter(e => contaHora(e) && semanaDe(e.data) === segunda).reduce((s, e) => s + (e.horas || 0), 0); }
const entradasOrd = () => [...S.entradas].sort((a, b) => (b.data + b.inicio).localeCompare(a.data + a.inicio));
const usuario = id => S.usuarios.find(u => u.id === id);
function proximoCodigo() {
  const usados = new Set(S.usuarios.map(u => u.codigo));
  const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let r = 0; r < 4; r++) for (const c of L) { const cod = 'Usuário ' + c + (r ? r + 1 : ''); if (!usados.has(cod)) return cod; }
  return 'Usuário ' + (S.usuarios.length + 1);
}

/* ---------- rotas ---------- */
const rotas = {};
function ir(h) { location.hash = h; }
function render() {
  if (travado) return;
  const [rota, ...args] = (location.hash.slice(1) || 'inicio').split('/');
  const f = rotas[rota] || rotas.inicio;
  const base = { inicio: 'inicio', diario: 'diario', entrada: 'diario', semana: 'diario', usuarios: 'usuarios', usuario: 'usuarios', prazos: 'prazos' }[rota] || 'mais';
  $$('#tabs a').forEach(a => a.classList.toggle('on', a.dataset.r === base));
  fecharModal(); $('#view').innerHTML = ''; $('#view').oninput = null;
  f($('#view'), ...args.map(decodeURIComponent));
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', render);

/* INÍCIO */
rotas.inicio = v => {
  const c = S.cfg, tot = totalHoras(), meta = parseFloat(String(c.cargaTotal).replace(',', '.')) || 0;
  const seg = semanaDe(hoje()), hs = horasSemana(seg);
  const entHoje = S.entradas.filter(e => e.data === hoje());
  const pend = S.tarefas.filter(t => !t.feito && t.data).sort((a, b) => a.data.localeCompare(b.data)).slice(0, 4);
  const semVal = S.entradas.filter(e => !e.validado).length;
  const notasHoje = S.notas.filter(n => n.data === hoje() && !n.usada);
  const antesCampo = c.inicio && hoje() < c.inicio;
  v.innerHTML = `
  <h1>Estágio TO <span class="muted small">· ${esc(c.local)}</span></h1>
  ${!c.nome ? `<div class="card warn"><b>Comece pelos seus dados.</b><p class="small muted">Nome, supervisora, período e carga horária aparecem na frequência e no relatório.</p><a class="btn sm" href="#config">Preencher dados</a></div>` : ''}
  ${antesCampo ? `<div class="card"><b>Faltam ${diasAte(c.inicio)} dias para o início do campo</b> (${dBR(c.inicio)}).<p class="small muted">O campo só começa com o Termo de Compromisso assinado.</p></div>` : ''}
  <div class="card hl">
    <div class="row between"><h3>Hoje · ${diaSem(hoje())} ${dBR(hoje())}</h3>${entHoje.length ? '<span class="pill ok">registrado</span>' : '<span class="pill warn">sem registro</span>'}</div>
    <div class="col gap" style="margin-top:6px">
      <a class="btn big" href="#entrada/nova">${entHoje.length ? '+ Outra entrada de hoje' : '📓 Registrar o dia de hoje'}</a>
      <button class="btn ghost big" id="b-nota">⚡ Anotação rápida (durante o estágio)</button>
    </div>
    ${notasHoje.length ? `<p class="small" style="margin-top:8px">📝 ${notasHoje.length} anotação(ões) rápida(s) de hoje para levar ao diário.</p>` : ''}
  </div>
  <div class="card">
    <h3>Horas</h3>
    <div class="row between"><div><div class="big-n">${fmtH(tot)}</div><div class="small muted">${meta ? `de ${fmtH(meta)} previstas` : 'carga total a definir com o CER/AVA'}</div></div>
    <div style="text-align:right"><div><b>${fmtH(hs)}</b> nesta semana</div><div class="small muted">teto legal: 30 h/sem · 6 h/dia</div></div></div>
    ${meta ? `<div class="bar"><i style="width:${Math.min(100, tot / meta * 100)}%"></i></div>` : ''}
    ${(() => { const pv = previsao(); if (!pv.ritmo) return ''; if (!pv.meta) return `<p class="small">Ritmo: ${ritmoTxt(c)}. Informe a carga total em <a href="#config">Meus dados</a> para ver a previsão de término.</p>`; return `<p class="small">Ritmo: ${ritmoTxt(c)} → faltam ${fmtH(pv.resta)}, término previsto em <b>${dBR(pv.fimPrev)}</b>${pv.carnaval ? ' (já contando a semana do Carnaval)' : ''}.</p>${pv.fimPrev > c.fim ? `<div class="alert">Nesse ritmo, as horas terminam depois do fim do campo cadastrado (${dBR(c.fim)}). Ajuste em <a href="#config">Meus dados</a>.</div>` : ''}${pv.passaApolice ? `<div class="alert">O término previsto passa da vigência do seguro (apólice até 12/05/2027). Converse com a coordenação.</div>` : ''}`; })()}
    ${hs > 30 ? '<div class="alert">Acima de 30 h nesta semana: a Lei 11.788/2008 (art. 10, II) limita o estágio a 30 h semanais, salvo previsão do projeto pedagógico.</div>' : ''}
    ${semVal ? `<p class="small">⏳ ${semVal} entrada(s) aguardando visto da supervisora.</p>` : ''}
  </div>
  <div class="card"><div class="row between"><h3>Próximos prazos</h3><a href="#prazos" class="small">ver todos</a></div>
    <ul class="list">${pend.map(t => { const d = diasAte(t.data); return `<li><div class="row between gap"><span>${esc(t.titulo)}</span><span class="pill ${d < 0 ? 'bad' : d <= 3 ? 'warn' : ''}">${d < 0 ? 'atrasado' : d === 0 ? 'hoje' : dBR(t.data)}</span></div></li>`; }).join('') || '<li class="muted">Nada pendente.</li>'}</ul>
  </div>
  <a class="card item row between" href="#materiais"><span>📷 <b>Banco de materiais</b><br><span class="small muted">Foto do material + ideias de intervenção</span></span><span class="pill">${(S.materiais || []).length}</span></a>
  <div class="card small muted">🔒 Os dados ficam só neste celular. Nunca anote nome, iniciais, data de nascimento, endereço, telefone ou foto de usuários: use códigos (Usuário A, B…). Faça backup em <a href="#backup">Mais › Backup</a>.</div>`;
  $('#b-nota').onclick = notaRapida;
};

function notaRapida() {
  const d = modal(`<h2>⚡ Anotação rápida</h2><p class="small muted">Para não esquecer. Depois, ela aparece no registro do dia.</p>
    <label>Usuário <small>(opcional)</small></label><select id="n-u"><option value="">—</option>${S.usuarios.map(u => `<option value="${u.id}">${esc(u.codigo)}</option>`).join('')}</select>
    <label>Anotação</label><textarea id="n-t" placeholder="Ex.: Usuário B fez a transferência cadeira-tablado com apoio mínimo; supervisora orientou a mãe sobre o posicionamento em casa."></textarea>
    <div id="n-av"></div>
    <div class="row gap" style="margin-top:12px"><button class="btn ghost" id="n-c">Cancelar</button><button class="btn" id="n-s">Salvar</button></div>`);
  const ta = d.querySelector('#n-t'); ta.focus();
  ta.oninput = () => { const a = checarSigilo(ta.value); d.querySelector('#n-av').innerHTML = a.length ? `<div class="alert">⚠️ Sigilo: ${a.join('; ')}.</div>` : ''; };
  d.querySelector('#n-c').onclick = fecharModal;
  d.querySelector('#n-s').onclick = () => {
    const t = ta.value.trim(); if (!t) return toast('Escreva a anotação.');
    S.notas.push({ id: uid(), data: hoje(), hora: new Date().toTimeString().slice(0, 5), texto: t, usuario: d.querySelector('#n-u').value, usada: false });
    salvar(); fecharModal(); toast('Anotação salva.'); render();
  };
}

/* DIÁRIO */
rotas.diario = v => {
  const ents = entradasOrd();
  const semanas = [...new Set(ents.map(e => semanaDe(e.data)))];
  v.innerHTML = `<div class="row between"><h1>Diário de campo</h1><a class="btn sm" href="#entrada/nova">+ Nova</a></div>
  <p class="small muted">Escreva no mesmo dia, em 10 a 15 minutos. Evoluções e planos só valem depois do visto da supervisora.</p>
  ${semanas.map(s => {
    const es = ents.filter(e => semanaDe(e.data) === s), fech = S.semanas[s];
    const sex = new Date(s + 'T12:00'); sex.setDate(sex.getDate() + 4);
    return `<div class="card"><div class="row between"><h3>Semana de ${dBR(s)}</h3><span class="small"><b>${fmtH(horasSemana(s))}</b></span></div>
    <ul class="list">${es.map(e => `<li><a class="item" href="#entrada/${e.id}"><div class="row between gap"><b>${diaSem(e.data)} ${dBR(e.data)}</b><span class="small">${esc(e.inicio)}–${esc(e.fim)} · ${fmtH(e.horas)}</span></div>
      <div class="small muted">${esc((e.modalidades || []).join(', '))}${e.atividades?.length ? ' · ' + esc(e.atividades.join(', ')) : ''}</div>
      <div class="small">${esc((e.tarefa || e.observei || '').slice(0, 110))}</div>
      <div>${e.tipo === 'doc' ? '<span class="pill">📎 documentação</span>' : ''}${e.validado ? '<span class="pill ok">✓ visto</span>' : '<span class="pill warn">sem visto</span>'}${(e.usuarios || []).map(id => usuario(id) ? `<span class="pill">${esc(usuario(id).codigo)}</span>` : '').join('')}</div></a></li>`).join('')}</ul>
    <a class="btn ${fech ? 'ghost' : ''} sm" href="#semana/${s}">${fech ? '✓ Fechamento da semana' : 'Fazer fechamento da semana (5 linhas)'}</a></div>`;
  }).join('') || '<div class="card muted">Nenhuma entrada ainda. Toque em “+ Nova” no seu primeiro dia de campo.</div>'}`;
};

rotas.entrada = (v, id) => {
  const nova = id === 'nova';
  const e = nova ? { id: uid(), data: hoje(), inicio: '', fim: '', modalidades: [], atividades: [], usuarios: [], validado: false, dataVisto: '' } : S.entradas.find(x => x.id === id);
  if (!e) { ir('#diario'); return; }
  if (nova) { const h = S.cfg.horario.match(/(\d{1,2}:\d{2}).*?(\d{1,2}:\d{2})/); if (h) { e.inicio = h[1].padStart(5, '0'); e.fim = h[2].padStart(5, '0'); } }
  const notas = S.notas.filter(n => n.data === e.data);
  v.innerHTML = `<div class="top"><a class="back" href="#diario">‹</a><h1>${nova ? 'Novo registro' : 'Registro de ' + dBR(e.data)}</h1></div>
  <div class="card">
    <label>Tipo de dia</label><select id="f-tipo"><option value="campo" ${e.tipo !== 'doc' ? 'selected' : ''}>Campo no CER (conta horas)</option><option value="doc" ${e.tipo === 'doc' ? 'selected' : ''}>Documentação e fichamento (não conta horas)</option></select>
    <div class="grid3"><div><label>Data</label><input type="date" id="f-data" value="${esc(e.data)}"></div><div><label>Início</label><input type="time" id="f-ini" value="${esc(e.inicio)}"></div><div><label>Fim</label><input type="time" id="f-fim" value="${esc(e.fim)}"></div></div>
    <p class="small" id="f-h"></p>
    <label>Modalidade</label>${chips('mod', MODALIDADES, e.modalidades)}
    <label>Atividades</label>${chips('atv', ATIVIDADES, e.atividades)}
    <label>Usuários atendidos <small>(códigos)</small></label>${chips('usr', S.usuarios.map(u => u.codigo), (e.usuarios || []).map(i => usuario(i)?.codigo).filter(Boolean))}
    <a href="#" id="f-nu" class="small">+ cadastrar novo usuário (código)</a>
    <label>Tarefa para o Formulário 1 <small>(uma linha, vai para a frequência)</small></label>
    <input id="f-tarefa" maxlength="140" value="${esc(e.tarefa || '')}" placeholder="Ex.: Observação de atendimento em grupo — modalidade intelectual">
  </div>
  ${notas.length ? `<div class="card"><h3>📝 Anotações rápidas deste dia</h3><ul class="list">${notas.map(n => `<li class="small"><b>${esc(n.hora)}</b> ${n.usuario && usuario(n.usuario) ? `<span class="pill">${esc(usuario(n.usuario).codigo)}</span>` : ''} ${nl(n.texto)}</li>`).join('')}</ul><button class="btn ghost sm" id="f-imp">Copiar para “O que observei / fiz”</button></div>` : ''}
  <div class="card">
    ${CAMPOS_DIARIO.map(([k, t, dica], i) => `<div class="${i ? 'sec' : ''}"><label for="f-${k}">${t}</label>${dica ? `<div class="small muted">${dica}</div>` : ''}<textarea id="f-${k}" data-campo="${k}">${esc(e[k] || '')}</textarea></div>`).join('')}
    <div id="f-av"></div>
  </div>
  <div class="card"><label class="check"><input type="checkbox" id="f-val" ${e.validado ? 'checked' : ''}>Visto da supervisora</label>
    <label>Data do visto</label><input type="date" id="f-dv" value="${esc(e.dataVisto || '')}"></div>
  <div class="col gap"><button class="btn big" id="f-salvar">Salvar registro</button>
  ${nova ? '' : '<button class="btn danger sm" id="f-del">Excluir este registro</button>'}</div>`;
  ligarChips(v);
  const atualizaH = () => { const h = horasEntre($('#f-ini').value, $('#f-fim').value), doc = $('#f-tipo').value === 'doc'; $('#f-h').innerHTML = h ? `Duração: <b>${fmtH(h)}</b>${doc ? ' <span class="pill">não entra na frequência</span>' : h > 6 ? ' <span class="pill bad">acima de 6 h/dia (Lei 11.788/2008)</span>' : ''}` : ''; };
  ['#f-ini', '#f-fim', '#f-tipo'].forEach(s => $(s).addEventListener('input', atualizaH)); $('#f-tipo').addEventListener('change', atualizaH); atualizaH();
  const verif = () => { if (!$('#f-av') || !$('#f-tarefa')) return []; const txt = $$('[data-campo]').map(t => t.value).join('\n') + '\n' + $('#f-tarefa').value; const a = checarSigilo(txt); $('#f-av').innerHTML = a.length ? `<div class="alert">⚠️ Sigilo — confira: ${a.join('; ')}. Use apenas códigos.</div>` : ''; return a; };
  v.oninput = e2 => { if (e2.target.matches('textarea,#f-tarefa')) verif(); };
  verif();
  $('#f-nu').onclick = ev => { ev.preventDefault(); editarUsuario(null, u => { const g = $('[data-chips="usr"]'); g.insertAdjacentHTML('beforeend', `<span class="chip on" data-v="${esc(u.codigo)}">${esc(u.codigo)}</span>`); }); };
  if ($('#f-imp')) $('#f-imp').onclick = () => { const ta = $('#f-observei'); ta.value = (ta.value ? ta.value + '\n' : '') + notas.map(n => `${n.hora} ${n.usuario && usuario(n.usuario) ? usuario(n.usuario).codigo + ': ' : ''}${n.texto}`).join('\n'); verif(); toast('Copiado. Revise e complete.'); };
  $('#f-salvar').onclick = () => {
    const data = $('#f-data').value; if (!data) return toast('Informe a data.');
    Object.assign(e, { tipo: $('#f-tipo').value, data, inicio: $('#f-ini').value, fim: $('#f-fim').value, horas: horasEntre($('#f-ini').value, $('#f-fim').value), modalidades: lerChips(v, 'mod'), atividades: lerChips(v, 'atv'), usuarios: lerChips(v, 'usr').map(c => S.usuarios.find(u => u.codigo === c)?.id).filter(Boolean), tarefa: $('#f-tarefa').value.trim(), validado: $('#f-val').checked, dataVisto: $('#f-dv').value });
    CAMPOS_DIARIO.forEach(([k]) => e[k] = $('#f-' + k).value.trim());
    if (!e.horas && e.tipo !== 'doc') toast('Atenção: sem horário de início e fim, as horas ficam zeradas.');
    if (nova) S.entradas.push(e);
    S.notas.filter(n => n.data === data).forEach(n => n.usada = true);
    salvar(); toast('Registro salvo.'); ir('#diario');
  };
  if ($('#f-del')) $('#f-del').onclick = async () => { if (await confirmar('Excluir este registro do diário? Não dá para desfazer (a não ser por um backup).', 'Excluir', true)) { S.entradas = S.entradas.filter(x => x.id !== e.id); salvar(); ir('#diario'); } };
};

rotas.semana = (v, seg) => {
  const f = S.semanas[seg] || {};
  v.innerHTML = `<div class="top"><a class="back" href="#diario">‹</a><h1>Fechamento · semana de ${dBR(seg)}</h1></div>
  <div class="card"><p class="small muted">Cinco linhas. Vira matéria-prima do relatório final.</p>
  ${SEMANA_CAMPOS.map(([k, t]) => `<label>${t}</label><textarea id="s-${k}">${esc(f[k] || '')}</textarea>`).join('')}</div>
  <button class="btn big" id="s-ok">Salvar fechamento</button>`;
  $('#s-ok').onclick = () => { const o = {}; SEMANA_CAMPOS.forEach(([k]) => o[k] = $('#s-' + k).value.trim()); S.semanas[seg] = o; salvar(); toast('Fechamento salvo.'); ir('#diario'); };
};

/* USUÁRIOS (anônimos) */
rotas.usuarios = v => {
  v.innerHTML = `<div class="row between"><h1>Usuários</h1><button class="btn sm" id="u-n">+ Novo</button></div>
  <p class="small muted">Só códigos. Sem nome, iniciais, nascimento, endereço, telefone ou foto. O prontuário oficial é do CER; aqui ficam seus estudos de caso.</p>
  ${S.usuarios.map(u => { const n = S.entradas.filter(e => (e.usuarios || []).includes(u.id)).length; return `<a class="card item" href="#usuario/${u.id}"><div class="row between"><b>${esc(u.codigo)}</b><span class="small muted">${n} registro(s)</span></div><div class="small muted">${esc([u.faixa, u.modalidade].filter(Boolean).join(' · '))}</div><div class="small">${esc((u.condicao || '').slice(0, 100))}</div></a>`; }).join('') || '<div class="card muted">Nenhum usuário cadastrado.</div>'}`;
  $('#u-n').onclick = () => editarUsuario(null, () => render());
};
function editarUsuario(u, depois) {
  const novo = !u; u = u || { id: uid(), codigo: proximoCodigo(), faixa: '', modalidade: '', condicao: '', perfil: '', objetivos: '', plano: '', evolucoes: [] };
  const d = modal(`<h2>${novo ? 'Novo usuário' : 'Editar ' + esc(u.codigo)}</h2>
    <label>Código</label><input id="u-c" value="${esc(u.codigo)}">
    <label>Faixa etária</label>${chips('fx', FAIXAS, [u.faixa], false)}
    <label>Modalidade</label>${chips('md', MODALIDADES.slice(0, 3), [u.modalidade], false)}
    <label>Condição geral <small>(sem nada que identifique)</small></label><textarea id="u-cd" placeholder="Ex.: atraso no desenvolvimento neuropsicomotor; hemiparesia à direita após AVC">${esc(u.condicao)}</textarea>
    <div id="u-av"></div>
    <div class="row gap" style="margin-top:12px"><button class="btn ghost" id="u-x">Cancelar</button><button class="btn" id="u-s">Salvar</button></div>`);
  ligarChips(d);
  d.querySelector('#u-cd').oninput = ev => { const a = checarSigilo(ev.target.value); d.querySelector('#u-av').innerHTML = a.length ? `<div class="alert">⚠️ ${a.join('; ')}</div>` : ''; };
  d.querySelector('#u-x').onclick = fecharModal;
  d.querySelector('#u-s').onclick = () => {
    const cod = d.querySelector('#u-c').value.trim(); if (!cod) return toast('Informe um código.');
    if (S.usuarios.some(x => x.codigo === cod && x.id !== u.id)) return toast('Esse código já existe.');
    Object.assign(u, { codigo: cod, faixa: lerChips(d, 'fx')[0] || '', modalidade: lerChips(d, 'md')[0] || '', condicao: d.querySelector('#u-cd').value.trim() });
    if (novo) S.usuarios.push(u); salvar(); fecharModal(); depois && depois(u);
  };
}
rotas.usuario = (v, id) => {
  const u = usuario(id); if (!u) return ir('#usuarios');
  const regs = entradasOrd().filter(e => (e.usuarios || []).includes(u.id));
  v.innerHTML = `<div class="top"><a class="back" href="#usuarios">‹</a><h1>${esc(u.codigo)}</h1></div>
  <div class="card"><div class="row between"><div class="small muted">${esc([u.faixa, u.modalidade].filter(Boolean).join(' · '))}</div><button class="btn ghost sm" id="u-ed">Editar</button></div><p>${nl(u.condicao)}</p></div>
  <div class="card"><h3>Estudo de caso (raciocínio TO)</h3>
    <label>Perfil ocupacional</label><textarea id="c-perfil">${esc(u.perfil)}</textarea>
    <label>Objetivos (da supervisora)</label><textarea id="c-obj">${esc(u.objetivos)}</textarea>
    <label>Plano terapêutico (da supervisora)</label><textarea id="c-plano">${esc(u.plano)}</textarea>
    <button class="btn sm" id="c-s" style="margin-top:8px">Salvar estudo</button></div>
  <div class="card"><div class="row between"><h3>Evoluções</h3><button class="btn sm" id="ev-n">+ Evolução</button></div>
    <ul class="list">${[...(u.evolucoes || [])].sort((a, b) => b.data.localeCompare(a.data)).map(ev => `<li><div class="row between"><b>${dBR(ev.data)}</b>${ev.validado ? '<span class="pill ok">✓ visto</span>' : '<span class="pill warn">sem visto</span>'}</div><div class="small">${nl(ev.texto)}</div><a href="#" class="small" data-ev="${ev.id}">editar</a></li>`).join('') || '<li class="muted small">Nenhuma evolução.</li>'}</ul></div>
  <div class="card"><h3>Registros no diário</h3><ul class="list">${regs.map(e => `<li><a href="#entrada/${e.id}">${dBR(e.data)}</a> <span class="small muted">${esc(e.tarefa || '')}</span></li>`).join('') || '<li class="muted small">Nenhum.</li>'}</ul></div>
  <button class="btn danger sm" id="u-del">Excluir usuário</button>`;
  $('#u-ed').onclick = () => editarUsuario(u, () => render());
  $('#c-s').onclick = () => { u.perfil = $('#c-perfil').value.trim(); u.objetivos = $('#c-obj').value.trim(); u.plano = $('#c-plano').value.trim(); const a = checarSigilo(u.perfil + '\n' + u.objetivos + '\n' + u.plano); salvar(); toast(a.length ? '⚠️ Salvo, mas confira o sigilo: ' + a.join('; ') : 'Estudo salvo.', a.length ? 5000 : 2600); };
  const editEv = ev => {
    const nova = !ev; ev = ev || { id: uid(), data: hoje(), texto: '', validado: false };
    const d = modal(`<h2>Evolução · ${esc(u.codigo)}</h2><label>Data</label><input type="date" id="e-d" value="${esc(ev.data)}"><label>Texto</label><textarea id="e-t" style="min-height:140px" placeholder="S (o que o usuário/família relatou) · O (o que foi observado) · A (análise) · P (plano)">${esc(ev.texto)}</textarea><label class="check"><input type="checkbox" id="e-v" ${ev.validado ? 'checked' : ''}>Visto da supervisora</label><div class="row gap"><button class="btn ghost" id="e-x">Cancelar</button>${nova ? '' : '<button class="btn danger" id="e-del">Excluir</button>'}<button class="btn" id="e-s">Salvar</button></div>`);
    d.querySelector('#e-x').onclick = fecharModal;
    if (!nova) d.querySelector('#e-del').onclick = () => { u.evolucoes = u.evolucoes.filter(x => x.id !== ev.id); salvar(); fecharModal(); render(); };
    d.querySelector('#e-s').onclick = () => { ev.data = d.querySelector('#e-d').value || hoje(); ev.texto = d.querySelector('#e-t').value.trim(); ev.validado = d.querySelector('#e-v').checked; if (nova) (u.evolucoes = u.evolucoes || []).push(ev); salvar(); fecharModal(); render(); };
  };
  $('#ev-n').onclick = () => editEv(null);
  $$('[data-ev]').forEach(a => a.onclick = x => { x.preventDefault(); editEv(u.evolucoes.find(y => y.id === a.dataset.ev)); });
  $('#u-del').onclick = async () => { if (await confirmar(`Excluir ${esc(u.codigo)} e suas evoluções? Os registros do diário ficam, sem o vínculo.`, 'Excluir', true)) { S.usuarios = S.usuarios.filter(x => x.id !== u.id); S.entradas.forEach(e => e.usuarios = (e.usuarios || []).filter(i => i !== u.id)); salvar(); ir('#usuarios'); } };
};

/* PRAZOS */
rotas.prazos = v => {
  const grupos = ['Cronograma', 'Semanal', 'PDF único', 'Minhas'];
  const feitos = S.tarefas.filter(t => t.feito).length;
  v.innerHTML = `<div class="row between"><h1>Prazos e checklist</h1><button class="btn sm" id="t-n">+ Tarefa</button></div>
  <p class="small muted">${feitos} de ${S.tarefas.length} concluídas. Cronograma calculado pelo período do campo (${dBR(S.cfg.inicio)} a ${dBR(S.cfg.fim)}); para mudar, edite as datas em Mais › Meus dados.</p>
  ${grupos.map(g => { const ts = S.tarefas.filter(t => (t.grupo || 'Minhas') === g).sort((a, b) => (a.data || '9').localeCompare(b.data || '9')); if (!ts.length) return ''; return `<div class="card"><h3>${g}</h3><ul class="list">${ts.map(t => { const d = t.data ? diasAte(t.data) : null; return `<li><label class="check" style="margin:0"><input type="checkbox" data-t="${t.id}" ${t.feito ? 'checked' : ''}><span style="${t.feito ? 'text-decoration:line-through;opacity:.6' : ''}">${esc(t.titulo)}</span></label><div class="row between small"><span>${t.data ? `<span class="pill ${!t.feito && d < 0 ? 'bad' : !t.feito && d <= 3 ? 'warn' : ''}">${dBR(t.data)}</span>` : ''}${t.obs ? `<span class="muted">${esc(t.obs)}</span>` : ''}</span><a href="#" data-ed="${t.id}">editar</a></div></li>`; }).join('')}</ul></div>`; }).join('')}`;
  $$('[data-t]').forEach(c => c.onchange = () => { const t = S.tarefas.find(x => x.id === c.dataset.t); t.feito = c.checked; salvar(); render(); });
  const edit = t => {
    const nova = !t; t = t || { id: uid(), data: '', titulo: '', grupo: 'Minhas', obs: '', feito: false };
    const d = modal(`<h2>${nova ? 'Nova tarefa' : 'Editar tarefa'}</h2><label>Tarefa</label><input id="t-t" value="${esc(t.titulo)}"><label>Data <small>(opcional)</small></label><input type="date" id="t-d" value="${esc(t.data)}"><label>Observação</label><input id="t-o" value="${esc(t.obs)}"><div class="row gap" style="margin-top:12px"><button class="btn ghost" id="t-x">Cancelar</button>${nova ? '' : '<button class="btn danger" id="t-del">Excluir</button>'}<button class="btn" id="t-s">Salvar</button></div>`);
    d.querySelector('#t-x').onclick = fecharModal;
    if (!nova) d.querySelector('#t-del').onclick = () => { S.tarefas = S.tarefas.filter(x => x.id !== t.id); salvar(); fecharModal(); render(); };
    d.querySelector('#t-s').onclick = () => { const tt = d.querySelector('#t-t').value.trim(); if (!tt) return toast('Escreva a tarefa.'); Object.assign(t, { titulo: tt, data: d.querySelector('#t-d').value, obs: d.querySelector('#t-o').value.trim() }); if (nova) S.tarefas.push(t); salvar(); fecharModal(); render(); };
  };
  $('#t-n').onclick = () => edit(null);
  $$('[data-ed]').forEach(a => a.onclick = x => { x.preventDefault(); edit(S.tarefas.find(y => y.id === a.dataset.ed)); });
};

/* MAIS */
rotas.mais = v => {
  v.innerHTML = `<h1>Mais</h1><div class="card menu" style="padding:0">
  <a href="#materiais">📷 Banco de materiais (fotos e ideias)</a>
  <a href="#frequencia">🕒 Frequência (Formulário 1)</a>
  <a href="#relatorio">📄 Rascunho do relatório final</a>
  <a href="#guia">📚 Guia do estágio no CER III</a>
  <a href="#config">⚙️ Meus dados do estágio</a>
  <a href="#backup">💾 Backup e restauração</a>
  <a href="#seguranca">🔒 PIN de bloqueio</a>
  <a href="guia.html">📖 Guia de uso (passo a passo)</a>
  <a href="#sobre">ℹ️ Sobre e privacidade</a></div>`;
};

rotas.config = v => {
  const c = S.cfg;
  const campo = (k, t, tipo = 'text', ph = '') => `<label>${t}</label><input id="c-${k}" type="${tipo}" value="${esc(c[k])}" placeholder="${esc(ph)}">`;
  v.innerHTML = `<div class="top"><a class="back" href="#mais">‹</a><h1>Meus dados do estágio</h1></div>
  <div class="card">${campo('nome', 'Nome do estagiário')}${campo('matricula', 'Matrícula')}${campo('local', 'Campo de estágio')}
  ${campo('supervisora', 'Supervisora de campo', 'text', 'informar após a visita ao CER')}${campo('crefito', 'CREFITO da supervisora')}
  <div class="grid2">${campo('inicio', 'Início do campo', 'date')}${campo('fim', 'Fim do campo', 'date')}</div>
  ${campo('cargaTotal', 'Carga horária total (h)', 'text', 'confirmar no AVA / Plano Geral')}
  <div class="grid2"><div><label>Dias de campo por semana</label><select id="c-diasSemana">${[1, 2, 3, 4, 5].map(n => `<option ${String(n) === String(c.diasSemana) ? 'selected' : ''}>${n}</option>`).join('')}</select></div>${campo('horasDia', 'Horas por dia de campo', 'text', 'ex.: 5')}</div>
  <div id="c-prev"></div>
  ${campo('horario', 'Horário habitual', 'text', 'ex.: 07:00 às 12:00')}
  <p class="small muted">O horário habitual preenche início e fim de cada novo registro. Dia só de documentação e fichamento: registre como “Documentação” — ele fica no diário, mas não entra nas horas nem na frequência (confirme com a coordenação se ele pode contar).</p></div>
  <button class="btn big" id="c-s">Salvar</button>`;
  const mostraPrev = () => {
    const tmp = { ...c, inicio: $('#c-inicio').value, cargaTotal: $('#c-cargaTotal').value, diasSemana: $('#c-diasSemana').value, horasDia: $('#c-horasDia').value };
    const pv = previsao(tmp);
    const html = !pv.ritmo ? '' : !pv.meta ? `<p class="small">Ritmo: ${ritmoTxt(tmp)}. Informe a carga total para ver a previsão.</p>` :
      `<div class="card" style="margin-top:10px;background:var(--bg)"><b>Previsão:</b> ${ritmoTxt(tmp)} → ${pv.semanas} semana(s), término por volta de <b>${dBR(pv.fimPrev)}</b>${pv.carnaval ? ' (com a semana do Carnaval)' : ''}.
      ${pv.passaApolice ? '<div class="alert">Passa da vigência do seguro (12/05/2027).</div>' : ''}
      <button class="btn sm ghost" id="c-usar" style="margin-top:6px">Usar ${dBR(pv.fimPrev)} como fim do campo</button></div>`;
    if ($('#c-prev').dataset.h === html) return;
    $('#c-prev').innerHTML = html; $('#c-prev').dataset.h = html;
    const b = $('#c-usar'); if (b) b.onclick = () => { $('#c-fim').value = pv.fimPrev; toast('Fim do campo ajustado. Toque em Salvar.'); };
  };
  ['#c-inicio', '#c-cargaTotal', '#c-diasSemana', '#c-horasDia'].forEach(sel => { $(sel).addEventListener('input', mostraPrev); $(sel).addEventListener('change', mostraPrev); });
  mostraPrev();
  $('#c-s').onclick = async () => {
    const antes = c.inicio + '|' + c.fim;
    Object.keys(c).forEach(k => { const el = $('#c-' + k); if (el) c[k] = el.value.trim(); });
    if (c.inicio && c.fim && c.fim < c.inicio) return toast('O fim do campo não pode ser antes do início.');
    salvar();
    if (c.inicio && c.fim && antes !== c.inicio + '|' + c.fim && await confirmar(`O período mudou para ${dBR(c.inicio)} a ${dBR(c.fim)}. Recalcular as datas do cronograma? Suas tarefas próprias e o checklist do PDF não mudam.`, 'Recalcular')) { recalcularCronograma(); salvar(); toast('Cronograma recalculado.'); ir('#prazos'); return; }
    toast('Dados salvos.'); ir('#inicio');
  };
};

rotas.frequencia = v => {
  const ents = S.entradas.filter(contaHora).sort((a, b) => (a.data + a.inicio).localeCompare(b.data + b.inicio));
  const tot = totalHoras(), c = S.cfg;
  v.innerHTML = `<div class="top noprint"><a class="back" href="#mais">‹</a><h1>Frequência</h1></div>
  <div class="card"><h2>Formulário 1 — controle de frequência</h2>
  <p class="small">${esc(c.nome || '[nome]')} · matrícula ${esc(c.matricula || '—')} · ${esc(c.local)} · supervisora: ${esc(c.supervisora || '—')} ${c.crefito ? '(CREFITO ' + esc(c.crefito) + ')' : ''}</p>
  <table class="tbl"><thead><tr><th>Data</th><th>Horário</th><th>Tarefa</th><th>Horas</th><th>Rubrica</th></tr></thead>
  <tbody>${ents.map(e => `<tr><td>${dBR(e.data)}</td><td>${esc(e.inicio)}–${esc(e.fim)}</td><td>${esc(e.tarefa || (e.atividades || []).join(', '))}</td><td>${fmtH(e.horas)}</td><td>${e.validado ? '✓' : ''}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">Sem registros.</td></tr>'}</tbody>
  <tfoot><tr><th colspan="3">Total</th><th>${fmtH(tot)}</th><th></th></tr></tfoot></table>
  ${c.cargaTotal ? `<p class="small">Carga prevista: ${esc(c.cargaTotal)} h · ${Math.round(tot / (parseFloat(c.cargaTotal.replace(',', '.')) || 1) * 100)}% cumprido</p>` : ''}
  <p class="small muted">Use esta tabela para passar a limpo no Formulário 1 oficial, que a supervisora rubrica.</p></div>
  <div class="row gap noprint"><button class="btn" id="fr-p">Imprimir / PDF</button><button class="btn ghost" id="fr-c">Copiar como texto</button></div>`;
  $('#fr-p').onclick = () => window.print();
  $('#fr-c').onclick = () => copiar(ents.map(e => `${dBR(e.data)}\t${e.inicio}-${e.fim}\t${e.tarefa || ''}\t${String(e.horas).replace('.', ',')}`).join('\n') + `\nTotal\t\t\t${String(Math.round(tot * 10) / 10).replace('.', ',')}`);
};
async function copiar(txt) { try { await navigator.clipboard.writeText(txt); toast('Copiado.'); } catch { const t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); toast('Copiado.'); } }

/* RELATÓRIO — monta o rascunho a partir do diário */
function montarRelatorio(caso) {
  const c = S.cfg, ents = [...S.entradas].sort((a, b) => a.data.localeCompare(b.data));
  const cont = (arr) => { const m = {}; arr.forEach(x => m[x] = (m[x] || 0) + 1); return Object.entries(m).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} (${n})`).join(', '); };
  const mods = cont(ents.flatMap(e => e.modalidades || [])), atvs = cont(ents.flatMap(e => e.atividades || []));
  const u = usuario(caso);
  const junta = k => ents.map(e => e[k]).filter(Boolean);
  const sem = Object.keys(S.semanas).sort().map(k => S.semanas[k]);
  const sec = [];
  sec.push(['1. Capa', `UNIFAVENI — Terapia Ocupacional — Estágio Supervisionado II\n${c.nome || '[nome]'} · matrícula ${c.matricula || '[matrícula]'}\nSupervisora de campo: ${c.supervisora || '[nome]'} ${c.crefito ? '(CREFITO ' + c.crefito + ')' : ''}\nLocal: ${c.local} · Período: ${ents.length ? dBR(ents[0].data) + ' a ' + dBR(ents[ents.length - 1].data) : '[período]'}`]);
  sec.push(['2. Apresentação do campo', `[Descreva com suas palavras] O CER III de Caicó, serviço de reabilitação da Rede de Cuidados à Pessoa com Deficiência (Portaria GM/MS 1.526/2023), nas modalidades física, intelectual e auditiva. Equipe, fluxo de acolhimento, referência e contrarreferência.\nModalidades em que atuei: ${mods || '—'}.`]);
  sec.push(['3. Atividades desenvolvidas', `Foram ${ents.filter(contaHora).length} dias de campo, ${fmtH(totalHoras())} no total. Atividades: ${atvs || '—'}.\n${(S.materiais || []).length ? 'Recursos e materiais usados: ' + S.materiais.map(m => m.nome).join(', ') + '.\n' : ''}` + ents.map(e => `• ${dBR(e.data)}: ${e.tarefa || (e.atividades || []).join(', ')}`).join('\n')]);
  sec.push(['4. Raciocínio terapêutico-ocupacional', u ? `${u.codigo} (${[u.faixa, u.modalidade].filter(Boolean).join(', ')}). ${u.condicao}\nPerfil ocupacional: ${u.perfil || '—'}\nObjetivos: ${u.objetivos || '—'}\nPlano: ${u.plano || '—'}\nEvoluções:\n${(u.evolucoes || []).sort((a, b) => a.data.localeCompare(b.data)).map(e => `• ${dBR(e.data)}: ${e.texto}`).join('\n') || '—'}\n[Percorra: perfil → análise do desempenho → objetivos → plano → intervenção → reavaliação (AOTA), usando a CIF para funcionalidade e fatores ambientais.]` : '[Escolha um usuário acima para trazer o estudo de caso.]']);
  sec.push(['5. Ética e registro', junta('etica').map(t => '• ' + t).join('\n') || '[Sigilo, limites do estagiário, registro em prontuário e visto da supervisora.]']);
  sec.push(['6. Relação com o curso', junta('curso').map(t => '• ' + t).join('\n') || '[Dois ou três conteúdos do 6º período que sustentaram a prática.]']);
  sec.push(['7. Considerações finais', (sem.map(s => [s.aprendi, s.surpreendeu, s.proxima].filter(Boolean).join(' ')).filter(Boolean).map(t => '• ' + t).join('\n')) || '[Aprendizagens, dificuldades, contribuições do campo.]']);
  sec.push(['8. Referências (ABNT)', 'Só obras e normas conferidas. Ex.: Estrutura da Prática da Terapia Ocupacional (AOTA); CIF (OMS); Resoluções COFFITO 415/2012 e 425/2013; Lei 11.788/2008; Portaria GM/MS 1.526/2023.']);
  sec.push(['9. Página de fotos', 'Ambiente, materiais e recursos — sem rosto nem dado de usuários e com autorização do serviço.']);
  return sec;
}
rotas.relatorio = (v, caso = '') => {
  const sec = montarRelatorio(caso);
  const txt = sec.map(([t, b]) => t + '\n' + b).join('\n\n');
  const av = checarSigilo(txt);
  v.innerHTML = `<div class="top noprint"><a class="back" href="#mais">‹</a><h1>Rascunho do relatório</h1></div>
  <div class="card noprint"><p class="small">Montado a partir do diário, dos estudos de caso e dos fechamentos de semana. É <b>matéria-prima</b>: o texto final sai da sua voz, no formato do AVA (no Estágio I: Arial 12, justificado, até 4 páginas).</p>
  <label>Usuário para o estudo de caso</label><select id="r-u"><option value="">—</option>${S.usuarios.map(u => `<option value="${u.id}" ${u.id === caso ? 'selected' : ''}>${esc(u.codigo)}</option>`).join('')}</select>
  ${av.length ? `<div class="alert">⚠️ Sigilo — confira antes de usar: ${av.join('; ')}.</div>` : ''}</div>
  <div class="card report">${sec.map(([t, b]) => `<h4>${esc(t)}</h4><p>${nl(b)}</p>`).join('')}</div>
  <div class="row gap noprint"><button class="btn" id="r-c">Copiar texto</button><button class="btn ghost" id="r-p">Imprimir / PDF</button></div>`;
  $('#r-u').onchange = e => ir('#relatorio/' + e.target.value);
  $('#r-c').onclick = () => copiar(txt);
  $('#r-p').onclick = () => window.print();
};

/* GUIA */
const GUIA = [
  ['O CER III de Caicó', `<p>Centro Especializado em Reabilitação da Rede de Cuidados à Pessoa com Deficiência do SUS. Fica no complexo do Hospital do Seridó (Rua Comandante Ezequiel, 722, Bairro Paraíba). Segundo o seu Plano Geral, o setor do estágio é <b>Terapia Ocupacional – reabilitação nas modalidades física, intelectual e auditiva</b>.</p><p>Equipe prevista pela prefeitura no seletivo de 2025 inclui assistente social, enfermeiro, fisioterapeuta e fonoaudiólogo do CER III, além da TO. Confirme na visita: quem é a supervisora, dias e horários, como chegam os usuários (regulação, encaminhamento da UBS) e como é a contrarreferência.</p>`],
  ['Primeiro dia — checklist', `<ul><li>Termo de Compromisso assinado (sem ele, não comece)</li><li>Jaleco, crachá, sapato fechado, caderno de bolso</li><li>Pergunte: rotina do setor, onde registrar, o que o estagiário pode e não pode fazer, regras de fotos</li><li>Combine o dia da semana para a rubrica do Formulário 1</li><li>Anote os horários reais de entrada e saída</li></ul>`],
  ['O que observar — modalidade física', `<ul><li>Desempenho em AVD (alimentação, vestuário, higiene, transferências) e AIVD</li><li>Membro superior: amplitude, força funcional, preensão, coordenação</li><li>Posicionamento, adequação postural, cadeira de rodas</li><li>Órteses e tecnologia assistiva: indicação, treino de uso, adaptações</li><li>Orientação ao cuidador e adaptação do domicílio</li></ul>`],
  ['O que observar — modalidade intelectual', `<ul><li>Desenvolvimento neuropsicomotor e o brincar como ocupação</li><li>Processamento sensorial e regulação do comportamento nas atividades</li><li>Autonomia em AVD conforme a idade; participação escolar</li><li>Estrutura da sessão: rotina, pistas visuais, graduação da atividade</li><li>Orientação à família e articulação com a escola</li></ul>`],
  ['O que observar — modalidade auditiva', `<ul><li>Como a perda auditiva afeta a participação em casa, escola e trabalho</li><li>Comunicação durante a atividade e adaptações do ambiente</li><li>Desenvolvimento infantil e brincar em crianças com deficiência auditiva</li><li>Interface com a fonoaudiologia; pergunte à supervisora qual é o papel da TO nessa modalidade no CER</li></ul>`],
  ['Raciocínio terapêutico-ocupacional (AOTA)', `<p><b>Avaliação</b> (perfil ocupacional + análise do desempenho) → <b>objetivos</b> ocupacionais → <b>plano</b> → <b>intervenção</b> → <b>reavaliação</b> e resultados. Use a <b>CIF</b> para descrever funções (b), estruturas (s), atividades e participação (d) e fatores ambientais (e), marcando barreiras e facilitadores.</p>`],
  ['Fotos de materiais', `<ul><li>Só material e ambiente: nenhum rosto, corpo, prontuário ou documento</li><li>Peça autorização ao CER antes de fotografar</li><li>As fotos ficam no celular, sem localização, e vão no backup com senha</li><li>Vídeos ficam fora do app: salve em Downloads e envie para a pasta do Drive</li></ul>`],
  ['Ética e sigilo', `<ul><li>Nada que identifique usuários no app, no relatório ou em fotos</li><li>O que a supervisora decidiu é registro dela; o que você pensou é seu</li><li>Evolução e plano só valem com o visto da supervisora</li><li>Código de Ética da TO (Res. COFFITO 425/2013) e Res. COFFITO 415/2012 sobre registro</li></ul>`],
  ['Carga horária e regras', `<p>Lei 11.788/2008, art. 10, II: no ensino superior, até 6 h por dia e 30 h por semana (até 40 h em cursos que alternam teoria e prática, se o projeto pedagógico previr — confirmar com a coordenação). No fim, toda a documentação vai num <b>único PDF</b>, na ordem do checklist da aba Prazos.</p>`],
];
rotas.guia = v => {
  v.innerHTML = `<div class="top"><a class="back" href="#mais">‹</a><h1>Guia do estágio</h1></div>
  ${GUIA.map(([t, h], i) => `<div class="card"><details ${i === 0 ? 'open' : ''}><summary>${t}</summary><div class="small" style="margin-top:6px">${h}</div></details></div>`).join('')}
  <p class="small muted">Roteiro de estudo, não substitui a orientação da supervisora nem as regras do AVA.</p>`;
};

/* BACKUP criptografado */
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function chave(senha, salt) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveKey']); return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 200000, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); }
async function cifrar(obj, senha) { const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)); const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await chave(senha, salt), new TextEncoder().encode(JSON.stringify(obj))); return { app: 'estagio-to', v: 1, salt: b64(salt), iv: b64(iv), data: b64(ct) }; }
async function decifrar(pac, senha) { const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(pac.iv) }, await chave(senha, unb64(pac.salt)), unb64(pac.data)); return JSON.parse(new TextDecoder().decode(pt)); }
rotas.backup = v => {
  v.innerHTML = `<div class="top"><a class="back" href="#mais">‹</a><h1>Backup</h1></div>
  <div class="card"><h3>Fazer backup</h3><p class="small muted">Gera um arquivo protegido por senha (AES-256), com registros e fotos. Guarde na pasta de backups do Drive. Sem a senha, ninguém abre — nem você: anote-a.</p>
  <label>Senha do backup <small>(mínimo 6 caracteres)</small></label><input type="password" id="bk-s" autocomplete="new-password">
  <button class="btn" id="bk-g" style="margin-top:10px">Baixar backup</button>
  <a class="btn sm ghost" href="${DRIVE_BACKUPS}" target="_blank" rel="noopener" style="margin-top:8px">📁 Abrir pasta de backups no Drive</a>
  <p class="small muted">Último backup: ${S.ultimoBackup ? new Date(S.ultimoBackup).toLocaleString('pt-BR') : 'nunca'}</p></div>
  <div class="card"><h3>Restaurar</h3><p class="small muted">Substitui tudo o que está neste aparelho pelo conteúdo do backup.</p>
  <input type="file" id="bk-f" accept=".json,application/json"><label>Senha do backup</label><input type="password" id="bk-s2">
  <button class="btn ghost" id="bk-r" style="margin-top:10px">Restaurar</button></div>
  <div class="card"><h3>Apagar tudo</h3><p class="small muted">Use ao fim do estágio, depois de entregar o PDF e guardar o backup.</p><button class="btn danger" id="bk-x">Apagar todos os dados deste aparelho</button></div>`;
  $('#bk-g').onclick = async () => {
    const s = $('#bk-s').value; if (s.length < 6) return toast('Senha com pelo menos 6 caracteres.');
    toast('Preparando backup…'); let fotos = {}; try { fotos = await fotosParaBackup(); } catch {}
    const pac = await cifrar({ ...S, pin: null, __fotos: fotos }, s);
    const blob = new Blob([JSON.stringify(pac)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `estagio-to-backup-${hoje()}.json`; document.body.appendChild(a); a.click(); a.remove();
    S.ultimoBackup = Date.now(); salvar(); toast('Backup gerado em Downloads. Envie para a pasta de backups do Drive.', 6000); $('#bk-s').value = '';
  };
  $('#bk-r').onclick = async () => {
    const f = $('#bk-f').files[0]; if (!f) return toast('Escolha o arquivo.');
    try { const pac = JSON.parse(await f.text()); if (pac.app !== 'estagio-to') throw new Error('arquivo'); const dados = await decifrar(pac, $('#bk-s2').value);
      if (!(await confirmar('Substituir os dados deste aparelho pelo backup?', 'Restaurar'))) return;
      const fotos = dados.__fotos; delete dados.__fotos; try { await restaurarFotos(fotos); } catch { toast('As fotos não puderam ser restauradas.'); }
      const pin = S.pin; S = dados; S.pin = pin; if (!Array.isArray(S.materiais)) S.materiais = []; salvar(); toast('Backup restaurado.'); ir('#inicio');
    } catch (e) { toast(e.message === 'arquivo' ? 'Esse arquivo não é um backup deste app.' : 'Senha errada ou arquivo corrompido.'); }
  };
  $('#bk-x').onclick = async () => { if (await confirmar('Apagar <b>todos</b> os registros, usuários e prazos deste aparelho? Só um backup traz de volta.', 'Apagar tudo', true)) { localStorage.removeItem(KEY); try { await FotoDB.clear(); } catch {} S = novoEstado(); salvar(); ir('#inicio'); toast('Dados apagados.'); } };
};

/* PIN */
async function hashPin(pin, salt) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pin)); return b64(d); }
rotas.seguranca = v => {
  v.innerHTML = `<div class="top"><a class="back" href="#mais">‹</a><h1>PIN de bloqueio</h1></div>
  <div class="card"><p class="small muted">O PIN pede um código ao abrir o app e depois de 5 minutos fora dele. Ele protege contra olhares curiosos; para proteção de verdade, mantenha o celular com senha de tela.</p>
  <p>Estado: <b>${S.pin ? 'ativo' : 'desativado'}</b></p>
  <label>${S.pin ? 'Novo PIN' : 'Criar PIN'} <small>(4 a 8 dígitos)</small></label><input id="p-1" inputmode="numeric" type="password" maxlength="8"><label>Repita</label><input id="p-2" inputmode="numeric" type="password" maxlength="8">
  <div class="row gap" style="margin-top:10px"><button class="btn" id="p-s">Salvar PIN</button>${S.pin ? '<button class="btn ghost" id="p-off">Desativar</button>' : ''}</div>
  <p class="small muted">Esqueceu o PIN? Só dá para entrar apagando os dados e restaurando um backup.</p></div>`;
  $('#p-s').onclick = async () => { const a = $('#p-1').value, b = $('#p-2').value; if (!/^\d{4,8}$/.test(a)) return toast('Use de 4 a 8 dígitos.'); if (a !== b) return toast('Os PINs não conferem.'); const salt = uid(); S.pin = { salt, hash: await hashPin(a, salt) }; salvar(); toast('PIN ativado.'); render(); };
  if ($('#p-off')) $('#p-off').onclick = () => { S.pin = null; salvar(); toast('PIN desativado.'); render(); };
};
let travado = false, saiuEm = 0;
function travar() {
  if (!S.pin) return; travado = true;
  const l = $('#lock'); l.classList.remove('hide');
  l.innerHTML = `<div style="font-size:2.4rem">🔒</div><h2>Estágio TO</h2><p class="muted">Digite seu PIN</p><input id="lk" type="password" inputmode="numeric" maxlength="8" autocomplete="off"><p class="small" id="lk-m"></p><a href="#" id="lk-esq" class="small" style="margin-top:20px">Esqueci o PIN</a>`;
  const inp = $('#lk'); setTimeout(() => inp.focus(), 50);
  inp.oninput = async () => { if (inp.value.length >= 4 && await hashPin(inp.value, S.pin.salt) === S.pin.hash) { travado = false; l.classList.add('hide'); l.innerHTML = ''; render(); } else if (inp.value.length >= 8) { $('#lk-m').textContent = 'PIN incorreto.'; inp.value = ''; } };
  $('#lk-esq').onclick = async e => { e.preventDefault(); l.classList.add('hide'); if (await confirmar('Sem o PIN, a única saída é <b>apagar todos os dados</b> deste aparelho e restaurar um backup depois. Apagar agora?', 'Apagar e recomeçar', true)) { localStorage.removeItem(KEY); try { await FotoDB.clear(); } catch {} S = novoEstado(); salvar(); travado = false; l.innerHTML = ''; render(); } else l.classList.remove('hide'); };
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saiuEm = Date.now(); else if (S.pin && !travado && saiuEm && Date.now() - saiuEm > 5 * 60e3) travar(); });

rotas.sobre = v => {
  v.innerHTML = `<div class="top"><a class="back" href="#mais">‹</a><h1>Sobre</h1></div>
  <div class="card small"><p><b>Estágio TO</b> — diário de estágio supervisionado de Terapia Ocupacional, montado para o CER III de Caicó.</p>
  <p>🔒 <b>Privacidade:</b> nenhum dado sai do aparelho sozinho; as fotos só saem quando você toca em “Pedir análise ao Claude” ou faz um backup. Não há conta, servidor nem envio pela internet. O app avisa quando o texto parece ter nome, CPF, telefone, endereço ou data de nascimento, mas a responsabilidade pelo sigilo é sua: use só códigos.</p>
  <p>Funciona sem internet depois de aberto uma vez. Para instalar: no Chrome, menu ⋮ › “Adicionar à tela inicial”.</p>
  <p class="muted">Versão 9${window.Acesso && Acesso.info() ? ` · acesso liberado para ${esc(Acesso.info().nome || '')} até ${Acesso.info().validade}` : ''}</p></div>`;
};

/* ---------- início ---------- */
if ('serviceWorker' in navigator && !DEMO) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
const iniciar = () => { if (S.pin) travar(); else render(); };
window.addEventListener('DOMContentLoaded', async () => { if (!DEMO && window.Acesso && !(await Acesso.ok())) return Acesso.mostrar(iniciar); iniciar(); });
