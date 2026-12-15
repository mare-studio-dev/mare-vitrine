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

A seção do Instagram lê `/api/instagram`, uma Cloudflare Pages Function (`functions/api/instagram.ts`) que consulta a API do Instagram com **login unificado** (`graph.facebook.com`). O token fica só no servidor. As imagens e os vídeos passam por `/api/instagram/midia`, que só aceita endereços do CDN da Meta. Se a Meta falhar, o token for revogado ou faltar configuração, a função responde 503 e a seção some do site.

Apps da Meta criados a partir de 2026 não podem mais usar a "API do Instagram com login do Instagram" (`graph.instagram.com`, token de 60 dias). Por isso a função usa o login unificado.

### Configuração (feita em 15/12/2026)

1. App **Mare Studio Vitrine** (id `1768871408142948`), caso de uso **API do Instagram**, ligado ao portfólio **Maré Studio** (id `1856628302354004`).
2. Configuração "API do Instagram (login unificado)": token de usuário do sistema que **não vence**.
3. `@marestudio.dev` adicionada como Testador do Instagram; o token sai em **Casos de uso → API do Instagram → Configuração da API com login unificado → 2. Gerar tokens de acesso**.
4. Segredo `IG_TOKEN`: no painel da Cloudflare, **Workers & Pages → mare-studio → Settings → Variables and Secrets** (em Production e em Preview), tipo *Secret*, ou no terminal: `npx wrangler pages secret put IG_TOKEN --project-name mare-studio`.
5. `IG_USER_ID`: identificação numérica da conta `@marestudio.dev` na Graph API. Não é segredo e fica em `[vars]` no `wrangler.toml` (com `wrangler.toml`, as variáveis comuns do painel são substituídas no deploy; os segredos não).
6. Fazer um novo deploy (merge na `dev` ou na `main`).

### Como trocar o token

O token não vence, mas para de funcionar se o app for removido do portfólio ou a conta sair dele. Nesse caso, gere outro no mesmo lugar do passo 3 e atualize o segredo `IG_TOKEN`. O KV `mare-studio-IG_KV` (id `341b28baf2b24be4a98735850497b966`) era da renovação do token antigo e não é mais usado; pode ser apagado.

### Teste local

Crie `.dev.vars` com `IG_TOKEN=...` e `IG_USER_ID=...` (já ignorado pelo git) e rode `pnpm build` e `npx wrangler pages dev dist`. Nunca coloque o token em arquivo versionado.
