/* Monta folhas A4 (imagens PNG) com as etiquetas dos produtos,
 * para mandar pelo WhatsApp e imprimir em outro lugar. */
(function () {
  const DPI = 150;
  const mm = v => Math.round(v * DPI / 25.4);
  const LARG = mm(210), ALT = mm(297);
  const MARGEM = mm(10), ESPACO = mm(4);
  const COLS = 3;
  const ETQ_L = Math.floor((LARG - 2 * MARGEM - (COLS - 1) * ESPACO) / COLS);
  const ETQ_A = mm(38);
  const TOPO = mm(10);
  const LINHAS = Math.floor((ALT - 2 * MARGEM - TOPO + ESPACO) / (ETQ_A + ESPACO));
  const POR_FOLHA = COLS * LINHAS;
  const FONTE = '"Nunito", "Trebuchet MS", system-ui, sans-serif';

  function desenharQR(ctx, texto, x, y, tam) {
    const qr = qrcode(0, 'M');
    qr.addData(texto);
    qr.make();
    const n = qr.getModuleCount() + 4; // margem branca de 2 módulos
    const celula = tam / n;
    ctx.fillStyle = '#fff';
    ctx.fillRect(x, y, tam, tam);
    ctx.fillStyle = '#000';
    for (let r = 0; r < n - 4; r++) {
      for (let c = 0; c < n - 4; c++) {
        if (qr.isDark(r, c)) {
          ctx.fillRect(Math.floor(x + (c + 2) * celula), Math.floor(y + (r + 2) * celula),
            Math.ceil(celula), Math.ceil(celula));
        }
      }
    }
  }

  function quebrar(ctx, texto, largura, maxLinhas) {
    const palavras = texto.split(/\s+/);
    const linhas = [];
    let atual = '';
    for (const p of palavras) {
      const teste = atual ? atual + ' ' + p : p;
      if (ctx.measureText(teste).width <= largura || !atual) atual = teste;
      else { linhas.push(atual); atual = p; }
    }
    if (atual) linhas.push(atual);
    if (linhas.length > maxLinhas) {
      linhas.length = maxLinhas;
      linhas[maxLinhas - 1] = linhas[maxLinhas - 1].replace(/.?$/, '…');
    }
    return linhas;
  }

  function desenharEtiqueta(ctx, p, x, y) {
    ctx.save();
    ctx.setLineDash([mm(1.5), mm(1.2)]);
    ctx.strokeStyle = '#9aa5ab';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, ETQ_L, ETQ_A);
    ctx.restore();

    const qrTam = mm(30);
    desenharQR(ctx, Dados.textoQRProduto(p), x + mm(1.5), y + (ETQ_A - qrTam) / 2, qrTam);

    const tx = x + mm(2.5) + qrTam;
    const tl = ETQ_L - (tx - x) - mm(2);
    let ty = y + mm(2.5);
    ctx.fillStyle = '#2d3436';
    ctx.textBaseline = 'top';

    ctx.font = `${mm(5.5)}px ${FONTE}`;
    ctx.fillText(p.emoji || '🛒', tx, ty);
    ty += mm(7);

    ctx.font = `800 ${mm(3.4)}px ${FONTE}`;
    for (const linha of quebrar(ctx, p.nome, tl, 3)) {
      ctx.fillText(linha, tx, ty);
      ty += mm(4);
    }

    ctx.font = `900 ${mm(4.8)}px ${FONTE}`;
    ctx.fillText(Dados.moeda(p.preco), tx, ty + mm(0.5), tl);
    ty += mm(6.2);

    if (p.validade) {
      ctx.font = `${mm(2.8)}px ${FONTE}`;
      ctx.fillStyle = '#636e72';
      ctx.fillText('Val. ' + Dados.formatarData(p.validade), tx, ty, tl);
    }
  }

  function paraBlob(canvas) {
    return new Promise(ok => canvas.toBlob(ok, 'image/png'));
  }

  /** Gera uma imagem PNG por folha A4. */
  async function gerar(produtos) {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const total = Math.max(1, Math.ceil(produtos.length / POR_FOLHA));
    const blobs = [];
    for (let f = 0; f < total; f++) {
      const canvas = document.createElement('canvas');
      canvas.width = LARG;
      canvas.height = ALT;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, LARG, ALT);
      ctx.fillStyle = '#2d3436';
      ctx.textBaseline = 'top';
      ctx.font = `800 ${mm(5)}px ${FONTE}`;
      const titulo = `${Dados.loja} · Etiquetas` + (total > 1 ? ` (${f + 1}/${total})` : '');
      ctx.fillText(titulo, MARGEM, MARGEM);

      produtos.slice(f * POR_FOLHA, (f + 1) * POR_FOLHA).forEach((p, i) => {
        const col = i % COLS, lin = Math.floor(i / COLS);
        desenharEtiqueta(ctx, p,
          MARGEM + col * (ETQ_L + ESPACO),
          MARGEM + TOPO + lin * (ETQ_A + ESPACO));
      });
      blobs.push(await paraBlob(canvas));
    }
    return blobs;
  }

  /** Abre o "compartilhar" do tablet (WhatsApp, e-mail...). Se não der, baixa as imagens. */
  async function compartilhar(produtos) {
    const blobs = await gerar(produtos);
    const data = new Date().toISOString().slice(0, 10);
    const arquivos = blobs.map((b, i) =>
      new File([b], `etiquetas-${data}${blobs.length > 1 ? '-' + (i + 1) : ''}.png`, { type: 'image/png' }));
    const dados = {
      files: arquivos,
      title: 'Etiquetas do Mercadinho',
      text: `Etiquetas do ${Dados.loja} para imprimir 🖨️`,
    };
    if (navigator.canShare && navigator.canShare({ files: arquivos })) {
      try {
        await navigator.share(dados);
        return 'compartilhado';
      } catch (e) {
        if (e.name === 'AbortError') return 'cancelado';
        console.warn('share', e);
      }
    }
    arquivos.forEach(arq => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(arq);
      a.download = arq.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    });
    return 'baixado';
  }

  window.Folha = { gerar, compartilhar, POR_FOLHA };
})();
