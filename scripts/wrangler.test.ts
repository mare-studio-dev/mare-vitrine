// O deploy (wrangler pages deploy) falha se o wrangler.toml tiver um KV com id que não existe.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, test } from 'vitest'

const toml = readFileSync(resolve(__dirname, '../wrangler.toml'), 'utf8')
const ativas = toml.split('\n').filter((l) => !l.trimStart().startsWith('#'))

test('wrangler.toml não liga KV com id de exemplo (o bloco fica comentado até existir o KV)', () => {
  expect(ativas.join('\n')).not.toMatch(/kv_namespaces/)
  expect(ativas.join('\n')).not.toMatch(/COLOQUE_AQUI/)
  expect(toml).toMatch(/^#\s*\[\[kv_namespaces\]\]/m)
})
