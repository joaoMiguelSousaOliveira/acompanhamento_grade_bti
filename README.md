# Acompanhamento de Grade e Ênfases do BTI

Projeto da disciplina IMD0401 – Banco de Dados (UFRN, 2026.2).

O aluno envia o histórico do SIGAA em PDF. O site mostra quanto falta em cada ênfase do BTI (Ciência da Computação, Engenharia de Software, Inteligência Artificial) e o que ele já pode cursar.

**Grupo:** João Miguel Sousa Oliveira (20240017538) · José Kauã de Lima Souza (20240038645)

## Funcionalidades

- Importa o histórico do SIGAA (PDF).
- Mostra a grade de cada estrutura curricular.
- Mostra o progresso nas horas obrigatórias, contando também as equivalências.
- Lista o que o aluno pode cursar, com os pré-requisitos já cumpridos.
- Compara as ênfases.
- Marca e desmarca componentes concluídos.

## Tecnologias

| Camada | Stack |
|---|---|
| Banco | PostgreSQL 16 (Docker) + pgAdmin |
| API | NestJS + Prisma 7 + pg |
| Front | React 19 + Vite + react-router-dom |
| Monorepo | pnpm |

## Estrutura

```
db/
  01_schema.sql       DDL (tabelas, chaves, CHECKs, índices)
  funcoes.sql         funções SQL F01–F14 e fn_cumpridos
seed/                 CSVs de dados.ufrn.br (não vão no .zip)
apps/api/             API NestJS
  prisma/seed.ts      carga dos CSVs
  src/funcoes/        rotas que chamam as funções do banco
  src/historico/      upload e leitura do PDF do SIGAA
apps/web/             front React
docker-compose.yml
```

## Pré-requisitos

- Docker e Docker Compose
- Node 20+ e pnpm (`npm i -g pnpm`)
- Poppler (`pdftotext`), usado para ler o PDF do histórico
  - Linux: `sudo apt install poppler-utils`
  - Windows: `winget install oschwartz10612.Poppler`

## Dados (CSV)

Baixe em <https://dados.ufrn.br> e coloque na pasta `seed/`:

- `estruturas-curriculares.csv`
- `componentes-curriculares-presenciais.csv`
- `componentes-curriculares-ead.csv`
- `curriculo-componente-graduacao.csv`

## Como rodar

Cada passo tem o comando para **Linux** (bash) e para **Windows** (PowerShell). Rode tudo a partir da raiz do projeto.

### 1. Configurar o `.env` na raiz

Linux:

```bash
cp .env.example .env
```

Windows:

```powershell
Copy-Item .env.example .env
```

Depois, acrescente a `DATABASE_URL` no `.env`:

```
POSTGRES_VERSION=16
POSTGRES_USER=postgres
POSTGRES_PASSWORD=123456
POSTGRES_DB=grade-management
POSTGRES_PORT=5432
DATABASE_URL=postgresql://postgres:123456@localhost:5432/grade-management
```

> Se a porta 5432 já estiver em uso (`port is already allocated`), use 5433 em `POSTGRES_PORT` **e** na `DATABASE_URL`, e também nos comandos abaixo.

### 2. Subir o banco (igual nos dois sistemas)

```bash
docker compose down -v
docker compose up -d
```

O `down -v` zera o volume. Com o volume vazio, o Postgres roda sozinho `db/01_schema.sql` e `db/funcoes.sql`.

pgAdmin: <http://localhost:5050> (login `admin@admin.com`, senha `admin`).

### 3. Instalar as dependências e gerar o Prisma Client

```bash
pnpm install
pnpm --filter api exec prisma generate
```

Se aparecer `exists and is not empty but doesn't look like a generated Prisma Client`, apague a pasta e gere de novo:

- Linux: `rm -rf apps/api/src/generated/prisma`
- Windows: `Remove-Item -Recurse -Force apps\api\src\generated\prisma`

### 4. Carregar os dados (seed)

Linux:

```bash
pnpm --filter api db:seed
```

Windows (o script `db:seed` não funciona no PowerShell):

```powershell
$env:DATABASE_URL="postgresql://postgres:123456@localhost:5432/grade-management"
pnpm exec tsx apps/api/prisma/seed.ts
```

> No Windows, não use `npx tsx`: se o caminho tiver espaço (ex.: `projeto bd`), ele falha com `Cannot find module ...\tsx\dist\cli.mjs`.

A carga gera cerca de 196 estruturas, 23 mil componentes, 26 mil pré-requisitos e 29 mil equivalências.

### 5. Rodar a API (porta 3000)

A API lê o `.env` da raiz sozinha. Ela precisa do `pdftotext` para ler o PDF.

Linux:

```bash
cd apps/api
pnpm start:dev
```

Windows (informe o caminho do `pdftotext.exe` se ele não estiver no PATH):

```powershell
$env:PDFTOTEXT_PATH="C:\caminho\do\poppler\Library\bin\pdftotext.exe"
cd apps\api
pnpm start:dev
```

### 6. Rodar o front (porta 5173), em outro terminal

```bash
cd apps/web
pnpm dev
```

Abra <http://localhost:5173>, envie o PDF do histórico e navegue pelo menu.

## Rotas principais

| Método | Rota | Função |
|---|---|---|
| POST | `/historico/upload` | importa o PDF (campo `file`) |
| GET | `/estruturas` | F01: lista as estruturas |
| GET | `/estruturas/:id/grade?tipo=` | F02: grade da estrutura |
| GET | `/alunos/:matricula/estruturas/:id/progresso` | F03: progresso na estrutura |
| GET | `/alunos/:matricula/estruturas/:id/liberados` | F04: o que pode cursar |
| GET | `/alunos/:matricula/estruturas/:id/equivalencias` | F05: cumpridos por equivalência |
| GET | `/alunos/:matricula/comparar` | F06: compara as ênfases |
| GET | `/alunos/:matricula/progresso` | F07: progresso geral |
| GET | `/alunos/:matricula/estruturas` | F14: histórico de acompanhamento |
| POST | `/alunos/:matricula/estruturas/:id/acompanhamento` | F09: começa ou encerra o acompanhamento (`{acao}`) |
| POST | `/alunos/:matricula/conclusoes` | F10: marca como concluído |
| DELETE | `/alunos/:matricula/conclusoes/:id` | F11: desmarca |

## Regras de pré-requisito

Em `pre_requisito` e `equivalencia`, `grupo_alternativa` agrupa os componentes:

- mesmo grupo = **E** (precisa de todos);
- grupos diferentes = **OU** (basta um grupo completo).

Exemplo: IMD0028 exige `(IMD0019) OU (IMD1001 E IMD1002)`. Em SQL, isso é `bool_and` dentro de `EXISTS`.

## Limitações

- O progresso é uma estimativa. A integralização oficial é a do SIGAA.
- Entram só componentes de graduação. Co-requisitos são ignorados.
