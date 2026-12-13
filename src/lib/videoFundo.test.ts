import { expect, test } from 'vitest'
import { videoPermitido } from './videoFundo'

const video = { webm: '/videos/ondas.webm', mp4: '/videos/ondas.mp4' }

test('toca quando há vídeo e nada impede', () => {
  expect(videoPermitido(video, false, {})).toBe(true)
})

test('não toca sem vídeo, com reduzir movimento ou com economia de dados', () => {
  expect(videoPermitido(undefined, false, {})).toBe(false)
  expect(videoPermitido(video, true, {})).toBe(false)
  expect(videoPermitido(video, false, { saveData: true })).toBe(false)
})
