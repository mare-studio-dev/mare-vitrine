import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { config } from '../config'
import router from '../router'
import CabecalhoSite from './CabecalhoSite.vue'

function montar() {
  return mount(CabecalhoSite, {
    props: {
      marca: config.marca.nome,
      navegacao: config.navegacao,
      linkWhatsApp: 'https://wa.me/5547999518848',
      textoWhatsApp: 'WhatsApp',
      rotuloInicio: 'Início',
      solido: true,
    },
    global: { plugins: [router] },
  })
}

const hrefDo = (w: ReturnType<typeof montar>, texto: string) =>
  w.findAll('nav a').find((a) => a.text() === texto)!.attributes('href')

test('"Modelos" leva à página /modelos, não à seção da home', () => {
  expect(hrefDo(montar(), 'Modelos')).toBe('/modelos')
})

test('"Preços" e "Quem somos" levam às seções da home de qualquer página', async () => {
  await router.push('/modelos/pousada')
  const w = montar()
  expect(hrefDo(w, 'Preços')).toBe('/#precos')
  expect(hrefDo(w, 'Quem somos')).toBe('/#quem')
})
