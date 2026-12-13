# Home com celular como fio condutor, Instagram e hero mais leve: plano de execução

> **Para agentes:** SUB-SKILL OBRIGATÓRIA: use superpowers:subagent-driven-development ou superpowers:executing-plans para executar este plano tarefa por tarefa. Os passos usam checkbox (`- [ ]`). Skills do projeto também obrigatórias: frontend-design (visual), caveman (só no seu texto interno; **nunca** em texto para cliente/site).

**Objetivo:** deixar o hero sem engasgo, reorganizar a home pós-hero (Canais, No ar, Instagram, chamada final escura) e, no desktop, fazer o celular do hero atravessar a página com GSAP; Instagram em tempo real por uma Cloudflare Pages Function.

**Arquitetura:** quatro PRs independentes, na ordem: (1) hero, (2) seções em blocos (valem para mobile e servem de base), (3) função `/api/instagram`, (4) celular viajante no desktop. O conteúdo continua em `src/config.ts`; a lógica de decisão (quais trabalhos, qual tela em qual seção, validar a resposta do Instagram, quando renovar o token) fica em funções puras testadas em `src/lib/` e `functions/lib/`.

**Stack:** Vue 3.5 + TS + Vite + Tailwind 4, Vitest + jsdom + @vue/test-utils, pnpm 12, Node 24, GSAP 3 (ScrollTrigger), Cloudflare Pages Functions + Workers KV, GitHub Actions (já existente).

**Spec:** `docs/superpowers/specs/2026-12-13-home-fio-condutor-design.md` (cópia de `/mnt/project-files/vitrine/home-fio-condutor/2026-12-13-home-fio-condutor-design.md`). Leia o spec antes de cada PR.

## Restrições globais

- Fonte só Instrument Sans (nunca Bricolage). Paleta: Babitonga `#0F3A4A`, Maré `#1F7A8C`, Espuma `#EEF4F3`, Boia `#F2B705`, Fundo de baía `#0A2530`.
- Todo texto visível vem de `src/config.ts` (tipado em `src/tipos.ts`), em português correto e completo. Textos novos marcados com `// TEXTO NOVO: revisar com o Arthur` até ele aprovar no PR.
- Rótulos fixos: Ramon Autopeças = **Cliente**; Panificadora Pires, Fluxo, HackIFC = **Projeto**; Brisa Doce, Lume do Mar, Aurora, Navalha 47, Três Fornadas = **Modelo**. Nunca citar MetFlix nem Artelie. Nunca dividir papéis entre Arthur e Renan.
- Celular viajante só com `min-width: 1024px` **e** sem "reduzir movimento". GSAP só por `import()` dinâmico; o bundle inicial não pode conter GSAP.
- Animar só `transform` e `opacity`. Sem `pin` do ScrollTrigger (o celular é uma camada `position: fixed`; a altura das seções não muda, as âncoras continuam certas).
- Vídeo do hero continua 1920×1080, 24 fps, sem perder nitidez.
- Lighthouse mobile ≥ 90 na home.
- Token do Instagram nunca chega ao navegador. Cache de borda de 300 s. Renovação quando faltar menos de 10 dias para vencer.
- Git: uma branch por PR a partir da `dev` → PR para `dev` (preview automático em dev.mare-studio.pages.dev) → PR `dev → main` **só com OK explícito do Arthur**. Commits pequenos, mensagem em português.

## Foco de revisão

1. **Meta fora, token vencido ou resposta estranha** → a seção do Instagram some (e, no desktop, o celular pula a parada); nunca aparece vazia nem com imagem quebrada. Um post cuja imagem falha some sozinho. (Testes nas Tarefas 9, 10 e 11.)
2. **CDN do Instagram recusando imagem em outro site** (`Cross-Origin-Resource-Policy`) → as imagens passam pela rota `/api/instagram/midia`, que só aceita hosts da Meta. (Tarefa 12.)
3. **Janela redimensionada cruzando 1024px ou "reduzir movimento" ligado com a página aberta** → o viajante é desmontado (todos os ScrollTriggers mortos) e as seções voltam a mostrar a versão em blocos, sem recarregar. (Tarefa 15.)
4. **Teclado e leitor de tela** em Canais e No ar: foco faz o mesmo que hover; linha do No ar é um botão com `aria-expanded`; o celular viajante é `aria-hidden` (menos os links dos posts, que também existem na seção). (Tarefas 6 e 7.)
5. **Instagram com 1 post, ou só com Reel** → o perfil e a faixa continuam bonitos (sem buracos na grade). (Tarefas 10 e 13.)

---

## PR 1: hero mais leve (branch `perf/hero-leve`)

### Tarefa 0: preparar a branch

- [ ] **Passo 1:** `git checkout dev && git pull && git checkout -b perf/hero-leve`
- [ ] **Passo 2:** copiar o spec e este plano para `docs/superpowers/specs/2026-12-13-home-fio-condutor-design.md` e `docs/superpowers/plans/2026-12-13-home-fio-condutor-plano.md`.
- [ ] **Passo 3:** `git add -- docs/superpowers && git commit -m "docs: spec e plano da home com fio condutor" -- docs/superpowers`

