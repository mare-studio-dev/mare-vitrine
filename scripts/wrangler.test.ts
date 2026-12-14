// O deploy (wrangler pages deploy) falha se o wrangler.toml tiver um KV com id que não existe.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, test } from 'vitest'

const toml = readFileSync(resolve(__dirname, '../wrangler.toml'), 'utf8')
const ativas = toml
  .split('\n')
  .filter((l) => !l.trimStart().startsWith('#'))
  .join('\n')

test('wrangler.toml só liga o KV com um id real (32 hex), nunca um id de exemplo', () => {
  expect(ativas).not.toMatch(/COLOQUE_AQUI|<id do KV>/)
  const ids = [...ativas.matchAll(/^\s*id\s*=\s*"([^"]*)"/gm)].map((m) => m[1])
  for (const id of ids) expect(id).toMatch(/^[0-9a-f]{32}$/)
})

test('o binding do KV do Instagram se chama IG_KV', () => {
  if (/kv_namespaces/.test(ativas)) expect(ativas).toMatch(/binding\s*=\s*"IG_KV"/)
})
