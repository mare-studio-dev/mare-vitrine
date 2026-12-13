# Home da vitrine: celular como fio condutor + Instagram + hero mais leve

Data: 13/12/2026 · Repo: `mare-studio-dev/mare-vitrine` (main `5ac8730`) · Pedido: Arthur

## 1. Intenção

O hero novo (foto → cartão, ondas em vídeo, celular que sobe com o modelo do segmento) subiu o nível da vitrine. O que vem depois dele ainda é uma pilha de 9 blocos independentes. A ideia é fazer o resto da home ficar no mesmo nível, usando como referência o site do "Blip Studios" (vídeo que o Arthur gravou): **um objeto só (lá, uma TV) atravessa a página inteira e reage ao que o visitante faz**. No nosso caso, esse objeto é **o celular do hero**.

Junto com isso, entra o **Instagram @marestudio.dev** no site, com os posts reais puxados pela API da Meta. Ele serve para provar a quem chega que o estúdio está ativo e é de verdade. Não substitui o "peça uma prévia" no WhatsApp.

Por fim, o **hero trava um pouco ao rolar** no notebook do Arthur. A correção precisa manter a qualidade do vídeo.

## 2. Decisões do Arthur (13/12)

- **Fio condutor no computador (≥1024px):** o celular sai do hero e acompanha a página, trocando de tela e de posição a cada seção.
- **No celular (mobile) e em tablet:** blocos independentes, sem o aparelho viajando.
- **Instagram, opção A:** quando a página chega na seção, o celular que vinha descendo vira o perfil @marestudio.dev, com posts reais e o Reel mais recente tocando sem som. No mobile, vira uma faixa de posts para arrastar.
- **Animação com GSAP + ScrollTrigger.**
- **Otimizar o hero** sem diminuir a qualidade do vídeo (continua 1080p).

## 3. Objetivos, não objetivos e anti-objetivos

**Objetivos**
- No desktop, quem rola a home sente que é **uma história só**, com o celular presente do hero até o "chama no WhatsApp".
- Cada seção continua dizendo o que diz hoje: preço "a partir de", prazos, painel, quem faz, perguntas. O conteúdo continua em `src/config.ts`.
- Instagram em tempo real (até ~5 min), direto da API da Meta, sem baixar posts e sem mexer em código.
- Hero sem engasgo ao rolar no notebook do Arthur.

**Não objetivos (desta vez)**
- **Depoimentos.** Hoje só o Ramon é cliente real; um baralho com uma carta só fica pior do que não ter. Entra quando Marinelli e Manuela entregarem.
- **Cursor líquido** como a mancha vermelha do Blip. Fica de fora da v1 (minha decisão): é o elemento mais "efeito pelo efeito", não funciona no toque e o Arthur já reclamou de coisas com "cara de IA". Dá para testar depois, como um extra.
- Páginas `/modelos` e `/modelos/<slug>`: não mudam.

**Anti-objetivos (se acontecer, falhou mesmo funcionando)**
- Lighthouse mobile caindo abaixo de 90. O mobile **não baixa o GSAP**.
- Rolagem travando no desktop. Trocar um engasgo no hero por outro no resto da página.
- Misturar modelo fictício com cliente real. Brisa Doce, Lume do Mar, Aurora e Navalha 47 sempre com o rótulo "modelo"; Ramon é "cliente"; Pires, Fluxo e HackIFC são "projeto".
- Instagram quebrado na tela por causa de token vencido ou Meta fora. Nesse caso a seção some, nunca aparece vazia ou com imagem quebrada.
- Texto público dividindo papéis entre Arthur e Renan, ou citando MetFlix ou Artelie.

## 4. Abordagens consideradas (Arthur escolheu a 2)

1. **Celular grudado na lateral, trocando de tela** (CSS `position: sticky` + IntersectionObserver). Leve e sem biblioteca, mas o celular só troca de tela, sem "voar".
2. **GSAP ScrollTrigger (escolhida).** O celular voa entre posições, escala e troca de tela sincronizado com a rolagem; é o mais próximo do Blip. Custa uns 40–70 KB a mais (só no desktop, com import dinâmico) e um segundo sistema de animação convivendo com o do hero. Desde 2025 o GSAP é grátis, plugins incluídos.
3. **Estender a conta manual do hero** (`useMare`/`lib/mare.ts`) para a página toda. Controle total, mas é o código mais difícil de manter.

