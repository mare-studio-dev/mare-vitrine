// Tipos do conteúdo da vitrine. Todo texto do site vive em config.ts com estes formatos.

export interface Imagem {
  src: string
  alt: string
  largura?: number
  altura?: number
  /** Versões menores da mesma foto, no formato do atributo srcset ("/a-600.webp 600w, ..."). */
  srcset?: string
}

/** Vídeo mudo em loop que cobre uma foto. A foto continua sendo o que carrega primeiro. */
export interface VideoFundo {
  /** WebM (menor), caminho dentro de public/. */
  webm: string
  /** MP4 (H.264), para navegadores sem WebM. */
  mp4: string
}

export interface Link {
  texto: string
  url: string
}

export interface LinkNavegacao {
  texto: string
  /** Âncora (#no-ar) ou rota (/modelos). */
  destino: string
}

/** O site de exemplo que aparece dentro do celular. */
export interface ModeloExemplo {
  nomeNegocio: string
  /** Cor de destaque do negócio (botão do site de exemplo). */
  cor: string
  /** Cor de fundo do site de exemplo. */
  fundo: string
  foto: Imagem
  titulo: string
  /** Pares [item, preço]. */
  itens: [string, string][]
  botao: string
  /** Uma frase sobre o que o modelo mostra (cards de modelo). */
  descricao: string
}

export interface PaginaSegmento {
  titulo: string
  subtitulo: string
  resolve: [string, string, string]
  planoSugerido: string
  mensagemWhatsApp: string
}

export interface Segmento {
  slug: string
  nome: string
  modeloExemplo: ModeloExemplo
  paginaSegmento: PaginaSegmento
  /** Endereço da landing de demonstração, quando estiver no ar. */
  demoUrl?: string
  /** Vídeo curto da demonstração (WebM com menos de 600 KB), quando existir. */
  previaVideo?: string
}

/** Balão da conversa de WhatsApp: "cliente" é quem escreve para o estúdio, "nos" é o estúdio. */
export interface MensagemConversa {
  de: 'cliente' | 'nos'
  texto: string
}

export interface Plano {
  nome: string
  descricao: string
  /** Ex.: "a partir de". Vazio quando o preço é "Sob orçamento". */
  prefixoPreco?: string
  preco: string
  prazo: string
  selo?: string
  destaque?: boolean
}

export interface Passo {
  quando: string
  titulo: string
  texto: string
}

export interface Pessoa {
  nome: string
  texto: string
  foto: Imagem
  portfolio: Link
}

/** Trabalho feito para um cliente de verdade, ou projeto nosso (curso, hackathon). */
export type TipoTrabalhoReal = 'cliente' | 'projeto'

export interface Caso {
  nome: string
  tipo: TipoTrabalhoReal
  /** Ramo do negócio, mostrado na linha da seção No ar. */
  segmento: string
  descricao: string
  itens: string[]
  /** Texto antes do link, ou a legenda inteira quando não há link. */
  legenda: string
  link?: Link
  imagens: {
    desktop: Imagem
    celular: Imagem
    /** Cor de fundo atrás do print do celular. */
    fundoCelular?: string
  }
}

export interface Projeto {
  nome: string
  tipo: TipoTrabalhoReal
  /** Ramo do negócio, mostrado na linha da seção No ar. */
  segmento: string
  descricao: string
  contexto?: string
  imagem: Imagem
}

export type TipoTrabalho = 'cliente' | 'projeto' | 'modelo'

/** Uma linha da seção No ar: cliente, projeto ou modelo. */
export interface Trabalho {
  slug: string
  nome: string
  tipo: TipoTrabalho
  segmento: string
  miniatura: Imagem
  /** O que o celular mostra ao passar o mouse. */
  tela: { tipo: 'imagem'; imagem: Imagem; fundo?: string } | { tipo: 'modelo'; slug: string }
  /** Cliente e projetos com detalhe (Ramon, Pires). */
  caso?: Caso
  /** Fluxo e HackIFC. */
  projeto?: Projeto
}

export interface Pergunta {
  pergunta: string
  resposta: string
}

