import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { config } from '../config'
import router from '../router'
import CarrosselModelos from './CarrosselModelos.vue'

test('na home, cada card leva à página do segmento e há link para todos os modelos', () => {
  const w = mount(CarrosselModelos, {
    props: {
      modelos: config.modelos,
      segmentos: config.segmentos,
      rotuloExemplo: 'Modelo de exemplo',
      rotuloAnterior: 'Anterior',
      rotuloProximo: 'Próximo',
      reduzirMovimento: true,
    },
    global: { plugins: [router] },
  })
  const hrefs = w.findAll('a').map((a) => a.attributes('href'))
  for (const s of config.segmentos) expect(hrefs).toContain(`/modelos/${s.slug}`)
  expect(hrefs).toContain('/modelos')
})
