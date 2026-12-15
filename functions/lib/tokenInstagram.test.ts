import { describe, expect, it, vi } from 'vitest'
import { tokenAtual } from './tokenInstagram'
import type { Env } from './tokenInstagram'

const DIA = 86_400_000
const AGORA = 1_800_000_000_000

function kvFalso(inicial: Record<string, string> = {}) {
  const dados = new Map(Object.entries(inicial))
  const kv = {
    get: vi.fn(async (k: string) => dados.get(k) ?? null),
    put: vi.fn(async (k: string, v: string) => {
      dados.set(k, v)
    }),
  }
  return { kv, dados }
}

function montar(inicial: Record<string, string> = {}) {
  const { kv, dados } = kvFalso(inicial)
  const env = { IG_TOKEN: 'token-do-segredo', IG_KV: kv } as unknown as Env
  const agendadas: Promise<unknown>[] = []
  const aoRenovar = (p: Promise<unknown>) => void agendadas.push(p)
  return { env, kv, dados, agendadas, aoRenovar }
}

const respostaRenovacao = (token: string, expires_in: number) =>
  vi.fn(async () => new Response(JSON.stringify({ access_token: token, expires_in }), { status: 200 })) as unknown as typeof fetch

describe('tokenAtual', () => {
  it('KV vazio: usa IG_TOKEN e agenda renovação', async () => {
    const { env, agendadas, aoRenovar } = montar()
    const f = respostaRenovacao('novo', 5_184_000)
    const token = await tokenAtual(env, AGORA, f, aoRenovar)
    expect(token).toBe('token-do-segredo')
    expect(agendadas).toHaveLength(1)
    await Promise.all(agendadas)
    const url = (f as unknown as ReturnType<typeof vi.fn>).mock.calls[0][0] as string
    expect(url).toContain('https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token')
    expect(url).toContain('access_token=token-do-segredo')
  })

  it('KV com 30 dias de folga: usa o do KV e não renova', async () => {
    const { env, agendadas, aoRenovar } = montar({
      'ig:token': JSON.stringify({ token: 'do-kv', expiraEm: AGORA + 30 * DIA }),
    })
    const f = respostaRenovacao('novo', 1)
    expect(await tokenAtual(env, AGORA, f, aoRenovar)).toBe('do-kv')
    expect(agendadas).toHaveLength(0)
    expect(f).not.toHaveBeenCalled()
  })

  it('renovação grava token novo e expiraEm = agora + expires_in*1000', async () => {
    const { env, dados, agendadas, aoRenovar } = montar()
    await tokenAtual(env, AGORA, respostaRenovacao('novo', 5_184_000), aoRenovar)
    await Promise.all(agendadas)
    expect(JSON.parse(dados.get('ig:token')!)).toEqual({ token: 'novo', expiraEm: AGORA + 5_184_000_000 })
  })

  it('renovação que falha mantém o token antigo', async () => {
    const { env, dados, agendadas, aoRenovar } = montar({
      'ig:token': JSON.stringify({ token: 'antigo', expiraEm: AGORA + 2 * DIA }),
    })
    const falha = vi.fn(async () => new Response('erro', { status: 400 })) as unknown as typeof fetch
    expect(await tokenAtual(env, AGORA, falha, aoRenovar)).toBe('antigo')
    await expect(Promise.all(agendadas)).resolves.toBeDefined()
    expect(JSON.parse(dados.get('ig:token')!).token).toBe('antigo')
  })

  it('renovação que lança erro de rede não rejeita a promessa agendada', async () => {
    const { env, agendadas, aoRenovar } = montar()
    const rede = vi.fn(async () => {
      throw new Error('rede')
    }) as unknown as typeof fetch
    await tokenAtual(env, AGORA, rede, aoRenovar)
    await expect(Promise.all(agendadas)).resolves.toBeDefined()
  })

  it('sem o binding IG_KV: usa IG_TOKEN e nunca tenta renovar', async () => {
    const agendadas: Promise<unknown>[] = []
    const f = vi.fn() as unknown as typeof fetch
    const env = { IG_TOKEN: 'token-do-segredo' } as unknown as Env
    expect(await tokenAtual(env, AGORA, f, (p) => void agendadas.push(p))).toBe('token-do-segredo')
    expect(agendadas).toHaveLength(0)
    expect(f).not.toHaveBeenCalled()
  })

  it('sem token nenhum (KV vazio e sem IG_TOKEN): devolve null e não renova', async () => {
    const { kv } = kvFalso()
    const agendadas: Promise<unknown>[] = []
    const f = vi.fn() as unknown as typeof fetch
    const env = { IG_KV: kv } as unknown as Env
    expect(await tokenAtual(env, AGORA, f, (p) => void agendadas.push(p))).toBeNull()
    expect(agendadas).toHaveLength(0)
    expect(f).not.toHaveBeenCalled()
  })

  it('sem KV e sem IG_TOKEN: devolve null', async () => {
    const env = {} as unknown as Env
    expect(await tokenAtual(env, AGORA, vi.fn() as unknown as typeof fetch, () => {})).toBeNull()
  })

  describe('log de erro da renovação', () => {
    const espiar = () => vi.spyOn(console, 'error').mockImplementation(() => {})
    const texto = (e: ReturnType<typeof espiar>) => e.mock.calls.flat().map(String).join(' | ')

    it('Meta recusando a renovação registra o status, sem o token', async () => {
      const e = espiar()
      const { env, agendadas, aoRenovar } = montar()
      const falha = vi.fn(async () => new Response('erro token-do-segredo', { status: 400 })) as unknown as typeof fetch
      await tokenAtual(env, AGORA, falha, aoRenovar)
      await Promise.all(agendadas)
      expect(texto(e)).toMatch(/^instagram: .*renova.*400/)
      expect(texto(e)).not.toContain('token-do-segredo')
      e.mockRestore()
    })

    it('erro de rede com a URL na mensagem registra sem o token', async () => {
      const e = espiar()
      const { env, agendadas, aoRenovar } = montar()
      const rede = vi.fn(async (u: string) => {
        throw new Error('falhou ' + u)
      }) as unknown as typeof fetch
      await tokenAtual(env, AGORA, rede, aoRenovar)
      await Promise.all(agendadas)
      expect(texto(e)).toMatch(/^instagram: .*renova/)
      expect(texto(e)).not.toContain('token-do-segredo')
      expect(texto(e)).not.toContain('access_token')
      e.mockRestore()
    })

    it('resposta sem access_token registra o motivo', async () => {
      const e = espiar()
      const { env, agendadas, aoRenovar } = montar()
      const estranha = vi.fn(async () => new Response('{}', { status: 200 })) as unknown as typeof fetch
      await tokenAtual(env, AGORA, estranha, aoRenovar)
      await Promise.all(agendadas)
      expect(texto(e)).toMatch(/^instagram: .*renova/)
      e.mockRestore()
    })
  })
})
