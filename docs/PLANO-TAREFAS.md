# Vitrine do Maré Studio: plano de implementação

> **Para quem executa:** SUB-SKILL OBRIGATÓRIA: use superpowers:executing-plans (ou superpowers:subagent-driven-development) para executar tarefa por tarefa. Os passos usam caixas (`- [ ]`) para acompanhamento. Nas tarefas marcadas com 🎨, carregue antes `/frontend-design:frontend-design`.

**Objetivo:** SPA em Vue 3 que reproduz o protótipo v7, com todo o conteúdo vindo de `src/config.ts`, pronta para encaixar depois em `mare-biblioteca/vitrine/`.

**Arquitetura:** app Vite solta em `mare-vitrine/vitrine/`, com repositório git próprio (`vitrine-kit/` fica fora dele). `config.ts`, tipado por `tipos.ts`, alimenta as views e o `App.vue`; as views repassam tudo por props. Nenhum componente importa `config.ts`. A maré é SVG + CSS: o progresso de rolagem vira a variável CSS `--p`, calculada por uma função pura em `src/lib/mare.ts` e aplicada pelo composable `useMare.ts`.

**Stack:** Vue 3 + TypeScript + Vite + Tailwind CSS 4 (`@tailwindcss/vite`) + Vue Router + `@vueuse/core` + `@vueuse/motion` + Vitest + `@vue/test-utils` + jsdom. Fontes self-hosted (Fontsource, subset latin). Gerenciador: pnpm via `corepack pnpm`. Capturas: Playwright com o Edge instalado (`channel: "msedge"`), script fora do projeto.

**Especificação:** `vitrine-kit/PLANO.md` (fonte da verdade) + `vitrine-kit/referencia/prototipo-fonte.html` (protótipo v7, medidas e comportamento).

## Restrições globais

- Paleta: Babitonga `#0F3A4A`, Maré `#1F7A8C`, Espuma `#EEF4F3`, Boia `#F2B705` (só WhatsApp e destaque), Fundo `#0A2530`, Linha `#C9DBD9`.
- Fonte: Instrument Sans em tudo (variante `wdth`; títulos com `font-stretch: 85%`). 13/12/2026: Bricolage Grotesque removida (lia como serifada nos títulos).
- Medidas tipográficas seguem o protótipo v7 (corpo 18px/1.55; títulos `line-height: 1.02`, `letter-spacing: -.025em`). O v7 é posterior aos tokens do PLANO (17px/1.05) e foi o aprovado.
- WhatsApp: `https://wa.me/5547999518848`. Mensagem padrão: "Oi! Vi o site do Maré Studio e quero saber mais sobre um site para a minha empresa."
- Segmentos, nesta ordem e com estes slugs: `confeitaria`, `pousada`, `estetica`, `salao-barbearia`.
- Todo texto, preço, segmento, contato, rótulo e `aria-label` fica em `src/config.ts`. Componentes recebem tudo por props.
- Nunca citar MetFlix nem Artelie. Ramon Autopeças = cliente; Panificadora Pires, Fluxo e HackIFC = projetos. Brookiê fora.
- Texto para o cliente final em português correto e completo. Commits pequenos em português, Conventional Commits.
- Sem deploy até a tarefa 9, e só com autorização. Hospedagem: Cloudflare Pages (decisão de 08/12/2026: o plano Hobby da Vercel não permite uso comercial).
- Foco visível: outline 3px **Maré sobre fundo claro** e **Boia sobre fundo escuro ou foto**. Alvos de toque ≥ 44px.
- Sem rolagem horizontal: `document.documentElement.scrollWidth <= innerWidth` em 390 e 1280 px.
- `?ref=`, `utm_source` e `utm_campaign` são capturados em memória (sem cookie nem storage) e **nunca entram no texto da mensagem** do WhatsApp.
- `prefers-reduced-motion: reduce`: onda parada e troca de modelo instantânea. A foto do hero **continua encolhendo** com a rolagem (é ligada ao gesto do usuário, não anima sozinha).
- Só a onda anima sozinha (14 s, loop). Nada de "fade e sobe" em seções.

## Foco de revisão