### Tarefa 1: medir antes de mexer

**Arquivos:** criar `scripts/medir-rolagem.js`, criar `docs/medicoes/hero.md`.

Snippet para colar no console (o Claude roda no Chrome do Arthur via `javascript_tool`, no notebook dele, em produção):

- [ ] **Passo 1:** escrever `scripts/medir-rolagem.js`, que define `window.medirRolagem(ms = 6000)` e devolve uma Promise com `{ quadrosLongos: number, piorMs: number, totalQuadros: number, vp9: {suportado, suave, eficiente}, h264: {…}, fonteEmUso: string }`:
  - `PerformanceObserver` de `long-animation-frame` (fallback `longtask`), contando entradas com `duration > 50`;
  - rola de `0` até o fim do hero (`#hero`) com `requestAnimationFrame`, 6 s, ida e volta;
  - `navigator.mediaCapabilities.decodingInfo({type:'media-source', video:{contentType:'video/webm; codecs="vp09.00.10.08"', width:1920, height:1080, bitrate:4_000_000, framerate:24}})` e o mesmo para `video/mp4; codecs="avc1.640028"`;
  - `fonteEmUso = document.querySelector('#hero video')?.currentSrc`.
- [ ] **Passo 2:** rodar 3 vezes em https://mare-studio.pages.dev no notebook do Arthur (janela maximizada) e registrar em `docs/medicoes/hero.md` a tabela "antes" (mediana das 3).
- [ ] **Passo 3:** commit `perf: script de medição da rolagem do hero`.

### Tarefa 2: escolher o vídeo que o aparelho decodifica melhor

**Arquivos:** modificar `src/lib/videoFundo.ts`, `src/lib/videoFundo.test.ts`, `src/components/HeroMare.vue`.

**Interfaces:**
- Produz: `export function ordemFontes(video: VideoFundo, vp9Eficiente: boolean): { src: string; type: string }[]` e `export async function vp9Eficiente(caps?: MediaCapabilities): Promise<boolean>`.

- [ ] **Passo 1: teste que falha**

```ts
test('VP9 eficiente: WebM primeiro', () => {
  expect(ordemFontes(video, true).map((f) => f.type)).toEqual(['video/webm', 'video/mp4'])
})
test('VP9 sem aceleração: só MP4 (H.264)', () => {
  expect(ordemFontes(video, false)).toEqual([{ src: '/videos/ondas.mp4', type: 'video/mp4' }])
})
test('sem mediaCapabilities, assume que VP9 não é eficiente', async () => {
  expect(await vp9Eficiente(undefined)).toBe(false)
})
test('decodingInfo com powerEfficient false → false', async () => {
  const caps = { decodingInfo: async () => ({ supported: true, smooth: true, powerEfficient: false }) }
  expect(await vp9Eficiente(caps as unknown as MediaCapabilities)).toBe(false)
})
```

- [ ] **Passo 2:** `pnpm vitest run src/lib/videoFundo.test.ts` → FAIL (`ordemFontes` não existe).
- [ ] **Passo 3:** implementar. `vp9Eficiente` usa a mesma config de `decodingInfo` da Tarefa 1 e exige `supported && powerEfficient`; qualquer erro → `false`.
- [ ] **Passo 4:** em `HeroMare.vue`, `agendarVideo()` aguarda `vp9Eficiente(navigator.mediaCapabilities)` antes de `mostrarVideo = true`, e o `<video>` renderiza `<source v-for="f in fontes">`.
- [ ] **Passo 5:** `pnpm test` → PASS. Commit `perf: hero escolhe WebM só com decodificação eficiente`.

### Tarefa 3: uma camada só para foto + vídeo

**Arquivos:** modificar `src/components/HeroMare.vue`, `src/components/HeroMare.test.ts`.

- [ ] **Passo 1: teste que falha** em `HeroMare.test.ts`: `test('o zoom vai no contêiner .foto, não na img nem no vídeo')`: montar, chamar `wrapper.vm.aplicar(0.5)`, esperar `wrapper.find('.foto').element.style.transform === 'scale(1.04)'` e `wrapper.find('.foto img').element.style.transform === ''`.
- [ ] **Passo 2:** rodar → FAIL.
- [ ] **Passo 3:** `aplicar()` escreve `scale(${1.08 - p * 0.08})` só no ref do `.foto`; CSS: `transform`/`will-change` saem de `.foto img, .foto video` e vão para `.foto`; `.foto` com `overflow: hidden` continua dentro de `.fixo`.
- [ ] **Passo 4:** rodar → PASS. Commit `perf: hero escala foto e vídeo como uma camada`.

### Tarefa 4: tirar a máscara do vídeo (só se a medição apontar pintura)

Fazer esta tarefa se, na Tarefa 1, o perfil mostrar quadros longos ou se, depois das Tarefas 2–3, ainda houver `quadrosLongos > 0`. Se não, pular e anotar em `docs/medicoes/hero.md`.

