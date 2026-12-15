/* Dados do mercadinho: tudo fica guardado no próprio tablet (localStorage). */
(function () {
  const CHAVE = 'mercadinho.v1';

  // Formato dos textos gravados nos QR codes.
  // Produto:   MERCADINHO:P:<id>
  // Pagamento: MERCADINHO:PAG:PIX | CREDITO | DEBITO
  const PREFIXO_PRODUTO = 'MERCADINHO:P:';
  const PREFIXO_PAGAMENTO = 'MERCADINHO:PAG:';

  function vazio() {
    return { loja: 'Mercadinho', produtos: [], vendas: [] };
  }

  function carregar() {
    try {
      const bruto = localStorage.getItem(CHAVE);
      if (!bruto) return vazio();
      return Object.assign(vazio(), JSON.parse(bruto));
    } catch (e) {
      console.error('Não consegui ler os dados', e);
      return vazio();
    }
  }

  let estado = carregar();

  function salvar() {
    localStorage.setItem(CHAVE, JSON.stringify(estado));
  }

  function novoId() {
    // Curto, para o QR code ficar simples e fácil de ler.
    return Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 5);
  }

  const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

  function lerPreco(texto) {
    if (typeof texto === 'number') return texto;
    const limpo = String(texto).replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
    const n = parseFloat(limpo);
    return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : NaN;
  }

  function formatarData(iso) {
    if (!iso) return '';
    const [a, m, d] = iso.split('-');
    return `${d}/${m}/${a}`;
  }

  function hojeISO() {
    const h = new Date();
    return `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`;
  }

  function vencido(produto) {
    return !!produto.validade && produto.validade < hojeISO();
  }

  window.Dados = {
    PREFIXO_PRODUTO,
    PREFIXO_PAGAMENTO,
    get loja() { return estado.loja; },
    set loja(nome) { estado.loja = nome || 'Mercadinho'; salvar(); },

    produtos() { return estado.produtos.slice().sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')); },
    produto(id) { return estado.produtos.find(p => p.id === id); },
    salvarProduto(p) {
      if (p.id) {
        const i = estado.produtos.findIndex(x => x.id === p.id);
        if (i >= 0) estado.produtos[i] = p; else estado.produtos.push(p);
      } else {
        p.id = novoId();
        estado.produtos.push(p);
      }
      salvar();
      return p;
    },
    apagarProduto(id) {
      estado.produtos = estado.produtos.filter(p => p.id !== id);
      salvar();
    },

    vendas() { return estado.vendas.slice().reverse(); },
    registrarVenda(venda) {
      venda.id = novoId();
      venda.data = new Date().toISOString();
      estado.vendas.push(venda);
      salvar();
      return venda;
    },
    zerarVendas() { estado.vendas = []; salvar(); },

    exportar() { return JSON.stringify(estado, null, 2); },
    importar(texto) {
      const novo = JSON.parse(texto);
      if (!novo || !Array.isArray(novo.produtos)) throw new Error('Arquivo inválido');
      estado = Object.assign(vazio(), novo);
      salvar();
    },

    textoQRProduto(p) { return PREFIXO_PRODUTO + p.id; },
    textoQRPagamento(forma) { return PREFIXO_PAGAMENTO + forma; },

    moeda: v => moeda.format(v || 0),
    lerPreco,
    formatarData,
    vencido,
  };

  // Pede ao navegador para não apagar os dados do tablet quando faltar espaço.
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(() => {});
  }
})();
