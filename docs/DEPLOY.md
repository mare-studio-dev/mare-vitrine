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
