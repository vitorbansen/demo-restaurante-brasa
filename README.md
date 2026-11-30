# Brasa — smash burger

Landing page de hamburgueria em **Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS 4**.

## Rodando

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start   # produção
```

Requer Node.js 20.9 ou mais novo.

## Estrutura

```
app/
  layout.tsx        metadados, viewport e CSS global
  page.tsx          monta a página com as seções
  globals.css       Tailwind + cores/fonte (@theme) + estilos especiais
components/
  OrderProvider.tsx contador do pedido e aviso na tela (context)
  Nav.tsx           barra do topo; vira cor de papel sobre as seções kraft
  Hero.tsx          hambúrguer animado na rolagem (fecha → abre com nomes → fecha → card)
  MenuBoard.tsx     cardápio em quadro de letras + foto do lanche escolhido
  Builder.tsx       "Monte o seu": marque os ingredientes e o lanche se monta
  Visit.tsx         endereço, botão do WhatsApp e horários (dia de hoje em negrito)
  Footer.tsx
lib/
  data.ts           TODOS os textos, preços, camadas e horários num lugar só
public/img/         fotos das camadas (*.webp) e dos lanches do cardápio (m_*.webp)
```

## Onde mexer

- **Preços, nomes, descrições, horários:** `lib/data.ts`.
- **Cores e fonte:** bloco `@theme` em `app/globals.css` (ex.: `--color-mustard`). Viram classes Tailwind como `bg-mustard`, `text-ink`.
- **WhatsApp real:** em `components/Visit.tsx`, troque o `setNote(...)` por
  `window.open("https://wa.me/55DDDNUMERO?text=" + encodeURIComponent("Olá! Quero fazer um pedido"))`.
- **Ritmo da animação:** constantes `O0`, `O1`, `C0`, `F0`, `F1` e `GAP` no topo de `components/Hero.tsx`.
  A altura da rolagem da animação é a classe `h-[480vh]` no mesmo arquivo.
- **Como o lanche fica fechado:** valor `y` de cada camada em `LAYERS` (`lib/data.ts`).

## Observações

- A fonte Archivo (com eixo de largura) vem do pacote `@fontsource-variable/archivo`, sem depender do Google Fonts.
- A animação respeita "reduzir movimento" do sistema.
- As fotos dos ingredientes foram geradas por IA (Higgsfield / Z-Image) e recortadas; a marca é fictícia.