**Arquivos:** criar `scripts/assar-ceu.sh`; substituir `public/videos/ondas.mp4` e `public/videos/ondas.webm`; modificar `src/lib/videoFundo.ts` (remover `mascaraHorizonte` e o teste dela), `src/tipos.ts` (remover `horizonte` de `VideoFundo`), `src/config.ts`, `HeroMare.vue` (remover `mascararVideo`).

- [ ] **Passo 1:** `scripts/assar-ceu.sh <foto> <video> <horizonte> <saida>`: ffmpeg sobrepõe a foto nítida (`public/fotos/mar.webp`, escalada para 1920×1080 com o mesmo enquadramento do vídeo) por cima de cada quadro, com degradê alfa de `horizonte - 0,5%` a `horizonte + 4%` (os mesmos números de `mascaraHorizonte`), e codifica **1920×1080, 24 fps**: H.264 `-crf 20 -preset slow -pix_fmt yuv420p -movflags +faststart` e VP9 `-crf 32 -b:v 0 -row-mt 1`.
- [ ] **Passo 2:** conferir 3 quadros (`-ss 1`, `-ss 4`, `-ss 8`) lado a lado com a versão atual mascarada no navegador: céu idêntico, sem costura no horizonte. Mostrar ao Arthur antes de seguir.
- [ ] **Passo 3:** remover máscara do código e dos tipos; `pnpm test && pnpm build` → PASS.
- [ ] **Passo 4:** commit `perf: céu assado no vídeo, sem mask-image no hero`.

### Tarefa 5: medir depois e abrir o PR

- [ ] **Passo 1:** abrir PR `perf/hero-leve → dev`; depois do deploy de preview, rodar `medirRolagem()` 3× em dev.mare-studio.pages.dev no notebook do Arthur; registrar "depois" em `docs/medicoes/hero.md`. **Pronto quando:** `quadrosLongos = 0` na mediana e o Arthur confirma rolando.
- [ ] **Passo 2:** merge na `dev`; PR `dev → main` só com OK do Arthur.

---

## PR 2: seções novas em blocos (branch `feat/secoes-home`)

### Tarefa 6: Canais (planos como "canais")

**Arquivos:** criar `src/components/SecaoCanais.vue`, `src/components/SecaoCanais.test.ts`; modificar `src/config.ts`/`src/tipos.ts` (`planos.rotuloCanal: string`, ex. `'Canal'`).

**Interfaces:**
- Props: `planos: VitrineConfig['planos']`, `ativo: number | null`.
- Emite: `focar: [indice: number | null]` (mouseenter/focusin de uma linha → índice; mouseleave/focusout da lista → `null`).
- Mantém `id="precos"` (âncora do cabeçalho).

- [ ] **Passo 1: testes que falham**
  - `renderiza os 4 planos com nome, prazo e "a partir de" + preço` (usa `config.planos`; espera `'a partir de'` e `'R$ 600'` no primeiro item, `'Sob orçamento'` no último sem prefixo).
  - `hover e foco emitem o mesmo índice` (`trigger('mouseenter')` na 2ª linha → `focar[0] = [1]`; `trigger('focusin')` na 2ª → `[1]`; `trigger('mouseleave')` na lista → `[null]`).
  - `plano em destaque mostra o selo "Nosso diferencial"`.
  - `linha ativa tem aria-current="true"` quando `ativo = 2`.
- [ ] **Passo 2:** `pnpm vitest run src/components/SecaoCanais.test.ts` → FAIL.
- [ ] **Passo 3:** implementar. Cada linha é um `<li>` com um `<a href>` para o WhatsApp do plano (usar `useLinkWhatsApp` com mensagem `Oi! Quero saber mais sobre ${nome}.`) para ser focável; layout de lista (nome grande, frase, prazo e preço à direita), `extras` embaixo. Abaixo de 1024px vira cartões (pode reaproveitar estilos de `CardPlano.vue`).
- [ ] **Passo 4:** → PASS. Commit `feat: seção Canais com os planos`.

### Tarefa 7: No ar (trabalhos em linhas com acordeão)

**Arquivos:** criar `src/lib/noAr.ts`, `src/lib/noAr.test.ts`, `src/components/SecaoNoAr.vue`, `src/components/SecaoNoAr.test.ts`; modificar `src/tipos.ts`, `src/config.ts` (campo `segmento` em `Caso` e `Projeto`; bloco `noAr`).

**Interfaces:**
- `src/tipos.ts`:
  ```ts
  export type TipoTrabalho = 'cliente' | 'projeto' | 'modelo'
  export interface Trabalho {
    slug: string
    nome: string
    tipo: TipoTrabalho
    segmento: string
    miniatura: Imagem
    /** O que o celular mostra ao passar o mouse. */
    tela: { tipo: 'imagem'; imagem: Imagem; fundo?: string } | { tipo: 'modelo'; slug: string }
    caso?: Caso          // cliente e projetos com detalhe (Ramon, Pires)
    projeto?: Projeto    // Fluxo, HackIFC
  }
  ```
  `Caso` e `Projeto` ganham `segmento: string` (ex.: Ramon `'Autopeças'`, Pires `'Padaria'`; Fluxo e HackIFC: ler a descrição no config e escrever o segmento que ela descreve).