**Instagram:** A (celular vira o perfil, escolhida), B (posts boiando na linha da maré) e C (grade com Reel em destaque). A é a que continua o fio condutor e fica bem com poucos posts (hoje são 3 posts e 1 Reel).

**Busca dos posts:** função na Cloudflare em tempo real (escolhida pelo Arthur: post novo aparece na hora, nada é baixado) ou GitHub Action diária baixando os posts (mais leve na tela, mas atraso de até 1 dia).

## 5. A página no desktop (≥1024px)

Sequência proposta. Os textos são os de hoje, salvo onde está marcado. O que o celular mostra em cada parada vai na coluna da direita.

| # | Seção | Layout | Celular |
|---|---|---|---|
| 0 | **Hero** (sem mudança visual) | como hoje | sobe com o modelo do segmento escolhido |
| 1 | **Faixa de provas** | frase curta, largura total | **passagem**: o aparelho do hero vira o "celular viajante" na mesma posição e tamanho, sem salto visível |
| 2 | **Canais** (hoje: Planos) | 4 planos como lista de "canais" à esquerda (nome, frase, prazo, "a partir de"); "extras" embaixo | à direita; passar o mouse ou focar um plano troca a tela: Landing → modelo do segmento ativo; Institucional → página "Sobre"; Painel → tela do painel; Sistema → agenda/pedidos |
| 3 | **No ar** (substitui o carrossel de modelos e os casos/projetos do "Quem faz") | linhas: miniatura, nome, rótulo (Cliente / Projeto / Modelo), segmento, "+" (sem coluna de ano: não temos esse dado e modelo fictício não tem ano) | à esquerda; passar o mouse ou focar uma linha mostra o print daquele trabalho no celular. O "+" **abre a linha ali mesmo** (acordeão) com o conteúdo que hoje está em `CasoDestaque`/`ListaProjetos` (lista de funções, prints desktop e celular, link). Nos modelos, a linha aberta tem o botão "Ver o modelo completo" → `/modelos/<slug>`. Sem rota nova |
| 4 | **Painel** (DemoPainel) | painel à direita | o celular é o "site" da demo: muda o preço no painel e o celular atualiza na hora |
| 5 | **Do primeiro oi ao site no ar** | frase grande + 4 passos | centro, depois de lado; cada passo mostra um momento de uma conversa no WhatsApp (oi → proposta → link de teste → site no ar) |
| 6 | **Quem faz** | Arthur e Renan | o celular sai de cena (desce/desvanece); a seção é das pessoas |
| 7 | **Instagram** | frase + botão "Seguir @marestudio.dev" à esquerda | volta e **vira o perfil**: cabeçalho (foto, nome, nº de posts), Reel mais recente tocando mudo, grade dos posts, rolável dentro da tela. Clicar num post abre o post no Instagram (nova aba) |
| 8 | **Perguntas** | lista enxuta | fora de cena |
| 9 | **Chama no WhatsApp** (ChamadaFinal) | fundo Fundo de baía `#0A2530`, frase gigante em Instrument Sans | volta pela última vez, mostrando a conversa com "Oi! Quero uma prévia" e o botão |

```
[hero: foto → cartão, ondas, celular sobe]
──────────── celular vira "viajante" ────────────
CANAIS  ▸ Landing page     a partir de R$ 600   │ ▯ tela do plano
        ▸ Site institucional                     │
        ▸ Site com painel  (destaque)            │
        ▸ Sistema sob medida                     │
▯ print do trabalho │ NO AR  Ramon Autopeças   Cliente  2025  +
                    │        Panificadora Pires Projeto       +
                    │        Brisa Doce        Modelo         +
▯ site da demo  ⇄  [ painel: mude um preço ]
"Do primeiro oi ao site no ar"  1 ▸ 2 ▸ 3 ▸ 4    ▯ conversa no WhatsApp
Arthur · Renan  (sem celular)
Siga @marestudio.dev  [Seguir]                   ▯ perfil com posts reais
Perguntas  (sem celular)
███ CHAMA NO WHATSAPP ███                         ▯ "Oi! Quero uma prévia"
```

