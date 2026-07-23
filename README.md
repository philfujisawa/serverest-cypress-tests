# ServeRest Cypress Test Suite

Suíte de testes automatizados de UI (E2E) e API para a aplicação de demonstração
[ServeRest](https://serverest.dev), construída com [Cypress](https://www.cypress.io/) e
JavaScript.

| | |
| --- | --- |
| **Frontend testado** | https://front.serverest.dev/ |
| **API testada** | https://serverest.dev/ ([Swagger](https://serverest.dev/)) |
| **Framework** | Cypress 15 |
| **Linguagem** | JavaScript (Node.js) |
| **Padrões de projeto** | Page Object Model, Arrange-Act-Assert |

## Sumário

- [Cenários de teste](#cenários-de-teste)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Decisões de design](#decisões-de-design)
- [Requisitos](#requisitos)
- [Instalação](#instalação)
- [Executando os testes](#executando-os-testes)
- [Lint](#lint)
- [CI](#ci)

## Cenários de teste

Cada cenário segue a estrutura **Arrange-Act-Assert** e cobre um caso positivo e um negativo
por funcionalidade.

### Frontend (E2E) — `cypress/e2e/frontend`

| Spec | Cenário | Tipo | Assertiva principal |
| --- | --- | --- | --- |
| `user-registration.cy.js` | Cadastrar usuário com dados válidos e únicos | Positivo | Alerta de sucesso: *"Cadastro realizado com sucesso"* |
| `user-registration.cy.js` | Cadastrar com email já utilizado | Negativo | Alerta de erro: *"Este email já está sendo usado"* |
| `login.cy.js` | Login do administrador seed | Positivo | Redireciona para `/admin/home` e exibe o botão de logout |
| `login.cy.js` | Login com credenciais inválidas | Negativo | Alerta de erro: *"Email e/ou senha inválidos"*, permanece em `/login` |
| `product-search.cy.js` | Buscar produto existente no catálogo | Positivo | Card do produto correspondente é exibido |
| `product-search.cy.js` | Buscar termo sem correspondência | Negativo | Mensagem *"Nenhum produto foi encontrado"* é exibida |

### API — `cypress/e2e/api`

| Spec | Endpoint | Cenário | Tipo | Resultado esperado |
| --- | --- | --- | --- | --- |
| `users.cy.js` | `POST /usuarios` | Criar usuário com dados válidos e únicos | Positivo | `201` + mensagem de sucesso + `_id` |
| `users.cy.js` | `POST /usuarios` | Criar usuário com email duplicado | Negativo | `400` + *"Este email já está sendo usado"* |
| `login.cy.js` | `POST /login` | Autenticar com credenciais válidas | Positivo | `200` + token `authorization` |
| `login.cy.js` | `POST /login` | Autenticar com senha incorreta | Negativo | `401` + *"Email e/ou senha inválidos"* |
| `products.cy.js` | `POST /produtos` | Criar produto autenticado como administrador | Positivo | `201` + mensagem de sucesso + `_id` |
| `products.cy.js` | `POST /produtos` | Criar produto sem token de autorização | Negativo | `401` + *"Token de acesso ausente, inválido, expirado ou usuário do token não existe mais"* |

## Estrutura do projeto

```text
serverest-cypress-tests/
├── .github/workflows/
│   └── cypress.yml            CI: roda as suítes frontend e api a cada push/PR
├── cypress/
│   ├── e2e/
│   │   ├── api/                Cenários de API (apenas cy.request, sem browser)
│   │   │   ├── users.cy.js
│   │   │   ├── login.cy.js
│   │   │   └── products.cy.js
│   │   └── frontend/            Cenários de UI, via Page Objects
│   │       ├── user-registration.cy.js
│   │       ├── login.cy.js
│   │       └── product-search.cy.js
│   └── support/
│       ├── commands.js          Comandos de API reutilizáveis + helper de autenticação
│       ├── e2e.js                Ponto de entrada do support file
│       ├── pages/                Uma classe Page Object por tela testada
│       │   ├── login.page.js
│       │   ├── register.page.js
│       │   └── home.page.js
│       └── utils/
│           └── data-factory.js  Geração de usuários e produtos com Faker
├── cypress.config.js
├── eslint.config.js
├── .prettierrc.json
└── package.json
```

- **Page Object Model** — cada tela expõe seletores e ações como métodos de uma classe
  (ex.: `loginPage.login(email, password)`), então um spec se lê como uma história de usuário
  e uma mudança de layout só exige alterar um arquivo.
- **Sem dados hardcoded** — usuários e produtos são gerados dinamicamente com
  [`@faker-js/faker`](cypress/support/utils/data-factory.js), cada um com email único baseado
  em timestamp, evitando colisão entre execuções.

## Decisões de design

O ServeRest é uma API pública e compartilhada, o que exige alguns cuidados:

- **Usuário recém-criado pode falhar ao logar.** A API roda em múltiplas instâncias sem estado
  compartilhado. Por isso, cenários de UI que só precisam de uma sessão autenticada (ex.: busca
  de produto) não usam "cadastrar → logar" via UI — autenticam pela API com uma conta seed
  estável e injetam a sessão no `localStorage` (`loginBySeedAdmin` em `commands.js`).
- **Setup e ação devem usar o mesmo canal.** Pelo mesmo motivo, o teste de "email duplicado" não
  arranja a precondição via `cy.request` e age via UI — ele cadastra o mesmo usuário duas vezes
  pela própria UI, evitando que as duas chamadas caiam em instâncias diferentes.
- **A conta seed é pública, não um segredo.** `fulano@qa.com` / `teste` é a conta que o próprio
  ServeRest documenta e semeia em todas as instâncias. É usada só para autenticação e pode ser
  sobrescrita via `CYPRESS_SEED_ADMIN_EMAIL` / `CYPRESS_SEED_ADMIN_PASSWORD`.
- **Retry em `503`.** Sob carga, a API pública às vezes responde `503`. Os comandos em
  `commands.js` tentam de novo algumas vezes antes de desistir.
- **Timeouts e retries maiores.** `defaultCommandTimeout` em 15s e `retries.runMode: 2` para
  absorver a latência e instabilidade normais de um ambiente público compartilhado.

## Requisitos

- Node.js 18+
- npm
- Google Chrome (só para rodar em modo headed; o modo headless usa o Electron do Cypress)

## Instalação

```bash
npm install
```

## Executando os testes

| Comando | Executa | Navegador |
| --- | --- | --- |
| `npm test` | Suíte completa (frontend + API) | Headless (Electron) |
| `npm run test:e2e` | Só os 3 cenários de frontend | Headless (Electron) |
| `npm run test:e2e:headed` | Só os 3 cenários de frontend, com o navegador visível | Headed (Chrome) |
| `npm run test:api` | Só os 3 cenários de API | N/A (sem navegador) |
| `npm run cypress:open` | Abre o Test Runner interativo do Cypress | À sua escolha |

## Lint

```bash
npm run lint
```

## CI

[`.github/workflows/cypress.yml`](.github/workflows/cypress.yml) roda as suítes frontend e API
em paralelo a cada push e pull request na `main`, subindo screenshots como artifact em caso de
falha.