- `config.noAr = { titulo: 'No ar', subtitulo: 'Clientes, projetos e modelos que a gente já fez.', rotulos: { cliente: 'Cliente', projeto: 'Projeto', modelo: 'Modelo' }, abrir: 'Ver detalhes', verModelo: 'Ver o modelo completo' }` (TEXTO NOVO).
- `src/lib/noAr.ts`: `export function listaNoAr(c: Pick<VitrineConfig, 'casos' | 'projetos' | 'segmentos'>): Trabalho[]` (casos na ordem do config, depois projetos, depois segmentos como modelos; `slug` = slugificado do nome para casos/projetos e o `slug` do segmento para modelos; `tipo` = `'cliente'` quando `caso.legenda` começa com `'Cliente'`, senão `'projeto'`).
- `SecaoNoAr.vue`: props `trabalhos: Trabalho[]`, `textos: VitrineConfig['noAr']`; emite `focar: [slug: string | null]`; `id="no-ar"`.

- [ ] **Passo 1: testes que falham (`noAr.test.ts`)**
  ```ts
  test('ordem: Ramon, Pires, Fluxo, HackIFC, depois os modelos', () => {
    expect(listaNoAr(config).map((t) => t.nome).slice(0, 4)).toEqual(['Ramon Autopeças', 'Panificadora Pires', 'Fluxo', 'HackIFC'])
    expect(listaNoAr(config).filter((t) => t.tipo === 'modelo').map((t) => t.slug)).toEqual(config.segmentos.map((s) => s.slug))
  })
  test('só o Ramon é cliente', () => {
    expect(listaNoAr(config).filter((t) => t.tipo === 'cliente').map((t) => t.nome)).toEqual(['Ramon Autopeças'])
  })
  test('nunca cita MetFlix nem Artelie', () => {
    expect(JSON.stringify(listaNoAr(config))).not.toMatch(/metflix|artelie/i)
  })
  test('slugs únicos', () => { const s = listaNoAr(config).map((t) => t.slug); expect(new Set(s).size).toBe(s.length) })
  ```
- [ ] **Passo 2: testes que falham (`SecaoNoAr.test.ts`)**
  - `cada linha mostra nome, rótulo e segmento` (Ramon → `'Cliente'`, Brisa Doce → `'Modelo'`).
  - `o "+" é um botão com aria-expanded e aria-controls; clicar abre e mostra os itens do caso` (Ramon aberto contém `'Busca de peças por nome e por categoria'` e o link `ramonautopecas.com.br`).
  - `modelo aberto tem link para /modelos/<slug>` com o texto `'Ver o modelo completo'`.
  - `hover e foco emitem o slug; sair da lista emite null`.
- [ ] **Passo 3:** rodar ambos → FAIL.
- [ ] **Passo 4:** implementar. A parte aberta reaproveita `CasoDestaque.vue` (caso) e o bloco de projeto de `ListaProjetos.vue` (projeto); uma linha aberta por vez. Miniatura: `caso.imagens.celular`, `projeto.imagem`, `modeloExemplo.foto`.
- [ ] **Passo 5:** → PASS. Commit `feat: seção No ar com clientes, projetos e modelos`.

### Tarefa 8: reorganizar a home, Quem faz sem projetos, chamada final escura

**Arquivos:** modificar `src/views/HomeView.vue`, `src/views/HomeView.test.ts`, `src/components/SecaoQuemFaz.vue`, `src/components/ChamadaFinal.vue`, `src/config.ts` (`hero.botaoModelos.destino: '#no-ar'`; `chamadaFinal.grande: 'Chama no WhatsApp.'` TEXTO NOVO).

- [ ] **Passo 1: teste que falha** em `HomeView.test.ts`: `test('ordem das seções da home')`: ids das `section` na ordem `['hero', 'provas', 'precos', 'no-ar', 'painel', 'passos', 'quem', 'instagram', 'perguntas', 'contato']` (conferir os ids que já existem em cada componente e adicionar os que faltam; `instagram` vem na Tarefa 10, então a lista do teste já o inclui e o teste só passa ao fim da Tarefa 10).
- [ ] **Passo 2:** implementar a ordem; `CarrosselModelos` sai da home (o componente continua no repo se outra view usar; se não, remover com o teste dele); `verNoCelular` e o estado `pendente` saem do `HomeView` se só o carrossel usava. `SecaoQuemFaz` deixa de renderizar casos e projetos. `ChamadaFinal`: fundo `#0A2530`, `chamadaFinal.grande` em `clamp(56px, 11vw, 168px)`, peso 700, `font-stretch: 85%`, botão do WhatsApp em Boia.
- [ ] **Passo 3:** `pnpm test` (menos a ordem com `instagram`, que fica vermelha até a Tarefa 10). Commit `feat: nova ordem da home e chamada final escura`.

### Tarefa 9: tipos e validação da resposta do Instagram

**Arquivos:** criar `src/lib/instagram.ts`, `src/lib/instagram.test.ts`, `public/instagram-exemplo.json`; modificar `src/tipos.ts`, `src/config.ts`.

