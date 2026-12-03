# Baião · Catálogo de Produtos

Sistema web completo com **API REST** (Node.js, Express, TypeScript, TypeORM e PostgreSQL) e **front-end React**,
seguindo o diagrama de banco de dados da disciplina de Programação Web II.

> **Aluno:** Nicolas Assis Ferreira de Jesus · **Professor:** Adriano Baião · Engenharia de Software, Centro Universitário Alfredo Nasser (UNIFAN)

- **Loja pública:** catálogo com busca (ignora acentos), filtros por categoria e situação, ordenação, paginação,
  página de detalhe por *slug* e favoritos.
- **Área administrativa:** login com JWT, painel com indicadores e CRUD completo de produtos e usuários.
- **Conta:** cadastro, login e recuperação de senha (`recoverPassword`).

![Página inicial](docs/screenshots/home.png)

---

## ▶️ Como executar (escolha UMA opção)

> Depois de iniciar, acesse **http://localhost:3000**
>
> Login de demonstração: **`admin@baiao.com`** / **`admin123`**

### Opção 1: com Docker (recomendada, 1 comando)

Pré-requisito: [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado e **aberto**.

```bash
git clone https://github.com/Nicolas-Assis-F/projetofacul.git
cd projetofacul
docker compose up --build
```

Pronto. Na primeira vez leva cerca de 1 a 2 minutos (download das imagens). O Docker sobe o PostgreSQL, cria as
tabelas (migrations), cadastra os dados de demonstração e inicia o sistema. Não é preciso criar `.env`.

Quando aparecer `Server running on http://localhost:3000`, abra o navegador.

- Parar: `Ctrl + C` (ou `docker compose down`)
- Apagar também os dados do banco: `docker compose down -v`
- Porta 3000 ocupada? Use `APP_PORT=8080 docker compose up --build` e acesse http://localhost:8080

### Opção 2: sem Docker (Node.js + PostgreSQL instalados)

Pré-requisitos: **Node.js 20 ou superior** ([download](https://nodejs.org/)) e **PostgreSQL 14 ou superior** rodando.

```bash
# 1. Baixar o projeto
git clone https://github.com/Nicolas-Assis-F/projetofacul.git
cd projetofacul

# 2. Criar o arquivo de configuração
cp .env.example .env          # no Windows (cmd): copy .env.example .env

# 3. Abrir o .env e ajustar DB_USER e DB_PASS com o usuário/senha do seu PostgreSQL
#    (o padrão é postgres / postgres)

# 4. Instalar dependências (API e front-end)
npm install

# 5. Preparar tudo: compila, cria o banco baiao_db, executa as migrations e o seed
npm run setup

# 6. Iniciar
npm start
```

Acesse **http://localhost:3000**.

> Não é preciso criar o banco manualmente: o `npm run setup` cria o `baiao_db` se ele não existir.
> Se aparecer *"Usuário ou senha do PostgreSQL incorretos"*, revise `DB_USER`/`DB_PASS` no `.env`.

### Modo desenvolvimento (hot reload)

```bash
npm run dev        # API em http://localhost:3000 (recarrega ao salvar)
npm run dev:web    # Front-end Vite em http://localhost:5173 (encaminha /api para a porta 3000)
```

---

## 🧭 Roteiro rápido para avaliação

| # | O que testar | Onde |
|---|---|---|
| 1 | Catálogo, busca ("cafe" encontra "Café"), filtros, ordenação e paginação | `/produtos` |
| 2 | Detalhe do produto pelo **slug**, com preço e descrição | clique em um card |
| 3 | Favoritar (coração) e ver a lista | `/favoritos` |
| 4 | Login com `admin@baiao.com` / `admin123` | `/login` |
| 5 | Painel com indicadores por categoria e situação | `/admin` |
| 6 | Criar, editar e excluir produto (validações aparecem por campo) | `/admin/produtos` |
| 7 | Criar, editar e excluir usuário (senha com hash; não é possível excluir a si mesmo) | `/admin/usuarios` |
| 8 | "Esqueci minha senha" → link de redefinição → nova senha → login | `/esqueci-senha` |
| 9 | Cadastro público de conta | `/cadastro` |
| 10 | Layout responsivo (reduza a janela ou use o modo celular do navegador) | qualquer página |

| Painel | Produtos (admin) | Celular |
|---|---|---|
| ![Painel](docs/screenshots/painel.png) | ![Admin produtos](docs/screenshots/admin-produtos.png) | ![Mobile](docs/screenshots/mobile-produtos.png) |

---

## 🗄️ Banco de dados (conforme o diagrama)

```
situations            product_categories      product_situations
  id                    id                      id
  nameSituation         name                    name
  createdAt/updatedAt   createdAt/updatedAt     createdAt/updatedAt
      │ 1                    │ 1                     │ 1
      │                      └──────────┐  ┌─────────┘
      │ N                               │ N│ N
users                                 products
  id                                    id
  name             VARCHAR(255)         name                VARCHAR(255)
  email (único)    VARCHAR(255)         slug (único)        VARCHAR(255)
  password (hash)  VARCHAR(255)         description         TEXT
  recoverPassword  VARCHAR(255)         price               DECIMAL(10,2)
  situationId  → situations.id          productSituationId  → product_situations.id
  createdAt/updatedAt                   productCategoryId   → product_categories.id
                                        createdAt/updatedAt
```

- `src/migrations/1722000000000-CreateTables.ts`: tabelas e chaves estrangeiras originais.
- `src/migrations/1764700000000-AlignWithDiagram.ts`: adiciona `slug`, `description`, `price`, `password` e
  `recoverPassword`, **preservando registros existentes** (slug gerado a partir do nome, preço 0, e usuários antigos
  redefinem a senha por "Esqueci minha senha").
- `password` guarda apenas o hash **bcrypt**; `recoverPassword` guarda o hash SHA-256 do token + validade (30 min).
  Nenhum dos dois é retornado pela API.

---

## 🔌 API REST

Base: `http://localhost:3000/api/v1`. Rotas marcadas com 🔒 exigem o header `Authorization: Bearer <token>`.

### Autenticação

| Método | Rota | Descrição |
|---|---|---|
| POST | `/auth/register` | Cadastro público `{ name, email, password }` → `{ token, user }` |
| POST | `/auth/login` | `{ email, password }` → `{ token, user }` (JWT válido por 8h) |
| GET 🔒 | `/auth/me` | Usuário logado |
| POST | `/auth/forgot-password` | `{ email }` → gera token de recuperação (em modo demonstração, retorna `resetUrl`) |
| POST | `/auth/reset-password` | `{ token, password }` → define nova senha (token de uso único) |

### Produtos (leitura pública, escrita 🔒)

| Método | Rota | Descrição |
|---|---|---|
| GET | `/products` | Lista paginada. Parâmetros: `page`, `limit` (1–100), `search`, `categoryId`, `situationId`, `sort` (`recent`, `name`, `price_asc`, `price_desc`) |
| GET | `/products/:id` | Produto por ID |
| GET | `/products/slug/:slug` | Produto por slug |
| POST 🔒 | `/products` | Cria `{ name, price, productCategoryId, productSituationId, description?, slug?, imageUrl? }` |
| PUT 🔒 | `/products/:id` | Atualização parcial |
| DELETE 🔒 | `/products/:id` | Exclui |

O slug é gerado automaticamente a partir do nome (`Café Especial` → `cafe-especial`, `cafe-especial-2`...)
e só muda se for enviado explicitamente, para os links continuarem válidos.

### Usuários 🔒

| Método | Rota | Descrição |
|---|---|---|
| GET | `/users` | Lista paginada (`page`, `limit`, `search` por nome/e-mail, `situationId`) |
| GET | `/users/:id` | Usuário por ID |
| POST | `/users` | Cria `{ name, email, password, situationId }` |
| PUT | `/users/:id` | Atualização parcial (senha opcional) |
| DELETE | `/users/:id` | Exclui (não permite excluir o próprio usuário) |

### Outras

| Método | Rota | Descrição |
|---|---|---|
| GET | `/catalogs` | Situações, categorias e situações de produto (IDs para os cadastros) |
| GET 🔒 | `/stats` | Indicadores do painel |
| GET | `/api`, `/health`, `/ready` | Diretório de rotas, processo ativo, banco disponível |

**Resposta paginada:** `{ "data": [...], "total": 16, "page": 1, "limit": 10, "totalPages": 2 }`

**Erros** (sempre `{ "message": "...", "errors"?: [{ "field", "message" }] }` em português):
`400` parâmetro/JSON inválido · `401` sem login ou credenciais erradas · `403` usuário inativo ·
`404` não encontrado · `409` e-mail/slug duplicado · `422` dados inválidos · `500` erro interno.

Exemplo com `curl`:

```bash
TOKEN=$(curl -s -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@baiao.com","password":"admin123"}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).token')

curl -X POST http://localhost:3000/api/v1/products \
  -H "Content-Type: application/json" -H "Authorization: Bearer $TOKEN" \
  -d '{"name":"Rapadura Artesanal","price":12.5,"productCategoryId":3,"productSituationId":1}'
```

---

## 🧱 Arquitetura

```
src/                         API (Express + TypeScript)
├── config/database.ts       DataSource do TypeORM (DB_* ou DATABASE_URL)
├── entities/                Situation, User, ProductCategory, ProductSituation, Product
├── migrations/              Criação e evolução do esquema
├── seeds/seed.ts            Domínios + dados de demonstração (idempotente)
├── routes/                  auth, users, products, catalogs, stats
├── controllers/             Camada HTTP (status e respostas)
├── services/                Regras de negócio e acesso a dados
├── middlewares/             auth (JWT), validate (Zod), validateParams, errorHandler
├── validators/              Schemas Zod + mensagens em português
├── lib/                     auth (bcrypt/JWT/tokens), slug, busca sem acentos
├── scripts/create-database  Cria o banco na primeira execução
├── app.ts                   Express: /api/v1 + serve o front-end compilado
└── server.ts                Inicialização e desligamento gracioso

web/                         Front-end (React 19 + Vite + TypeScript + React Router)
└── src/
    ├── components/          Header, Footer, ProductCard, ProductArt, SearchBar, Pagination, Modal, Field...
    ├── pages/               Home, Products, ProductDetail, Favorites, About, Login, Register, ForgotPassword...
    ├── pages/admin/         AdminLayout, Dashboard, AdminProducts, AdminUsers
    ├── lib/                 api (fetch + token), auth (contexto), favorites, toast, hooks
    └── styles.css           Design system (variáveis CSS, Grid/Flexbox, responsivo)
```

Em produção o Express serve o build do React, então **API e site ficam no mesmo endereço**, sem configuração de CORS.

---

## ✅ Testes e qualidade

```bash
npm test                    # testes unitários/HTTP (não precisam de banco)

# Integração em PostgreSQL real (use um banco de TESTE já migrado e com seed):
DATABASE_URL=postgresql://user:senha@localhost:5432/baiao_test TEST_DATABASE=true npm run test:integration
```

A integração cobre cadastro/login, rotas protegidas, CRUD de usuários e produtos, slug único, preço decimal,
busca sem acentos, filtros, ordenação, paginação, recuperação de senha (token de uso único) e respostas 404/409/422.
O **GitHub Actions** (`.github/workflows/ci.yml`) compila API e front-end e executa todos os testes a cada push.

---

## ⚙️ Variáveis de ambiente (`.env`)

| Variável | Padrão | Descrição |
|---|---|---|
| `PORT` | `3000` | Porta do servidor |
| `DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASS` / `DB_NAME` | `localhost` / `5432` / `postgres` / `postgres` / `baiao_db` | Conexão PostgreSQL |
| `DATABASE_URL` | — | Alternativa às `DB_*` (hospedagem) |
| `DB_SSL` | `false` | TLS com verificação de certificado |
| `JWT_SECRET` | segredo de desenvolvimento | **Obrigatório em produção** (mín. 16 caracteres) |
| `SHOW_RECOVERY_TOKEN` | `true` fora de produção | Mostra o link de recuperação na tela (não há envio de e-mail) |
| `SEED_DEMO` | `true` | Cria admin e produtos de demonstração |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | `admin@baiao.com` / `admin123` | Credenciais do admin de demonstração |
| `CORS_ORIGIN` | vazio | Origens extras permitidas, separadas por vírgula |

## ☁️ Deploy (Render)

O `render.yaml` cria o serviço web (API + site) e um PostgreSQL gratuito. Em
[Render](https://dashboard.render.com/) → **New → Blueprint**, conecte este repositório (branch `main`) e aplique.
O `JWT_SECRET` é gerado automaticamente; migrations e seed rodam no start (`npm run start:deploy`).

## 📄 Relatório

O relatório técnico do projeto está em [`docs/Relatorio-Tecnico-Baiao.pdf`](docs/Relatorio-Tecnico-Baiao.pdf).

## Licença

MIT