1. Cliques rápidos nas pílulas durante a troca: são ignorados e o `aria-pressed` continua batendo com o modelo exibido. (Tarefa 5, teste `ignora troca enquanto ocupado`.)
2. Tela baixa (celular deitado, 844×390): a fórmula do celular `(100svh - 330px)·.47` fica minúscula ou negativa. Esperado: celular com largura mínima de 150px e visível. (Tarefa 5, captura extra 844×390.)
3. Recarregar a página no meio do hero (scroll restaurado) ou redimensionar cruzando 600/900 px: `--p` e `--sx` recalculados na montagem e no resize. (Tarefa 4/5, testes de `progressoMare` e `respiroLateral`.)
4. Mensagem com acento, `&`, `#`, `?`, quebra de linha e emoji: codificada sem quebrar a URL. (Tarefa 4.)
5. Nome de segmento longo ou 1 só segmento no config: as pílulas rolam dentro do próprio contêiner, sem vazar a página. (Tarefa 5, verificação de `scrollWidth`.)

---

### Task 1: projeto base

**Arquivos:**
- Criar: `vitrine/` (scaffold `vue-ts`), `vitrine/src/main.ts`, `vitrine/src/App.vue`, `vitrine/src/router.ts`, `vitrine/src/views/HomeView.vue`, `vitrine/public/fotos/*.webp`, `vitrine/docs/CREDITOS.md`, `vitrine/docs/PLANO-TAREFAS.md` (cópia deste arquivo)
- Modificar: `vitrine/index.html`, `vitrine/vite.config.ts`, `vitrine/package.json`
- Teste: `vitrine/src/smoke.test.ts`

**Interfaces:**
- Produz: `router` (export default de `router.ts`) com a rota `/` → `HomeView`; scripts `dev`, `build`, `test` (`vitest run`), `typecheck` (`vue-tsc --noEmit`).

- [ ] **Passo 1:** `corepack pnpm create vite vitrine --template vue-ts` em `mare-vitrine/`; `git init` dentro de `vitrine/`.
- [ ] **Passo 2:** instalar `tailwindcss @tailwindcss/vite vue-router @vueuse/core @vueuse/motion @fontsource-variable/bricolage-grotesque @fontsource-variable/instrument-sans` e, como dev, `vitest jsdom @vue/test-utils`. Bloco `test: { environment: "jsdom" }` no `vite.config.ts`.
- [ ] **Passo 3:** remover o boilerplate (HelloWorld, `assets/`, CSS de exemplo). `index.html`: `lang="pt-BR"`, viewport `width=device-width, initial-scale=1, viewport-fit=cover`, title "Maré Studio" e description provisórios (a tarefa 8 passa a ler do config).
- [ ] **Passo 4:** fontes: importar em `main.ts` só o CSS latin (`@fontsource-variable/instrument-sans/index.css` limitado a latin e a variante `wdth` da Bricolage, necessária para `font-stretch: 85%`).
- [ ] **Passo 5:** copiar `vitrine-kit/fotos/*.webp` para `public/fotos/`; `CREDITOS.md` vai para `docs/`.
- [ ] **Passo 6:** teste de fumaça `smoke.test.ts`: monta `App` com o router e espera `wrapper.html()` conter `<main`. Rodar `pnpm test`: PASS.
- [ ] **Passo 7:** `pnpm build` e `pnpm typecheck` sem erro.
- [ ] **Passo 8:** commits: `chore: cria projeto com Vite, Vue e TypeScript`, `chore: adiciona Tailwind, Vue Router, VueUse, Vitest e fontes`, `chore: adiciona fotos da vitrine e plano de tarefas`.

**Pronto quando:** `pnpm dev` abre uma página com um título de teste em Bricolage condensada e texto em Instrument Sans; build, typecheck e teste passam.

### Task 2 🎨: tokens (`src/style.css`)

**Arquivos:**
- Criar: `vitrine/src/style.css`
- Modificar: `vitrine/src/views/HomeView.vue` (amostras provisórias, removidas na tarefa 5)

**Interfaces:**
- Produz: utilitários Tailwind `bg-babitonga`, `text-mare`, `bg-espuma`, `bg-boia`, `text-fundo`, `border-linha`, `font-titulo`, `font-texto`; variáveis `--g` e `--gr` (respiro lateral com safe-area); classes `.btn`, `.btn-wa`; classe `.sobre-escuro` (troca a cor do foco para Boia).