**Regras de comportamento**
- Hover e foco do teclado fazem a mesma coisa. Toda troca de tela do celular é acompanhada de texto visível ao lado; o celular é decorativo para leitor de tela (`aria-hidden`), exceto na seção do Instagram, onde os links dos posts ficam acessíveis.
- **Reduzir movimento:** sem viagem e sem "scrub". O desktop cai no layout de blocos do mobile, com cada seção tendo o seu celular parado.
- Telas do celular são as imagens/componentes que já existem (`TelaModelo`, prints em `public/fotos`). As que faltam (institucional, sistema, conversa do WhatsApp, perfil) são componentes novos desenhados em HTML/CSS, não imagens geradas.
- Nomes de seção e textos novos (ex.: "Canais", "No ar") passam por revisão do Arthur antes de publicar. Os textos ficam em português correto e completo.

## 6. A página no mobile e no tablet (<1024px)

Mesma ordem, em blocos independentes, sem o GSAP:
- **Canais:** lista de planos em cartões, como hoje.
- **No ar:** linhas com miniatura; o "+" abre a linha com o mesmo conteúdo do desktop. Sem prévia no celular viajante.
- **Instagram:** título + faixa horizontal de posts (scroll-snap, 4:5), o Reel primeiro (só a capa, com ícone de play; tocar abre no Instagram), botão "Seguir".
- **Chamada final:** fundo escuro e frase grande também no mobile.
- A barra fixa do WhatsApp continua como hoje.

## 7. Instagram: como os posts chegam no site

**API:** Instagram API com login do Instagram (a Basic Display foi desligada em 04/12/2024). A conta @marestudio.dev é Criador, então serve. Permissão `instagram_business_basic`. Leitura:
`GET https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,children{media_type,media_url,thumbnail_url}` + `GET /me?fields=username,profile_picture_url,media_count`.

**Token:** longa duração (60 dias), renovável com `GET https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=…` (o token precisa ter mais de 24 h). Ele **nunca vai para o navegador**.

**Fluxo (tempo real, sem baixar posts — decisão do Arthur 13/12):**
1. **Cloudflare Pages Function** `functions/api/instagram.ts` (mesmo projeto `mare-studio`, sem servidor próprio). A cada chamada, ela consulta a API da Meta com o token guardado no servidor e devolve um JSON enxuto (perfil + 12 posts: tipo, `media_url`/`thumbnail_url`, `permalink`, legenda curta, data).
2. **Cache de borda de ~5 minutos** (Cache API da Cloudflare), para não chamar a Meta a cada visita nem bater no limite de requisições. Post novo aparece em até ~5 min.
3. O navegador carrega **as imagens e o Reel do CDN do Instagram** (os links vêm frescos da Meta a cada consulta, então não expiram na tela). Como o CDN da Meta pode recusar imagem exibida em outro site, elas passam pela rota `/api/instagram/midia`, que só repassa (aceita apenas hosts da Meta e não grava nada). Nada é baixado nem guardado no repositório. *(Decisão minha, no plano.)*
4. A seção só busca `/api/instagram` quando está chegando perto da tela (não pesa no carregamento inicial). Imagens com `loading="lazy"`, tamanho fixo 4:5 para não pular layout; o vídeo do Reel só no desktop.
5. **Token:** fica nas variáveis secretas do projeto na Cloudflare e numa chave do **Workers KV** (grátis). A própria função renova o token quando faltam menos de ~10 dias para vencer e grava o novo no KV. Não precisa de robô no GitHub nem de token do GitHub.
6. **Se a Meta falhar ou o token vencer:** a função responde vazio/erro e a seção **some** (no desktop o celular pula essa parada), sem buraco. Ela também registra o erro nos logs da Cloudflare.
7. Tipos e validação da resposta em `src/tipos.ts`; testes para o parser e para a regra de renovação.

**Limites aceitos:** as imagens vêm no tamanho/formato que a Meta entrega (sem WebP otimizado por nós), então a seção pesa um pouco mais; por isso ela é carregada só perto da tela e não entra na nota do Lighthouse do topo. Plano grátis da Cloudflare: 100 mil chamadas de função por dia, muito acima do nosso tráfego.

**Passos que só o Arthur faz (logado):** criar o app na Meta for Developers (tipo Business) com o produto Instagram, adicionar a conta @marestudio.dev, gerar o token, salvar como variável secreta `IG_TOKEN` no projeto `mare-studio` da Cloudflare e criar o KV de renovação. O Claude guia pelo Chrome, mas senhas, códigos e termos ficam com ele.

