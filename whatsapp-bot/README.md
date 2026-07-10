# WhatsApp Bot

Bot de atendimento juridico via WhatsApp, construido com Node.js, Express, dotenv, Repository Pattern, Persona Aurora, Workflow Manager e suporte opcional a PostgreSQL.

## Como instalar

```bash
npm install
```

## Como executar

```bash
npm run dev
```

O servidor usa a porta configurada no `.env`.

## Configuracao do .env

```env
PORT=3000
VERIFY_TOKEN=defina_um_token_de_verificacao
ACCESS_TOKEN=token_da_meta
PHONE_NUMBER_ID=id_do_numero_do_whatsapp
GRAPH_API_VERSION=v24.0
TEST_RECIPIENT_PHONE=5511999999999
USE_DATABASE=false
```

`VERIFY_TOKEN` e um valor criado por voce. Use o mesmo valor ao configurar o webhook no painel da Meta.

## Testar envio pelo WhatsApp

Configure `ACCESS_TOKEN`, `PHONE_NUMBER_ID`, `GRAPH_API_VERSION` e `TEST_RECIPIENT_PHONE`.

Depois execute:

```bash
npm run test:whatsapp
```

A mensagem enviada sera:

```text
Olá! Esta é uma mensagem de teste da Aurora.
```

## Configurar webhook com ngrok

Com o servidor rodando:

```bash
npm run dev
```

Em outro terminal:

```bash
ngrok http 3000
```

No painel da Meta, configure:

```text
Callback URL: https://SEU_SUBDOMINIO.ngrok-free.app/webhook
Verify token: o mesmo valor de VERIFY_TOKEN
```

Assine os eventos de mensagens do WhatsApp. A Meta chamara `GET /webhook` para verificar o token e enviara eventos reais em `POST /webhook`.

## Rotas

```http
GET /
```

Retorna:

```text
Bot WhatsApp funcionando.
```

```http
GET /webhook
```

Valida o webhook da Meta usando:

```text
hub.mode
hub.verify_token
hub.challenge
```

```http
POST /webhook
```

Recebe mensagens reais da WhatsApp Cloud API. Para testes locais, tambem aceita:

```json
{
  "userId": "5511999999999",
  "message": "Oi"
}
```

## Persistencia

Por padrao, o projeto usa memoria:

```env
USE_DATABASE=false
```

Para usar PostgreSQL:

```env
USE_DATABASE=true
DATABASE_URL=postgres://postgres:postgres@localhost:5432/whatsapp_bot
```

Tambem e possivel configurar sem `DATABASE_URL`:

```env
USE_DATABASE=true
DB_HOST=localhost
DB_PORT=5432
DB_NAME=whatsapp_bot
DB_USER=postgres
DB_PASSWORD=postgres
```

## PostgreSQL

Instale o PostgreSQL pela documentacao oficial:

```text
https://www.postgresql.org/download/
```

Crie o banco:

```bash
createdb whatsapp_bot
```

Ou usando `psql`:

```sql
CREATE DATABASE whatsapp_bot;
```

Execute as migrations:

```bash
psql postgres://postgres:postgres@localhost:5432/whatsapp_bot -f src/infrastructure/database/migrations/001_create_conversations.sql
psql postgres://postgres:postgres@localhost:5432/whatsapp_bot -f src/infrastructure/database/migrations/002_create_message_logs.sql
psql postgres://postgres:postgres@localhost:5432/whatsapp_bot -f src/infrastructure/database/migrations/003_create_events.sql
```

## Estrutura principal

```text
src/
├── config/
├── controllers/
├── conversation/
├── domain/
├── infrastructure/
│   ├── database/
│   │   ├── connection.js
│   │   ├── migrations/
│   │   └── repositories/
│   └── repositories/
├── persona/
├── routes/
├── scripts/
├── services/
└── workflows/
```

## Objetivo

Fornecer uma base modular para atendimento juridico via WhatsApp, preparada para WhatsApp Cloud API, PostgreSQL, historico das conversas, multiplos workflows, JurisFlow, IA, autenticacao e painel administrativo.