**Interfaces (compartilhadas com a função da Tarefa 11):**
```ts
export interface PostInstagram {
  id: string
  tipo: 'imagem' | 'video' | 'carrossel'
  /** Imagem (ou capa do vídeo), https. */
  imagem: string
  /** Só em vídeo/Reel. */
  video?: string
  /** https://www.instagram.com/... */
  link: string
  legenda: string
  data: string // ISO
}
export interface RespostaInstagram {
  perfil: { usuario: string; foto: string; totalPosts: number }
  posts: PostInstagram[]
}
```
- `export function validarResposta(json: unknown): RespostaInstagram | null` em `src/lib/instagram.ts`.
- `config.instagram = { endpoint: '/instagram-exemplo.json', usuario: 'marestudio.dev', titulo: 'Acompanhe o estúdio no Instagram.', texto: 'Bastidores, modelos novos e sites saindo do forno.', botao: 'Seguir @marestudio.dev', url: 'https://www.instagram.com/marestudio.dev/', rotuloReel: 'Reel', rotuloPost: 'Abrir no Instagram' }` (textos TEXTO NOVO). `endpoint` muda para `'/api/instagram'` na Tarefa 12.
- `public/instagram-exemplo.json`: 4 posts no formato acima, com `link` dos posts reais (`/reel/Dg3yOWkJlik/`, `/p/Dg31cWaG9tr/`, `/p/Dg313Bnmywy/`, `/p/Dg5RS9yG4ye/`) e imagens locais `public/instagram-exemplo/*.webp` (capas tiradas de `/mnt/project-files/instagram/feed/`: post3-projetos-reais-1, post1-quem-somos-1, post2 3-jeitos 1, e o quadro do logo do Reel). Só para desenvolvimento e para o PR 2; sai na Tarefa 12.

- [ ] **Passo 1: testes que falham**
  - `aceita a resposta de exemplo` (`validarResposta(exemplo)?.posts.length === 4`).
  - `rejeita: não-objeto, sem perfil, posts não-array` → `null`.
  - `descarta post com imagem não-https ou link fora de instagram.com` (os outros continuam).
  - `sem nenhum post válido → null` (a seção some).
  - `legenda cortada em 120 caracteres com "…"`.
  - `no máximo 12 posts, Reel/vídeo mais recente primeiro, demais por data decrescente`.
  - Aceita `imagem` relativa (`/instagram-exemplo/...` ou `/api/instagram/midia?...`) além de https.
- [ ] **Passo 2:** → FAIL. **Passo 3:** implementar. **Passo 4:** → PASS. Commit `feat: tipos e validação do Instagram`.

### Tarefa 10: seção do Instagram em faixa

**Arquivos:** criar `src/composables/useInstagram.ts`, `src/components/SecaoInstagram.vue`, `src/components/SecaoInstagram.test.ts`; modificar `HomeView.vue`.

**Interfaces:**
- `export function useInstagram(alvo: Ref<HTMLElement | null>, endpoint: string): { dados: Ref<RespostaInstagram | null>; estado: Ref<'esperando' | 'ok' | 'erro'> }`: busca uma vez quando o alvo chega a 800px da tela (`useIntersectionObserver`, `rootMargin: '800px'`), passa por `validarResposta`; qualquer erro/`null` → `estado = 'erro'`.
- `SecaoInstagram.vue`: props `textos: VitrineConfig['instagram']`, `dados: RespostaInstagram | null`, `modo: 'faixa' | 'texto'` (`'texto'` = só título, texto e botão; usado no desktop com viajante, Tarefa 15). `id="instagram"`. Com `dados = null` e modo faixa → não renderiza nada (`v-if` na `section` inteira).

- [ ] **Passo 1: testes que falham**
  - `sem dados não renderiza a seção`.
  - `com 4 posts: 4 links para o Instagram com target="_blank" e rel="noopener"`, o primeiro com o rótulo `'Reel'`.
  - `com 1 post: mostra 1 cartão e o botão Seguir` (sem placeholders vazios).
  - `imagem que falha some` (`trigger('error')` na `img` do 2º post → restam 3 links).
  - `modo texto não mostra a faixa, mas mostra o botão Seguir para config.instagram.url`.
- [ ] **Passo 2:** → FAIL. **Passo 3:** implementar: faixa horizontal `scroll-snap-type: x mandatory`, cartões 4:5 com `loading="lazy"`, `width`/`height` fixos, `referrerpolicy="no-referrer"`; Reel com ícone de play, sem `<video>` na faixa. **Passo 4:** → PASS (incluindo o teste de ordem da Tarefa 8).
- [ ] **Passo 5:** `pnpm build`; abrir PR `feat/secoes-home → dev`; conferir o preview em 390px e 1366px (screenshots no PR). Merge na `dev`; `dev → main` só com OK do Arthur, que também aprova os TEXTOS NOVOS.

---

## PR 3: Instagram em tempo real (branch `feat/instagram-api`)

**Antes (Arthur, logado, com o Claude guiando no Chrome):** criar o app na Meta for Developers (Business) com o produto "API do Instagram com login do Instagram", adicionar @marestudio.dev, gerar o token com `instagram_business_basic`; `wrangler pages secret put IG_TOKEN --project-name=mare-studio`; criar o KV: `wrangler kv namespace create mare-instagram` e passar o `id`.

