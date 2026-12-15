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

  function novaFolha(titulo) {
    const canvas = document.createElement('canvas');
    canvas.width = LARG;
    canvas.height = ALT;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, LARG, ALT);
    ctx.fillStyle = '#2d3436';
    ctx.textBaseline = 'top';
    ctx.font = `800 ${mm(5)}px ${FONTE}`;
    ctx.fillText(titulo, MARGEM, MARGEM);
    return { canvas, ctx };
  }

  /* ---- Cartões de pagamento, no tamanho de um cartão de banco ---- */
  const CARTAO_L = mm(85.6), CARTAO_A = mm(54);

  function caminhoArredondado(ctx, x, y, l, a, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + l, y, x + l, y + a, r);
    ctx.arcTo(x + l, y + a, x, y + a, r);
    ctx.arcTo(x, y + a, x, y, r);
    ctx.arcTo(x, y, x + l, y, r);
    ctx.closePath();
  }

  function desenharCartao(ctx, forma, x, y) {
    const f = Pagamento.FORMAS[forma];
    // linha de recorte
    ctx.save();
    ctx.setLineDash([mm(1.5), mm(1.2)]);
    ctx.strokeStyle = '#b2bec3';
    ctx.lineWidth = 2;
    caminhoArredondado(ctx, x - mm(1), y - mm(1), CARTAO_L + mm(2), CARTAO_A + mm(2), mm(5));
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = f.cor;
    caminhoArredondado(ctx, x, y, CARTAO_L, CARTAO_A, mm(4));
    ctx.fill();

    ctx.fillStyle = '#fff';
    ctx.textBaseline = 'top';
    ctx.font = `800 ${mm(3.6)}px ${FONTE}`;
    ctx.fillText(Dados.loja, x + mm(4), y + mm(4));

    const chip = ctx.createLinearGradient(0, 0, mm(10), mm(7));
    chip.addColorStop(0, '#ffeaa7');
    chip.addColorStop(1, '#e1b12c');
    ctx.fillStyle = chip;
    ctx.save();
    ctx.translate(x + CARTAO_L - mm(14), y + mm(3.5));
    caminhoArredondado(ctx, 0, 0, mm(10), mm(7), mm(1.5));
    ctx.fill();
    ctx.restore();

    const qrTam = mm(36);
    const qx = x + mm(4), qy = y + CARTAO_A - qrTam - mm(4);
    ctx.fillStyle = '#fff';
    caminhoArredondado(ctx, qx - mm(1), qy - mm(1), qrTam + mm(2), qrTam + mm(2), mm(2));
    ctx.fill();
    desenharQR(ctx, Dados.textoQRPagamento(forma), qx, qy, qrTam);

    const cx = qx + qrTam + (x + CARTAO_L - qx - qrTam) / 2;
    ctx.textAlign = 'center';
    ctx.font = `${mm(10)}px ${FONTE}`;
    ctx.fillText(f.emoji, cx, y + mm(17));
    ctx.fillStyle = '#fff';
    ctx.font = `900 ${mm(7)}px ${FONTE}`;
    ctx.fillText(f.nome, cx, y + mm(30), x + CARTAO_L - qx - qrTam - mm(4));
    ctx.textAlign = 'left';
  }

  function folhaCartoes() {
    const { canvas, ctx } = novaFolha(`${Dados.loja} · Cartões de pagamento`);
    const formas = Object.keys(Pagamento.FORMAS);
    const gapX = mm(8), gapY = mm(8);
    const x0 = (LARG - 2 * CARTAO_L - gapX) / 2;
    // 2 de cada: Pix, Crédito, Débito
    [...formas, ...formas].forEach((forma, i) => {
      const col = i % 2, lin = Math.floor(i / 2);
      desenharCartao(ctx, forma, x0 + col * (CARTAO_L + gapX), MARGEM + TOPO + mm(4) + lin * (CARTAO_A + gapY));
    });
    return canvas;
  }

  /** Desenha as folhas A4: etiquetas escolhidas e, se pedido, uma folha de cartões. */
  async function folhas(produtos, { cartoes = false } = {}) {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const lista = [];
    const total = Math.ceil(produtos.length / POR_FOLHA);
    for (let f = 0; f < total; f++) {
      const { canvas, ctx } = novaFolha(`${Dados.loja} · Etiquetas` + (total > 1 ? ` (${f + 1}/${total})` : ''));
      produtos.slice(f * POR_FOLHA, (f + 1) * POR_FOLHA).forEach((p, i) => {
        const col = i % COLS, lin = Math.floor(i / COLS);
        desenharEtiqueta(ctx, p,
          MARGEM + col * (ETQ_L + ESPACO),
          MARGEM + TOPO + lin * (ETQ_A + ESPACO));
      });
      lista.push(canvas);
    }
    if (cartoes) lista.push(folhaCartoes());
    return lista;
  }

  /* ---- PDF simples: cada folha vira uma página A4 com a imagem dela ---- */
  function base64ParaBytes(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  function montarPdf(canvases) {
    const enc = new TextEncoder();
    const partes = [];
    const offsets = [];
    let tamanho = 0;
    const add = x => { const b = typeof x === 'string' ? enc.encode(x) : x; partes.push(b); tamanho += b.length; };
    const objeto = (n, corpo) => { offsets[n] = tamanho; add(`${n} 0 obj\n`); corpo(); add('\nendobj\n'); };

    const W = 595.28, H = 841.89; // A4 em pontos
    const n = canvases.length;
    // 1 catálogo, 2 páginas, depois 3 objetos por folha: página, conteúdo, imagem
    const idPagina = i => 3 + i * 3;
    add('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    objeto(1, () => add('<< /Type /Catalog /Pages 2 0 R >>'));
    objeto(2, () => add(`<< /Type /Pages /Count ${n} /Kids [${canvases.map((_, i) => `${idPagina(i)} 0 R`).join(' ')}] >>`));
    canvases.forEach((c, i) => {
      const p = idPagina(i);
      const jpg = base64ParaBytes(c.toDataURL('image/jpeg', 0.95).split(',')[1]);
      const conteudo = `q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
      objeto(p, () => add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 ${p + 2} 0 R >> >> /Contents ${p + 1} 0 R >>`));
      objeto(p + 1, () => add(`<< /Length ${conteudo.length} >>\nstream\n${conteudo}\nendstream`));
      objeto(p + 2, () => {
        add(`<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`);
        add(jpg);
        add('\nendstream');
      });
    });
    const total = 3 + n * 3;
    const xref = tamanho;
    let tabela = `xref\n0 ${total}\n0000000000 65535 f \n`;
    for (let i = 1; i < total; i++) tabela += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    add(tabela);
    add(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(partes, { type: 'application/pdf' });
  }

  /** Gera o PDF para imprimir. */
  async function gerarPdf(produtos, opcoes) {
    return montarPdf(await folhas(produtos, opcoes));
  }

  /** Abre o "compartilhar" do tablet (WhatsApp, e-mail...) com o PDF. Se não der, baixa o PDF. */
  async function compartilhar(produtos, opcoes = {}) {
    const pdf = await gerarPdf(produtos, opcoes);
    const data = new Date().toISOString().slice(0, 10);
    const nome = produtos.length ? `mercadinho-etiquetas-${data}.pdf` : `mercadinho-cartoes-${data}.pdf`;
    const arquivo = new File([pdf], nome, { type: 'application/pdf' });
    const dados = {
      files: [arquivo],
      title: 'Mercadinho para imprimir',
      text: `${Dados.loja}: folhas para imprimir 🖨️`,
    };
    if (navigator.canShare && navigator.canShare({ files: [arquivo] })) {
      try {
        await navigator.share(dados);
        return 'compartilhado';
      } catch (e) {
        if (e.name === 'AbortError') return 'cancelado';
        console.warn('share', e);
      }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(arquivo);
    a.download = arquivo.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    return 'baixado';
  }

  window.Folha = { folhas, gerarPdf, compartilhar, POR_FOLHA };
})();
