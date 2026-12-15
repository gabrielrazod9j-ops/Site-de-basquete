import jordanImg from '../assets/jordan.webp'
import lebronImg from '../assets/lebron.webp'
import kobeImg from '../assets/kobe.webp'
import shaqImg from '../assets/shaq.webp'
import curryImg from '../assets/curry.webp'
import magicImg from '../assets/magic.webp'

export type Posicao = 'Armador' | 'Ala' | 'Pivô'

export interface VideoJogada {
  titulo: string
  /** Link do YouTube (watch, youtu.be, shorts), do Vimeo ou arquivo .mp4/.webm */
  url: string
}

export interface Jogador {
  id: number
  nome: string
  apelido: string
  imagem: string
  /** object-position da foto dentro do card */
  foco: string
  posicao: Posicao
  camisa: number
  time: string
  titulos: number
  mvps: number
  /** médias de carreira (temporada regular) */
  pontos: number
  rebotes: number
  assistencias: number
  era: string
  descricao: string
  corDestaque: string
  /**
   * Vídeos das jogadas — adicione aqui seus links. Exemplo:
   * videos: [{ titulo: 'Melhores momentos', url: 'https://www.youtube.com/watch?v=XXXXXXXXXXX' }],
   */
  videos: VideoJogada[]
}

export const listaJogadores: Jogador[] = [
  {
    id: 1,
    nome: 'Michael Jordan',
    apelido: 'His Airness',
    imagem: jordanImg,
    foco: '50% 18%',
    posicao: 'Ala',
    camisa: 23,
    time: 'Chicago Bulls',
    titulos: 6,
    mvps: 5,
    pontos: 30.1,
    rebotes: 6.2,
    assistencias: 5.3,
    era: '1984–2003',
    descricao:
      'Amplamente considerado o maior jogador de todos os tempos. Jordan liderou o Chicago Bulls a seis campeonatos da NBA nos anos 90.',
    corDestaque: '#ce1141',
    videos: [
      { titulo: 'Top 60 jogadas da carreira', url: 'https://www.youtube.com/watch?v=jbW4f60dCNA' },
      { titulo: 'Melhores momentos', url: 'https://www.youtube.com/watch?v=_LzjctAxc7o' },
    ],
  },
  {
    id: 2,
    nome: 'LeBron James',
    apelido: 'King James',
    imagem: lebronImg,
    foco: '50% 25%',
    posicao: 'Ala',
    camisa: 23,
    time: 'Los Angeles Lakers',
    titulos: 4,
    mvps: 4,
    pontos: 27.1,
    rebotes: 7.5,
    assistencias: 7.4,
    era: '2003–hoje',
    descricao:
      'O maior pontuador da história da temporada regular da NBA. Conhecido por uma combinação sem precedentes de força física, visão de jogo e longevidade.',
    corDestaque: '#fdb927',
    videos: [
      { titulo: 'Top 40 momentos da carreira', url: 'https://www.youtube.com/watch?v=10ztN9pNaYo' },
      { titulo: 'Melhores jogadas', url: 'https://www.youtube.com/watch?v=E7MBMOSIaKY' },
    ],
  },
  {
    id: 3,
    nome: 'Kobe Bryant',
    apelido: 'Black Mamba',
    imagem: kobeImg,
    foco: '50% 22%',
    posicao: 'Ala',
    camisa: 24,
    time: 'Los Angeles Lakers',
    titulos: 5,
    mvps: 1,
    pontos: 25.0,
    rebotes: 5.2,
    assistencias: 4.7,
    era: '1996–2016',
    descricao:
      'Famoso mundialmente pela sua "Mamba Mentality", conquistou 5 anéis de campeão e marcou uma era com sua ética de trabalho incomparável.',
    corDestaque: '#552583',
    videos: [
      { titulo: 'Top 40 jogadas da carreira', url: 'https://www.youtube.com/watch?v=1fjhIWJSxfw' },
      { titulo: 'Top 10 jogadas: 8 vs 24', url: 'https://www.youtube.com/watch?v=_M0m1whfe3s' },
    ],
  },
  {
    id: 4,
    nome: "Shaquille O'Neal",
    apelido: 'Shaq Diesel',
    imagem: shaqImg,
    foco: '50% 20%',
    posicao: 'Pivô',
    camisa: 34,
    time: 'Los Angeles Lakers',
    titulos: 4,
    mvps: 1,
    pontos: 23.7,
    rebotes: 10.9,
    assistencias: 2.5,
    era: '1992–2011',
    descricao:
      'Uma das forças mais dominantes da história da liga. Com sua imponência física, revolucionou o garrafão nos anos 2000.',
    corDestaque: '#fdb927',
    videos: [
      { titulo: 'Melhores momentos', url: 'https://www.youtube.com/watch?v=VH1xyOSKSIA' },
      { titulo: 'Top 10 enterradas', url: 'https://www.youtube.com/watch?v=8-trVjrz-N8' },
    ],
  },
  {
    id: 5,
    nome: 'Stephen Curry',
    apelido: 'Chef Curry',
    imagem: curryImg,
    foco: '60% 30%',
    posicao: 'Armador',
    camisa: 30,
    time: 'Golden State Warriors',
    titulos: 4,
    mvps: 2,
    pontos: 24.7,
    rebotes: 4.7,
    assistencias: 6.4,
    era: '2009–hoje',
    descricao:
      'O homem que transformou o basquete moderno através de sua capacidade técnica e alcance histórico nos arremessos de três pontos.',
    corDestaque: '#1d428a',
    videos: [
      { titulo: 'Bolas de três mais memoráveis', url: 'https://www.youtube.com/watch?v=3VoHgtv81kE' },
      { titulo: 'Bolas de três mais icônicas', url: 'https://www.youtube.com/watch?v=94SSWEcuH9A' },
    ],
  },
  {
    id: 6,
    nome: 'Magic Johnson',
    apelido: 'Magic',
    imagem: magicImg,
    foco: '40% 20%',
    posicao: 'Armador',
    camisa: 32,
    time: 'Los Angeles Lakers',
    titulos: 5,
    mvps: 3,
    pontos: 19.5,
    rebotes: 7.2,
    assistencias: 11.2,
    era: '1979–1996',
    descricao:
      'O genial armador do "Showtime" do Los Angeles Lakers, conhecido por seus passes plásticos e leitura espetacular de quadra.',
    corDestaque: '#552583',
    videos: [
      { titulo: 'Melhores momentos', url: 'https://www.youtube.com/watch?v=QumeifabmqY' },
      { titulo: 'Compilação de passes', url: 'https://www.youtube.com/watch?v=ewtGJOmru-Y' },
    ],
  },
]