### Tarefa 11: lógica da função (pura e testada)

**Arquivos:** criar `functions/lib/instagramMeta.ts`, `functions/lib/instagramMeta.test.ts`, `tsconfig.functions.json` (estende o node, `types: ["@cloudflare/workers-types"]`, `include: ["functions/**/*.ts"]`), referenciar em `tsconfig.json`; `pnpm add -D @cloudflare/workers-types`.

**Interfaces:**
- `export function montarResposta(perfil: PerfilMeta, midias: MidiaMeta[], urlMidia: (u: string) => string): RespostaInstagram` (`IMAGE` → `imagem`; `VIDEO` → `video = media_url`, `imagem = thumbnail_url`; `CAROUSEL_ALBUM` → `imagem` = primeira imagem de `children`; `link = permalink`; `legenda = caption ?? ''`; `data = timestamp`; toda URL de imagem passa por `urlMidia`).
- `export function precisaRenovar(expiraEm: number | null, agora: number): boolean` (`null` → `true`; `expiraEm - agora < 10 * 86_400_000` → `true`).
- `export function hostPermitido(url: string): boolean` (só `https:` e host terminando em `.cdninstagram.com` ou `.fbcdn.net`).
- `export async function responderInstagram(deps: { token: () => Promise<string>; fetch: typeof fetch }): Promise<Response>`: chama `https://graph.instagram.com/me?fields=username,profile_picture_url,media_count` e `https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,children{media_type,media_url,thumbnail_url}&limit=12`; sucesso → `200`, `Content-Type: application/json`, `Cache-Control: public, max-age=300`; erro da Meta ou rede → `503`, `Cache-Control: no-store`, corpo `{"erro":"indisponivel"}` (nunca devolve o token nem a mensagem da Meta).
- Tipos `PerfilMeta` e `MidiaMeta` no mesmo arquivo, espelhando os campos acima.
- Importa `RespostaInstagram` de `src/tipos.ts` e passa o resultado por `validarResposta` de `src/lib/instagram.ts` antes de responder.

- [ ] **Passo 1: testes que falham**
  - `IMAGE, VIDEO e CAROUSEL_ALBUM viram imagem, video e carrossel` (com fixtures mínimas).
  - `precisaRenovar`: `null → true`; faltando 9 dias → `true`; 11 dias → `false`.
  - `hostPermitido`: `https://scontent-gru2-1.cdninstagram.com/x.jpg` → `true`; `http://…cdninstagram.com` → `false`; `https://evil.com/?h=cdninstagram.com` → `false`; `https://cdninstagram.com.evil.com/` → `false`.
  - `Meta 500 → 503 sem token no corpo` (fetch falso; `expect(await r.text()).not.toContain(token)`).
  - `sucesso → 200 com max-age=300`.
- [ ] **Passo 2:** `pnpm vitest run functions` → FAIL. **Passo 3:** implementar. **Passo 4:** → PASS. Commit `feat: lógica da função do Instagram`.

### Tarefa 12: rotas na Cloudflare, cache, KV e renovação

**Arquivos:** criar `functions/api/instagram.ts`, `functions/api/instagram/midia.ts`, `functions/lib/tokenInstagram.ts`, `functions/lib/tokenInstagram.test.ts`, `wrangler.toml`; modificar `src/config.ts` (`instagram.endpoint: '/api/instagram'`), remover `public/instagram-exemplo.json` e `public/instagram-exemplo/` (mover o JSON para fixture de teste em `src/lib/__fixtures__/instagram.json`), `docs/DEPLOY.md`.

**Interfaces:**
- `wrangler.toml`: `name = "mare-studio"`, `pages_build_output_dir = "dist"`, `compatibility_date = "2026-12-01"`, `[[kv_namespaces]] binding = "IG_KV"`, `id = "<id do Arthur>"`.
- `Env = { IG_TOKEN: string; IG_KV: KVNamespace }`.
- `tokenInstagram.ts`: `export async function tokenAtual(env: Env, agora: number, fetch: typeof fetch, aoRenovar: (p: Promise<unknown>) => void): Promise<string>`: lê `ig:token` do KV (`{ token: string; expiraEm: number | null }`), senão usa `env.IG_TOKEN` com `expiraEm: null`; se `precisaRenovar`, agenda (via `aoRenovar`, que no handler é `waitUntil`) `GET https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=…` e grava `{ token, expiraEm: agora + expires_in * 1000 }`; falha na renovação não quebra a resposta.
- `functions/api/instagram.ts`: `onRequestGet` usa `caches.default` com a própria URL como chave; acerto → devolve; erro → `responderInstagram` e `cache.put` só se `200`. `urlMidia = (u) => '/api/instagram/midia?u=' + encodeURIComponent(u)`.
- `functions/api/instagram/midia.ts`: `onRequestGet` lê `u`, `hostPermitido(u)` senão `400`; repassa o corpo da Meta com `Content-Type` original e `Cache-Control: public, max-age=3600`; não grava nada.

