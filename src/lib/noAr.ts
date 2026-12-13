import type { Trabalho, VitrineConfig } from '../tipos'

/** "Ramon Autopeças" vira "ramon-autopecas". */
export function slugificar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Linhas da seção No ar: casos, depois projetos, depois os modelos (um por segmento). */
export function listaNoAr(c: Pick<VitrineConfig, 'casos' | 'projetos' | 'segmentos'>): Trabalho[] {
  const casos: Trabalho[] = c.casos.map((caso) => ({
    slug: slugificar(caso.nome),
    nome: caso.nome,
    tipo: caso.legenda.startsWith('Cliente') ? 'cliente' : 'projeto',
    segmento: caso.segmento,
    miniatura: caso.imagens.celular,
    tela: { tipo: 'imagem', imagem: caso.imagens.celular, fundo: caso.imagens.fundoCelular },
    caso,
  }))
  const projetos: Trabalho[] = c.projetos.map((projeto) => ({
    slug: slugificar(projeto.nome),
    nome: projeto.nome,
    tipo: 'projeto',
    segmento: projeto.segmento,
    miniatura: projeto.imagem,
    tela: { tipo: 'imagem', imagem: projeto.imagem },
    projeto,
  }))
  const modelos: Trabalho[] = c.segmentos.map((s) => ({
    slug: s.slug,
    nome: s.modeloExemplo.nomeNegocio,
    tipo: 'modelo',
    segmento: s.nome,
    miniatura: s.modeloExemplo.foto,
    tela: { tipo: 'modelo', slug: s.slug },
  }))
  return [...casos, ...projetos, ...modelos]
}
