import { describe, expect, it } from 'vitest'
import { credenciaisInstagram } from './tokenInstagram'

describe('credenciaisInstagram', () => {
  it('com IG_TOKEN e IG_USER_ID devolve os dois, sem espaços nas pontas', () => {
    expect(credenciaisInstagram({ IG_TOKEN: ' tok ', IG_USER_ID: ' 17841400000000000\n' })).toEqual({
      token: 'tok',
      usuarioId: '17841400000000000',
    })
  })

  it('sem token ou sem conta: null', () => {
    expect(credenciaisInstagram({})).toBeNull()
    expect(credenciaisInstagram({ IG_TOKEN: 'tok' })).toBeNull()
    expect(credenciaisInstagram({ IG_USER_ID: '123' })).toBeNull()
    expect(credenciaisInstagram({ IG_TOKEN: '  ', IG_USER_ID: '123' })).toBeNull()
  })
})