- [ ] **Passo 1:** `@import "tailwindcss"` + `@theme` com as 6 cores e as 2 fontes (valores das restrições globais; nomes `--font-titulo: "Bricolage Grotesque Variable"`, `--font-texto: "Instrument Sans Variable"`).
- [ ] **Passo 2:** camada base: `body` 18px/1.55, fundo Espuma, texto Fundo, `overflow-x: clip`; `h1–h3` como no protótipo (`h1 clamp(44px,8vw,96px) 800`, `h2 clamp(40px,6vw,76px) 780`, `h3 clamp(24px,2.2vw,30px) 700`); `--g: max(5vw,16px,env(safe-area-inset-left,0px))`, `--gr` idem à direita.
- [ ] **Passo 3:** foco: `:focus-visible { outline: 3px solid var(--color-mare); outline-offset: 3px }`; dentro de `.sobre-escuro` (e de `.bg-babitonga`, `.bg-fundo`) o outline vira Boia.
- [ ] **Passo 4:** `.btn` (min-height 56px, pílula, borda 2px `currentColor`, 18px/600) e `.btn-wa` (fundo Boia, texto Fundo); no cabeçalho a variante compacta tem min-height 44px (não 42px como no protótipo, para cumprir os 44px).
- [ ] **Passo 5:** amostras das 6 cores e um botão em fundo claro e em fundo escuro na `HomeView`. Conferir com Tab: outline Maré no claro, Boia no escuro.
- [ ] **Passo 6:** commit `style: define tokens de cor, tipografia e foco`.

**Pronto quando:** as amostras aparecem com as cores exatas; o foco muda de cor conforme o fundo; build passa.

### Task 3: `tipos.ts` e `config.ts`

**Arquivos:**
- Criar: `vitrine/src/tipos.ts`, `vitrine/src/config.ts`
- Teste: `vitrine/src/config.test.ts`

**Interfaces:**
- Produz (em `tipos.ts`): `Imagem { src; alt; largura?; altura? }`, `ModeloExemplo { nomeNegocio; cor; fundo; foto: Imagem; titulo; itens: [string, string][]; botao; descricao }`, `PaginaSegmento { titulo; subtitulo; resolve: [string, string, string]; planoSugerido; mensagemWhatsApp }`, `Segmento { slug; nome; modeloExemplo; paginaSegmento; demoUrl? }`, `Plano`, `Passo`, `Pessoa` (com `portfolio { texto; url }`), `Caso`, `Projeto`, `Pergunta`, `LinkNavegacao`, `VitrineConfig` (`marca`, `whatsapp { numero; mensagemPadrao }`, `navegacao`, `hero`, `seletor`, `provas`, `modelos`, `planos`, `extras`, `painelDemo`, `passos`, `equipe`, `casos`, `projetos`, `perguntas`, `chamadaFinal`, `rodape`, `interface` com os rótulos e `aria-label`s).
- Produz: `export const config: VitrineConfig` em `config.ts`.

- [ ] **Passo 1: testes que falham** em `config.test.ts`:
  - `segmentos na ordem e com slugs certos`: `config.segmentos.map(s => s.slug)` igual a `["confeitaria","pousada","estetica","salao-barbearia"]`;
  - `slugs únicos e em formato de URL`: cada slug casa `/^[a-z0-9-]+$/`;
  - `cada segmento tem 3 itens em resolve e mensagem própria`: `resolve.length === 3` e `mensagemWhatsApp` começa com `"Oi! Vi os modelos para "`;
  - `número do WhatsApp`: `config.whatsapp.numero === "5547999518848"`;
  - `nomes proibidos`: `JSON.stringify(config)` não contém `MetFlix`, `Artelie` nem `Brookiê`;
  - `componentes não importam o config`: lê `src/components/**/*.vue` com `import.meta.glob(..., { query: "?raw" })` e nenhum contém `config`.