- [ ] **Passo 1: testes que falham (`tokenInstagram.test.ts`)** com KV falso em memória:
  - `KV vazio → usa IG_TOKEN e agenda renovação`.
  - `KV com 30 dias de folga → usa o do KV e não renova`.
  - `renovação grava token novo e expiraEm = agora + expires_in*1000`.
  - `renovação que falha mantém o token antigo`.
- [ ] **Passo 2:** → FAIL. **Passo 3:** implementar. **Passo 4:** → PASS.
- [ ] **Passo 5:** `pnpm build && pnpm exec wrangler pages dev dist` com `.dev.vars` (`IG_TOKEN=…`, só local, já no `.gitignore`): `curl -s localhost:8788/api/instagram | head -c 400` mostra JSON com `perfil.usuario = "marestudio.dev"`; segunda chamada vem do cache.
- [ ] **Passo 6:** PR `feat/instagram-api → dev`; no preview, abrir a home no Chrome do Arthur e conferir que as imagens carregam (sem erro de `Cross-Origin-Resource-Policy` no console). `docs/DEPLOY.md` ganha a seção "Instagram" (segredo, KV, como trocar o token). Commit, merge na `dev`; `dev → main` só com OK do Arthur.

---

## PR 4: celular viajante no desktop (branch `feat/celular-viajante`)

### Tarefa 13: paradas e telas novas do celular

**Arquivos:** criar `src/lib/viajante.ts`, `src/lib/viajante.test.ts`, `src/components/telas/TelaPlano.vue`, `src/components/telas/TelaConversa.vue`, `src/components/telas/TelaPerfilInstagram.vue`, `src/components/telas/Telas.test.ts`; modificar `src/config.ts`/`src/tipos.ts` (bloco `viajante`).

**Interfaces:**
```ts
export type TelaViajante =
  | { tipo: 'modelo'; slug: string }
  | { tipo: 'plano'; indice: number }
  | { tipo: 'trabalho'; slug: string }
  | { tipo: 'painel' }
  | { tipo: 'conversa'; passo: number } // 0..3, -1 = "Oi! Quero uma prévia."
  | { tipo: 'instagram' }
export type Lado = 'direita' | 'esquerda' | 'centro' | 'fora'
export interface Parada { secao: string; lado: Lado; tela: TelaViajante | null }
export const PARADAS: Parada[] // provas(direita, modelo ativo), precos(direita, plano 0), no-ar(esquerda, primeiro trabalho),
                                // painel(esquerda, painel), passos(direita, conversa 0), quem(fora), instagram(direita, instagram),
                                // perguntas(fora), contato(direita, conversa -1)
export function usarViajante(largura: number, reduzirMovimento: boolean): boolean // largura >= 1024 && !reduzir
export function telaEfetiva(parada: Parada, forcada: TelaViajante | null, temInstagram: boolean): { tela: TelaViajante | null; lado: Lado }
// forcada (hover) vence; parada 'instagram' sem dados → lado 'fora'
```
- `config.viajante.conversa` (TEXTO NOVO), mensagens da `TelaConversa`:
  - passo 0: cliente `'Oi! Vi o site de vocês. Queria uma página para a minha confeitaria.'`; nós `'Oi! Me conta como funciona e manda o Instagram de vocês.'`
  - passo 1: nós `'Mandei a proposta: escopo, prazo e preço. Começamos com 50%.'`
  - passo 2: nós `'Primeira versão no ar! Abre no celular e me diz o que ajustar.'`
  - passo 3: nós `'Site publicado no seu domínio .com.br.'`
  - passo -1: cliente `'Oi! Quero uma prévia.'`
- `TelaPlano`: `indice` 0 → `TelaModelo` do segmento ativo; 1 → página "Sobre" (foto + 3 blocos de texto do modelo ativo); 2 → mini painel (lista de itens com preço editável, visual da `DemoPainel`); 3 → agenda (5 horários, 2 ocupados).
- `TelaPerfilInstagram`: props `dados: RespostaInstagram`; cabeçalho (foto, `@usuario`, `totalPosts` posts), primeiro post de vídeo em `<video muted loop playsinline preload="none">` que só toca quando visível, grade 3 colunas do resto; cada post é `<a target="_blank" rel="noopener">`; rola dentro da tela (`overflow-y: auto`, `overscroll-behavior: contain`).

- [ ] **Passo 1: testes que falham**
  - `PARADAS cobre todas as seções da home, na ordem` (mesma lista de ids da Tarefa 8, sem `hero`).
  - `usarViajante(1024,false)=true; (1023,false)=false; (1440,true)=false`.
  - `telaEfetiva: hover vence a parada; instagram sem dados → lado fora`.
  - `Telas.test`: `TelaConversa passo 2 mostra as mensagens dos passos 0 a 2 e não a do 3`; `TelaPerfilInstagram com 1 post não deixa célula vazia na grade`; `TelaPlano 3 mostra 5 horários`.
- [ ] **Passo 2:** → FAIL. **Passo 3:** implementar. **Passo 4:** → PASS. Commit `feat: paradas e telas do celular viajante`.

### Tarefa 14: integrar o GSAP só no desktop

