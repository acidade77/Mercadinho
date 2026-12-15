# 🛒 Mercadinho

App de mercadinho de brincadeira para tablet. A criança cadastra os produtos com preço e validade,
imprime etiquetas com QR code, vende lendo os QR codes com a câmera e recebe o pagamento com
cartões de Pix, crédito e débito (também com QR code).

Funciona **sem internet** depois de instalado, e todos os dados ficam guardados **no próprio tablet**.

## O que tem no app

| Tela | O que faz |
| --- | --- |
| 🍎 **Produtos** | Tabela de preços: nome, desenho (emoji), preço e validade. Toque num produto para mudar ou apagar. |
| 🖨️ **Imprimir** | Gera as etiquetas com QR code de cada produto e os 3 cartões de pagamento (Pix, Crédito, Débito). |
| 🛍️ **Vender** | A câmera lê o QR code do produto e ele vai para o carrinho. Dá para mudar a quantidade com ➖ ➕ ou escolher o produto na lista. Depois, **Finalizar venda**. |
| 💳 **Pagamento** | Mostra o valor e lê o cartão de pagamento pela câmera. Também tem botões de Pix/Crédito/Débito, caso a câmera não ajude. Aprovou: festa, som e uma voz diz o valor pago. |
| 💰 **Meu caixa** | Total vendido, quanto entrou em cada forma de pagamento e a lista das vendas. Em **Ajustes (para adultos)**: nome da loja, cópia de segurança dos dados e apagar vendas. |

Produto vencido aparece em vermelho e, na venda, o app avisa com um som diferente. 😉

Para ler o mesmo produto duas vezes, tire o QR code da frente da câmera por uns 3 segundos e mostre de novo (ou use o ➕).

## Como colocar no tablet

O app precisa estar num endereço **https** para a câmera funcionar. Escolha uma das opções:

### Opção 1: GitHub Pages (grátis)

1. No GitHub, abra o repositório → **Settings** → **General** → no fim da página, **Change visibility** → **Public**.
   (Em conta gratuita, o GitHub Pages só funciona em repositório público. O código não tem nenhum dado pessoal: os produtos e vendas ficam só no tablet.)
2. Vá em **Settings** → **Pages** → em *Source* escolha **Deploy from a branch**, branch **main**, pasta **/ (root)** → **Save**.
3. Em 1 ou 2 minutos o app fica em `https://acidade77.github.io/Mercadinho/`.

### Opção 2: Netlify Drop (sem mexer no GitHub)

1. Baixe o repositório (**Code** → **Download ZIP**) e descompacte.
2. Abra <https://app.netlify.com/drop> no computador e arraste a pasta do Mercadinho para lá.
3. O Netlify mostra um endereço `https://….netlify.app`. Esse é o endereço do app.

### Instalar como app no tablet

1. No tablet, abra o endereço no **Chrome** (Android) ou no **Safari** (iPad).
2. **Android:** menu ⋮ → **Instalar app** (ou **Adicionar à tela inicial**).
   **iPad:** botão de compartilhar → **Adicionar à Tela de Início**.
3. Abra pelo ícone 🛒 **Mercadinho**. Na primeira vez que for vender, permita o uso da **câmera**.

Depois de aberto uma vez, o app funciona sem internet.

## Imprimir as etiquetas e os cartões

Na tela **Imprimir**, escolha a aba e toque em 🖨️ **Imprimir**. Dá para mandar direto para a impressora ou salvar em PDF.
Os cartões de pagamento saem no tamanho de um cartão de banco de verdade. Dica: cole em papelão ou plastifique. 💳

Se um produto mudar de nome ou preço, **não precisa imprimir de novo**: o QR code guarda só o código do produto, e o app busca o nome e o preço atuais.
Se o produto for apagado e cadastrado de novo, aí sim é preciso imprimir a etiqueta nova.

### Mandar as etiquetas pelo WhatsApp

Na tela **Imprimir**, toque em 📲 **Enviar etiquetas pelo WhatsApp**. O app monta uma imagem do tamanho de uma folha A4
(18 etiquetas por folha) e abre o compartilhar do tablet: é só escolher o WhatsApp e o contato.
Do outro lado, basta abrir a imagem e imprimir em tamanho A4.

A tela **Imprimir** tem duas abas: **🏷️ Etiquetas dos produtos** e **💳 Cartões de pagamento**, cada uma com a sua impressão.
Nas etiquetas, cada uma tem um ✅: toque para escolher quais vão para a folha (ou use **✅ Todas** / **⬜ Nenhuma**). O botão mostra quantas serão enviadas.
Se o tablet não tiver o compartilhar, a imagem é salva nos downloads.

## Cópia de segurança

Os dados ficam no navegador do tablet. Se limpar os dados do Chrome ou trocar de tablet, eles se perdem.
Em **Meu caixa → Ajustes → 💾 Salvar cópia dos dados** o app baixa um arquivo `.json`; para voltar, use **📂 Restaurar cópia**.

## Para quem for mexer no código

É um site estático, sem etapa de build: HTML, CSS e JavaScript puros.

```
index.html            telas
css/style.css         visual
js/dados.js           tabela de preços e vendas (localStorage) e formato dos QR codes
js/leitor.js          leitor de QR pela câmera (BarcodeDetector nativo ou jsQR)
js/pagamento.js       formas de pagamento (aqui entra o NFC no futuro)
js/folha.js           folha A4 de etiquetas em imagem para enviar pelo WhatsApp
js/app.js             regras das telas
sw.js                 funciona offline (service worker)
vendor/               qrcode-generator (MIT) e jsQR (Apache-2.0)
```

Para testar no computador: `python3 -m http.server 8080` e abra <http://localhost:8080>.

Texto gravado nos QR codes:

- Produto: `MERCADINHO:P:<id do produto>`
- Pagamento: `MERCADINHO:PAG:PIX`, `MERCADINHO:PAG:CREDITO` ou `MERCADINHO:PAG:DEBITO`

## Pagamento por NFC (tablet Android)

Além do QR code, dá para pagar encostando um cartão NFC no tablet. Funciona **só no Chrome de tablets Android com NFC** (iPad não aceita).

1. Compre cartões ou adesivos NFC do tipo **NTAG213** ou **NTAG215** (um para cada forma de pagamento). Dá para colar atrás dos cartões impressos.
2. No tablet, ligue o NFC (Configurações do Android → Conexões → NFC).
3. No app, toque em **📶 Cartões NFC**, escolha Pix, Crédito ou Débito e encoste o cartão atrás do tablet. O app grava a forma de pagamento no cartão. Se perder um, é só gravar outro.
4. Use **🔍 Testar um cartão NFC** para ver qual cartão é qual.
5. Na venda, ao tocar em **Finalizar venda**, é só encostar o cartão NFC. A câmera com QR code continua funcionando junto.

Para quem for mexer no código: o cartão NFC guarda um registro de texto com o mesmo conteúdo do QR code
(ex.: `MERCADINHO:PAG:CREDITO`), lido e gravado com a Web NFC (`NDEFReader`) em `js/pagamento.js`.