- [ ] **Passo 2:** `pnpm test`: FAIL (`config` não existe).
- [ ] **Passo 3:** escrever `tipos.ts` e `config.ts` com **todos** os textos do protótipo v7 (hero, faixa de provas, modelos, planos, extras, painel, passos, equipe, casos, projetos, perguntas, chamada final, rodapé, cabeçalho, barra) e os textos de segmento do PLANO. Modelos de exemplo do protótipo: Brisa Doce `#B4436C/#FFF6F7`, Pousada Lume do Mar `#1F7A8C/#F2FAFA`, Clínica Aurora `#7A5C99/#F8F5FB`, Navalha 47 `#1d1d1d/#F5F3EF`, com os itens e botões do v7. Rótulos de interface: "Modelo de exemplo", "Escolher o modelo do celular", "Maré Studio, início", "Chamar no WhatsApp", "Ver modelos".
- [ ] **Passo 4:** `pnpm test` e `pnpm typecheck`: PASS.
- [ ] **Passo 5:** commits `feat: define tipos do conteúdo da vitrine`, `feat: adiciona config com textos, preços e segmentos`.

**Pronto quando:** testes passam; remover um segmento do config muda as pílulas sem tocar em componente (confirmado na tarefa 5; `/modelos` e a rota fecham na tarefa 7).

### Task 4: WhatsApp, origem do clique e cálculo da maré

**Arquivos:**
- Criar: `vitrine/src/lib/whatsapp.ts`, `vitrine/src/lib/mare.ts`, `vitrine/src/components/BotaoWhatsApp.vue`, `vitrine/src/components/IconeWhatsApp.vue`
- Modificar: `vitrine/src/main.ts`
- Teste: `vitrine/src/lib/whatsapp.test.ts`, `vitrine/src/lib/mare.test.ts`, `vitrine/src/components/BotaoWhatsApp.test.ts`

**Interfaces:**
- Produz (`whatsapp.ts`): `linkWhatsApp(numero: string, mensagem: string): string`; `type Origem = { ref?: string; utmSource?: string; utmCampaign?: string }`; `capturarOrigem(url: string): Origem` (guarda em memória do módulo só na primeira chamada); `origemAtual(): Origem`; `_limparOrigem()` (só para teste).
- Produz (`mare.ts`): `progressoMare(topo: number, alturaSecao: number, alturaJanela: number): number` = `clamp(-topo / ((alturaSecao - alturaJanela) * 0.6), 0, 1)`, devolvendo 0 quando o percurso é ≤ 0; `respiroLateral(largura: number): "5%" | "18%"` (`< 600` → `"5%"`); `estadoRolagem(scrollY: number, alturaJanela: number): { cabecalhoSolido: boolean; barraVisivel: boolean }` (limiares `> 0.25·h` e `> 0.5·h`).
- Produz (`BotaoWhatsApp.vue`): props `texto: string`, `href: string`, `variante?: "destaque" | "contorno" | "compacto"`, `posicao?: string` (vira `data-origem`, para o analytics da tarefa 9).

- [ ] **Passo 1: testes que falham** em `whatsapp.test.ts`:
  - `monta o link com a mensagem padrão`: igual a `"https://wa.me/5547999518848?text=" + encodeURIComponent(msg)`;
  - `codifica acentos e pontuação`: para `"Oi! Açúcar & café? #1\nok 🎂"`, o resultado não contém espaço, `&` cru, `#` cru nem quebra de linha, e `decodeURIComponent` do `text` devolve a mensagem original;
  - `usa a mensagem do segmento`: passa a mensagem de `confeitaria` e o `text` decodificado é igual a ela;
  - `captura a origem sem mexer na mensagem`: `capturarOrigem("https://x/?ref=insta&utm_source=wa&utm_campaign=dez")` → `origemAtual()` igual a `{ ref: "insta", utmSource: "wa", utmCampaign: "dez" }`, e `linkWhatsApp` com a mensagem padrão não contém `insta`, `utm` nem `ref`;
  - `captura só a primeira entrada`: segunda chamada com outra URL não muda `origemAtual()`.
