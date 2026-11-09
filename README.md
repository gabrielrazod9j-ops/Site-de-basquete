# 🏀 NBARazo — O Portal do Basquete

<p align="center">
  <img src="public/favicon.svg" alt="NBARazo Logo" width="90" height="90" />
</p>

<p align="center">
  <strong>Placares ao vivo, estatísticas, notícias, classificação e a história viva da NBA em um só lugar.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-8.0-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Vercel-Deployed-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel" />
</p>

---

## 📌 Sobre o Projeto

O **NBARazo** é uma aplicação web moderna e responsiva voltada para os fãs do basquete norte-americano. Desenvolvido com as tecnologias mais recentes do ecossistema React, o portal consome dados em tempo real da API pública da ESPN para fornecer uma experiência imersiva com placares ao vivo, classificação atualizada, histórico de títulos, notícias e detalhes das 30 franquias e maiores lendas do esporte.

---

## ⚡ Principais Funcionalidades

- 🔴 **Jogos & Placares ao Vivo**: Acompanhamento dos jogos do dia em tempo real, placares parciais/finais e modais com resumo e melhores momentos.
- 📊 **Classificação Completa**: Tabelas dinâmicas das conferências Leste e Oeste com aproveitamento, sequências, saldo e filtros rápidos.
- 🛡️ **As 30 Franquias**: Visualização detalhada de todos os times da NBA, incluindo suas logos oficiais, cores características e elencos completos.
- 👑 **Lendas do Basquete**: Homenagem aos maiores nomes da história (Michael Jordan, Kobe Bryant, LeBron James, Curry, Magic Johnson, Shaq) com biografia, conquistas e vídeos de jogadas históricas.
- 🏆 **Ranking de Títulos**: Tabela histórica e linha do tempo de conquistas das franquias campeãs da liga.
- 📰 **Feed de Notícias**: Cobertura atualizada das principais notícias e movimentações da NBA.
- 🏀 **Experiência Visual Imersiva**: Componente de bola interativa na interface, tema escuro inspirado nas quadras da liga (*Court Dark Theme*), contadores animados e transições fluidas.

---

## 🛠️ Tecnologias Utilizadas

- **Framework / Core:** [React 19](https://react.dev/)
- **Linguagem:** [TypeScript](https://www.typescriptlang.org/)
- **Build & Dev Server:** [Vite](https://vitejs.dev/)
- **Roteamento:** [React Router](https://reactrouter.com/)
- **Estilização:** [Tailwind CSS v4](https://tailwindcss.com/)
- **Tipografia:** `@fontsource-variable/inter` & `@fontsource/barlow-condensed`
- **Linting & Code Quality:** [Oxlint](https://oxc.rs/)
- **Fonte de Dados:** API pública da ESPN (Scores, Notícias, Elencos e Estatísticas)

---

## 📂 Estrutura de Pastas

```plaintext
nbarazo/
├── public/              # Favicon, SVGs e assets estáticos públicos
├── src/
│   ├── assets/          # Imagens locais das lendas do basquete
│   ├── components/      # Componentes reutilizáveis (Cards, Modais, BolaInterativa, etc.)
│   ├── hooks/           # Custom hooks (useCountUp, useFetch, useInView, useDebounce)
│   ├── lib/             # Integração com a API ESPN e dados estáticos/auxiliares
│   ├── routes/          # Páginas da aplicação (Home, Jogos, Classificacao, Times, etc.)
│   ├── App.tsx          # Componente raiz com navegação e layout padrão
│   ├── main.tsx         # Ponto de entrada da aplicação React
│   └── index.css        # Configurações de estilo global e Tailwind CSS
├── vercel.json          # Configuração de rewrites para deploy na Vercel
├── vite.config.ts       # Configuração do Vite
└── package.json         # Dependências e scripts do projeto
```

---

## 🚀 Como Executar o Projeto Localmente

### Pré-requisitos
Certifique-se de ter instalado em sua máquina:
- [Node.js](https://nodejs.org/) (versão 18 ou superior recomendada)
- Gerenciador de pacotes `npm`, `yarn` ou `pnpm`

### Passo a Passo

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/seu-usuario/nbarazo.git
   ```

2. **Acesse o diretório do projeto:**
   ```bash
   cd nbarazo
   ```

3. **Instale as dependências:**
   ```bash
   npm install
   ```

4. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```

5. **Acesse no seu navegador:**
   Abra `http://localhost:5173` para visualizar o portal.

---

## 📜 Scripts Disponíveis

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia o servidor local de desenvolvimento com Hot Module Replacement (HMR). |
| `npm run build` | Valida tipagens com `tsc` e gera a build de produção otimizada na pasta `dist/`. |
| `npm run preview` | Executa localmente a versão compilada em `dist/`. |
| `npm run lint` | Executa o linter ultrarrápido com Oxlint para análise estática de código. |

---

## 🌐 Deploy

O projeto já possui configuração nativa para hospedagem na [Vercel](https://vercel.com/) via `vercel.json` para suporte a rotas do cliente (*Single Page Application*). Basta conectar seu repositório à Vercel para realizar o deploy automático.

---

## 📄 Licença

Este projeto é desenvolvido para fins educacionais e de demonstração. Os dados e marcas de times e da liga pertencem à NBA e à ESPN.