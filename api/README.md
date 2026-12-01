# CarecaHub API

API REST do CarecaHub, responsável por centralizar o cadastro e o
acompanhamento de projetos acadêmicos. Ela permite administrar usuários e seus
papéis, grupos, projetos, repositórios, tickets e os vínculos entre estudantes
e grupos.

O projeto usa NestJS, TypeScript, Drizzle ORM e MySQL. Consulte o
[README principal](../README.md) para conhecer o domínio e o
[guia do banco de dados](../mysql/README.md) para preparar a base.

## Tecnologias

- Node.js 24
- TypeScript e NestJS
- MySQL 8
- Drizzle ORM e drizzle-kit
- Vitest
- Swagger / OpenAPI

## Pré-requisitos

- Node.js 24 ou compatível
- Yarn 1.22
- Uma instância MySQL 8 acessível

## Configuração

Na pasta `api`, instale as dependências e crie o arquivo de ambiente:

```bash
yarn install --frozen-lockfile
cp .env.example .env
```

Defina a conexão com o banco em `.env`:

```env
DATABASE_URL="mysql://usuario:senha@localhost:3306/carecahub"
PORT=3000
```

`PORT` é opcional; quando omitida, a API inicia na porta `3000`.

## Banco de dados

Há dois fluxos possíveis. Escolha apenas um deles para criar uma base nova.

### Scripts MySQL do projeto

É o fluxo recomendado para executar o schema, as procedures, triggers, views e
dados de demonstração previstos pela atividade. Siga a ordem descrita no
[guia MySQL](../mysql/README.md), execute os scripts e então inicie a API com
uma `DATABASE_URL` apontando para a mesma base.

### Migrations do Drizzle

Para criar apenas as tabelas a partir das migrations da API, execute:

```bash
yarn db:migrate
```

Para gerar uma nova migration depois de alterar o schema Drizzle:

```bash
yarn db:generate
```

Não execute migrations e o script de criação do MySQL sobre a mesma base vazia:
ambos criam as tabelas do projeto.

## Executando a API

```bash
# desenvolvimento com recarregamento
yarn start:dev

# execução normal
yarn start

# build e execução de produção
yarn build
yarn start:prod
```

Com a API em execução, a verificação de disponibilidade está em
[http://localhost:3000/](http://localhost:3000/).

## Documentação e menu interativo

O Swagger UI é o menu interativo da API:

- Interface: [http://localhost:3000/docs](http://localhost:3000/docs)
- Documento OpenAPI: [http://localhost:3000/docs-json](http://localhost:3000/docs-json)

Abra uma operação, selecione `Try it out`, preencha os parâmetros e use
`Execute` para realizar requisições diretamente pela interface.

As coleções têm listagem geral e busca por filtro. Os filtros disponíveis são:

| Recurso | Rota de listagem | Filtro |
| --- | --- | --- |
| Usuários | `GET /user` | `name` |
| Mentores | `GET /mentor` | `registration` |
| Estudantes | `GET /student` | `registration` |
| Professores | `GET /teacher` | `consultationHours` |
| Projetos | `GET /project` | `name` |
| Grupos | `GET /group` | `friendlyId` |
| Repositórios | `GET /repository` | `projectId` |
| Tickets | `GET /ticket` | `projectId` |
| Membros de grupo | `GET /group-member` | `groupId` |

Exemplos: `GET /user?name=Ada` e `GET /ticket?projectId=1`.

## Recursos da API

Todos os recursos abaixo possuem criação, listagem, busca individual,
atualização e remoção filtrada por identificador. A remoção de usuários,
projetos, grupos, repositórios e tickets é lógica; especializações e vínculos
são removidos conforme as regras de relacionamento.

| Tag Swagger | Responsabilidade |
| --- | --- |
| `User` | Dados de acesso e perfil; senhas são criptografadas e nunca retornam pela API. |
| `Student`, `Teacher`, `Mentor` | Especializações de usuário. |
| `Project` | Informações do projeto acadêmico. |
| `Group` | Grupo e seu eventual projeto associado. |
| `GroupMember` | Relação N:N entre grupos e estudantes, incluindo liderança. |
| `Repository` | Repositório associado a um projeto. |
| `Ticket` | Tarefa de um projeto, com criador e responsável opcional. |

### Consultas de relacionamentos

A tag `Queries` no Swagger expõe consultas com JOIN que demonstram os três
tipos de relacionamento:

| Relacionamento | Endpoints |
| --- | --- |
| 1:1 | `/queries/one-to-one/student-profiles`, `/queries/one-to-one/mentor-profiles`, `/queries/one-to-one/group-projects` |
| 1:N | `/queries/one-to-many/project-repositories`, `/queries/one-to-many/project-tickets`, `/queries/one-to-many/assignee-workloads` |
| N:N | `/queries/many-to-many/group-rosters`, `/queries/many-to-many/student-memberships`, `/queries/many-to-many/student-teammates` |

## Estrutura do código

```text
src/
├── drizzle/       # Schema, entidades e migrations do Drizzle
├── providers/     # Integrações de infraestrutura, incluindo MySQL/Drizzle
├── resources/     # Módulos HTTP organizados por recurso de domínio
├── infra/         # Transformações e detalhes de infraestrutura
└── utils/         # Utilitários compartilhados, validações e DTOs base
```

Cada resource reúne controller, service, module, DTOs, entidade de resposta e
testes. As tabelas e relações utilizadas pela API estão definidas em
`src/drizzle/schema/entities`.

## Testes e qualidade

```bash
# todos os testes unitários
yarn test

# testes em modo observação
yarn test:watch

# cobertura
yarn test:cov

# testes de integração/e2e
yarn test:e2e

# verificação estática
yarn lint

# compilação TypeScript/Nest
yarn build
```

## Convenções importantes

- Use Yarn para instalar dependências e executar scripts.
- A API exige `DATABASE_URL`; confira `.env` caso a aplicação informe que ela
  não foi definida.
- Os DTOs validam as entradas e o Swagger reflete os campos aceitos.
- Respostas de `User` não incluem a senha, mesmo após criação ou atualização.