- [ ] **Passo 2: testes que falham** em `mare.test.ts`: `progressoMare(0, 2300, 1000) === 0`; `progressoMare(-390, 2300, 1000) ≈ 0.5`; `progressoMare(-5000, 2300, 1000) === 1`; `progressoMare(-10, 800, 1000) === 0` (percurso negativo); `respiroLateral(599) === "5%"`, `respiroLateral(600) === "18%"`; `estadoRolagem(260, 1000)` → `{ cabecalhoSolido: true, barraVisivel: false }`; `estadoRolagem(510, 1000)` → ambos `true`.
- [ ] **Passo 3:** `pnpm test`: FAIL.
- [ ] **Passo 4:** implementar `whatsapp.ts` e `mare.ts`.
- [ ] **Passo 5: teste do botão** `BotaoWhatsApp.test.ts`: renderiza `<a>` com o `href` recebido, `target="_blank"`, `rel` contendo `noopener`, o ícone com `aria-hidden="true"` e o texto. Implementar `BotaoWhatsApp.vue` + `IconeWhatsApp.vue` (o SVG do protótipo).
- [ ] **Passo 6:** `main.ts` chama `capturarOrigem(location.href)` uma vez, antes de montar.
- [ ] **Passo 7:** `pnpm test`: PASS (≥ 13 testes).
- [ ] **Passo 8:** commits `test: cobre link do WhatsApp e cálculo da maré`, `feat: monta link do WhatsApp e guarda a origem em memória`, `feat: adiciona botão do WhatsApp`.

**Pronto quando:** testes passam; nenhum `ref`/`utm` aparece no texto da mensagem.

### Task 5 🎨: a maré, o hero com o celular subindo, cabeçalho e barra fixa

**Arquivos:**
- Criar: `vitrine/src/composables/useMare.ts`, `vitrine/src/components/LogoMare.vue`, `vitrine/src/components/LinhaMare.vue`, `vitrine/src/components/TelaModelo.vue`, `vitrine/src/components/CelularModelo.vue`, `vitrine/src/components/SeletorSegmento.vue`, `vitrine/src/components/HeroMare.vue`, `vitrine/src/components/CabecalhoSite.vue`, `vitrine/src/components/BarraWhatsAppCelular.vue`
- Modificar: `vitrine/src/views/HomeView.vue`, `vitrine/src/App.vue`
- Teste: `vitrine/src/components/CelularModelo.test.ts`, `vitrine/src/components/SeletorSegmento.test.ts`
- Script de captura (fora do projeto, na pasta temporária): `capturas.mjs`

**Interfaces:**
- Consome: `progressoMare`, `respiroLateral`, `estadoRolagem` (tarefa 4); `BotaoWhatsApp`; `Segmento`, `ModeloExemplo`, `VitrineConfig` (tarefa 3).
- Produz:
  - `useMare(alvo: Ref<HTMLElement | null>)` → `{ p: Ref<number>, sx: Ref<string>, cabecalhoSolido: Ref<boolean>, barraVisivel: Ref<boolean>, reduzirMovimento: Ref<boolean> }`; scroll passivo + `requestAnimationFrame`, resize, cálculo inicial na montagem, limpeza ao desmontar.
  - `LinhaMare.vue`: props `animada: boolean`, `cor?: string`, `altura?: number`; onda SVG que desliza em 14 s quando `animada`.
  - `TelaModelo.vue`: prop `modelo: ModeloExemplo`, `rotuloExemplo: string`; a tela do site de exemplo (`.m`), reusada pelo `CardModelo` da tarefa 6.
  - `CelularModelo.vue`: props `modelo: ModeloExemplo`, `rotuloExemplo: string`, `reduzirMovimento: boolean`, `tamanho?: "grande" | "mini"`; emite `ocupado(boolean)`; expõe a constante de tempo `TEMPO_TROCA_MS = 680` e `TEMPO_DESCIDA_MS = 650`.
  - `SeletorSegmento.vue`: props `segmentos: Segmento[]`, `ativo: string` (slug), `rotulo: string`, `bloqueado: boolean`; emite `escolher(slug: string)`.
  - `HeroMare.vue`: props `hero`, `seletor`, `segmentos`, `ativo: string`, `linkWhatsApp: string`, `rotuloExemplo: string`, `p: number`, `sx: string`, `reduzirMovimento: boolean`; emite `escolher(slug)` e `ocupado(boolean)`.
  - Ligação: a `HomeView` chama `useMare(heroRef)`, guarda o segmento ativo e repassa tudo ao `HeroMare`. `cabecalhoSolido` e `barraVisivel` chegam ao `App.vue` por `provide/inject` com a chave `CHAVE_ROLAGEM` exportada de `useMare.ts` (o `App` dá `provide` de um `reactive({ cabecalhoSolido: false, barraVisivel: false })`; o `useMare` atualiza esse objeto quando existe).
  - `CabecalhoSite.vue`: props `marca`, `navegacao: LinkNavegacao[]`, `linkWhatsApp`, `textoWhatsApp`, `rotuloInicio`, `solido: boolean`.
  - `BarraWhatsAppCelular.vue`: props `linkWhatsApp`, `texto`, `visivel: boolean`.

