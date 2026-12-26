/* Estágio TO — Banco de materiais
   Fotos de materiais (guardadas no aparelho, em IndexedDB), catálogo de ideias sem internet,
   pedido de análise ao Claude pelo compartilhar do Android e referência ao vídeo.
   Usa S, salvar, rotas, render, modal, toast, copiar, chips... definidos em app.js. */
'use strict';
const DRIVE_FOTOS = 'https://drive.google.com/drive/folders/1fu-6Zm3pFBQIgUb673zT6XeR4mrJuPu7';
const DRIVE_BACKUPS = 'https://drive.google.com/drive/folders/1X_Kn55p5Z2_qhM9ssVbrRQC0e7Y6lAkO';
if (!Array.isArray(S.materiais)) { S.materiais = []; salvar(); }

const OBJETIVOS = ['Preensão e pinça', 'Coordenação motora fina', 'Coordenação bimanual', 'Força e amplitude de MMSS', 'AVD', 'AIVD', 'Equilíbrio e controle postural', 'Processamento sensorial', 'Atenção e funções executivas', 'Planejamento motor', 'Comunicação e interação', 'Brincar', 'Participação escolar'];

/* Catálogo: sugestões gerais para estudo e conversa com a supervisora */
const CATALOGO = [
  { id: 'massinha', nome: 'Massa de modelar / massa terapêutica', mod: ['Física', 'Intelectual'], obj: ['Preensão e pinça', 'Força e amplitude de MMSS', 'Coordenação motora fina', 'Processamento sensorial'],
    ideias: ['Rolar “cobrinhas” com a palma e depois com os dedos', 'Esconder contas ou moedas na massa para achar com pinça', 'Apertar, beliscar e achatar seguindo um comando', 'Modelar formas a partir de um modelo'],
    grad: ['Massa macia → firme', 'Mão inteira → pinça fina', 'Livre → seguir modelo ou sequência'], cuid: 'Evitar levar à boca; observar fadiga e dor; textura pode incomodar quem tem hipersensibilidade tátil.' },
  { id: 'pregadores', nome: 'Pregadores de roupa', mod: ['Física', 'Intelectual'], obj: ['Preensão e pinça', 'Coordenação motora fina', 'Atenção e funções executivas'],
    ideias: ['Prender na borda de uma caixa por cor ou número', 'Pendurar figuras num varal em sequência', 'Pegar pompons com o pregador'],
    grad: ['Pregador macio → duro', 'Polegar-indicador → outros dedos', 'Sem regra → seguir sequência de cores'], cuid: 'Cuidado com beliscões; graduar a resistência.' },
  { id: 'encaixe', nome: 'Jogos de encaixe e quebra-cabeça', mod: ['Intelectual', 'Física'], obj: ['Coordenação motora fina', 'Atenção e funções executivas', 'Planejamento motor', 'Brincar'],
    ideias: ['Encaixar formas por cor, forma ou tamanho', 'Montar quebra-cabeça com e sem modelo', 'Alternar mãos para trabalhar bimanualidade'],
    grad: ['Poucas peças grandes → muitas pequenas', 'Com modelo → sem modelo', 'Peças com pino → sem pino'], cuid: 'Peças pequenas exigem atenção com crianças pequenas.' },
  { id: 'alinhavo', nome: 'Contas e cordão (alinhavo)', mod: ['Intelectual', 'Física'], obj: ['Coordenação bimanual', 'Preensão e pinça', 'Atenção e funções executivas'],
    ideias: ['Enfiar contas seguindo um padrão', 'Alinhavar cartão furado', 'Fazer pulseira como atividade significativa'],
    grad: ['Contas grandes e cordão rígido → contas pequenas e cordão mole', 'Livre → padrão dado → padrão memorizado'], cuid: 'Contas pequenas: risco de engolir.' },
  { id: 'theraband', nome: 'Faixa elástica (theraband)', mod: ['Física'], obj: ['Força e amplitude de MMSS', 'AVD', 'Equilíbrio e controle postural'],
    ideias: ['Exercícios funcionais que imitam AVD (alcançar, puxar, empurrar)', 'Fortalecer preensão enrolando a faixa', 'Preparação antes de treino de AVD'],
    grad: ['Cor/resistência menor → maior', 'Poucas repetições → mais', 'Sentado com apoio → em pé'], cuid: 'Só com orientação da supervisora; parar com dor; checar alergia a látex.' },
  { id: 'bola', nome: 'Bola terapêutica (feijão ou Bobath)', mod: ['Física', 'Intelectual'], obj: ['Equilíbrio e controle postural', 'Processamento sensorial', 'Planejamento motor'],
    ideias: ['Sentar na bola e alcançar objetos em várias direções', 'Rolar em prono para estímulo vestibular e proprioceptivo', 'Jogar e pegar bolas sentado nela'],
    grad: ['Com apoio do terapeuta → sem apoio', 'Base larga → base estreita', 'Movimentos lentos → rápidos'], cuid: 'Sempre com o terapeuta ao lado; espaço livre ao redor.' },
  { id: 'talheres', nome: 'Talheres, copos e pratos adaptados', mod: ['Física'], obj: ['AVD', 'Preensão e pinça'],
    ideias: ['Treino de alimentação com engrossador', 'Comparar talher comum e adaptado', 'Orientar a família sobre o uso em casa'],
    grad: ['Engrossador maior → menor → talher comum', 'Alimento pastoso → sólido', 'Com ajuda → independente'], cuid: 'Observar risco de engasgo (interface com fonoaudiologia).' },
  { id: 'tesoura', nome: 'Tesoura adaptada e papel', mod: ['Intelectual', 'Física'], obj: ['Coordenação bimanual', 'Coordenação motora fina', 'Participação escolar'],
    ideias: ['Picotar livre → cortar em linha reta → curva', 'Recortar figuras para montar uma colagem', 'Usar tesoura de mola para quem tem pouca força'],
    grad: ['Papel grosso → fino', 'Linha reta → curva → forma', 'Tesoura de mola → comum'], cuid: 'Tesoura sem ponta; supervisão constante.' },
  { id: 'rotina', nome: 'Quadro de rotina e pistas visuais', mod: ['Intelectual', 'Auditiva'], obj: ['Atenção e funções executivas', 'Comunicação e interação', 'AVD'],
    ideias: ['Sequência de figuras para uma AVD (escovar dentes, vestir)', 'Agenda visual da sessão', 'Cartões de escolha para comunicar preferências'],
    grad: ['Poucas etapas → muitas', 'Fotos reais → desenhos → palavras', 'Com dica → sem dica'], cuid: 'Usar figuras do cotidiano do usuário; combinar com a família.' },
  { id: 'caixa-sensorial', nome: 'Caixa sensorial (grãos, texturas)', mod: ['Intelectual'], obj: ['Processamento sensorial', 'Preensão e pinça', 'Brincar'],
    ideias: ['Procurar objetos escondidos em arroz ou feijão', 'Discriminar texturas de olhos fechados', 'Transferir grãos com colher ou pinça'],
    grad: ['Textura aceita → texturas novas aos poucos', 'Objetos grandes → pequenos'], cuid: 'Respeitar recusa; grãos não podem ir à boca; observar sinais de desregulação.' },
  { id: 'pinos', nome: 'Pinos e tabuleiro (peg board)', mod: ['Física', 'Intelectual'], obj: ['Preensão e pinça', 'Coordenação motora fina', 'Força e amplitude de MMSS'],
    ideias: ['Colocar pinos seguindo um padrão', 'Colocar o tabuleiro em planos diferentes para trabalhar alcance', 'Cronometrar para comparar evolução'],
    grad: ['Pinos grossos → finos', 'Tabuleiro na mesa → inclinado → vertical'], cuid: 'Peças pequenas; registrar tempo e qualidade de forma comparável.' },
  { id: 'avd-kit', nome: 'Bastidores de AVD (botão, zíper, cadarço)', mod: ['Intelectual', 'Física'], obj: ['AVD', 'Coordenação bimanual', 'Preensão e pinça'],
    ideias: ['Treinar abotoar e desabotoar no bastidor', 'Passar para a própria roupa depois', 'Treinar cadarço com técnica adaptada'],
    grad: ['Botões grandes → pequenos', 'Bastidor na mesa → roupa no corpo', 'Com ajuda → independente'], cuid: 'Levar a prática para a roupa real assim que possível.' },
  { id: 'tabuleiro', nome: 'Jogos de tabuleiro e cartas', mod: ['Intelectual', 'Auditiva'], obj: ['Atenção e funções executivas', 'Comunicação e interação', 'Brincar'],
    ideias: ['Jogo da memória para atenção e memória de trabalho', 'Jogos de turno para interação social e regras', 'Dominó para contagem e planejamento'],
    grad: ['Poucas cartas → muitas', 'Regras simples → completas', 'Com ajuda → autônomo'], cuid: 'Na modalidade auditiva, combinar regras por gesto e apoio visual.' },
  { id: 'escrita', nome: 'Engrossador de lápis e prancha inclinada', mod: ['Física', 'Intelectual'], obj: ['Participação escolar', 'Preensão e pinça', 'Coordenação motora fina'],
    ideias: ['Testar tipos de engrossador na escrita', 'Usar prancha inclinada para melhorar postura do punho', 'Atividades de grafismo antes da escrita'],
    grad: ['Traços livres → formas → letras', 'Engrossador maior → menor'], cuid: 'Ver o material da escola e orientar a professora quando a supervisora indicar.' },
  { id: 'circuito', nome: 'Cones, arcos e circuito', mod: ['Intelectual', 'Física'], obj: ['Planejamento motor', 'Equilíbrio e controle postural', 'Atenção e funções executivas'],
    ideias: ['Circuito com comandos em sequência', 'Desviar de cones carregando objetos', 'Inventar o circuito junto com a criança'],
    grad: ['Poucas estações → muitas', 'Comando por demonstração → verbal → memorizado'], cuid: 'Espaço seguro e piso sem obstáculos.' },
  { id: 'reciclavel', nome: 'Materiais recicláveis (garrafas, tampas)', mod: ['Intelectual', 'Física'], obj: ['Coordenação motora fina', 'Brincar', 'AIVD'],
    ideias: ['Rosquear e desrosquear tampas', 'Encaixar tampas em garrafa por cor', 'Confeccionar recurso de baixo custo para levar para casa'],
    grad: ['Tampas grandes → pequenas', 'Rosca solta → firme'], cuid: 'Lavar o material; bordas cortantes.' },
  { id: 'espelho', nome: 'Espelho', mod: ['Intelectual', 'Física', 'Auditiva'], obj: ['AVD', 'Comunicação e interação', 'Planejamento motor'],
    ideias: ['Treino de higiene e autocuidado com feedback visual', 'Imitação de gestos e expressões', 'Consciência corporal'],
    grad: ['Imitar o terapeuta → executar sozinho'], cuid: 'Espelho inquebrável; respeitar quem não gosta de se ver.' },
  { id: 'orteses', nome: 'Órteses e talas (observação)', mod: ['Física'], obj: ['Força e amplitude de MMSS', 'AVD'],
    ideias: ['Observar avaliação, confecção e ajuste feitos pela supervisora', 'Registrar orientações de uso e cuidados dadas à família', 'Relacionar o objetivo da órtese com a função'],
    grad: ['Observar → auxiliar → executar etapas sob supervisão'], cuid: 'Confecção e ajuste são da supervisora; observar pele, dor e edema.' },
];
const catItem = id => CATALOGO.find(c => c.id === id);