export interface TituloFranquia {
  time: string
  sigla: string
  quantidade: number
  anos: number[]
  cor: string
  /** código do logo no CDN da ESPN */
  logo: string
}

const espnLogo = (s: string) => `https://a.espncdn.com/i/teamlogos/nba/500/${s}.png`

export const rankingTitulos: TituloFranquia[] = [
  {
    time: 'Boston Celtics',
    sigla: 'BOS',
    quantidade: 18,
    anos: [1957, 1959, 1960, 1961, 1962, 1963, 1964, 1965, 1966, 1968, 1969, 1974, 1976, 1981, 1984, 1986, 2008, 2024],
    cor: '#007a33',
    logo: espnLogo('bos'),
  },
  {
    time: 'Los Angeles Lakers',
    sigla: 'LAL',
    quantidade: 17,
    anos: [1949, 1950, 1952, 1953, 1954, 1972, 1980, 1982, 1985, 1987, 1988, 2000, 2001, 2002, 2009, 2010, 2020],
    cor: '#fdb927',
    logo: espnLogo('lal'),
  },
  {
    time: 'Golden State Warriors',
    sigla: 'GSW',
    quantidade: 7,
    anos: [1947, 1956, 1975, 2015, 2017, 2018, 2022],
    cor: '#1d428a',
    logo: espnLogo('gs'),
  },
  {
    time: 'Chicago Bulls',
    sigla: 'CHI',
    quantidade: 6,
    anos: [1991, 1992, 1993, 1996, 1997, 1998],
    cor: '#ce1141',
    logo: espnLogo('chi'),
  },
  {
    time: 'San Antonio Spurs',
    sigla: 'SAS',
    quantidade: 5,
    anos: [1999, 2003, 2005, 2007, 2014],
    cor: '#c4ced4',
    logo: espnLogo('sa'),
  },
  {
    time: 'Philadelphia 76ers',
    sigla: 'PHI',
    quantidade: 3,
    anos: [1955, 1967, 1983],
    cor: '#006bb6',
    logo: espnLogo('phi'),
  },
  {
    time: 'Detroit Pistons',
    sigla: 'DET',
    quantidade: 3,
    anos: [1989, 1990, 2004],
    cor: '#c8102e',
    logo: espnLogo('det'),
  },
  {
    time: 'Miami Heat',
    sigla: 'MIA',
    quantidade: 3,
    anos: [2006, 2012, 2013],
    cor: '#98002e',
    logo: espnLogo('mia'),
  },
]
