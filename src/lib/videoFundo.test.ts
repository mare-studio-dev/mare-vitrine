import { expect, test } from 'vitest'
import { mascaraHorizonte, videoPermitido } from './videoFundo'

const video = { webm: '/videos/ondas.webm', mp4: '/videos/ondas.mp4' }

test('toca quando há vídeo e nada impede', () => {
  expect(videoPermitido(video, false, {})).toBe(true)
})

test('não toca sem vídeo, com reduzir movimento ou com economia de dados', () => {
  expect(videoPermitido(undefined, false, {})).toBe(false)
  expect(videoPermitido(video, true, {})).toBe(false)
  expect(videoPermitido(video, false, { saveData: true })).toBe(false)
})

test('máscara acompanha o horizonte da foto com object-fit: cover', () => {
  // Tela 16:9: sem corte, o horizonte fica onde está na foto.
  expect(mascaraHorizonte(0.5, { largura: 1600, altura: 900 })).toBe(
    'linear-gradient(to bottom, transparent 49.50%, #000 54.00%)',
  )
  // Celular em pé: a foto é cortada dos lados, a altura continua a mesma.
  expect(mascaraHorizonte(0.5, { largura: 390, altura: 844 })).toContain('transparent 49.50%')
  // Tela bem larga: a foto é cortada em cima e embaixo, então o horizonte desce.
  expect(mascaraHorizonte(0.6, { largura: 1920, altura: 600 })).toContain('transparent 67.10%')
})