/* ---------- fotos no aparelho (IndexedDB) ---------- */
const FotoDB = (() => {
  let dbp;
  const abrir = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open(DEMO ? 'estagioto-fotos-demo' : 'estagioto-fotos', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('fotos');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = async (modo, fn) => {
    const db = await abrir();
    return new Promise((res, rej) => {
      const t = db.transaction('fotos', modo), req = fn(t.objectStore('fotos'));
      t.oncomplete = () => res(req ? req.result : undefined); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
    });
  };
  return {
    put: (id, blob) => tx('readwrite', s => s.put(blob, id)),
    get: id => tx('readonly', s => s.get(id)),
    del: id => tx('readwrite', s => s.delete(id)),
    clear: () => tx('readwrite', s => s.clear()),
    keys: () => tx('readonly', s => s.getAllKeys()),
  };
})();
async function comprimir(file, max = 1280, q = 0.8) {
  let img = null;
  try { img = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch {}
  if (!img) img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
  const s = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise(r => c.toBlob(r, 'image/jpeg', q)); // redesenhar no canvas remove localização e outros metadados
}
const blobParaDataURL = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
const dataURLParaBlob = async d => (await fetch(d)).blob();
async function fotosParaBackup() { const out = {}; for (const k of await FotoDB.keys()) { const b = await FotoDB.get(k); if (b) out[k] = await blobParaDataURL(b); } return out; }
async function restaurarFotos(mapa) { await FotoDB.clear(); for (const [k, d] of Object.entries(mapa || {})) await FotoDB.put(k, await dataURLParaBlob(d)); }
const urlsAbertas = [];
async function urlFoto(id) { const b = await FotoDB.get(id); if (!b) return ''; const u = URL.createObjectURL(b); urlsAbertas.push(u); return u; }
function liberarUrls() { while (urlsAbertas.length) URL.revokeObjectURL(urlsAbertas.pop()); }
function baixar(blob, nome) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
const slug = s => (s || 'material').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'material';

/* ---------- análise pelo Claude ---------- */
function perguntaAnalise(m) {
  const c = catItem(m.tipo);
  return [
    'Sou estagiário de Terapia Ocupacional num Centro Especializado em Reabilitação (CER III), com as modalidades física, intelectual e auditiva.',
    `Analise o material da(s) foto(s)${m.nome ? `: ${m.nome}` : ''}${c && c.nome !== m.nome ? ` (tipo: ${c.nome})` : ''}. Não há pessoas nas fotos.`,
    m.modalidades?.length ? `Modalidade(s) de interesse: ${m.modalidades.join(', ')}.` : '',
    m.objetivos?.length ? `Objetivos que me interessam: ${m.objetivos.join(', ')}.` : '',
    m.descricao ? `Observações: ${m.descricao}` : '',
    '',
    'Responda em português do Brasil, de forma objetiva, com estes itens:',
    '1. O que é o material e as características que importam para a TO.',
    '2. Intervenções possíveis por modalidade (física, intelectual, auditiva), com o objetivo ocupacional de cada uma.',
    '3. Como graduar (do mais fácil ao mais difícil) e adaptar o material.',
    '4. Componentes de desempenho e categorias da CIF relacionados.',
    '5. Cuidados, riscos e contraindicações.',
    '6. Uma frase de exemplo para registrar no diário de campo.',
    'São sugestões para eu discutir com a minha supervisora.',
  ].filter(l => l !== '').join('\n');
}
async function pedirAnalise(m) {
  const texto = perguntaAnalise(m);
  await copiar(texto);
  const blobs = (await Promise.all((m.fotos || []).slice(0, 3).map(id => FotoDB.get(id)))).filter(Boolean);
  const files = blobs.map((b, i) => new File([b], `${slug(m.nome)}-${i + 1}.jpg`, { type: 'image/jpeg' }));
  if (files.length && navigator.canShare && navigator.canShare({ files })) {
    try {
      await navigator.share({ files, text: texto, title: 'Análise de material — TO' });
      toast('Escolha o Claude na lista. A pergunta também foi copiada: se não aparecer, cole.', 6000);
      return;
    } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  modal(`<h2>Pedir análise ao Claude</h2>
    <p>A pergunta foi <b>copiada</b>. Este celular não deixou enviar a foto direto. Faça assim:</p>
    <ol class="small"><li>Toque em <b>Salvar fotos no celular</b>.</li><li>Abra o app do Claude, anexe a foto e cole a pergunta.</li><li>Copie a resposta e cole no campo <b>Análise / ideias de intervenção</b> desta ficha.</li></ol>
    <div class="row gap wrap" style="margin-top:12px">${files.length ? '<button class="btn" id="pa-b">Salvar fotos no celular</button>' : ''}<button class="btn ghost" id="pa-c">Fechar</button></div>`);
  if (files.length) $('#pa-b').onclick = () => files.forEach(f => baixar(f, f.name));
  $('#pa-c').onclick = fecharModal;
}

/* ---------- telas ---------- */
rotas.materiais = async v => {
  liberarUrls();
  const lista = [...S.materiais].sort((a, b) => (b.atualizado || 0) - (a.atualizado || 0));
  v.innerHTML = `<div class="top"><a class="back" href="#mais">‹</a><h1>Banco de materiais</h1></div>
  <p class="small muted">Fotos de materiais e recursos do CER, com ideias de intervenção. Só material e ambiente: nenhuma pessoa na foto.</p>
  <div class="col gap" style="margin-bottom:12px"><a class="btn big" href="#material/novo">📷 Novo material (tirar foto)</a>
  <div class="row gap"><a class="btn ghost" style="flex:1" href="#catalogo">💡 Catálogo de ideias</a><a class="btn ghost" style="flex:1" href="${DRIVE_FOTOS}" target="_blank" rel="noopener">📁 Pasta do Drive</a></div></div>
  <div id="m-lista">${lista.map(m => `<a class="card item row gap" href="#material/${m.id}">
      <div class="thumb" data-foto="${esc((m.fotos || [])[0] || '')}">${(m.fotos || []).length ? '' : '🧩'}</div>
      <div style="flex:1"><b>${esc(m.nome || catItem(m.tipo)?.nome || 'Material')}</b>
      <div class="small muted">${esc((m.modalidades || []).join(', '))}${m.objetivos?.length ? ' · ' + esc(m.objetivos.slice(0, 3).join(', ')) : ''}</div>
      <div>${m.analise ? '<span class="pill ok">com análise</span>' : '<span class="pill">sem análise</span>'}${m.video ? '<span class="pill">🎬 vídeo</span>' : ''}${(m.fotos || []).length ? `<span class="pill">${m.fotos.length} foto(s)</span>` : ''}</div></div></a>`).join('') || '<div class="card muted">Nenhum material ainda. Toque em “Novo material”.</div>'}</div>`;
  for (const el of $$('[data-foto]', v)) if (el.dataset.foto) { const u = await urlFoto(el.dataset.foto); if (u) el.style.backgroundImage = `url(${u})`; }
};

function avisoFotos() {
  return new Promise(res => {
    if (S.cfg.fotoAviso) return res(true);
    const d = modal(`<h2>Antes da primeira foto</h2>
      <ul class="small"><li>Fotografe <b>só materiais e ambiente</b>. Nenhum rosto, corpo, prontuário ou documento de usuário.</li>
      <li>Peça <b>autorização ao CER</b> para fotografar materiais do serviço.</li>
      <li>A foto fica só neste celular, sem localização, e entra no backup com senha.</li></ul>
      <label class="check"><input type="checkbox" id="fa-ok">Entendi e vou seguir essas regras</label>
      <div class="row gap" style="margin-top:12px"><button class="btn ghost" id="fa-n">Cancelar</button><button class="btn" id="fa-s">Continuar</button></div>`);
    d.querySelector('#fa-n').onclick = () => { fecharModal(); res(false); };
    d.querySelector('#fa-s').onclick = () => { if (!d.querySelector('#fa-ok').checked) return toast('Marque que entendeu as regras.'); S.cfg.fotoAviso = true; salvar(); fecharModal(); res(true); };
  });
}

rotas.material = async (v, id) => {
  liberarUrls();
  const novo = id === 'novo';
  const m = novo ? { id: uid(), nome: '', tipo: '', modalidades: [], objetivos: [], descricao: '', analise: '', video: '', fotos: [] } : S.materiais.find(x => x.id === id);
  if (!m) return ir('#materiais');
  const fotosNovas = [], fotosRemovidas = [];
  v.innerHTML = `<div class="top"><a class="back" href="#materiais">‹</a><h1>${novo ? 'Novo material' : esc(m.nome || 'Material')}</h1></div>
  <div class="card"><h3>Fotos</h3>
    <div class="fotos" id="m-fotos"></div>
    <div class="row gap wrap" style="margin-top:8px">
      <label class="btn sm" style="margin:0">📷 Tirar foto<input type="file" accept="image/*" capture="environment" id="m-cam" hidden></label>
      <label class="btn sm ghost" style="margin:0">🖼️ Da galeria<input type="file" accept="image/*" multiple id="m-gal" hidden></label>
    </div>
    <p class="small muted">Até 6 fotos. Só material e ambiente.</p></div>
  <div class="card">
    <label>Tipo de material</label><select id="m-tipo"><option value="">— escolha ou deixe em branco —</option>${CATALOGO.map(c => `<option value="${c.id}" ${c.id === m.tipo ? 'selected' : ''}>${esc(c.nome)}</option>`).join('')}<option value="outro" ${m.tipo === 'outro' ? 'selected' : ''}>Outro</option></select>
    <label>Nome do material</label><input id="m-nome" value="${esc(m.nome)}" placeholder="Ex.: Pregadores coloridos da sala 2">
    <label>Modalidade</label>${chips('mmod', MODALIDADES.slice(0, 3), m.modalidades)}
    <label>Objetivos</label>${chips('mobj', OBJETIVOS, m.objetivos)}
    <label>Observações</label><textarea id="m-desc" placeholder="Tamanho, quantidade, onde fica guardado, estado de conservação">${esc(m.descricao)}</textarea>
  </div>
  <div class="card" id="m-cat"></div>
  <div class="card"><h3>Análise / ideias de intervenção</h3>
    <button class="btn big" id="m-ia">🤖 Pedir análise ao Claude</button>
    <p class="small muted">Envia as fotos e uma pergunta pronta para o app do Claude. Depois, cole a resposta aqui.</p>
    <textarea id="m-an" style="min-height:160px" placeholder="Cole aqui a análise do Claude ou suas anotações. Discuta com a supervisora antes de usar.">${esc(m.analise)}</textarea></div>
  <div class="card"><h3>🎬 Vídeo do material</h3>
    <label class="btn sm" style="margin:0">Gravar vídeo agora<input type="file" accept="video/*" capture="environment" id="m-vid" hidden></label>
    <p class="small muted">O vídeo não fica dentro do app (ocuparia a memória). Ele é salvo em <b>Downloads</b> e você envia para a pasta do Drive. Aqui fica só a referência.</p>
    <label>Onde está o vídeo</label><input id="m-vref" value="${esc(m.video)}" placeholder="Ex.: Drive › 2_FOTOS E VÍDEOS › pregadores-2027-02-03.mp4">
    <a class="btn sm ghost" href="${DRIVE_FOTOS}" target="_blank" rel="noopener" style="margin-top:8px">📁 Abrir pasta do Drive</a></div>
  <div class="col gap"><button class="btn big" id="m-salvar">Salvar material</button>${novo ? '' : '<button class="btn danger sm" id="m-del">Excluir material</button>'}</div>`;
  ligarChips(v);

  const desenharFotos = async () => {
    liberarUrls();
    const box = $('#m-fotos'); const ids = m.fotos.filter(f => !fotosRemovidas.includes(f)).concat(fotosNovas.map(f => f.id));
    box.innerHTML = ids.length ? ids.map(f => `<div class="foto" data-f="${f}"><button class="x" data-rm="${f}" aria-label="Remover foto">×</button><button class="dl" data-dl="${f}" aria-label="Salvar foto no celular">⬇</button></div>`).join('') : '<p class="small muted">Nenhuma foto ainda.</p>';
    for (const el of $$('[data-f]', box)) { const nova = fotosNovas.find(x => x.id === el.dataset.f); const u = nova ? URL.createObjectURL(nova.blob) : await urlFoto(el.dataset.f); if (nova) urlsAbertas.push(u); el.style.backgroundImage = `url(${u})`; }
    $$('[data-rm]', box).forEach(b => b.onclick = e => { e.preventDefault(); const f = b.dataset.rm; const i = fotosNovas.findIndex(x => x.id === f); if (i >= 0) fotosNovas.splice(i, 1); else fotosRemovidas.push(f); desenharFotos(); });
    $$('[data-dl]', box).forEach(b => b.onclick = async e => { e.preventDefault(); const f = b.dataset.dl; const blob = fotosNovas.find(x => x.id === f)?.blob || await FotoDB.get(f); if (blob) baixar(blob, `${slug($('#m-nome').value)}-${hoje()}.jpg`); });
  };
  const addArquivos = async files => {
    if (!files.length) return;
    if (!(await avisoFotos())) return;
    const total = m.fotos.length - fotosRemovidas.length + fotosNovas.length;
    const cabem = Math.max(0, 6 - total);
    if (!cabem) return toast('Limite de 6 fotos por material.');
    toast('Preparando foto…');
    for (const f of [...files].slice(0, cabem)) { try { fotosNovas.push({ id: 'f' + uid(), blob: await comprimir(f) }); } catch { toast('Não consegui ler essa imagem.'); } }
    desenharFotos();
  };
  $('#m-cam').onchange = e => { const fs = [...e.target.files]; e.target.value = ''; addArquivos(fs); };
  $('#m-gal').onchange = e => { const fs = [...e.target.files]; e.target.value = ''; addArquivos(fs); };
  $('#m-vid').onchange = e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    const ext = (f.type.split('/')[1] || 'mp4').replace('quicktime', 'mov');
    const nome = `${slug($('#m-nome').value || catItem($('#m-tipo').value)?.nome)}-${hoje()}.${ext}`;
    baixar(f, nome); $('#m-vref').value = `Downloads/${nome} → enviar para Drive › 2_FOTOS E VÍDEOS DE MATERIAIS`;
    toast('Vídeo salvo em Downloads. Envie para a pasta do Drive e toque em Salvar.', 6000);
  };

  const desenharCat = () => {
    const c = catItem($('#m-tipo').value), box = $('#m-cat');
    if (!c) { box.style.display = 'none'; return; }
    box.style.display = '';
    box.innerHTML = `<h3>💡 Ideias do catálogo</h3><p class="small muted">Sugestões gerais para estudar e conversar com a supervisora.</p>
      <p class="small"><b>Objetivos:</b> ${esc(c.obj.join(', '))}</p>
      <ul class="small">${c.ideias.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
      <p class="small"><b>Graduar:</b> ${esc(c.grad.join(' · '))}</p><p class="small"><b>Cuidados:</b> ${esc(c.cuid)}</p>
      <button class="btn sm ghost" id="m-usacat">Usar estas ideias na ficha</button>`;
    $('#m-usacat').onclick = () => {
      if (!$('#m-nome').value) $('#m-nome').value = c.nome;
      $$('[data-chips="mobj"] .chip').forEach(ch => { if (c.obj.includes(ch.dataset.v)) ch.classList.add('on'); });
      $$('[data-chips="mmod"] .chip').forEach(ch => { if (c.mod.includes(ch.dataset.v)) ch.classList.add('on'); });
      const an = $('#m-an'); const bloco = `Ideias (catálogo):\n- ${c.ideias.join('\n- ')}\nGraduar: ${c.grad.join('; ')}\nCuidados: ${c.cuid}`;
      if (!an.value.includes('Ideias (catálogo)')) an.value = (an.value ? an.value + '\n\n' : '') + bloco;
      toast('Ideias adicionadas. Revise e salve.');
    };
  };
  $('#m-tipo').onchange = desenharCat; desenharCat(); desenharFotos();

  const coletar = () => ({ tipo: $('#m-tipo').value, nome: $('#m-nome').value.trim(), modalidades: lerChips(v, 'mmod'), objetivos: lerChips(v, 'mobj'), descricao: $('#m-desc').value.trim(), analise: $('#m-an').value.trim(), video: $('#m-vref').value.trim() });
  const gravar = async () => {
    Object.assign(m, coletar());
    if (!m.nome) m.nome = catItem(m.tipo)?.nome || 'Material';
    try {
      for (const f of fotosNovas) await FotoDB.put(f.id, f.blob);
      for (const f of fotosRemovidas) await FotoDB.del(f);
    } catch { toast('Não consegui guardar a foto: memória cheia?'); return false; }
    m.fotos = m.fotos.filter(f => !fotosRemovidas.includes(f)).concat(fotosNovas.map(f => f.id));
    fotosNovas.length = 0; fotosRemovidas.length = 0;
    m.atualizado = Date.now();
    if (!S.materiais.includes(m)) S.materiais.push(m);
    salvar(); return true;
  };
  $('#m-ia').onclick = async () => {
    const tmp = { ...m, ...coletar() };
    if (!tmp.fotos.length && !fotosNovas.length) toast('Dica: tire uma foto antes, para o Claude ver o material.');
    if (!(await gravar())) return;
    if (novo) history.replaceState(null, '', '#material/' + m.id);
    pedirAnalise(m);
  };
  $('#m-salvar').onclick = async () => { if (await gravar()) { toast('Material salvo.'); ir('#materiais'); } };
  if ($('#m-del')) $('#m-del').onclick = async () => {
    if (!(await confirmar('Excluir este material e as fotos dele deste celular? Só um backup traz de volta.', 'Excluir', true))) return;
    for (const f of m.fotos) { try { await FotoDB.del(f); } catch {} }
    S.materiais = S.materiais.filter(x => x.id !== m.id); salvar(); ir('#materiais');
  };
};

rotas.catalogo = (v, filtro = '') => {
  const lista = filtro ? CATALOGO.filter(c => c.obj.includes(filtro)) : CATALOGO;
  v.innerHTML = `<div class="top"><a class="back" href="#materiais">‹</a><h1>Catálogo de ideias</h1></div>
  <p class="small muted">Materiais comuns em reabilitação e ideias de uso. Funciona sem internet. São sugestões gerais para estudar e discutir com a supervisora.</p>
  <label>Filtrar por objetivo</label><select id="cat-f"><option value="">Todos os objetivos</option>${OBJETIVOS.map(o => `<option ${o === filtro ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>
  <div style="margin-top:12px">${lista.map(c => `<div class="card"><details><summary>${esc(c.nome)}</summary>
    <p class="small muted">${esc(c.mod.join(', '))} · ${esc(c.obj.join(', '))}</p>
    <ul class="small">${c.ideias.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
    <p class="small"><b>Graduar:</b> ${esc(c.grad.join(' · '))}</p><p class="small"><b>Cuidados:</b> ${esc(c.cuid)}</p>
    <button class="btn sm ghost" data-novo="${c.id}">Criar ficha com este material</button></details></div>`).join('') || '<div class="card muted">Nada para esse objetivo.</div>'}</div>`;
  $('#cat-f').onchange = e => ir('#catalogo/' + encodeURIComponent(e.target.value));
  $$('[data-novo]', v).forEach(b => b.onclick = () => { sessionStorage.setItem('estagioto.novoTipo', b.dataset.novo); ir('#material/novo'); });
};
/* pré-seleciona o tipo quando a ficha nasce do catálogo */
const _rotaMaterial = rotas.material;
rotas.material = async (v, id) => {
  await _rotaMaterial(v, id);
  const t = sessionStorage.getItem('estagioto.novoTipo');
  if (id === 'novo' && t && $('#m-tipo')) { sessionStorage.removeItem('estagioto.novoTipo'); $('#m-tipo').value = t; $('#m-tipo').onchange(); $('#m-usacat') && $('#m-usacat').click(); }
};
