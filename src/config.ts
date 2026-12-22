// Todo o conteúdo da vitrine: textos, preços, segmentos e contato.
// Para trocar um segmento, edite a lista `segmentos`; home, /modelos e a rota acompanham.
import type { VitrineConfig } from './tipos.ts'

export const config: VitrineConfig = {
  marca: {
    nome: 'Maré Studio',
    cidade: 'Joinville, Santa Catarina',
  },

  whatsapp: {
    numero: '5547999518848',
    numeroExibido: '(47) 99951-8848',
    mensagemPadrao: 'Oi! Vi o site do Maré Studio e quero saber mais sobre um site para a minha empresa.',
  },

  seo: {
    // Cloudflare Pages (plano grátis permite uso comercial; o Hobby da Vercel não).
    url: 'https://mare-studio.pages.dev',
    imagem: {
      src: '/og-image.jpg',
      alt: 'Maré Studio: sites para empresas de Joinville e região',
      largura: 1200,
      altura: 630,
    },
    sufixo: ' | Maré Studio',
    modelos: {
      titulo: 'Modelos de site por segmento | Maré Studio',
      descricao:
        'Modelos de site para confeitarias, padarias, pousadas, clínicas de estética, salões e barbearias de Joinville e região.',
    },
    titulo: 'Criação de sites em Joinville | Maré Studio',
    descricao:
      'Criação de sites, landing pages e sistemas para empresas de Joinville e região. No ar em dias, com um painel para você mesmo atualizar.',
    // Dados estruturados: o estúdio atende a região e não tem endereço aberto ao público.
    cidadesAtendidas: [
      'Joinville',
      'Jaraguá do Sul',
      'São Francisco do Sul',
      'Araquari',
      'Barra Velha',
      'Itapoá',
      'Guaramirim',
      'São Bento do Sul',
    ],
  },

  paginaNaoEncontrada: {
    meta: {
      titulo: 'Página não encontrada | Maré Studio',
      descricao: 'Este endereço não existe no site do Maré Studio.',
    },
    titulo: 'Essa página não existe.',
    texto: 'O link pode estar errado ou a página mudou de lugar.',
    inicio: 'Voltar para o início',
    modelos: 'Ver modelos de site',
  },

  navegacao: [
    { texto: 'Modelos', destino: '/modelos' },
    { texto: 'Preços', destino: '#precos' },
    { texto: 'Quem somos', destino: '#quem' },
  ],

  hero: {
    titulo: 'Seu negócio merece mais que um link na bio.',
    subtitulo:
      'O Maré Studio cria landing pages, sites e sistemas para empresas de Joinville e região. No ar em dias, com um painel para você mesmo atualizar.',
    foto: { src: '/fotos/mar.webp', alt: 'Mar ao entardecer', largura: 2000, altura: 1125 },
    // Loop de 5 s gerado no Kling AI a partir da própria foto (marca do Kling mantida), água ampliada
    // para 1080p com Real-ESRGAN x2; entra depois da carga.
    video: { webm: '/videos/ondas.webm', mp4: '/videos/ondas.mp4' },
    botaoWhatsApp: 'Chamar no WhatsApp',
    botaoModelos: { texto: 'Ver modelos', destino: '#no-ar' },
  },

  seletor: {
    titulo: 'Veja como fica o site do seu negócio.',
    rotulo: 'Escolher o modelo do celular',
  },

  segmentos: [
    {
      slug: 'confeitaria',
      nome: 'Confeitaria',
      modeloExemplo: {
        nomeNegocio: 'Brisa Doce',
        cor: '#B4436C',
        fundo: '#FFF6F7',
        foto: {
          src: '/fotos/bolo.webp',
          alt: 'Bolo de festa decorado',
          largura: 1200,
          altura: 1500,
          srcset: '/fotos/bolo-600.webp 600w, /fotos/bolo-900.webp 900w, /fotos/bolo.webp 1200w',
        },
        titulo: 'Bolos de festa sob encomenda',
        itens: [
          ['Bolo de morango (1 kg)', 'R$ 95'],
          ['Torta holandesa', 'R$ 82'],
          ['Brigadeiro (cento)', 'R$ 160'],
        ],
        botao: 'Encomendar pelo WhatsApp',
        descricao: 'Cardápio com preços, fotos dos bolos e encomendas pelo WhatsApp.',
      },
      paginaSegmento: {
        titulo: 'Sites para confeitarias de Joinville.',
        subtitulo: 'Cardápio com preço, fotos dos bolos e encomenda direto no seu WhatsApp.',
        resolve: [
          'Cardápio sempre atualizado, sem reimprimir nada.',
          'Encomendas chegam no WhatsApp com sabor e tamanho.',
          'Aparece no Google quando procuram "bolo de aniversário em Joinville".',
        ],
        planoSugerido:
          'Site com painel, a partir de R$ 2.500: preços e sabores mudam sem depender de ninguém. Se preferir começar menor, a landing page sai a partir de R$ 600.',
        mensagemWhatsApp: 'Oi! Vi os modelos para confeitaria do Maré Studio e quero saber mais.',
      },
    },
    {
      slug: 'pousada',
      nome: 'Pousada',
      modeloExemplo: {
        nomeNegocio: 'Pousada Lume do Mar',
        cor: '#1F7A8C',
        fundo: '#F2FAFA',
        foto: {
          src: '/fotos/pousada.webp',
          alt: 'Quarto de pousada com vista',
          largura: 1200,
          altura: 1500,
          srcset: '/fotos/pousada-600.webp 600w, /fotos/pousada-900.webp 900w, /fotos/pousada.webp 1200w',
        },
        titulo: 'A 2 minutos da praia',
        itens: [
          ['Suíte casal', 'R$ 320'],
          ['Chalé família', 'R$ 480'],
          ['Café da manhã', 'incluso'],
        ],
        botao: 'Ver datas livres',
        descricao: 'Galeria dos quartos, tarifas da temporada e reserva pelo WhatsApp.',
      },
      paginaSegmento: {
        titulo: 'Sites para pousadas do litoral norte de SC.',
        subtitulo: 'Quartos, fotos e tarifas da temporada num só link, com reserva pelo WhatsApp.',
        resolve: [
          'O hóspede vê quartos e preços sem precisar perguntar.',
          'Menos dependência das plataformas de reserva.',
          'Um link bonito para a bio e para o Google Maps.',
        ],
        planoSugerido:
          'Site com painel, a partir de R$ 2.500: tarifas e fotos mudam a cada temporada. Se preferir começar menor, a landing page sai a partir de R$ 600.',
        mensagemWhatsApp: 'Oi! Vi os modelos para pousada do Maré Studio e quero saber mais.',
      },
    },
    {
      slug: 'estetica',
      nome: 'Estética',
      modeloExemplo: {
        nomeNegocio: 'Clínica Aurora',
        cor: '#7A5C99',
        fundo: '#F8F5FB',
        foto: {
          src: '/fotos/estetica.webp',
          alt: 'Procedimento de cuidado com a pele',
          largura: 1200,
          altura: 1500,
          srcset: '/fotos/estetica-600.webp 600w, /fotos/estetica-900.webp 900w, /fotos/estetica.webp 1200w',
        },
        titulo: 'Cuidado com a sua pele',
        itens: [
          ['Limpeza de pele', 'R$ 150'],
          ['Drenagem linfática', 'R$ 120'],
          ['Avaliação', 'gratuita'],
        ],
        botao: 'Agendar avaliação',
        descricao: 'Procedimentos explicados, equipe e agendamento rápido.',
      },
      paginaSegmento: {
        titulo: 'Sites para clínicas de estética de Joinville.',
        subtitulo: 'Procedimentos explicados, equipe e agendamento de avaliação em poucos toques.',
        resolve: [
          'Passa confiança antes da primeira consulta.',
          'Cada procedimento com a sua página no Google.',
          'Agendamento pelo WhatsApp, sem troca longa de mensagens.',
        ],
        planoSugerido:
          'Site institucional, a partir de R$ 1.500. Se preferir começar menor, a landing page sai a partir de R$ 600.',
        mensagemWhatsApp: 'Oi! Vi os modelos para clínica de estética do Maré Studio e quero saber mais.',
      },
    },
    {
      slug: 'salao-barbearia',
      nome: 'Salão e barbearia',
      modeloExemplo: {
        nomeNegocio: 'Navalha 47',
        cor: '#1d1d1d',
        fundo: '#F5F3EF',
        foto: {
          src: '/fotos/barbearia.webp',
          alt: 'Barbeiro fazendo um corte',
          largura: 1200,
          altura: 1500,
          srcset: '/fotos/barbearia-600.webp 600w, /fotos/barbearia-900.webp 900w, /fotos/barbearia.webp 1200w',
        },
        titulo: 'Corte e barba sem fila',
        itens: [
          ['Corte masculino', 'R$ 45'],
          ['Corte + barba', 'R$ 70'],
          ['Sobrancelha', 'R$ 20'],
        ],
        botao: 'Marcar horário',
        descricao: 'Serviços com preço, equipe e horário marcado pelo WhatsApp.',
      },
      paginaSegmento: {
        titulo: 'Sites para salões e barbearias de Joinville.',
        subtitulo: 'Serviços com preço, equipe e horário marcado pelo WhatsApp.',
        resolve: [
          'O cliente vê o serviço e o preço antes de chamar.',
          'Horário marcado sem fila de mensagens.',
          'Aparece no Google Maps com um site de verdade.',
        ],
        planoSugerido:
          'Landing page, a partir de R$ 600. Se quiser agenda online, o sistema sai sob orçamento.',
        mensagemWhatsApp: 'Oi! Vi os modelos para salão e barbearia do Maré Studio e quero saber mais.',
      },
    },
    {
      slug: 'padaria',
      nome: 'Padaria',
      modeloExemplo: {
        nomeNegocio: 'Padaria Três Fornadas',
        cor: '#0944BA',
        fundo: '#FFF9EC',
        foto: {
          src: '/fotos/padaria.webp',
          alt: 'Prateleiras de padaria cheias de pães recém-saídos do forno',
          largura: 667,
          altura: 833,
          srcset: '/fotos/padaria-600.webp 600w, /fotos/padaria.webp 667w',
        },
        titulo: 'Pão quente três vezes por dia',
        itens: [
          ['Pão francês (kg)', 'R$ 19,90'],
          ['Cuca de banana', 'R$ 32'],
          ['Sonho de creme', 'R$ 7,50'],
        ],
        botao: 'Pedir pelo WhatsApp',
        descricao: 'Horário das fornadas, cardápio com preço e pedido pelo WhatsApp.',
      },
      paginaSegmento: {
        titulo: 'Sites para padarias de Joinville.',
        subtitulo: 'Horário das fornadas, cardápio com preço e encomenda direto no seu WhatsApp.',
        resolve: [
          'O cliente sabe a que horas sai o pão quente antes de sair de casa.',
          'Encomendas de cuca e salgados chegam no WhatsApp com data e quantidade.',
          'Aparece no Google quando procuram "padaria perto de mim".',
        ],
        planoSugerido:
          'Site com painel, a partir de R$ 2.500: preços e cardápio mudam sem depender de ninguém. Se preferir começar menor, a landing page sai a partir de R$ 600.',
        mensagemWhatsApp: 'Oi! Vi os modelos para padaria do Maré Studio e quero saber mais.',
      },
      demoUrl: 'https://padaria-template.pages.dev',
    },
  ],

  paginaModelos: {
    titulo: 'Modelos de site por segmento.',
    subtitulo:
      'Cada modelo é o ponto de partida: a gente coloca a sua marca, as suas fotos e o seu WhatsApp. Os negócios mostrados são fictícios.',
    rotuloFiltro: 'Filtrar modelos por segmento',
    todos: 'Todos',
    verPagina: 'Ver o modelo completo',
    verAoVivo: 'Ver ao vivo',
    contagemUm: '1 modelo',
    contagemVarios: '{n} modelos',
  },

  paginaSegmento: {
    voltar: 'Ver todos os modelos',
    tituloResolve: 'O que o site resolve.',
    tituloPlano: 'Plano sugerido.',
    verPrecos: { texto: 'Ver todos os planos e preços', destino: '#precos' },
    botaoWhatsApp: 'Chamar no WhatsApp',
  },

  provas: {
    texto:
      'Somos dois desenvolvedores de Joinville. Ficamos em 2º lugar no Hackathon IFC 2026, programamos juntos na Fábrica de Software do IFC e já temos ',
    link: { texto: 'sistemas no ar', destino: '#no-ar' },
    final: '.',
  },

  modelos: {
    titulo: 'Escolha o modelo do seu negócio.',
    subtitulo:
      'A gente parte do modelo do seu segmento e coloca a sua marca: cores, logo, fotos, textos e o seu WhatsApp. Uma landing page fica no ar em 2 a 5 dias.',
    rotuloLista: 'Modelos por segmento',
    verNoCelular: 'Ver no celular grande',
    verPagina: 'Ver o modelo completo',
    verTodos: { texto: 'Ver todos os modelos', destino: '/modelos' },
  },

  planos: {
    titulo: 'O que a gente faz, e quanto custa.',
    rotuloCanal: 'Canal', // TEXTO NOVO: revisar com o Arthur
    mensagemWhatsApp: 'Oi! Vi o site de vocês e quero saber mais sobre o plano {plano}.', // TEXTO NOVO: revisar com o Arthur
    itens: [
      {
        nome: 'Landing page',
        descricao: 'Uma página direta ao ponto, para ser encontrado e receber contatos pelo WhatsApp.',
        prefixoPreco: 'a partir de',
        preco: 'R$ 600',
        prazo: 'No ar em 2 a 5 dias',
      },
      {
        nome: 'Site institucional',
        descricao: 'De 3 a 5 páginas para apresentar sua empresa, seus serviços e sua equipe.',
        prefixoPreco: 'a partir de',
        preco: 'R$ 1.500',
        prazo: '1 a 2 semanas',
      },
      {
        nome: 'Site com painel',
        descricao: 'Você mesmo troca textos, fotos, produtos e cardápio quando quiser.',
        prefixoPreco: 'a partir de',
        preco: 'R$ 2.500',
        prazo: '2 a 3 semanas',
        selo: 'Nosso diferencial',
        destaque: true,
      },
      {
        nome: 'Sistema sob medida',
        descricao:
          'Agendamento, catálogo, pedidos ou estoque. A gente entende o seu processo e constrói o que falta.',
        preco: 'Sob orçamento',
        prazo: 'Prazo combinado na proposta',
      },
    ],
    extras:
      'Hospedagem inclusa em landing page e site institucional. Extras: animação no topo do site a partir de R$ 300 e manutenção a partir de R$ 80 por mês. Pagamento: 50% para começar e 50% na entrega, por Pix ou transferência.',
  },

  painelDemo: {
    titulo: 'Mudou o preço? Você mesmo muda.',
    texto:
      'Muito site é entregue engessado: qualquer mudança vira pedido e espera. O nosso pode vir com um painel simples, onde você troca preços, fotos, produtos e horários pelo celular.',
    convite: 'Experimente: mude um preço no painel.',
    tituloSite: 'Cardápio do site',
    tituloPainel: 'Seu painel',
    foto: { src: '/fotos/bolo.webp', alt: 'Bolo de festa decorado' },
    itens: [
      ['Bolo de morango (1 kg)', 95],
      ['Torta holandesa', 82],
      ['Brigadeiro (cento)', 160],
    ],
  },

  passos: {
    titulo: 'Do primeiro oi ao site no ar.',
    subtitulo: 'Como fica o calendário de uma landing page.',
    itens: [
      {
        quando: 'Dia 1',
        titulo: 'Conversa no WhatsApp',
        texto: 'Você conta como funciona o seu negócio e manda o que já tem: logo, fotos, Instagram.',
      },
      {
        quando: 'Dia 1',
        titulo: 'Proposta por escrito',
        texto: 'Escopo, prazo e preço fechados. Você paga 50% para começar.',
      },
      {
        quando: 'Dia 2 ou 3',
        titulo: 'Primeira versão no ar',
        texto: 'Você abre no celular um link de teste e pede os ajustes.',
      },
      {
        quando: 'Até o dia 5',
        titulo: 'Site publicado',
        texto: 'Com o seu domínio .com.br. Você paga os outros 50% na entrega.',
      },
    ],
  },

  equipe: {
    titulo: 'Quem faz o seu site responde o seu WhatsApp.',
    subtitulo:
      'O Maré Studio é o Arthur e o Renan, desenvolvedores full stack de Joinville, da Fábrica de Software do IFC. Os dois fazem o projeto inteiro, de ponta a ponta.',
    pessoas: [
      {
        nome: 'Arthur Lanznaster',
        texto: 'Do visual e das animações ao painel e ao sistema por trás do site.',
        foto: { src: '/fotos/arthur.webp', alt: 'Arthur Lanznaster sorrindo, de camiseta bordô' },
        portfolio: { texto: 'Ver o portfólio do Arthur', url: 'https://arthurlanznaster.vercel.app/' },
      },
      {
        nome: 'Renan de Lima',
        texto: 'Do visual e das animações ao painel e ao sistema por trás do site.',
        foto: { src: '/fotos/renan.webp', alt: 'Renan de Lima, de camisa polo preta' },
        portfolio: {
          texto: 'Ver o portfólio do Renan',
          url: 'https://renandelimadev.class.fabricadesoftware.ifc.edu.br/',
        },
      },
    ],
  },

  projetosSecao: {
    titulo: 'Coisas que a gente já colocou no ar.',
  },

  // TEXTO NOVO: revisar com o Arthur
  noAr: {
    titulo: 'No ar',
    subtitulo: 'Clientes, projetos e modelos que a gente já fez.',
    rotulos: { cliente: 'Cliente', projeto: 'Projeto', modelo: 'Modelo' },
    abrir: 'Ver detalhes',
    verModelo: 'Ver o modelo completo',
  },

  casos: [
    {
      nome: 'Ramon Autopeças',
      tipo: 'cliente',
      segmento: 'Autopeças', // TEXTO NOVO: revisar com o Arthur
      descricao:
        'Vitrine digital de uma loja de autopeças, com o catálogo sincronizado com a loja oficial no Mercado Livre.',
      itens: [
        'Busca de peças por nome e por categoria',
        'Ofertas da semana em destaque na abertura',
        'Botão de WhatsApp em todas as páginas',
        'Lista de peças para pedir o orçamento de uma vez',
      ],
      legenda: 'Cliente. No ar em ',
      link: { texto: 'ramonautopecas.com.br', url: 'https://ramonautopecas.com.br/' },
      imagens: {
        desktop: {
          src: '/fotos/ramon-desktop.webp',
          alt: 'Página inicial da Ramon Autopeças no computador, com a oferta da semana',
          largura: 1180,
          altura: 744,
        },
        celular: {
          src: '/fotos/ramon-celular.webp',
          alt: 'Página inicial da Ramon Autopeças no celular',
          largura: 379,
          altura: 822,
        },
        fundoCelular: '#0a0a0a',
      },
    },
    {
      nome: 'Panificadora Pires',
      tipo: 'projeto',
      segmento: 'Padaria', // TEXTO NOVO: revisar com o Arthur
      descricao:
        'Pedido antecipado para a padaria. O cliente escolhe o lanche pelo celular, paga e só retira no balcão mostrando um QR Code.',
      itens: [
        'Cardápio com busca, promoções e favoritos',
        'Pagamento por Pix, cartão ou dinheiro na retirada',
        'Painel da equipe com a fila de pedidos e o faturamento do dia',
        'Instala no celular como um aplicativo',
      ],
      legenda: 'Projeto Integrador do curso técnico do IFC. Telas com dados de teste.',
      imagens: {
        desktop: {
          src: '/fotos/pires-painel.webp',
          alt: 'Painel da equipe da Panificadora Pires com pedidos do dia, mais vendidos e gráfico de faturamento',
          largura: 1440,
          altura: 960,
        },
        celular: {
          src: '/fotos/pires-cardapio.webp',
          alt: 'Cardápio da Panificadora Pires no celular, com coxinha, bolo, café e pão de queijo',
          largura: 390,
          altura: 824,
        },
        fundoCelular: '#fbf6ee',
      },
    },
  ],

  projetos: [
    {
      nome: 'Fluxo',
      tipo: 'projeto',
      segmento: 'Gestão de projetos', // TEXTO NOVO: revisar com o Arthur
      descricao:
        'Gestão de projetos com Kanban, chat, reuniões e arquivos, feita em 24 horas e apresentada na SoftExpert.',
      contexto: '2º lugar no Hackathon IFC 2026.',
      imagem: {
        src: '/fotos/fluxo-desktop.webp',
        alt: 'Quadro de tarefas do Fluxo com as colunas A fazer, Em andamento e Concluído',
        largura: 1568,
        altura: 672,
      },
    },
    {
      nome: 'HackIFC',
      tipo: 'projeto',
      segmento: 'Hackathons', // TEXTO NOVO: revisar com o Arthur
      descricao: 'Plataforma de hackathons do IFC, da inscrição das equipes à avaliação dos projetos.',
      imagem: {
        src: '/fotos/hackifc-desktop.webp',
        alt: 'Página inicial do HackIFC com as edições e os projetos das equipes',
        largura: 1550,
        altura: 700,
      },
    },
  ],

  perguntas: {
    titulo: 'Perguntas frequentes',
    itens: [
      {
        pergunta: 'Quanto tempo leva?',
        resposta:
          'Uma landing page fica pronta em 2 a 5 dias. Sites maiores levam de 1 a 3 semanas, e o prazo fica escrito na proposta.',
      },
      {
        pergunta: 'Preciso ter logo, fotos e textos prontos?',
        resposta: 'Ajuda, mas não precisa. A gente escreve os textos com você e pode usar as fotos do seu Instagram.',
      },
      {
        pergunta: 'Vou conseguir mudar o site depois?',
        resposta:
          'Sim. No site com painel, você mesmo muda. Nos outros, a gente faz pelo plano de manutenção ou por um valor avulso.',
      },
      {
        pergunta: 'E domínio e hospedagem?',
        resposta:
          'O primeiro ano do domínio .com.br já vem incluso. Landing pages e sites institucionais ficam no ar sem custo mensal de hospedagem. Sites com painel e sistemas precisam de um servidor próprio, com custo mensal informado na proposta.',
      },
      {
        pergunta: 'Como funciona o pagamento?',
        resposta: '50% para começar e 50% na entrega, por Pix ou transferência.',
      },
      {
        pergunta: 'Vocês atendem fora de Joinville?',
        resposta:
          'Sim: Jaraguá do Sul, São Francisco do Sul, Araquari, Barra Velha, Itapoá, Guaramirim e São Bento do Sul.',
      },
    ],
  },

  chamadaFinal: {
    grande: 'Chama no WhatsApp.', // TEXTO NOVO: revisar com o Arthur
    titulo: 'Vamos colocar sua empresa na internet?',
    texto: 'Manda um oi no WhatsApp. A gente responde rápido e sem compromisso.',
    botao: 'Chamar no WhatsApp',
  },

  // Posts em tempo real pela Cloudflare Pages Function (functions/api/instagram.ts).
  instagram: {
    endpoint: '/api/instagram',
    usuario: 'marestudio.dev',
    titulo: 'Acompanhe o estúdio no Instagram.', // TEXTO NOVO: revisar com o Arthur
    texto: 'Bastidores, modelos novos e sites saindo do forno.', // TEXTO NOVO: revisar com o Arthur
    botao: 'Seguir @marestudio.dev', // TEXTO NOVO: revisar com o Arthur
    url: 'https://www.instagram.com/marestudio.dev/',
    rotuloReel: 'Reel', // TEXTO NOVO: revisar com o Arthur
    rotuloPost: 'Abrir no Instagram', // TEXTO NOVO: revisar com o Arthur
    rotuloContagemUm: 'post', // TEXTO NOVO: revisar com o Arthur
    rotuloContagemVarios: 'posts', // TEXTO NOVO: revisar com o Arthur
  },

  // Telas do celular viajante no desktop.
  viajante: {
    conversa: {
      nome: 'Maré Studio', // TEXTO NOVO: revisar com o Arthur
      // TEXTO NOVO: revisar com o Arthur
      passos: [
        [
          { de: 'cliente', texto: 'Oi! Vi o site de vocês. Queria uma página para a minha confeitaria.' },
          { de: 'nos', texto: 'Oi! Me conta como funciona e manda o Instagram de vocês.' },
        ],
        [{ de: 'nos', texto: 'Mandei a proposta: escopo, prazo e preço. Começamos com 50%.' }],
        [{ de: 'nos', texto: 'Primeira versão no ar! Abre no celular e me diz o que ajustar.' }],
        [{ de: 'nos', texto: 'Site publicado no seu domínio .com.br.' }],
      ],
      previa: { de: 'cliente', texto: 'Oi! Quero uma prévia.' },
    },
    sobre: { titulo: 'Sobre' }, // TEXTO NOVO: revisar com o Arthur
    // TEXTO NOVO: revisar com o Arthur
    agenda: {
      titulo: 'Horários de hoje',
      horarios: ['09:00', '10:30', '13:00', '14:30', '16:00'],
      ocupados: [1, 3],
      rotuloLivre: 'Livre',
      rotuloOcupado: 'Ocupado',
    },
  },

  rodape: {
    textoWhatsApp: 'WhatsApp (47) 99951-8848',
  },

  interface: {
    rotuloInicio: 'Maré Studio, início',
    botaoWhatsAppCurto: 'WhatsApp',
    botaoWhatsApp: 'Chamar no WhatsApp',
    modeloExemplo: 'Modelo de exemplo',
    modeloAnterior: 'Modelo anterior',
    proximoModelo: 'Próximo modelo',
  },
}