- [ ] **Passo 1: testes que falham** em `CelularModelo.test.ts` (fake timers):
  - `troca com a maré`: ao mudar `modelo`, a `.tide` recebe `cover`; aos 679 ms o nome antigo continua; aos 680 ms aparece o novo e `cover` sai; aos 1330 ms emite `ocupado(false)`;
  - `ignora troca enquanto ocupado`: trocar de novo aos 300 ms não muda o resultado final (o primeiro alvo vence) e o componente emite `ocupado(true)` uma vez só;
  - `troca instantânea com reduced motion`: com `reduzirMovimento: true`, o novo nome aparece no mesmo tick e a `.tide` nunca recebe `cover`;
  - `a água fica dentro da tela`: `.tide` é descendente de `.scr`.
- [ ] **Passo 2: testes que falham** em `SeletorSegmento.test.ts`: renderiza um `button` por segmento com `aria-pressed="true"` só no ativo; clique emite `escolher` com o slug; com `bloqueado: true` não emite; o grupo tem `role="group"` e o `aria-label` recebido.
- [ ] **Passo 3:** `pnpm test`: FAIL.
- [ ] **Passo 4:** implementar `TelaModelo`, `CelularModelo` (mostra internamente o modelo exibido; uma mudança de `modelo` durante a troca é ignorada; a `HomeView` também só aceita `escolher` quando não está `ocupado`, para o `aria-pressed` bater com a tela), `SeletorSegmento`, `LinhaMare`. Medidas do protótipo: moldura `#0b1d24`, raio 44px, padding 10px, ilha 74×20, tela raio 34px, `.tide` com `transition: height .65s cubic-bezier(.65,0,.35,1)` e `height: calc(100% + 20px)` em `cover`; onda do topo com opacidade 0 fora do `cover`.
- [ ] **Passo 5:** `pnpm test`: PASS.
- [ ] **Passo 6:** `useMare.ts`, `HeroMare.vue` e `HomeView.vue`, valores do protótipo: seção `230svh`; sticky `100svh`; `clip-path: inset(calc(p·max(12%, safe-top + 70px)) calc(p·sx) calc(p·34%) calc(p·sx) round calc(p·32px))`; foto com `scale(1.08 - p·.08)` e degradê `#0a253055 → #0a253000 35% → #0a2530cc`; `<img src="/fotos/mar.webp" alt fetchpriority="high">` com `object-fit: cover`; texto do hero com `opacity: 1 - p·2.2` e `translateY(p·-60px)`; celular `translateY((1-p)·110%)`; bloco das pílulas com `opacity: p·2.5 - 1.4`, clicável só com `p > .75`. Desktop ≥ 900 px: pílulas em `left: calc(18% + 40px)`, largura `min(360px, 64vw - 420px)`, celular alinhado à direita com `padding-right: calc(18% + clamp(24px,5vw,80px))`. Celular: largura `max(150px, min(280px, 70vw, (100svh - 330px)·.47))`; ≤ 720 px, margem inferior `84px + safe-bottom` (acima da barra). Pílulas ≤ 600 px: uma linha com rolagem horizontal dentro do contêiner. Foco dentro do hero usa Boia (`.sobre-escuro`).
- [ ] **Passo 7:** `LogoMare.vue` (o SVG da onda Boia do protótipo + nome), `CabecalhoSite.vue` (fixo; transparente e branco sobre a foto; sólido Espuma 92% com blur e texto Fundo depois de 25% da tela; ≤ 720 px só logo + botão) e `BarraWhatsAppCelular.vue` (fixa ≤ 720 px, fundo Babitonga, safe-area, `translateY(110%)` até meia tela). `App.vue` monta cabeçalho, `RouterView` e barra, lendo `CHAVE_ROLAGEM`.
- [ ] **Passo 8:** `pnpm build`, `pnpm typecheck`, `pnpm test`: tudo PASS.
- [ ] **Passo 9: capturas.** Com `pnpm dev` rodando, `capturas.mjs` (Playwright, `channel: "msedge"`) fotografa 1280×800 e 390×844 nas rolagens 0, meio do efeito (p ≈ 0,5) e efeito completo (p = 1), mais 844×390 com p = 1, e mede:
  - `scrollWidth <= innerWidth` em todos os pontos;
  - em 1280, o retângulo do grupo de pílulas e o do celular não se cruzam e ambos ficam dentro do retângulo recortado da foto;
  - clicar em "Pousada" com p = 1: aos 300 ms a `.tide` cobre, aos 1400 ms a tela mostra "Pousada Lume do Mar"; um segundo clique aos 300 ms é ignorado;
  - com `reducedMotion: "reduce"`, a troca é imediata e a onda não tem animação (`getAnimations().length === 0`), e a foto continua recortada com p = 1;
  - Tab a partir do topo passa por logo → links → WhatsApp do cabeçalho → CTAs do hero, com outline visível.
