// Estágio TO — liberação de acesso por código (pedido pelo WhatsApp).
// O código é assinado pelo administrador (chave privada que fica só com ele)
// e conferido aqui com a chave pública. Nada é enviado a servidor.
(function () {
  const WHATS = '5584996355653';
  const CHAVE_PUB = {"kty":"EC","crv":"P-256","x":"FYLwvKTKd2GKf4nrxWig4kYfua2ISpwDJrUBgOw7Xzs","y":"QtnIRraW0BLZTs3AwNCV7A9MSxmjOkFwLOwK2QaIqcQ"};
  const K = 'estagioto.acesso';
  const ler = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch { return {}; } };
  const gravar = o => { try { localStorage.setItem(K, JSON.stringify(o)); } catch {} };
  const novoId = () => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint8Array(8)); return [...r].map(x => a[x % a.length]).join(''); };
  const b64u = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), c => c.charCodeAt(0)); };
  const hoje = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
  const fmt = v => `${String(v).slice(6, 8)}/${String(v).slice(4, 6)}/${String(v).slice(0, 4)}`;
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // código: ETO-AAAAMMDD-assinatura  (assina "estagioto|ID|AAAAMMDD")
  async function confere(id, codigo) {
    const m = /^ETO-(\d{8})-([A-Za-z0-9_-]{80,90})$/.exec(String(codigo || '').replace(/\s+/g, ''));
    if (!m || !id) return { ok: false, motivo: 'formato' };
    try {
      const k = await crypto.subtle.importKey('jwk', CHAVE_PUB, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      const ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, b64u(m[2]), new TextEncoder().encode(`estagioto|${id}|${m[1]}`));
      if (!ok) return { ok: false, motivo: 'invalido' };
      if (+m[1] < hoje()) return { ok: false, motivo: 'vencido', validade: +m[1] };
      return { ok: true, validade: +m[1] };
    } catch { return { ok: false, motivo: 'erro' }; }
  }

  async function ok() { const a = ler(); if (!a.codigo) return false; return (await confere(a.id, a.codigo)).ok; }

  async function mostrar(depois) {
    const a = ler(); if (!a.id) { a.id = novoId(); gravar(a); }
    let aviso = '';
    if (a.codigo) { const r = await confere(a.id, a.codigo); if (r.motivo === 'vencido') aviso = `Seu acesso venceu em ${fmt(r.validade)}. Peça a renovação pelo WhatsApp.`; }
    const el = document.createElement('div'); el.id = 'acesso';
    el.style.cssText = 'position:fixed;inset:0;z-index:9999;background:var(--bg,#f4f7f7);overflow:auto;padding:18px 16px 40px';
    el.innerHTML = `<div style="max-width:520px;margin:0 auto">
      <div style="text-align:center;margin:8px 0 14px"><img src="icon-192.png" alt="" width="64" height="64" style="border-radius:16px"><h2 style="margin:8px 0 2px">Estágio TO</h2><p class="muted" style="margin:0">Acesso mediante autorização</p></div>
      ${aviso ? `<div class="card warn"><b>${esc(aviso)}</b></div>` : ''}
      <div class="card"><h3>1. Pedir autorização</h3>
        <p class="small muted">Preencha e toque no botão: o WhatsApp abre com o pedido pronto para enviar ao responsável pelo app.</p>
        <label>Nome completo<input id="ac-n" autocomplete="name" value="${esc(a.nome)}"></label>
        <label>Telefone (com DDD)<input id="ac-t" type="tel" inputmode="tel" autocomplete="tel" value="${esc(a.tel)}"></label>
        <label>E-mail<input id="ac-e" type="email" autocomplete="email" value="${esc(a.email)}"></label>
        <label>Instituição e curso (opcional)<input id="ac-i" value="${esc(a.inst)}" placeholder="Ex.: UNIFAVENI – Terapia Ocupacional"></label>
        <details class="small" style="margin:10px 0"><summary><b>Aviso de privacidade (LGPD)</b></summary>
          <p>Coletamos <b>nome, telefone, e-mail e instituição</b> somente para controlar quem usa o app e para avisar sobre atualizações. Os dados vão pelo seu WhatsApp para o responsável pelo app e ficam com ele (na conversa e numa lista de autorizações); não são vendidos nem repassados. As anotações do estágio que você fizer no app ficam <b>só no seu celular</b>: o responsável não tem acesso a elas. Você pode pedir a correção ou a exclusão dos seus dados a qualquer momento pelo mesmo WhatsApp (Lei 13.709/2018, art. 18).</p></details>
        <label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" id="ac-c" style="width:auto;margin-top:4px"> <span class="small">Li o aviso e autorizo o uso desses dados para liberar meu acesso.</span></label>
        <button class="btn big" id="ac-w" style="margin-top:10px">📲 Pedir autorização pelo WhatsApp</button>
        <p class="small" id="ac-wm" style="margin-top:8px"></p>
        <p class="small muted" style="margin-top:8px">Código do pedido deste aparelho: <b>${a.id}</b></p>
      </div>
      <div class="card"><h3>2. Ativar com o código recebido</h3>
        <p class="small muted">Cole aqui o código que chegar pelo WhatsApp (começa com ETO-).</p>
        <textarea id="ac-k" rows="3" placeholder="ETO-..." style="font-family:monospace"></textarea>
        <button class="btn big" id="ac-a" style="margin-top:8px">Ativar o app</button>
        <p class="small" id="ac-m"></p>
      </div></div>`;
    document.body.appendChild(el);
    const $ = s => el.querySelector(s);
    const salvarCampos = () => { const o = ler(); o.nome = $('#ac-n').value.trim(); o.tel = $('#ac-t').value.trim(); o.email = $('#ac-e').value.trim(); o.inst = $('#ac-i').value.trim(); gravar(o); return o; };
    $('#ac-w').onclick = () => {
      const o = salvarCampos(), m = $('#ac-wm');
      if (o.nome.split(/\s+/).length < 2) return alertar('Escreva o nome completo (nome e sobrenome).');
      if (o.tel.replace(/\D/g, '').length < 10) return alertar('Escreva o telefone com DDD.');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o.email)) return alertar('Confira o e-mail.');
      if (!$('#ac-c').checked) return alertar('Marque a autorização do aviso de privacidade.');
      const txt = `Olá! Peço autorização para usar o app Estágio TO.\nNome: ${o.nome}\nTelefone: ${o.tel}\nE-mail: ${o.email}\nInstituição/curso: ${o.inst || '-'}\nCódigo do pedido: ${o.id}\nLi o aviso de privacidade e autorizo o uso destes dados para controle de acesso.`;
      const url = `https://wa.me/${WHATS}?text=${encodeURIComponent(txt)}`;
      m.style.color = '';
      m.innerHTML = `<b>Falta 1 passo:</b> no WhatsApp, toque em <b>Enviar ➤</b>. Se o WhatsApp não abriu, <a href="${url}" target="_blank" rel="noopener"><b>toque aqui</b></a> ou <a href="#" id="ac-cp"><b>copie o pedido</b></a> e mande para (84) 99635-5653.`;
      const cp = el.querySelector('#ac-cp'); if (cp) cp.onclick = e => { e.preventDefault(); (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => cp.textContent = 'pedido copiado ✓').catch(() => prompt('Copie o pedido:', txt)); };
      location.href = url;
      function alertar(t) { m.textContent = '⚠️ ' + t; m.style.color = 'var(--bad,#c0392b)'; m.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    };
    $('#ac-a').onclick = async () => {
      const o = salvarCampos(), c = $('#ac-k').value.replace(/\s+/g, ''), m = $('#ac-m');
      const r = await confere(o.id, c);
      if (r.ok) { o.codigo = c; o.validade = r.validade; o.ativadoEm = new Date().toISOString(); gravar(o); el.remove(); depois && depois(); return; }
      m.style.color = 'var(--bad,#c0392b)';
      m.textContent = c.toUpperCase() === o.id ? 'Esse é o código do PEDIDO. Cole o código de ATIVAÇÃO que você recebeu no WhatsApp (longo, começa com ETO-).' : r.motivo === 'vencido' ? `Este código venceu em ${fmt(r.validade)}.` : r.motivo === 'formato' ? 'O código deve começar com ETO- e vir inteiro.' : 'Código não confere com este aparelho. Ele vale só para o código do pedido ' + o.id + '.';
    };
  }

  window.Acesso = { ok, mostrar, info: () => { const a = ler(); return a.validade ? { nome: a.nome, validade: fmt(a.validade) } : null; } };
})();
