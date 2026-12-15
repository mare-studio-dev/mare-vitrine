import { mount, RouterLinkStub } from "@vue/test-utils";
import { expect, test } from "vitest";
import { config } from "../config";
import { listaNoAr } from "../lib/noAr";
import SecaoNoAr from "./SecaoNoAr.vue";

const montar = () =>
  mount(SecaoNoAr, {
    props: { trabalhos: listaNoAr(config), textos: config.noAr },
    global: { stubs: { RouterLink: RouterLinkStub } },
  });

const linha = (w: ReturnType<typeof montar>, nome: string) =>
  w.findAll("li.trabalho").find((l) => l.text().includes(nome))!;

test("cada linha mostra nome, rótulo e segmento", () => {
  const w = montar();
  expect(w.find("#no-ar").exists()).toBe(true);
  expect(w.findAll("li.trabalho")).toHaveLength(9);
  const ramon = linha(w, "Ramon Autopeças");
  expect(ramon.text()).toContain("Cliente");
  expect(ramon.text()).toContain("Autopeças");
  const brisa = linha(w, "Brisa Doce");
  expect(brisa.text()).toContain("Modelo");
  expect(brisa.text()).toContain("Confeitaria");
  expect(linha(w, "Fluxo").text()).toContain("Projeto");
});

test('o "+" é um botão com aria-expanded e aria-controls; clicar abre e mostra os itens do caso', async () => {
  const w = montar();
  const botao = linha(w, "Ramon Autopeças").get("button");
  expect(botao.attributes("aria-expanded")).toBe("false");
  const alvo = botao.attributes("aria-controls")!;
  expect(w.find(`#${alvo}`).exists()).toBe(false);
  await botao.trigger("click");
  expect(botao.attributes("aria-expanded")).toBe("true");
  const painel = w.get(`#${alvo}`);
  expect(painel.text()).toContain("Busca de peças por nome e por categoria");
  expect(painel.html()).toContain("ramonautopecas.com.br");
  await botao.trigger("click");
  expect(w.find(`#${alvo}`).exists()).toBe(false);
});

test("uma linha aberta por vez", async () => {
  const w = montar();
  await linha(w, "Fluxo").get("button").trigger("click");
  await linha(w, "HackIFC").get("button").trigger("click");
  expect(w.findAll("button[aria-expanded=true]")).toHaveLength(1);
  expect(linha(w, "HackIFC").find(".painel").exists()).toBe(true);
  expect(linha(w, "Fluxo").find(".painel").exists()).toBe(false);
});

test("projeto aberto mostra a descrição e o contexto", async () => {
  const w = montar();
  await linha(w, "Fluxo").get("button").trigger("click");
  expect(linha(w, "Fluxo").text()).toContain("2º lugar no Hackathon IFC 2026.");
});

test("modelo aberto tem link para /modelos/<slug>", async () => {
  const w = montar();
  await linha(w, "Brisa Doce").get("button").trigger("click");
  const link = w.getComponent(RouterLinkStub);
  expect(link.props("to")).toBe("/modelos/confeitaria");
  expect(link.text()).toBe("Ver o modelo completo");
});

test("hover e foco emitem o slug; sair da lista emite null", async () => {
  const w = montar();
  const brisa = linha(w, "Brisa Doce");
  await brisa.trigger("mouseenter");
  await brisa.trigger("focusin");
  await w.get("ul").trigger("mouseleave");
  await w.get("ul").trigger("focusout", { relatedTarget: null });
  expect(w.emitted("focar")).toEqual([["confeitaria"], ["confeitaria"], [null], [null]]);
});

test("passar o foco de uma linha para outra não emite null", async () => {
  const w = montar();
  const outra = linha(w, "Fluxo").get("button").element;
  await w.get("ul").trigger("focusout", { relatedTarget: outra });
  expect(w.emitted("focar")).toBeUndefined();
});
