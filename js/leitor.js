/* Leitor de QR code pela câmera do tablet.
 * Usa o leitor nativo do navegador (BarcodeDetector, presente no Chrome do Android)
 * e, se ele não existir, usa a biblioteca jsQR, que funciona em qualquer navegador. */
(function () {
  class Leitor {
    /**
     * @param {HTMLElement} caixa elemento .leitor com um <video> dentro
     * @param {(texto: string) => void} aoLer chamado a cada QR code lido
     */
    constructor(caixa, aoLer) {
      this.caixa = caixa;
      this.video = caixa.querySelector('video');
      this.aoLer = aoLer;
      this.stream = null;
      this.rodando = false;
      this.ultimo = { texto: '', quando: 0 };
      this.canvas = document.createElement('canvas');
      this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });
      this.detector = null;
      caixa.addEventListener('click', () => { if (!this.rodando) this.ligar(); });
    }

    async ligar() {
      if (this.rodando) return;
      this.rodando = true;
      this.caixa.classList.remove('erro');
      try {
        if ('BarcodeDetector' in window) {
          try {
            const formatos = await window.BarcodeDetector.getSupportedFormats();
            if (formatos.includes('qr_code')) this.detector = new window.BarcodeDetector({ formats: ['qr_code'] });
          } catch (e) { this.detector = null; }
        }
        this.stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        if (!this.rodando) { this.pararStream(); return; }
        this.video.srcObject = this.stream;
        await this.video.play();
        this.caixa.classList.add('ligado');
        this.laco();
      } catch (e) {
        console.error('Câmera', e);
        this.rodando = false;
        this.caixa.classList.add('erro');
        this.caixa.querySelector('.aviso-camera').textContent =
          'Não consegui ligar a câmera 😕 Toque para tentar de novo';
      }
    }

    desligar() {
      this.rodando = false;
      this.pararStream();
      this.caixa.classList.remove('ligado');
    }

    pararStream() {
      if (this.stream) this.stream.getTracks().forEach(t => t.stop());
      this.stream = null;
      this.video.srcObject = null;
    }

    async laco() {
      while (this.rodando) {
        let texto = null;
        try { texto = await this.lerQuadro(); } catch (e) { /* quadro ruim, tenta o próximo */ }
        if (texto) this.entregar(texto);
        await new Promise(r => setTimeout(r, 120));
      }
    }

    async lerQuadro() {
      const v = this.video;
      if (v.readyState < 2 || !v.videoWidth) return null;
      if (this.detector) {
        const achados = await this.detector.detect(v);
        return achados.length ? achados[0].rawValue : null;
      }
      // jsQR: reduz a imagem para ficar rápido no tablet.
      const escala = Math.min(1, 640 / v.videoWidth);
      const w = Math.round(v.videoWidth * escala);
      const h = Math.round(v.videoHeight * escala);
      this.canvas.width = w;
      this.canvas.height = h;
      this.ctx.drawImage(v, 0, 0, w, h);
      const img = this.ctx.getImageData(0, 0, w, h);
      const r = window.jsQR(img.data, w, h, { inversionAttempts: 'dontInvert' });
      return r ? r.data : null;
    }

    entregar(texto) {
      // Evita ler o mesmo QR várias vezes enquanto ele continua na frente da câmera.
      const agora = Date.now();
      if (texto === this.ultimo.texto && agora - this.ultimo.quando < 2500) {
        this.ultimo.quando = agora;
        return;
      }
      this.ultimo = { texto, quando: agora };
      this.caixa.classList.add('leu');
      setTimeout(() => this.caixa.classList.remove('leu'), 400);
      this.aoLer(texto);
    }

    /** Permite ler de novo o mesmo QR (ex.: depois de uma venda). */
    esquecerUltimo() { this.ultimo = { texto: '', quando: 0 }; }
  }

  window.Leitor = Leitor;
})();
