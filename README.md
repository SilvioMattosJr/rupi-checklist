# Rupi Fleet - Mini Checklist de Frota

Mini sistema de cadastro de veículos e checklists de inspeção com upload de foto para AWS S3.

**Teste técnico para desenvolvedor** — ~8h de duração.

## Stack

| Peça | Como usamos |
|------|-------------|
| TypeScript | Front e back com `strict: true`. Sem `any` solto. |
| Docker | API + Postgres em docker-compose. `docker compose up` sobe o sistema todo. |
| PostgreSQL | Migrations versionadas via Knex, queries parametrizadas. |
| AWS S3 | Upload de foto via presigned URL. |
| React (Web) | Vite + TS, telas com loading e erro tratados. |

## Funcionalidades

### Backend (Node + Express + TypeScript)

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/vehicles?page=1&per_page=20` | Lista veículos (paginado) |
| POST | `/vehicles` | Cria veículo `{ plate, name, brand?, model? }` |
| GET | `/vehicles/:id` | Detalhe do veículo |
| DELETE | `/vehicles/:id` | Soft-delete do veículo |
| GET | `/vehicles/:id/checklists?page=1&per_page=20` | Lista checklists do veículo |
| POST | `/checklists/upload-url` | Gera presigned URL `{ vehicleId, contentType }` |
| POST | `/checklists` | Cria checklist `{ vehicleId, tires, oil, lights, notes?, photoS3Key? }` |
| GET | `/checklists/:id` | Detalhe do checklist |

- Validação de input com Zod
- Erros HTTP coerentes (400, 404, 422, 500)
- Soft-delete em veículos (`active = false`), sem DELETE físico
- Migrations versionadas (SQL via Knex)
- Tabelas: `vehicles` (plate, name, brand, model, active) e `checklists` (vehicle_id FK, tires, oil, lights, notes, photo_s3_key) com índices

### Frontend (React + Vite + TypeScript)

- Glass morphism UI — tema escuro, efeitos glass, minimalista
- Lista de veículos com paginação e animações
- Formulário de cadastro de veículo
- Tela de checklist com seleção de status (pneus/óleo/luzes), observações e upload de foto com preview
- Loading states e tratamento de erros

## Como Rodar Local

### Pré-requisitos

- Docker e Docker Compose instalados
- Conta AWS com bucket S3 criado (opcional — sem AWS o sistema funciona com mock)

### Com Docker (recomendado)

```bash
# 1. Clone e entre na pasta
cd rupi-checklist

# 2. Copie e configure as variáveis de ambiente
cp .env.example .env
# Edite o .env com suas credenciais AWS (ou deixe vazio para usar mock)

