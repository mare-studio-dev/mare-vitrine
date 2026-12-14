import { mount } from "@vue/test-utils";
import { expect, test } from "vitest";
import { config } from "../config";
import SecaoCanais from "./SecaoCanais.vue";

const montar = (ativo: number | null = null) =>
  mount(SecaoCanais, {
    props: {
      planos: config.planos,
      ativo,
      numeroWhatsApp: config.whatsapp.numero,
    },
  });

test('renderiza os 4 planos com nome, prazo e "a partir de" + preço', () => {
  const w = montar();
  const linhas = w.findAll("li.canal");
  expect(linhas).toHaveLength(4);
  expect(linhas[0].text()).toContain("Landing page");
  expect(linhas[0].text()).toContain("No ar em 2 a 5 dias");
  expect(linhas[0].text()).toContain("a partir de");
  expect(linhas[0].text()).toContain("R$ 600");
  expect(linhas[3].text()).toContain("Sob orçamento");
  expect(linhas[3].text()).not.toContain("a partir de");
  expect(w.find("#precos").exists()).toBe(true);
});

test("hover e foco emitem o mesmo índice; sair da lista emite null", async () => {
  const w = montar();
  const linhas = w.findAll("li.canal");
  await linhas[1].trigger("mouseenter");
  await linhas[1].trigger("focusin");
  await w.get("ul").trigger("mouseleave");
  expect(w.emitted("focar")).toEqual([[1], [1], [null]]);
});

test("sair do foco da lista emite null", async () => {
  const w = montar();
  await w.get("ul").trigger("focusout", { relatedTarget: null });
  expect(w.emitted("focar")).toEqual([[null]]);
});

test('plano em destaque mostra o selo "Nosso diferencial"', () => {
  const linhas = montar().findAll("li.canal");
  expect(linhas[2].text()).toContain("Nosso diferencial");
  expect(linhas[0].text()).not.toContain("Nosso diferencial");
});

test('linha ativa tem aria-current="true"', () => {
  const linhas = montar(2).findAll("li.canal");
  expect(linhas[2].attributes("aria-current")).toBe("true");
  expect(linhas[0].attributes("aria-current")).toBeUndefined();
});

test("cada linha tem um link focável para o WhatsApp do plano", () => {
  const href = montar().findAll("li.canal a")[0].attributes("href")!;
  expect(href).toContain(`https://wa.me/${config.whatsapp.numero}`);
  expect(decodeURIComponent(href)).toContain(
    "Oi! Vi o site de vocês e quero saber mais sobre o plano landing page.",
  );
});

test("mensagem do WhatsApp vem de config.planos.mensagemWhatsApp com {plano} trocado", () => {
  const w = mount(SecaoCanais, {
    props: {
      planos: { ...config.planos, mensagemWhatsApp: "Teste {plano} fim" },
      ativo: null,
      numeroWhatsApp: config.whatsapp.numero,
    },
  });
  const href = w.findAll("li.canal a")[2].attributes("href")!;
  expect(decodeURIComponent(href)).toContain("Teste site com painel fim");
});

test("mostra o rótulo do canal e os extras", () => {
  const w = montar();
  expect(w.text()).toContain(config.planos.rotuloCanal);
  expect(w.text()).toContain(config.planos.extras);
});
