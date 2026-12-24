# Zerados & Revisados — Frontend (GRE)

Interface web da plataforma editorial **Zerados & Revisados**, dedicada à catalogação de jogos e publicação de análises técnicas e críticas de títulos retrô e modernos.

Este repositório contém a aplicação cliente construída em **React 19 + TypeScript + Vite**, projetada para consumir a API REST desenvolvida em Spring Boot no repositório [**GRB (Games Review Backend)**](https://github.com).

---

## Principais Funcionalidades

### Área Pública (Leitores)
* **Página Inicial Editorial (`/`):** Apresentação do projeto e vitrine com as **3 análises mais recentes** publicadas na plataforma.
* **Arquivo de Análises (`/reviews`):** Listagem paginada de todas as análises publicadas com notas de `0,5` a `5,0` estrelas, arte de capa e identificação clicável do autor.
* **Leitura Detalhada da Análise (`/reviews/:id`):**
  * Renderização completa de **Markdown** com parágrafos recuados (`text-indent`), negrito, itálico, imagens enviadas para a API e vídeos do YouTube incorporados de forma responsiva (`16:9`).
  * Ficha técnica lateral com capa do jogo, publicadora, ano de lançamento, gêneros, plataformas originais, ambiente em que foi jogado (*hardware* original, emulador ou recompilação) e data opcional em que o jogo foi zerado (**"Zerado em"**).
  * Barra de autoria exibindo avatar, nome do revisor e biografia.
* **Catálogo de Jogos (`/games`):** Diretório paginado com sistema de filtros combináveis por **Título**, **Ano de Lançamento**, **Publicadora**, **Gênero** e **Plataforma**.
* **Página do Jogo (`/games/:slug`):** Detalhes técnicos do título, cálculo automático da **nota média** aritmética baseada nas avaliações publicadas e lista das análises vinculadas.
* **Perfil Público do Revisor (`/reviewers/:id`):** Página dedicada a cada colaborador contendo avatar, biografia e suas análises publicadas com paginação.

### Console Administrativo e de Escrita (`/admin`)
* **Autenticação e Controle de Acesso (RBAC):**
  * Integração com **Supabase Auth** (tokens JWT `Bearer`) em produção e modo de desenvolvimento local (`dev-admin` / `dev-user`).
  * Separação de permissões entre **`ADMIN`** (acesso total ao sistema, aprovação/rejeição de novos cadastros, edição e exclusão de qualquer análise, jogo ou metadado com proteção de integridade referencial) e **`REVIEWER` aprovado** (criação, edição e exclusão de suas próprias análises, além de inclusão de novos jogos e metadados).
* **Editor de Análises:**
  * Seletor de meias-estrelas interativo (`0,5` a `5,0`).
  * Barra de formatação Markdown (`Negrito`, `Itálico`, `Subtítulo`, `Inserir Vídeo do YouTube`, `Inserir Imagem` com upload direto) e aba de **pré-visualização ao vivo**.
  * Suporte a **rascunhos parciais** (permite salvar análises em andamento mesmo antes de preencher todos os campos obrigatórios ou vincular um jogo).
* **Gestão de Jogos e Metadados:**
  * Cadastro de publicadoras, gêneros, plataformas e ambientes de execução.
  * Preenchimento automático opcional de metadados de jogos (capa, ano de lançamento, publicadora, gêneros e plataformas) via integração com a API pública da **RAWG**.

---

## Stack Tecnológica

* **Core:** React 19, TypeScript, Vite
* **Roteamento:** React Router DOM
* **Estilização:** Pico CSS (tema escuro customizado), CSS Modules e variáveis CSS globais
* **Conteúdo & Mídia:** `react-markdown`, `lucide-react`
* **Autenticação:** `@supabase/supabase-js`
* **Hospedagem:** Vercel (SPA com reescrita de rotas configurada via `vercel.json`)

---

## Estrutura do Projeto

```text
gre/
├── public/                 # Ativos estáticos públicos
├── src/
│   ├── api/                # Cliente HTTP centralizado (fetchApi) e endpoints tipados
│   ├── components/         # Componentes reutilizáveis (Navbar, StarRating, Pagination, YouTubeEmbed)
│   │   └── admin/          # Módulos do painel (Approvals, Metadata, Games, Reviews, Profile)
│   ├── context/            # Contexto global de autenticação e sessão (AuthContext)
│   ├── pages/              # Páginas públicas e rotas protegidas
│   ├── styles/             # Tokens visuais e tema escuro global (theme.css)
│   ├── types/              # Interfaces TypeScript alinhadas aos DTOs da API
│   ├── App.tsx             # Definição de rotas da aplicação
│   └── main.tsx            # Ponto de entrada React
├── index.html              # Template HTML e fontes tipográficas
├── vercel.json             # Configuração de fallback SPA para rotas diretas na Vercel
└── package.json            # Dependências e scripts npm
```

---

## Configuração e Execução Local

### Pré-requisitos
* **Node.js 20+** e **npm**
* Backend [**GRB**](https://github.com) em execução local (por padrão em `http://localhost:8080`)

### 1. Instalar dependências
```bash
npm install
```

### 2. Configurar variáveis de ambiente
Crie um arquivo `.env.development` na raiz do projeto (este arquivo é ignorado pelo Git):

```env
VITE_API_BASE_URL=http://localhost:8080/api
VITE_SUPABASE_URL=https://supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-publica-anon-do-supabase
VITE_DEV_BYPASS_TOKEN=dev-admin
# Opcional: habilita o preenchimento automático de metadados de jogos via RAWG API
VITE_RAWG_API_KEY=sua-chave-gratuita-da-rawg
```

### 3. Iniciar o servidor de desenvolvimento
```bash
npm run dev
```
A aplicação estará acessível em `http://localhost:5173`.

### Scripts Disponíveis
* `npm run dev` — Inicia o servidor local com *Hot Module Replacement* (HMR).
* `npm run lint` — Executa a verificação estática de código com ESLint.
* `npm run build` — Compila o TypeScript e gera o pacote otimizado de produção em `dist/`.
* `npm run preview` — Visualiza localmente o *build* de produção gerado.

---

## Deploy em Produção (Vercel)

1. Importe o repositório `gre` no painel da **Vercel**.
2. Configure as seguintes variáveis de ambiente nas configurações do projeto (*Environment Variables*):
   * `VITE_API_BASE_URL` — URL pública da API no Render (ex.: `https://onrender.com`).
   * `VITE_SUPABASE_URL` — URL do projeto no Supabase.
   * `VITE_SUPABASE_ANON_KEY` — Chave pública (`anon`) do Supabase.
   * `VITE_RAWG_API_KEY` *(opcional)* — Chave da API RAWG para importação rápida de jogos no painel.
   > **Importante:** Não defina `VITE_DEV_BYPASS_TOKEN` em produção.
3. Certifique-se de adicionar o domínio gerado pela Vercel (ex.: `https://vercel.app`) na variável `CORS_ALLOWED_ORIGINS` do serviço backend no Render.