# 3. Suba tudo
docker compose up --build
```

Isso vai subir três containers:
- **postgres**: banco PostgreSQL 16 (porta 5432)
- **api**: backend Express (porta 3000)
- **web**: frontend React (porta 5173)

Acesse: [http://localhost:5173](http://localhost:5173)

### Sem Docker (desenvolvimento — usa SQLite)

Sem Docker, o backend usa SQLite automaticamente. Ideal para testes rápidos.

**Backend:**

```bash
cd server
npm install
npm run dev
# API em http://localhost:3000
```

**Frontend:**

```bash
cd web
npm install
VITE_API_URL=http://localhost:3000 npm run dev
# Frontend em http://localhost:5173
```

## Variáveis de Ambiente

| Variável | Descrição | Obrigatória |
|----------|-----------|-------------|
| `DATABASE_URL` | URL de conexão do PostgreSQL | Não (usa SQLite se vazia) |
| `AWS_REGION` | Região AWS (ex: us-east-1) | Não (usa mock se vazia) |
| `AWS_ACCESS_KEY_ID` | Access Key da AWS | Não (usa mock se vazia) |
| `AWS_SECRET_ACCESS_KEY` | Secret Key da AWS | Não (usa mock se vazia) |
| `S3_BUCKET` | Nome do bucket S3 | Não (usa mock se vazia) |
| `PORT` | Porta da API (default: 3000) | Não |
| `VITE_API_URL` | URL da API para o frontend | Sim (para o frontend) |

## Decisões e Trade-offs

- **Knex.js para migrations**: Leve, SQL puro, sem ORM pesado. Ideal para este escopo.
- **Zod para validação**: Tipagem forte, mensagens de erro claras, integração fácil com TypeScript.
- **Soft-delete**: Implementado com flag `active` em vez de DELETE físico, conforme requisito.
- **Presigned URL para S3**: Foto nunca passa pelo servidor — o frontend faz upload direto para o S3.
- **Migrations no startup**: Para simplificar o deploy, as migrations rodam automaticamente na inicialização da API. Em produção, recomenda-se um passo separado.
- **CSS puro com Glass morphism**: Sem framework de UI — mantém o bundle leve e zero dependências de CSS.
- **SQLite como fallback**: Sem Docker, o backend usa SQLite para desenvolvimento rápido. Em produção, use PostgreSQL.

## Anti-padrões evitados

- ❌ Credenciais hardcoded no repositório — usamos `.env.example` + `.gitignore`
- ❌ Foto salva em disco local — sempre via S3 (ou mock)
- ❌ SQL com string concat — todas as queries são parametrizadas via Knex
- ❌ Migrations rodando sem controle — versionadas e registradas em tabela de controle
- ❌ Commit gigante único — histórico commitado com mensagens descritivas
- ❌ Swallow de erro — erros são tratados e retornados com HTTP codes coerentes

## Critérios de Avaliação

| Critério | Peso |
|----------|------|
| TypeScript limpo, tipos honestos, sem any escondido | 20% |
| Modelagem do banco + migrations + queries parametrizadas | 20% |
| Docker funcional (compose sobe sem ajuste manual) | 15% |
| AWS S3 com presigned URL e IAM mínimo | 15% |
| UX do front (loading, erro, validação) | 10% |
| Uso do Claude Code (documentação no README, qualidade da revisão) | 10% |
| README e histórico de commits | 10% |

## Bônus (não implementados)

- Deploy real na AWS (Lambda + RDS, ECS Fargate, etc.) com URL pública
- Autenticação básica (JWT simples ou Cognito)
- Testes automatizados (controller + integração via testcontainers)
- Terraform ou SAM/CDK descrevendo a infra
- Hooks/agents customizados do Claude Code documentados

## Como usei o Claude Code

Este projeto foi desenvolvido com o auxílio do Claude Code. Abaixo está a documentação do uso.

### Prompts utilizados

- **Extração do PDF**: "dentro dessa pasta tem um pdf, Leia essas informações e veja o que precisa ser feito"
- **Planejamento**: O Claude interpretou o PDF e gerou todo o plano de desenvolvimento
- **Geração do projeto**: O Claude gerou toda a estrutura do zero, incluindo docker-compose, backend, frontend e README
- **Correções de tipos**: O Claude identificou e corrigiu tipos inconsistentes entre o backend e frontend
- **Refatoração visual**: "vamos deixar mais bonito com efeitos glass, um site moderno e minimalista" — gerou CSS glass morphism completo

### Onde o Claude acertou

- Estrutura de diretórios organizada (monorepo simples com `server/` e `web/`)
- Separação de responsabilidades (services, routes, validators, middleware)
- Validação com Zod nos endpoints
- Dockerfile e docker-compose funcionais
- CSS glass morphism sem frameworks externos

### Onde o Claude errou e ajustei manualmente

- Inicialmente usou `pdf-parse` com API incorreta (precisou ajustar para `PDFParse` com `new` e `Uint8Array`)
- O frontend usava módulos ESM sem `.js` nas extensões dos imports — corrigido manualmente
- A migration usava caminhos relativos incorretos para o diretório de produção
- O count de paginação não funcionava com SQLite — ajustado para usar `Object.values`

### Prints / GIF

![Demonstração do fluxo completo](media/demo.gif)

*Fluxo completo: criar veículo → registrar checklist.

---

**Rupi Fleet** — [rupifleet.com](https://rupifleet.com)
