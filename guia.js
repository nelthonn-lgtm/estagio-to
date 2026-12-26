/* Guia do app Estágio TO: cada tela é o próprio app em modo demonstração (?demo=1),
   com dados de exemplo guardados à parte ('estagioto.demo'), sem tocar nos dados reais. */
{
  const hojeISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  const ent = (id, data, extra) => Object.assign({ id, data, inicio: '07:00', fim: '12:00', horas: 5, tipo: 'campo', modalidades: ['Intelectual'], atividades: ['Observação', 'Intervenção individual'], usuarios: ['ua'], validado: true, dataVisto: data, tarefa: 'Observação e auxílio em atendimento individual — intelectual', observei: 'Usuário A participou de treino de vestir com pistas visuais.', perfil: '', desempenho: '', cif: '', plano: '', intervencao: '', etica: 'Pedi autorização à família antes de observar.', curso: 'Desenvolvimento infantil; análise da atividade.', duvida: '', reflexao: '' }, extra || {});
  const DEMO_STATE = {
    v: 3,
    cfg: { nome: 'Seu nome aqui', matricula: '000000', supervisora: 'Supervisora (exemplo)', crefito: '00000-TO', local: 'CER III Caicó', cargaTotal: '120', inicio: '2027-02-01', fim: '2027-04-30', horario: '07:00 às 12:00', diasSemana: '2', horasDia: '5', fotoAviso: true },
    entradas: [
      ent('x1', '2027-02-01'),
      ent('x2', '2027-02-03', { modalidades: ['Física'], atividades: ['Grupo'], usuarios: ['ub'], tarefa: 'Grupo de AVD — modalidade física', validado: false }),
      ent('x3', '2027-02-04', { tipo: 'doc', inicio: '08:00', fim: '10:00', horas: 2, atividades: ['Registro / prontuário'], usuarios: [], tarefa: 'Passar o diário a limpo e fichar texto da CIF', validado: false }),
    ],
    usuarios: [
      { id: 'ua', codigo: 'Usuário A', faixa: '6 a 11 anos', modalidade: 'Intelectual', condicao: 'Atraso no desenvolvimento; dificuldade de autonomia no vestir.', perfil: 'Família quer que ele se vista sozinho para ir à escola.', objetivos: 'Vestir camiseta e bermuda sem ajuda em 8 semanas.', plano: 'Treino de AVD com pistas visuais; graduação por etapas; orientação à mãe.', evolucoes: [{ id: 'e1', data: '2027-02-01', texto: 'S: mãe relata que tenta sozinho em casa. O: vestiu camiseta com pista verbal. A: evolução na sequência. P: retirar uma pista na próxima sessão.', validado: true }] },
      { id: 'ub', codigo: 'Usuário B', faixa: '60 anos ou mais', modalidade: 'Física', condicao: 'Hemiparesia à direita após AVC.', perfil: '', objetivos: '', plano: '', evolucoes: [] },
    ],
    materiais: [
      { id: 'm1', tipo: 'pregadores', nome: 'Pregadores coloridos da sala 2', modalidades: ['Física', 'Intelectual'], objetivos: ['Preensão e pinça', 'Coordenação motora fina'], descricao: 'Caixa com 30 pregadores de 3 cores.', analise: 'Ideias (catálogo):\n- Prender na borda de uma caixa por cor ou número\n- Pendurar figuras num varal em sequência\nGraduar: pregador macio → duro\nCuidados: graduar a resistência.', video: '', fotos: ['demo-foto-1'], atualizado: 1 },
    ],
    semanas: {},
    notas: [{ id: 'n1', data: hojeISO(), hora: '09:40', texto: 'Usuário A abotoou 2 botões sozinho.', usuario: 'ua', usada: false }],
    pin: null,
  };
  try { localStorage.setItem('estagioto.demo', JSON.stringify(DEMO_STATE)); } catch {}

  /* foto ilustrativa do material de exemplo */
  const fotoDemo = () => new Promise(res => {
    const c = document.createElement('canvas'); c.width = 600; c.height = 450; const g = c.getContext('2d');
    g.fillStyle = '#fde68a'; g.fillRect(0, 0, 600, 450);
    [['#2563eb', 90], ['#dc2626', 230], ['#16a34a', 370]].forEach(([cor, x]) => { g.fillStyle = cor; g.beginPath(); g.roundRect(x, 110, 70, 230, 18); g.fill(); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(x + 30, 110, 10, 230); });
    c.toBlob(res, 'image/jpeg', 0.8);
  });
  const fotoPronta = new Promise(res => {
    try {
      const r = indexedDB.open('estagioto-fotos-demo', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('fotos');
      r.onsuccess = async () => { const b = await fotoDemo(); const t = r.result.transaction('fotos', 'readwrite'); t.objectStore('fotos').put(b, 'demo-foto-1'); t.oncomplete = () => { r.result.close(); res(); }; t.onerror = () => res(); };
      r.onerror = () => res();
    } catch { res(); }
  });

  /* o que cada tela mostra: rota, ações e marcações */
  const TELAS = {
    hero: { r: '#inicio', m: [['a[href="#entrada/nova"]', 'A'], ['#b-nota', 'B']] },
    instalar: { r: '#mais' },
    dados: { r: '#config', s: '#c-prev', m: [['#c-cargaTotal', '1'], ['#c-diasSemana', '2'], ['#c-prev .card', '3']] },
    inicio: { r: '#inicio', m: [['a[href="#entrada/nova"]', 'A'], ['#b-nota', 'B']] },
    nota: { r: '#inicio', a: d => { d.querySelector('#b-nota')?.click(); const t = d.querySelector('#n-t'); if (t) t.value = 'Usuário B fez a transferência cadeira-tablado com apoio mínimo.'; }, m: [['#n-u', '1'], ['#n-t', '2'], ['#n-s', '3']] },
    registro: { r: '#entrada/nova', m: [['#f-tipo', '1'], ['#f-ini', '2'], ['[data-chips="mod"]', '3'], ['[data-chips="usr"]', '4'], ['#f-tarefa', '5']] },
    campos: { r: '#entrada/x1', s: '#f-observei', m: [['#f-observei', '1'], ['#f-perfil', '2']] },
    sigilo: { r: '#entrada/nova', a: d => { const t = d.querySelector('#f-observei'); if (t) { t.value = 'Mãe Maria Souza disse que ele tenta em casa.'; t.dispatchEvent(new Event('input', { bubbles: true })); } }, s: '#f-av', m: [['#f-av .alert', '!']] },
    usuarios: { r: '#usuarios', m: [['#u-n', '+']] },
    caso: { r: '#usuario/ua', m: [['#c-perfil', '1'], ['#ev-n', '2']] },
    semana: { r: '#diario', m: [['a[href^="#semana/"]', '!']] },
    prazos: { r: '#prazos', m: [['[data-t]', '✓']] },
    materiais: { r: '#material/m1', m: [['label:has(#m-cam)', '1'], ['label:has(#m-gal)', '2'], ['#m-tipo', '3']] },
    analise: { r: '#material/m1', s: '#m-ia', m: [['#m-ia', '1'], ['#m-an', '2']] },
    video: { r: '#material/m1', s: 'label:has(#m-vid)', m: [['label:has(#m-vid)', '3'], ['#m-vref', '']] },
    frequencia: { r: '#frequencia', m: [['#fr-p', '1'], ['#fr-c', '2']] },
    relatorio: { r: '#relatorio/ua', m: [['#r-u', '1'], ['#r-c', '2']] },
    backup: { r: '#backup', m: [['#bk-s', '1'], ['#bk-g', '2']] },
  };

  const marcar = (d, w, lista) => {
    d.querySelectorAll('.__hl').forEach(e => e.remove());
    (lista || []).forEach(([sel, rot]) => {
      const el = d.querySelector(sel); if (!el) return;
      const r = el.getBoundingClientRect(), sx = w.scrollX, sy = w.scrollY;
      const box = d.createElement('div'); box.className = '__hl';
      Object.assign(box.style, { position: 'absolute', left: (r.left + sx - 4) + 'px', top: (r.top + sy - 4) + 'px', width: (r.width + 8) + 'px', height: (r.height + 8) + 'px', border: '3px solid #e11d48', borderRadius: '10px', zIndex: 9999, pointerEvents: 'none' });
      d.body.appendChild(box);
      if (rot) { const n = d.createElement('div'); n.className = '__hl'; n.textContent = rot; Object.assign(n.style, { position: 'absolute', left: (r.right + sx - 14) + 'px', top: (r.top + sy - 16) + 'px', background: '#e11d48', color: '#fff', font: '700 13px system-ui', borderRadius: '999px', padding: '2px 8px', zIndex: 10000, pointerEvents: 'none' }); d.body.appendChild(n); }
    });
  };
  const espera = ms => new Promise(r => setTimeout(r, ms));
  async function montar(div) {
    const t = TELAS[div.dataset.s]; if (!t || div.dataset.ok) return;
    div.dataset.ok = 1;
    div.innerHTML = '<div class="ld">Carregando tela do app…</div>';
    await fotoPronta;
    const f = document.createElement('iframe');
    f.title = 'Tela do app Estágio TO (exemplo)';
    f.setAttribute('tabindex', '-1');
    f.src = './?demo=1' + t.r;
    f.onload = async () => {
      div.querySelector('.ld')?.remove();
      const d = f.contentDocument, w = f.contentWindow; if (!d) return;
      await espera(700);
      try { if (t.a) { t.a(d); await espera(300); } } catch {}
      if (t.s) { const el = d.querySelector(t.s); if (el) w.scrollTo(0, el.getBoundingClientRect().top + w.scrollY - 160); await espera(150); }
      marcar(d, w, t.m);
    };
    div.appendChild(f);
  }
  const telas = [...document.querySelectorAll('.phone[data-s]')];
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); montar(e.target); } }), { rootMargin: '500px 0px' });
    telas.forEach(t => io.observe(t));
  } else telas.forEach(montar);
}
