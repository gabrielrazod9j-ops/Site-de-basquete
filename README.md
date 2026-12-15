# NBARazo · o portal do basquete

PWA em React + TypeScript + Vite com placar ao vivo da NBA, central de cada jogo com estatísticas por jogador, notícias em português e inglês, classificação, times, lendas e um desafio de arremessos em 3D (three.js).

## O que tem no site

| Página | O que faz |
| --- | --- |
| **Home** | Bola de basquete em 3D (arraste para girar, toque para quicar), jogos do dia, time do coração e manchetes. |
| **Jogos** | Placar ao vivo (atualiza a cada 20 s), navegação por dia e destaque do "Jogo da Noite". |
| **Central do jogo** `/jogo/:id` | Placar por quarto, estatísticas de cada jogador (ordenáveis), quem fez os pontos, mapa de arremessos com filtro por jogador e quarto, gráfico do fluxo do jogo e chance de vitória, lance a lance com busca e vídeos. |
| **Notícias** | ESPN + veículos brasileiros e americanos via RSS. Filtro por idioma, veículo e time, "times em alta", notícias salvas para ler depois, marcação de lidas e compartilhar. |
| **Classificação** | Tabela do Leste e do Oeste e o chaveamento dos playoffs "se a temporada acabasse hoje". |
| **Times** | Elenco atual e últimos resultados/próximos jogos de cada franquia. |
| **Desafio 3D** `/arremesso` | Minijogo em three.js: arraste para arremessar, física de aro/tabela/rede, modo treino e desafio de 60 s, recorde salvo no aparelho. Também funciona pelo teclado (segure Espaço, setas para mirar). |

## Rodando localmente

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # gera a pasta dist/
npm run preview   # serve o build
npm run lint
```

Em `npm run dev` a rota `/api/noticias` também funciona: um plugin no `vite.config.ts` executa a mesma função usada na Vercel.

## Fontes de dados

- **ESPN** (API pública, sem chave): placares, resumo dos jogos, classificação, elencos e notícias em inglês.
- **Feeds RSS** (sem chave), lidos no servidor por `api/noticias.ts`: Jumper Brasil, ge, Google Notícias, HoopsHype, CBS Sports e Yahoo Sports. Para trocar as fontes, edite a lista `FEEDS` no começo desse arquivo. Se um feed sair do ar, os outros continuam.
- **GNews** (opcional): com a variável `GNEWS_API_KEY` configurada, entram mais notícias em português. O plano gratuito permite 100 requisições por dia, e o cache da CDN (10 min) mantém o uso bem abaixo disso.

## Variáveis de ambiente

Nenhuma é obrigatória. Copie `.env.example` para `.env` e preencha só se quiser o GNews. O `.env` está no `.gitignore` e nunca deve ir para o GitHub. Na Vercel, cadastre em **Settings → Environment Variables**.

Não use o prefixo `VITE_` em chaves secretas: tudo que começa com `VITE_` é copiado para o JavaScript público.

## Segurança

- **Cabeçalhos HTTP** (`vercel.json`): Content-Security-Policy restrita (scripts só do próprio site, conexões só com a ESPN), HSTS, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy` e `Permissions-Policy` bloqueando câmera, microfone e localização.
- **Dados de terceiros validados**: links e endereços de imagem/vídeo passam por `urlSegura()` (só `https`), IDs de jogos são checados antes de montar URLs, e textos de RSS têm o HTML removido.
- **Função de notícias**: lista de feeds fixa (sem SSRF), único parâmetro validado por lista branca, limite de tempo e de tamanho, erros sem detalhes internos e chave do GNews só no servidor.
- **Vídeos das lendas**: só YouTube (modo sem cookies), Vimeo ou arquivos de vídeo em https; os iframes rodam com `sandbox`.
- **Armazenamento local** (favorito, salvos, recorde): os dados são revalidados ao ler, porque podem ter sido editados à mão.

## Deploy na Vercel

Importe o repositório. A Vercel detecta o Vite (build `npm run build`, saída `dist`) e publica `api/noticias.ts` como função serverless automaticamente.

## Estrutura

```
api/noticias.ts          função serverless que agrega os feeds de notícias
src/
  three/                 cenas 3D (bola, desafio de arremessos), física e texturas geradas em canvas
  lib/espn.ts            cliente da API da ESPN
  lib/espnJogo.ts        central do jogo: box score, lance a lance, arremessos
  lib/noticias.ts        junta ESPN + /api/noticias
  lib/seguranca.ts       validação de URLs e textos externos
  components/jogo/       placar, estatísticas, mapa de arremessos, fluxo, lances, vídeos
  routes/                páginas
```

As cenas 3D e as páginas internas são carregadas sob demanda, então a Home abre sem baixar o three.js antes do texto.
