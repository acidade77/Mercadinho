/* Formas de pagamento de brincadeira.
 *
 * Hoje o pagamento é reconhecido por um "cartão" impresso com QR code.
 * Tudo que reconhece pagamento passa por Pagamento.reconhecer(texto), então
 * para usar NFC no futuro basta ligar uma nova "fonte" que chame essa mesma
 * função com o texto gravado na etiqueta NFC (ex.: "MERCADINHO:PAG:PIX").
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

  /* ---- Fonte futura: NFC (Web NFC, só no Chrome do Android) ----
   * Não está ligada ainda. Quando for a hora, a ideia é:
   *
   *   const leitor = new NDEFReader();
   *   await leitor.scan();                       // precisa de um toque do usuário
   *   leitor.onreading = ev => {
   *     for (const r of ev.message.records) {
   *       if (r.recordType === 'text') aoLer(new TextDecoder(r.encoding).decode(r.data));
   *     }
   *   };
   *
   * E gravar nas etiquetas NFC o mesmo texto dos cartões de QR code
   * (ex.: "MERCADINHO:PAG:CREDITO"), usando NDEFReader.write().
   */
  const nfcDisponivel = 'NDEFReader' in window;

  window.Pagamento = { FORMAS, reconhecer, nfcDisponivel };
})();
