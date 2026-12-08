import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import App from './App.vue'
import router from './router'

test('monta o app com o router', async () => {
  router.push('/')
  await router.isReady()
  const wrapper = mount(App, { global: { plugins: [router] } })
  expect(wrapper.html()).toContain('<main')
  expect(wrapper.text()).toContain('Maré Studio')
})
