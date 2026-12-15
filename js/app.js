/* Mercadinho: telas e regras da brincadeira. */
(function () {
  const $ = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Desenhos dos produtos, separados por seção do mercado. O nome é sugerido ao tocar no desenho.
  const SECOES = [
    { nome: 'Frutas', icone: '🍎', itens: [
      ['🍎', 'Maçã'], ['🍏', 'Maçã verde'], ['🍐', 'Pera'], ['🍊', 'Laranja'], ['🍋', 'Limão'], ['🍌', 'Banana'],
      ['🍉', 'Melancia'], ['🍇', 'Uva'], ['🍓', 'Morango'], ['🫐', 'Mirtilo'], ['🍈', 'Melão'], ['🍒', 'Cereja'],
      ['🍑', 'Pêssego'], ['🥭', 'Manga'], ['🍍', 'Abacaxi'], ['🥥', 'Coco'], ['🥝', 'Kiwi'], ['🥑', 'Abacate']] },
    { nome: 'Verduras e legumes', icone: '🥕', itens: [
      ['🥕', 'Cenoura'], ['🍅', 'Tomate'], ['🥦', 'Brócolis'], ['🥬', 'Alface'], ['🥒', 'Pepino'], ['🌶️', 'Pimenta'],
      ['🫑', 'Pimentão'], ['🌽', 'Milho'], ['🧅', 'Cebola'], ['🧄', 'Alho'], ['🥔', 'Batata'], ['🍠', 'Batata-doce'],
      ['🍆', 'Berinjela'], ['🍄', 'Cogumelo'], ['🫛', 'Ervilha'], ['🫘', 'Feijão']] },
    { nome: 'Açougue e peixaria', icone: '🥩', itens: [
      ['🥩', 'Carne'], ['🍗', 'Frango'], ['🍖', 'Costela'], ['🥓', 'Bacon'], ['🌭', 'Salsicha'], ['🐟', 'Peixe'],
      ['🍤', 'Camarão'], ['🦀', 'Caranguejo'], ['🦑', 'Lula'], ['🐙', 'Polvo']] },
    { nome: 'Frios e laticínios', icone: '🧀', itens: [
      ['🥛', 'Leite'], ['🧀', 'Queijo'], ['🧈', 'Manteiga'], ['🥚', 'Ovos'], ['🍳', 'Ovo frito'], ['🥪', 'Presunto']] },
    { nome: 'Sorvetes e doces', icone: '🍦', itens: [
      ['🍦', 'Sorvete de casquinha'], ['🍨', 'Sorvete de pote'], ['🍧', 'Raspadinha'], ['🍫', 'Chocolate'],
      ['🍬', 'Bala'], ['🍭', 'Pirulito'], ['🍮', 'Pudim'], ['🍯', 'Mel'], ['🍿', 'Pipoca'], ['🧁', 'Cupcake'],
      ['🍰', 'Bolo'], ['🎂', 'Bolo de aniversário'], ['🍩', 'Rosquinha'], ['🍪', 'Biscoito']] },
    { nome: 'Padaria', icone: '🍞', itens: [
      ['🍞', 'Pão de forma'], ['🥖', 'Pão francês'], ['🥐', 'Croissant'], ['🥯', 'Rosca'], ['🧇', 'Waffle'],
      ['🥞', 'Panqueca'], ['🥧', 'Torta'], ['🫓', 'Pão sírio']] },
    { nome: 'Mercearia', icone: '🥫', itens: [
      ['🍚', 'Arroz'], ['🍝', 'Macarrão'], ['🥫', 'Molho de tomate'], ['🫙', 'Pote de conserva'], ['🧂', 'Sal'],
      ['🥣', 'Cereal'], ['🌾', 'Farinha'], ['🫒', 'Azeitona'], ['🥜', 'Amendoim'], ['🌰', 'Castanha'], ['🍜', 'Miojo'], ['☕', 'Café']] },
    { nome: 'Bebidas', icone: '🧃', itens: [
      ['🧃', 'Suco de caixinha'], ['🥤', 'Refrigerante'], ['🧋', 'Chá gelado'], ['🍵', 'Chá'], ['🧉', 'Chimarrão'],
      ['💧', 'Água'], ['🥥', 'Água de coco'], ['🍹', 'Suco natural']] },
    { nome: 'Lanches e congelados', icone: '🍕', itens: [
      ['🍕', 'Pizza'], ['🍔', 'Hambúrguer'], ['🍟', 'Batata frita'], ['🌮', 'Taco'], ['🌯', 'Wrap'], ['🥗', 'Salada'],
      ['🍱', 'Marmita'], ['🍣', 'Sushi'], ['🥟', 'Pastel'], ['🧊', 'Gelo'], ['🍲', 'Sopa']] },
    { nome: 'Limpeza e higiene', icone: '🧼', itens: [
      ['🧼', 'Sabonete'], ['🧽', 'Esponja'], ['🧴', 'Xampu'], ['🧻', 'Papel higiênico'], ['🪥', 'Escova de dente'],
      ['🫧', 'Detergente'], ['🧹', 'Vassoura'], ['🪣', 'Balde'], ['🧺', 'Sabão em pó'], ['🧤', 'Luva de limpeza'],
      ['🗑️', 'Saco de lixo'], ['🧷', 'Fralda'], ['🪒', 'Barbeador'], ['🦷', 'Pasta de dente']] },
    { nome: 'Outros', icone: '🧸', itens: [
      ['🧸', 'Ursinho'], ['🎈', 'Balão'], ['⚽', 'Bola'], ['🖍️', 'Giz de cera'], ['📒', 'Caderno'], ['✏️', 'Lápis'],
      ['🦴', 'Ração de cachorro'], ['🐟', 'Ração de peixe'], ['💐', 'Flores'], ['🔋', 'Pilha'], ['🕯️', 'Vela'], ['🛒', 'Outro produto']] },
  ];
  const EMOJIS = SECOES.flatMap(s => s.itens.map(i => i[0]));

  /* ---------- Sons e voz ---------- */
  let audio;
  function bip(freq = 880, dur = 0.12, tipo = 'sine') {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.type = tipo;
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.25, audio.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
      o.connect(g).connect(audio.destination);
      o.start();
      o.stop(audio.currentTime + dur);
    } catch (e) { /* sem som, tudo bem */ }
  }
  const somOk = () => bip(1046, 0.12);
  const somErro = () => { bip(220, 0.2, 'square'); };
  const somFesta = () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => bip(f, 0.15), i * 110));

  function falar(texto) {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = 'pt-BR';
    u.rate = 1;
    speechSynthesis.speak(u);
  }

  let tempoAviso;
  function avisar(texto, tipo = '') {
    const a = $('#aviso');
    a.textContent = texto;
    a.className = 'aviso mostrar ' + tipo;
    clearTimeout(tempoAviso);
    tempoAviso = setTimeout(() => { a.className = 'aviso'; }, 2200);
  }

  /* ---------- Navegação ---------- */
  const leitores = {};
  function irPara(nome) {
    $$('.tela').forEach(t => t.classList.toggle('ativa', t.id === 'tela-' + nome));
    Object.entries(leitores).forEach(([tela, l]) => { if (tela !== nome) l.desligar(); });
    if (nome !== 'pagar') Pagamento.Nfc.parar();
    if (nome !== 'nfc') pararGravacao();
    if (nome === 'produtos') desenharProdutos();
    if (nome === 'vender') { desenharCarrinho(); leitores.vender.ligar(); }
    if (nome === 'pagar') { leitores.pagar.esquecerUltimo(); leitores.pagar.ligar(); }
    if (nome === 'imprimir') desenharImpressao();
    if (nome === 'caixa') desenharCaixa();
    if (nome === 'nfc') prepararTelaNfc();
    if (nome === 'inicio') $('#nome-loja').textContent = Dados.loja;
    window.scrollTo(0, 0);
  }
  $$('[data-ir]').forEach(b => b.addEventListener('click', () => irPara(b.dataset.ir)));

  /* ---------- Produtos ---------- */
  function cartaoProduto(p) {
    const venc = Dados.vencido(p);
    return `
      <span class="emoji-produto">${esc(p.emoji || '🛒')}</span>
      <span class="nome">${esc(p.nome)}</span>
      <span class="preco">${Dados.moeda(p.preco)}</span>
      ${p.validade ? `<span class="validade ${venc ? 'vencido' : ''}">${venc ? '⚠️ Vencido' : 'Val.'} ${Dados.formatarData(p.validade)}</span>` : ''}`;
  }

  function desenharProdutos() {
    const lista = Dados.produtos();
    $('#lista-produtos').innerHTML = lista.map(p =>
      `<button class="produto" data-id="${p.id}">${cartaoProduto(p)}</button>`).join('');
    $('#sem-produtos').hidden = lista.length > 0;
    $$('#lista-produtos .produto').forEach(b => b.addEventListener('click', () => abrirFormulario(b.dataset.id)));
  }

  const dlgProduto = $('#dlg-produto');
  let editando = null;
  let emojiEscolhido = EMOJIS[0];

  let secaoAberta = 0;
  let nomeSugerido = '';

  function desenharEmojis() {
    $('#secoes').innerHTML = SECOES.map((s, i) =>
      `<button type="button" class="secao ${i === secaoAberta ? 'sel' : ''}" data-secao="${i}" title="${s.nome}">${s.icone}<small>${s.nome}</small></button>`).join('');
    $$('#secoes .secao').forEach(b => b.addEventListener('click', () => {
      secaoAberta = Number(b.dataset.secao);
      desenharEmojis();
    }));
    $('#emojis').innerHTML = SECOES[secaoAberta].itens.map(([e, nome]) =>
      `<button type="button" class="emoji-op ${e === emojiEscolhido ? 'sel' : ''}" data-e="${e}" data-nome="${esc(nome)}" title="${esc(nome)}">${e}</button>`).join('');
    $$('#emojis .emoji-op').forEach(b => b.addEventListener('click', () => {
      emojiEscolhido = b.dataset.e;
      // Sugere o nome, sem apagar o que a criança já escreveu.
      const campo = $('#campo-nome');
      if (!campo.value.trim() || campo.value === nomeSugerido) {
        campo.value = nomeSugerido = b.dataset.nome;
      }
      desenharEmojis();
    }));
  }

  function secaoDoEmoji(e) {
    const i = SECOES.findIndex(s => s.itens.some(it => it[0] === e));
    return i >= 0 ? i : 0;
  }

  function abrirFormulario(id) {
    editando = id ? Dados.produto(id) : null;
    $('#titulo-form').textContent = editando ? 'Mudar produto' : 'Novo produto';
    $('#campo-nome').value = editando ? editando.nome : '';
    $('#campo-preco').value = editando ? String(editando.preco.toFixed(2)).replace('.', ',') : '';
    $('#campo-validade').value = editando ? (editando.validade || '') : '';
    emojiEscolhido = editando ? (editando.emoji || EMOJIS[0]) : '';
    secaoAberta = editando ? secaoDoEmoji(emojiEscolhido) : 0;
    nomeSugerido = '';
    $('#btn-apagar').hidden = !editando;
    desenharEmojis();
    dlgProduto.showModal();
  }

  $('#btn-novo-produto').addEventListener('click', () => abrirFormulario(null));
  $('#btn-cancelar').addEventListener('click', () => dlgProduto.close());
  $('#btn-apagar').addEventListener('click', () => {
    if (!editando) return;
    if (!confirm(`Apagar "${editando.nome}"?`)) return;
    Dados.apagarProduto(editando.id);
    dlgProduto.close();
    desenharProdutos();
    avisar('Produto apagado 🗑️');
  });

  $('#form-produto').addEventListener('submit', ev => {
    ev.preventDefault();
    const nome = $('#campo-nome').value.trim();
    const preco = Dados.lerPreco($('#campo-preco').value);
    if (!nome) { avisar('Escreva o nome do produto ✏️', 'ruim'); return; }
    if (!Number.isFinite(preco)) { avisar('O preço precisa ser um número, ex.: 2,50', 'ruim'); return; }
    const p = Object.assign({}, editando || {}, {
      nome, preco, validade: $('#campo-validade').value || '', emoji: emojiEscolhido || '🛒',
    });
    Dados.salvarProduto(p);
    dlgProduto.close();
    desenharProdutos();
    somOk();
    avisar(editando ? 'Produto alterado ✅' : 'Produto cadastrado ✅', 'bom');
  });

  /* ---------- Venda ---------- */
  let carrinho = []; // { id, nome, emoji, preco, qtd }

  function totalCarrinho() {
    return Math.round(carrinho.reduce((s, i) => s + i.preco * i.qtd, 0) * 100) / 100;
  }

  function adicionarAoCarrinho(p) {
    const item = carrinho.find(i => i.id === p.id);
    if (item) item.qtd++;
    else carrinho.push({ id: p.id, nome: p.nome, emoji: p.emoji, preco: p.preco, qtd: 1 });
    desenharCarrinho(p.id);
    if (Dados.vencido(p)) {
      somErro();
      avisar(`⚠️ ${p.nome} está vencido!`, 'ruim');
    } else {
      somOk();
      avisar(`${p.emoji || '🛒'} ${p.nome} — ${Dados.moeda(p.preco)}`, 'bom');
    }
  }

  function desenharCarrinho(destacar) {
    $('#carrinho').innerHTML = carrinho.map(i => `
      <li class="item ${i.id === destacar ? 'novo' : ''}">
        <span class="emoji-produto">${esc(i.emoji || '🛒')}</span>
        <span class="nome">${esc(i.nome)}<small>${Dados.moeda(i.preco)} cada</small></span>
        <span class="qtd">
          <button class="mini" data-menos="${i.id}" aria-label="Menos">➖</button>
          <b>${i.qtd}</b>
          <button class="mini" data-mais="${i.id}" aria-label="Mais">➕</button>
        </span>
        <span class="subtotal">${Dados.moeda(i.preco * i.qtd)}</span>
      </li>`).join('');
    $('#carrinho-vazio').hidden = carrinho.length > 0;
    $('#total-venda').textContent = Dados.moeda(totalCarrinho());
    $('#btn-finalizar').disabled = carrinho.length === 0;
    $$('[data-mais]').forEach(b => b.addEventListener('click', () => {
      carrinho.find(i => i.id === b.dataset.mais).qtd++;
      desenharCarrinho();
    }));
    $$('[data-menos]').forEach(b => b.addEventListener('click', () => {
      const item = carrinho.find(i => i.id === b.dataset.menos);
      item.qtd--;
      if (item.qtd <= 0) carrinho = carrinho.filter(i => i !== item);
      desenharCarrinho();
    }));
    const novo = $('#carrinho .item.novo');
    if (novo) novo.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function aoLerNaVenda(texto) {
    if (texto.startsWith(Dados.PREFIXO_PRODUTO)) {
      const p = Dados.produto(texto.slice(Dados.PREFIXO_PRODUTO.length));
      if (p) adicionarAoCarrinho(p);
      else { somErro(); avisar('Esse produto não está cadastrado 🤔', 'ruim'); }
    } else if (Pagamento.reconhecer(texto)) {
      if (carrinho.length) { avisar('Primeiro toque em Finalizar venda 💳'); }
      else { somErro(); avisar('O carrinho está vazio 🧺', 'ruim'); }
    } else {
      somErro();
      avisar('Esse QR code não é do mercadinho 🤔', 'ruim');
    }
  }

  $('#btn-limpar-carrinho').addEventListener('click', () => {
    if (carrinho.length && !confirm('Tirar tudo do carrinho?')) return;
    carrinho = [];
    leitores.vender.esquecerUltimo();
    desenharCarrinho();
  });

  const dlgEscolher = $('#dlg-escolher');
  $('#btn-escolher-produto').addEventListener('click', () => {
    const lista = Dados.produtos();
    $('#grade-escolher').innerHTML = lista.length
      ? lista.map(p => `<button class="produto" data-id="${p.id}">${cartaoProduto(p)}</button>`).join('')
      : '<p class="vazio">Cadastre produtos primeiro 🍎</p>';
    $$('#grade-escolher .produto').forEach(b => b.addEventListener('click', () => {
      adicionarAoCarrinho(Dados.produto(b.dataset.id));
      dlgEscolher.close();
    }));
    dlgEscolher.showModal();
  });
  $('#btn-fechar-escolher').addEventListener('click', () => dlgEscolher.close());

  $('#btn-finalizar').addEventListener('click', () => {
    if (!carrinho.length) return;
    $('#valor-pagar').textContent = Dados.moeda(totalCarrinho());
    irPara('pagar');
    ouvirNfcNoPagamento(); // precisa começar aqui, no toque do botão
  });

  function ouvirNfcNoPagamento() {
    const status = $('#nfc-pagar');
    status.hidden = !Pagamento.Nfc.disponivel;
    if (!Pagamento.Nfc.disponivel) return;
    Pagamento.Nfc.ouvir(aoLerNoPagamento, msg => { avisar(msg, 'ruim'); status.hidden = true; });
  }

  /* ---------- Pagamento ---------- */
  let pagando = false;
  function pagar(forma) {
    if (pagando || !carrinho.length) return;
    pagando = true;
    leitores.pagar.desligar();
    Pagamento.Nfc.parar();
    const total = totalCarrinho();
    const info = Pagamento.FORMAS[forma];
    Dados.registrarVenda({ itens: carrinho, total, forma });
    $('#texto-aprovado').innerHTML =
      `<span class="forma-aprovada" style="background:${info.cor}">${info.emoji} ${info.nome}</span><br>${Dados.moeda(total)}`;
    somFesta();
    falar(`${info.frase} ${Dados.moeda(total).replace('R$', '')} reais. Obrigado pela compra!`);
    $('#dlg-aprovado').showModal();
  }

  function aoLerNoPagamento(texto) {
    const forma = Pagamento.reconhecer(texto);
    if (forma) pagar(forma);
    else if (texto.startsWith(Dados.PREFIXO_PRODUTO)) { somErro(); avisar('Isso é um produto. Mostre o cartão de pagamento 💳', 'ruim'); }
    else { somErro(); avisar('Cartão não reconhecido 🤔', 'ruim'); }
  }

  $$('[data-pagar]').forEach(b => b.addEventListener('click', () => pagar(b.dataset.pagar)));
  $('#btn-voltar-pagar').addEventListener('click', () => irPara('vender'));
  $('#btn-nova-venda').addEventListener('click', () => {
    $('#dlg-aprovado').close();
  });
  $('#dlg-aprovado').addEventListener('close', () => {
    carrinho = [];
    pagando = false;
    leitores.vender.esquecerUltimo();
    irPara('vender');
  });

  /* ---------- Cartões NFC ---------- */
  let gravacao = null; // AbortController da gravação em andamento

  function pararGravacao() {
    if (gravacao) gravacao.abort();
    gravacao = null;
    $('#nfc-esperando').hidden = true;
    $('#nfc-gravar').hidden = !Pagamento.Nfc.disponivel;
  }

  function prepararTelaNfc() {
    const ok = Pagamento.Nfc.disponivel;
    $('#nfc-sem-suporte').hidden = ok;
    $('#nfc-sem-suporte').textContent = ok ? '' : Pagamento.Nfc.motivo();
    $('#nfc-gravar').hidden = !ok;
    $('#nfc-testar').hidden = !ok;
    $('#nfc-esperando').hidden = true;
    $('#nfc-resultado').textContent = '';
  }

  $$('[data-gravar]').forEach(b => b.addEventListener('click', async () => {
    const forma = b.dataset.gravar;
    const info = Pagamento.FORMAS[forma];
    Pagamento.Nfc.parar();
    pararGravacao();
    gravacao = new AbortController();
    const minha = gravacao;
    $('#nfc-qual').textContent = info.nome;
    $('#nfc-gravar').hidden = true;
    $('#nfc-esperando').hidden = false;
    try {
      await Pagamento.Nfc.gravar(forma, minha.signal);
      somFesta();
      falar(`Cartão ${info.nome} pronto!`);
      avisar(`${info.emoji} Cartão ${info.nome} gravado!`, 'bom');
    } catch (e) {
      if (e.name !== 'AbortError') { somErro(); avisar(Pagamento.Nfc.motivo(e), 'ruim'); }
    }
    if (gravacao === minha) pararGravacao();
  }));
  $('#btn-nfc-cancelar').addEventListener('click', pararGravacao);

  $('#btn-nfc-testar').addEventListener('click', () => {
    pararGravacao();
    const r = $('#nfc-resultado');
    r.textContent = '📶 Encoste o cartão atrás do tablet…';
    Pagamento.Nfc.ouvir(texto => {
      const forma = Pagamento.reconhecer(texto);
      if (forma) {
        const info = Pagamento.FORMAS[forma];
        somOk();
        r.textContent = `✅ Esse é o cartão ${info.emoji} ${info.nome}!`;
      } else {
        somErro();
        r.textContent = '🤔 Esse cartão ainda não é do mercadinho. Grave ele acima.';
      }
      Pagamento.Nfc.parar();
    }, msg => { r.textContent = msg; });
  });

  /* ---------- Impressão ---------- */
  const foraDaFolha = new Set(); // etiquetas que a criança tirou da folha
  function svgQR(texto) {
    const qr = qrcode(0, 'M');
    qr.addData(texto);
    qr.make();
    return qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  }

  let abaImpressao = 'produtos';

  function desenharImpressao() {
    $$('.aba').forEach(b => b.classList.toggle('sel', b.dataset.aba === abaImpressao));
    $('#aba-produtos').hidden = abaImpressao !== 'produtos';
    $('#aba-cartoes').hidden = abaImpressao !== 'cartoes';
    $('#btn-imprimir').textContent = abaImpressao === 'produtos' ? '🖨️ Imprimir etiquetas' : '🖨️ Imprimir cartões';
    if (abaImpressao === 'produtos') desenharEtiquetas(); else desenharCartoes();
  }

  function desenharEtiquetas() {
    const lista = Dados.produtos();
    $('#area-etiquetas').innerHTML = lista.length
      ? '<div class="etiquetas">' + lista.map(p => `
        <div class="etiqueta ${foraDaFolha.has(p.id) ? 'fora' : ''}" data-id="${p.id}">
          <span class="marca">${foraDaFolha.has(p.id) ? '⬜' : '✅'}</span>
          <div class="qr">${svgQR(Dados.textoQRProduto(p))}</div>
          <div class="info">
            <div class="nome">${esc(p.emoji || '')} ${esc(p.nome)}</div>
            <div class="preco">${Dados.moeda(p.preco)}</div>
            ${p.validade ? `<div class="validade">Validade: ${Dados.formatarData(p.validade)}</div>` : ''}
          </div>
        </div>`).join('') + '</div>'
      : '<p class="vazio">Nenhum produto cadastrado ainda.</p>';
    $$('#area-etiquetas .etiqueta').forEach(e => e.addEventListener('click', () => {
      const id = e.dataset.id;
      if (foraDaFolha.has(id)) foraDaFolha.delete(id); else foraDaFolha.add(id);
      e.classList.toggle('fora', foraDaFolha.has(id));
      e.querySelector('.marca').textContent = foraDaFolha.has(id) ? '⬜' : '✅';
      atualizarContador();
    }));
    atualizarContador();
  }

  function atualizarContador() {
    const total = Dados.produtos().length;
    const n = etiquetasEscolhidas().length;
    $('#contador-etiquetas').textContent = total ? `${n} de ${total} escolhida${n === 1 ? '' : 's'}` : '';
    $('#btn-whatsapp').disabled = n === 0;
    $('#btn-whatsapp').textContent = n === 1 ? '📲 Enviar PDF com 1 etiqueta pelo WhatsApp' : `📲 Enviar PDF com ${n} etiquetas pelo WhatsApp`;
    $('#btn-imprimir').disabled = abaImpressao === 'produtos' && n === 0;
  }

  function desenharCartoes() {
    $('#btn-imprimir').disabled = false;
    $('#area-cartoes').innerHTML = '<div class="cartoes">' +
      Object.entries(Pagamento.FORMAS).map(([cod, f]) => `
        <div class="cartao" style="--cor:${f.cor}">
          <div class="cartao-topo"><span>${esc(Dados.loja)}</span><span class="chip"></span></div>
          <div class="cartao-meio">
            <div class="qr">${svgQR(Dados.textoQRPagamento(cod))}</div>
            <div class="cartao-nome">${f.emoji}<br>${f.nome}</div>
          </div>
        </div>`).join('') + '</div>';
  }

  function etiquetasEscolhidas() {
    return Dados.produtos().filter(p => !foraDaFolha.has(p.id));
  }

  $$('.aba').forEach(b => b.addEventListener('click', () => { abaImpressao = b.dataset.aba; desenharImpressao(); }));
  $('#btn-todas').addEventListener('click', () => { foraDaFolha.clear(); desenharEtiquetas(); });
  $('#btn-nenhuma').addEventListener('click', () => { Dados.produtos().forEach(p => foraDaFolha.add(p.id)); desenharEtiquetas(); });

  async function enviarPdf(botao, produtos, cartoes) {
    if (!produtos.length && !cartoes) { avisar('Escolha pelo menos uma etiqueta', 'ruim'); return; }
    const texto = botao.textContent;
    botao.disabled = true;
    botao.textContent = '⏳ Montando o PDF…';
    try {
      const r = await Folha.compartilhar(produtos, { cartoes });
      if (r === 'baixado') avisar('PDF salvo no tablet 📥', 'bom');
    } catch (e) {
      console.error(e);
      avisar('Não consegui montar o PDF 😕', 'ruim');
    }
    botao.textContent = texto;
    botao.disabled = false;
  }

  $('#btn-whatsapp').addEventListener('click', () =>
    enviarPdf($('#btn-whatsapp'), etiquetasEscolhidas(), $('#pdf-com-cartoes').checked));
  $('#btn-whatsapp-cartoes').addEventListener('click', () =>
    enviarPdf($('#btn-whatsapp-cartoes'), [], true));
  $('#btn-imprimir').addEventListener('click', () => window.print());

  /* ---------- Caixa ---------- */
  function desenharCaixa() {
    const vendas = Dados.vendas();
    const total = vendas.reduce((s, v) => s + v.total, 0);
    const porForma = {};
    vendas.forEach(v => { porForma[v.forma] = (porForma[v.forma] || 0) + v.total; });
    $('#resumo-caixa').innerHTML = `
      <div class="bloco grande"><span>Total vendido</span><b>${Dados.moeda(total)}</b><small>${vendas.length} venda(s)</small></div>
      ${Object.entries(Pagamento.FORMAS).map(([c, f]) => `
        <div class="bloco" style="--cor:${f.cor}"><span>${f.emoji} ${f.nome}</span><b>${Dados.moeda(porForma[c] || 0)}</b></div>`).join('')}`;
    $('#lista-vendas').innerHTML = vendas.map(v => {
      const f = Pagamento.FORMAS[v.forma] || { emoji: '', nome: v.forma };
      const quando = new Date(v.data).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
      const itens = v.itens.map(i => `${i.qtd}× ${esc(i.emoji || '')} ${esc(i.nome)}`).join(', ');
      return `<li><span class="quando">${quando}</span><span class="itens">${itens}</span>
        <span class="forma-venda">${f.emoji} ${f.nome}</span><b>${Dados.moeda(v.total)}</b></li>`;
    }).join('') || '<li class="vazio">Nenhuma venda ainda.</li>';
    $('#campo-loja').value = Dados.loja;
  }

  $('#campo-loja').addEventListener('change', e => { Dados.loja = e.target.value.trim(); avisar('Nome da loja salvo ✅'); });
  $('#btn-zerar-caixa').addEventListener('click', () => {
    if (!confirm('Apagar todas as vendas do caixa?')) return;
    Dados.zerarVendas();
    desenharCaixa();
  });
  $('#btn-backup').addEventListener('click', () => {
    const blob = new Blob([Dados.exportar()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `mercadinho-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $('#arquivo-backup').addEventListener('change', async e => {
    const arq = e.target.files[0];
    if (!arq) return;
    try {
      Dados.importar(await arq.text());
      avisar('Dados restaurados ✅', 'bom');
      desenharCaixa();
    } catch (err) {
      avisar('Não consegui ler esse arquivo 😕', 'ruim');
    }
    e.target.value = '';
  });

  /* ---------- Início ---------- */
  leitores.vender = new Leitor($('#leitor-venda'), aoLerNaVenda);
  leitores.pagar = new Leitor($('#leitor-pagar'), aoLerNoPagamento);
  $('#nome-loja').textContent = Dados.loja;

  // Desliga a câmera quando o app vai para o fundo (economiza bateria).
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) Object.values(leitores).forEach(l => l.desligar());
    else if ($('#tela-vender').classList.contains('ativa')) leitores.vender.ligar();
    else if ($('#tela-pagar').classList.contains('ativa')) leitores.pagar.ligar();
  });

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(e => console.warn('SW', e));
  }
})();
