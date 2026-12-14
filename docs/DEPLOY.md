# Deploy da vitrine

O deploy é automático pela GitHub Action `.github/workflows/deploy.yml`:

| Evento | O que acontece |
|---|---|
| merge/push na `main` | testes + build + deploy em produção: https://mare-studio.pages.dev |
| merge/push na `dev` | testes + build + deploy de preview: https://dev.mare-studio.pages.dev |
| PR para `dev` ou `main` | só testes + build (aparece como check no PR) |

Se os testes ou o build falharem, nada é publicado. Para rodar de novo na mão:
aba **Actions** → **Deploy da vitrine** → **Run workflow**.

## Configuração (uma vez só)

O repositório precisa de dois segredos em **Settings → Secrets and variables → Actions**:

- `CLOUDFLARE_API_TOKEN`: token da Cloudflare com a permissão **Account · Cloudflare Pages · Edit**.
- `CLOUDFLARE_ACCOUNT_ID`: ID da conta (aparece em `npx wrangler whoami` ou na barra lateral de Workers & Pages).

## Deploy manual (plano B)

No PowerShell, um comando por linha:

```
git checkout main
git pull
pnpm install
pnpm build
npx wrangler pages deploy dist --project-name mare-studio --branch main
```

## Instagram

A seção do Instagram lê `/api/instagram`, uma Cloudflare Pages Function (`functions/api/instagram.ts`) que consulta a API do Instagram com Instagram Login. O token fica só no servidor. As imagens e os vídeos passam por `/api/instagram/midia`, que só aceita endereços do CDN da Meta. Se a Meta falhar, o token vencer ou não houver token configurado, a função responde 503 e a seção some do site.

### O que falta fazer (uma vez só)

1. Criar o app na Meta: em https://developers.facebook.com/apps, criar um app e adicionar o produto **Instagram** com **Instagram Login** (conta profissional `marestudio.dev`).
2. Pedir a permissão `instagram_business_basic` e adicionar a conta como testadora, se o app estiver em modo de desenvolvimento.
3. Gerar o token de longa duração (60 dias) pelo painel do produto Instagram.
4. Salvar o token como segredo `IG_TOKEN`: no painel da Cloudflare, **Workers & Pages → mare-studio → Settings → Variables and Secrets** (em Production e em Preview), ou no terminal: `npx wrangler pages secret put IG_TOKEN --project-name mare-studio`.
5. Criar o KV: `npx wrangler kv namespace create IG_KV` e copiar o `id` que aparece. No `wrangler.toml`, o bloco `[[kv_namespaces]]` está comentado (com um `id` que não existe, o deploy falharia): tire os `#` das três linhas e troque `<id do KV>` pelo `id` de verdade, no mesmo commit. Depois, em **Settings → Bindings**, conferir que `IG_KV` está ligado ao projeto. Enquanto o KV não existir, a função usa só o `IG_TOKEN` e não renova o token; sem `IG_TOKEN`, responde 503 sem chamar a Meta.
6. Fazer um novo deploy (merge na `dev` ou na `main`).

### Como funciona a renovação

O token vale 60 dias. A função guarda o token atual no KV (chave `ig:token`) e, quando faltam menos de 10 dias para vencer, renova sozinha e grava o novo. Se o KV estiver vazio, usa o segredo `IG_TOKEN`. Uma renovação que falha não quebra o site; a próxima visita tenta de novo.

### Como trocar o token

Gere um token novo no painel da Meta, atualize o segredo `IG_TOKEN` e apague a chave do KV para a função começar pelo token novo: `npx wrangler kv key delete ig:token --binding IG_KV --remote`.

### Teste local

Crie `.dev.vars` com `IG_TOKEN=...` (já ignorado pelo git) e rode `pnpm build` e `npx wrangler pages dev dist`. Nunca coloque o token em arquivo versionado.