## 8. Hero: travamento ao rolar

**Como é hoje:** a cada quadro, `aplicar(p)` escreve `transform` em 12 elementos. A foto e o vídeo, ambos em tela cheia, fazem `scale` separado. O vídeo é 1080p a 24 fps, com `<source>` **WebM (VP9) antes do MP4 (H.264)**, e tem uma **`mask-image` em gradiente** para esconder o céu.

**Suspeitos, do mais provável ao menos:**
1. **`mask-image` num vídeo que escala a cada quadro.** A máscara não é composta pela GPU no Chrome, então cada quadro de rolagem repinta o vídeo mascarado em tela cheia.
2. **VP9 1080p decodificado sem aceleração.** Em muitos notebooks o VP9 vai para a CPU, enquanto o H.264 quase sempre tem decodificação por hardware. O navegador escolhe o WebM porque ele vem primeiro.
3. Foto e vídeo escalando como duas camadas grandes, em vez de uma.

**Processo:** primeiro medir, depois mexer. A medição é feita **no notebook do Arthur, pelo Claude no Chrome dele** (sem o Arthur precisar gravar nada): um script na página com `PerformanceObserver` de `long-animation-frame` enquanto rola o hero, e `navigator.mediaCapabilities.decodingInfo` para saber se VP9 e H.264 1080p são decodificados com eficiência (hardware). Medir antes e depois de cada correção, em produção e no preview da `dev`. Corrigir só o que a medição apontar. *(Decisão minha.)* Candidatos, todos sem perder qualidade:
- tirar a `mask-image`, "assando" a foto nítida do céu nos quadros do vídeo, que já é 1080p desde o PR #29, ou passando o recorte para um elemento separado que não escala;
- servir o MP4 H.264 primeiro, ou só ele, se a decodificação VP9 estiver em software;
- escalar um único contêiner (foto + vídeo juntos) em vez de dois.

**Critério de pronto:** nenhum quadro longo (>50 ms) durante a rolagem do hero no notebook do Arthur, medido como acima, e vídeo visualmente igual (mesma resolução). O Arthur confirma rolando.

## 9. Restrições técnicas

- Vue 3 + TS + Vite + Tailwind 4, pnpm, fonte só Instrument Sans (não voltar a Bricolage). Paleta da maré.
- GSAP e ScrollTrigger com `import()` dinâmico, só quando `min-width: 1024px` e sem "reduzir movimento". O hero mantém o `useMare` próprio. Decisão do construtor: se fica assim ou se o hero passa a ser dirigido pelo ScrollTrigger, desde que a rolagem use um único laço de `requestAnimationFrame` (`gsap.ticker`) e a passagem hero → viajante não dê salto.
- Animar só `transform` e `opacity` (a mesma regra que já está documentada em `useMare.ts`).
- Testes (Vitest) para a lógica pura: qual tela para qual seção, a escolha desktop/mobile e o validador da resposta de `/api/instagram`. Testes de componente seguindo o padrão atual (`*.test.ts` ao lado).
- Lighthouse mobile ≥ 90 (hoje 93–99).
- Fluxo Git: branch por tarefa → PR na `dev` (preview automático) → PR `dev → main` **só com OK do Arthur**.

## 10. Ordem sugerida de entrega (cada uma um PR)

1. **Hero mais leve**: medição + correção. Independente do resto, pode ir primeiro.
2. **Novas seções em blocos** (Canais, No ar, Chamada final escura, Instagram em faixa). Já vale para o mobile. O Instagram usa uma resposta de exemplo (mesmo formato da função) até o PR 3 entrar.
3. **Instagram: função na Cloudflare** (`/api/instagram`, cache, KV e renovação do token). Depende dos passos do Arthur na Meta, que ainda não foram feitos (13/12).
4. **Celular viajante no desktop** com GSAP, passando pelas paradas da tabela da seção 5.

## 11. Deixado para o construtor

Para onde vai o botão "Ver modelos" do hero (hoje `#modelos`) quando o carrossel sair (sugestão: `#no-ar`); como o celular viajante convive com a camada "site" da `DemoPainel`.


Tempo e curva das animações; distâncias de "pin"; como o perfil do Instagram rola dentro do celular; tamanhos exatos das imagens; nomes de componentes e arquivos; se a mudança de lado do celular acontece em todas as seções ou só em algumas.