**Arquivos:** `pnpm add gsap`; criar `src/composables/useViajante.ts`, `src/composables/useViajante.test.ts`.

**Interfaces:**
- `export function useViajante(opcoes: { camada: Ref<HTMLElement | null>; ativo: Ref<boolean>; secoes: () => HTMLElement[]; aoParar: (secao: string) => void; carregarGsap?: () => Promise<{ gsap: typeof import('gsap').gsap; ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger }> }): { pronto: Ref<boolean> }`.
  - `ativo` true → `carregarGsap()` (padrão: `Promise.all([import('gsap'), import('gsap/ScrollTrigger')])`), registra o plugin, cria um `ScrollTrigger.create({ trigger, start: 'top 60%', end: 'bottom 40%', onToggle })` por seção (**sem `pin`**), e anima a camada com `gsap.to(camada, { x, opacity, scale, duration: 0.7, ease: 'power3.inOut', overwrite: 'auto' })` conforme o `Lado`.
  - `ativo` false (ou desmontar) → `kill()` em todos os triggers e `gsap.set(camada, { clearProps: 'all' })`.
- [ ] **Passo 1: testes que falham** com `carregarGsap` falso (objetos espiões):
  - `não carrega GSAP quando ativo = false`.
  - `cria um trigger por seção e nenhum com pin`.
  - `ao ficar inativo, mata todos os triggers`.
  - `onToggle de entrada chama aoParar(id da seção)`.
- [ ] **Passo 2:** → FAIL. **Passo 3:** implementar. **Passo 4:** → PASS.
- [ ] **Passo 5:** `pnpm build && ! grep -l ScrollTrigger dist/assets/index-*.js` (o GSAP só pode estar em chunk separado). Commit `feat: GSAP carregado só para o celular viajante`.

### Tarefa 15: celular viajante na home

**Arquivos:** criar `src/components/CelularViajante.vue`, `src/components/CelularViajante.test.ts`; modificar `HomeView.vue`, `HeroMare.vue` (expor `retanguloCelular(): DOMRect`), `DemoPainel.vue` (prop `semSite?: boolean` e evento `itens: [[string, number][]]`), `SecaoCanais`/`SecaoNoAr` (já emitem `focar`), `SecaoInstagram` (`modo`).

**Interfaces:**
- `CelularViajante.vue`: props `tela: TelaViajante | null`, `modelo: ModeloExemplo`, `planos`, `trabalhos: Trabalho[]`, `itensPainel: [string, number][]`, `instagram: RespostaInstagram | null`, `reduzirMovimento: boolean`; `position: fixed`, `aria-hidden="true"` exceto quando `tela.tipo === 'instagram'`; reaproveita a moldura de `CelularModelo.vue` e a troca "água cobrindo" dele para mudar de tela.
- `HomeView`: `ativoViajante = computed(() => usarViajante(largura, reduzirMovimento))` com `useWindowSize`; `paradaAtual`, `forcada` (de `focar` de Canais/No ar; volta a `null` ao sair da seção); passa `modo="texto"` ao Instagram e `semSite` ao painel só quando `ativoViajante`.
- Passagem do hero: quando a seção `provas` entra, a camada começa com `gsap.set` no `retanguloCelular()` do hero e o celular do hero fica com `visibility: hidden` enquanto o viajante está visível (e volta ao subir de novo para o hero).

- [ ] **Passo 1: testes que falham**
  - `CelularViajante`: `tela plano 2 mostra o mini painel`; `tela instagram sem aria-hidden e com links`; `tela null fica invisível (opacity 0 via classe)`.
  - `HomeView`: `com largura 1366 e sem reduzir movimento, Instagram em modo texto e painel sem site`; `com 390 ou com reduzir movimento, sem CelularViajante e Instagram em faixa`; `trocar a largura de 1366 para 800 desmonta o viajante` (cobre o item 3 do foco de revisão).
- [ ] **Passo 2:** → FAIL. **Passo 3:** implementar (frontend-design para posições, curva e tamanho; cada seção do desktop deixa espaço do lado em que o celular para). **Passo 4:** → PASS; `pnpm test && pnpm build`.
- [ ] **Passo 5:** commit `feat: celular atravessa a home no desktop`.

### Tarefa 16: verificação final e PR

- [ ] **Passo 1:** PR `feat/celular-viajante → dev`. No preview, no notebook do Arthur: `medirRolagem()` adaptado para a página toda (rolar do topo ao rodapé em 15 s) → `quadrosLongos = 0` na mediana de 3.
- [ ] **Passo 2:** Lighthouse mobile da home no preview ≥ 90 (anotar no PR); screenshots 390 × 844 e 1366 × 768 de cada parada; teste com "reduzir movimento" ligado (DevTools → Rendering) mostrando a versão em blocos.
- [ ] **Passo 3:** navegar pelas âncoras do cabeçalho (`#precos`, `#quem`) e pelo "Ver modelos" do hero (`#no-ar`): todas param no lugar certo.
- [ ] **Passo 4:** merge na `dev`; `dev → main` só com OK do Arthur. Atualizar `docs/PLANO-TAREFAS.md` com o que foi feito.
