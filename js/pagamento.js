/* Formas de pagamento de brincadeira.
 *
 * O pagamento pode ser reconhecido de dois jeitos, e os dois passam por
 * Pagamento.reconhecer(texto):
 *  - cartão impresso com QR code, lido pela câmera;
 *  - cartão/adesivo NFC (NTAG213/215), lido pelo NFC do tablet.
 * Os dois guardam o mesmo texto, ex.: "MERCADINHO:PAG:PIX".
 */
(function () {
  const FORMAS = {
    PIX:     { nome: 'Pix',     emoji: '💠', cor: '#32bcad', frase: 'Pix recebido!' },
    CREDITO: { nome: 'Crédito', emoji: '💳', cor: '#6c5ce7', frase: 'Pago no crédito!' },
    DEBITO:  { nome: 'Débito',  emoji: '🏧', cor: '#0984e3', frase: 'Pago no débito!' },
  };

  /** Converte o texto lido (QR ou NFC) numa forma de pagamento, ou null. */
  function reconhecer(texto) {
    if (typeof texto !== 'string' || !texto.startsWith(Dados.PREFIXO_PAGAMENTO)) return null;
    const codigo = texto.slice(Dados.PREFIXO_PAGAMENTO.length).trim().toUpperCase();
    return FORMAS[codigo] ? codigo : null;
  }

  /* ---------- NFC (Web NFC: só Chrome no Android com NFC) ---------- */
  const Nfc = {
    disponivel: 'NDEFReader' in window,
    controle: null,

    /** Explica, em palavras simples, por que o NFC não funciona. */
    motivo(erro) {
      if (!Nfc.disponivel) return 'Este tablet ou navegador não tem NFC. Use o QR code 😉 (o NFC só funciona no Chrome de tablets Android com NFC).';
      if (erro && erro.name === 'NotAllowedError') return 'O NFC não foi permitido. Toque de novo e escolha Permitir.';
      if (erro && erro.name === 'NotSupportedError') return 'O NFC do tablet está desligado ou não existe. Ligue o NFC nas configurações do Android.';
      return 'Não consegui usar o NFC 😕 Tente de novo.';
    },

    /** Fica ouvindo cartões NFC até Nfc.parar(). Chama aoLer(texto) a cada leitura. */
    async ouvir(aoLer, aoErro) {
      Nfc.parar();
      if (!Nfc.disponivel) { aoErro && aoErro(Nfc.motivo()); return false; }
      const controle = new AbortController();
      Nfc.controle = controle;
      try {
        const leitor = new window.NDEFReader();
        leitor.onreading = ev => {
          for (const r of ev.message.records) {
            if (r.recordType === 'text') {
              aoLer(new TextDecoder(r.encoding || 'utf-8').decode(r.data));
              return;
            }
          }
          aoLer('');
        };
        leitor.onreadingerror = () => aoErro && aoErro('Não consegui ler o cartão. Encoste de novo, devagar 🙂');
        await leitor.scan({ signal: controle.signal });
        return true;
      } catch (e) {
        if (Nfc.controle === controle) Nfc.controle = null;
        if (e.name !== 'AbortError') aoErro && aoErro(Nfc.motivo(e));
        return false;
      }
    },

    parar() {
      if (Nfc.controle) Nfc.controle.abort();
      Nfc.controle = null;
    },

    /** Grava a forma de pagamento na próxima etiqueta NFC que encostar no tablet. */
    async gravar(forma, sinal) {
      const escritor = new window.NDEFReader();
      await escritor.write(
        { records: [{ recordType: 'text', lang: 'pt-BR', data: Dados.textoQRPagamento(forma) }] },
        { signal: sinal, overwrite: true }
      );
    },
  };

  window.Pagamento = { FORMAS, reconhecer, Nfc };
})();