- [ ] **Passo 10:** commits `feat: adiciona composable da maré`, `feat: adiciona onda animada`, `feat: adiciona celular com troca de modelo pela maré`, `feat: adiciona seletor de segmento`, `feat: monta hero com foto que encolhe e celular subindo`, `feat: adiciona cabeçalho e barra fixa do WhatsApp`.

**Pronto quando:** todas as medições do passo 9 passam e as capturas em 1280 e 390 batem com o protótipo. **Pendente de você:** abrir no celular de verdade (`pnpm dev --host` na rede local) e confirmar que o scroll fica liso e a troca não pisca.

---

### Task 6 🎨: Home completa
Componentes `FaixaProvas`, `CardModelo` (usa `TelaModelo`; carrossel com setas SVG e teclado), `CardPlano`, `DemoPainel` (sem rotação; editar preço atualiza o site com o realce Boia), `PassosComoFunciona` (Dia 1 / Dia 1 / Dia 2 ou 3 / Até o dia 5; quatro colunas sob a onda amarela no desktop, lista no celular), `CardPessoa` (canto de 20 px + link de portfólio), `CasoDestaque` (Ramon e Pires, lados alternados; no celular só o print do celular), `ListaProjetos` (Fluxo e HackIFC lado a lado, 2,33:1), `PerguntasFrequentes` (`<details>`), `ChamadaFinal` (`mar2.webp`), `RodapeSite`. Ordem das seções do PLANO; só o hero se mexe.
**Testes:** `DemoPainel` (valor negativo ou vazio vira R$ 0; formato `R$ 1.500`), `CardModelo` emite `ver-no-celular(slug)`.
**Pronto quando:** a home bate com o protótipo v7 em 390 e 1280 px; nenhum texto fixo em componente; "Ver no celular grande" troca o modelo e rola até o hero.

### Task 7: `/modelos` e `/modelos/:segmento`
Grade com filtro por pílulas; página de segmento (hero, celular, 3 itens de "o que resolve", plano sugerido, provas, WhatsApp com a mensagem do segmento); slug inexistente redireciona para `/modelos`; SPA servida pelo Cloudflare Pages (sem `404.html` na raiz, ele devolve o `index.html`); vídeo de prévia só quando existir `demoUrl` (`preload="none"`, toca só visível).
**Testes:** rota `/modelos/xyz` redireciona; o botão da página de segmento usa a mensagem do segmento.
**Pronto quando:** trocar um segmento no config muda a home, `/modelos` e a rota.

### Task 8: SEO e compartilhamento
Title e description por rota (`afterEach`, lidos do config), `og:*` com `og:locale=pt_BR`, `og-image.png` 1200×630 com a maré e o nome, favicon com a onda.
**Pronto quando:** a prévia do link no WhatsApp mostra imagem, título e descrição certos.

### Task 9: deploy (só com autorização)
Projeto `mare-studio` no Cloudflare Pages (`mare-studio.pages.dev`; `marestudio.pages.dev` já era de outro negócio). Preview a partir da `dev`, produção a partir da `main`; ponto único em `main.ts` para o analytics, que pode ler `origemAtual()` e o `data-origem` dos botões.

### Task 10: verificação antes de mandar para leads
Lighthouse no celular ≥ 90 nas quatro notas (home e um segmento), 375 px sem rolagem lateral, teste dentro do WhatsApp, contraste AA, `alt`, teclado, reduced motion, todos os links de WhatsApp conferidos, nenhum texto fixo fora do config, nomes fictícios conferidos no Google.