export interface VitrineConfig {
  marca: {
    nome: string
    cidade: string
  }
  whatsapp: {
    numero: string
    numeroExibido: string
    mensagemPadrao: string
  }
  seo: {
    /** Endereço público do site, sem barra no fim. */
    url: string
    titulo: string
    descricao: string
    /** Imagem de compartilhamento (1200×630), caminho dentro de public/. */
    imagem: Imagem
    /** Sufixo dos títulos das páginas internas. */
    sufixo: string
    modelos: { titulo: string; descricao: string }
    cidadesAtendidas: string[]
  }
  paginaNaoEncontrada: {
    meta: { titulo: string; descricao: string }
    titulo: string
    texto: string
    inicio: string
    modelos: string
  }
  navegacao: LinkNavegacao[]
  hero: {
    titulo: string
    subtitulo: string
    foto: Imagem
    /** Vídeo curto em loop das ondas, por cima da foto (some com "reduzir movimento"). */
    video?: VideoFundo
    botaoWhatsApp: string
    botaoModelos: LinkNavegacao
  }
  seletor: {
    titulo: string
    rotulo: string
  }
  segmentos: Segmento[]
  paginaModelos: {
    titulo: string
    subtitulo: string
    rotuloFiltro: string
    todos: string
    verPagina: string
    verAoVivo: string
    /** Anúncio para leitor de tela ao filtrar. {n} vira o número de modelos. */
    contagemUm: string
    contagemVarios: string
  }
  paginaSegmento: {
    voltar: string
    tituloResolve: string
    tituloPlano: string
    verPrecos: LinkNavegacao
    botaoWhatsApp: string
  }
  provas: {
    texto: string
    link: LinkNavegacao
    /** Texto depois do link (pode ser só o ponto final). */
    final: string
  }
  modelos: {
    titulo: string
    subtitulo: string
    rotuloLista: string
    verNoCelular: string
    /** Link de cada card para a página do segmento. */
    verPagina: string
    verTodos: LinkNavegacao
  }
  planos: {
    titulo: string
    /** Rótulo pequeno acima do nome de cada plano na seção Canais. */
    rotuloCanal: string
    /** Mensagem do WhatsApp de cada plano; {plano} vira o nome do plano em minúsculas. */
    mensagemWhatsApp: string
    itens: Plano[]
    extras: string
  }
  painelDemo: {
    titulo: string
    texto: string
    convite: string
    tituloSite: string
    tituloPainel: string
    foto: Imagem
    itens: [string, number][]
  }
  passos: {
    titulo: string
    subtitulo: string
    itens: Passo[]
  }
  equipe: {
    titulo: string
    subtitulo: string
    pessoas: Pessoa[]
  }
  projetosSecao: {
    titulo: string
  }
  noAr: {
    titulo: string
    subtitulo: string
    rotulos: Record<TipoTrabalho, string>
    abrir: string
    verModelo: string
  }
  casos: Caso[]
  projetos: Projeto[]
  perguntas: {
    titulo: string
    itens: Pergunta[]
  }
  chamadaFinal: {
    grande: string
    titulo: string
    texto: string
    botao: string
  }
  /** Seção do Instagram. */
  instagram: {
    /** Endereço que devolve a RespostaInstagram. */
    endpoint: string
    usuario: string
    titulo: string
    texto: string
    botao: string
    url: string
    rotuloReel: string
    rotuloPost: string
    /** Contagem do perfil, no singular ("1 post") e no plural ("4 posts"). */
    rotuloContagemUm: string
    rotuloContagemVarios: string
  }
  /** Textos das telas do celular viajante (desktop). */
  viajante: {
    conversa: {
      /** Nome no cabeçalho da conversa. */
      nome: string
      /** Mensagens de cada passo (0 a 3); o passo N mostra os passos 0 a N. */
      passos: MensagemConversa[][]
      /** Mensagem da parada final (passo -1). */
      previa: MensagemConversa
    }
    sobre: { titulo: string }
    agenda: {
      titulo: string
      horarios: string[]
      /** Posições (em horarios) dos horários ocupados. */
      ocupados: number[]
      rotuloLivre: string
      rotuloOcupado: string
    }
  }
  rodape: {
    textoWhatsApp: string
  }
  /** Rótulos e textos de acessibilidade usados pelos componentes. */
  interface: {
    rotuloInicio: string
    botaoWhatsAppCurto: string
    botaoWhatsApp: string
    modeloExemplo: string
    modeloAnterior: string
    proximoModelo: string
  }
}
