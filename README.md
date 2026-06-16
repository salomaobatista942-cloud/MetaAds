# Dômma Ads Dashboard

Painel de métricas de tráfego pago (Meta Ads), alimentado automaticamente
pela planilha "Estrutura Dômma Ads" — que por sua vez é preenchida pela
extensão **Adveronix**.

## Como os dados fluem

```
Meta Ads  →  Adveronix (extensão)  →  Google Sheets  →  Service Account (Sheets API)
                                                              ↓
                                                      Vercel Cron (a cada 2h)
                                                              ↓
                                                      Supabase (ad_metrics)
                                                              ↓
                                                      Dashboard (Next.js)
```

Nenhuma etapa depende de você copiar, colar ou publicar nada manualmente
depois da configuração inicial. O cron da Vercel chama `/api/sync` a cada
2 horas, que lê a planilha via API autenticada e grava no Supabase. O
dashboard lê do Supabase (rápido, com histórico), não da planilha
diretamente — por isso ele renderiza instantâneo mesmo com meses de dados.

## Passo a passo de configuração (uma única vez)

### 1. Criar a Service Account no Google Cloud

Esse é o "crachá" que autoriza o servidor a ler a planilha automaticamente,
sem login seu em nenhuma chamada.

1. Acesse [console.cloud.google.com](https://console.cloud.google.com).
2. Crie um projeto (ou use um existente).
3. Vá em **APIs e Serviços → Biblioteca**, busque "Google Sheets API" e
   clique **Ativar**.
4. Vá em **APIs e Serviços → Credenciais → Criar Credenciais → Conta de
   serviço**.
5. Dê um nome (ex: `domma-ads-reader`) e crie.
6. Na conta de serviço criada, vá na aba **Chaves → Adicionar chave →
   Criar nova chave → JSON**. Isso baixa um arquivo `.json`.
7. Abra o arquivo: você vai precisar dos campos `client_email` e
   `private_key` dele.

### 2. Compartilhar a planilha com a Service Account

1. Abra a planilha "Estrutura Dômma Ads" no Google Sheets.
2. Clique em **Compartilhar**.
3. Cole o e-mail da Service Account (`client_email` do JSON, algo como
   `domma-ads-reader@seu-projeto.iam.gserviceaccount.com`).
4. Permissão: **Leitor**. Não precisa de editor — o sistema só lê.

A partir daqui, a planilha pode continuar sendo preenchida normalmente pelo
Adveronix; a Service Account só observa.

### 3. Criar o projeto no Supabase

1. Em [supabase.com](https://supabase.com), crie um novo projeto (ou
   reaproveite o que já é usado no StarClinc, criando uma tabela nova nele).
2. Vá em **SQL Editor**, cole o conteúdo de `supabase/schema.sql` deste
   repositório e execute. Isso cria as tabelas `ad_metrics` e `sync_log`.
3. Em **Project Settings → API**, copie:
   - `Project URL` → vai em `SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_URL`
   - `service_role` key → vai em `SUPABASE_SERVICE_ROLE_KEY` (nunca expor
     ao navegador, só em variáveis server-side)
   - `anon` key → vai em `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 4. Configurar variáveis de ambiente na Vercel

No projeto na Vercel, vá em **Settings → Environment Variables** e
adicione todas as variáveis listadas em `.env.example`:

| Variável | De onde vem |
|---|---|
| `GOOGLE_SHEET_ID` | URL da planilha, trecho entre `/d/` e `/edit` |
| `GOOGLE_SHEET_RANGE` | Nome da aba + intervalo, ex: `Página1!A2:K100000` |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | campo `client_email` do JSON da Service Account |
| `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` | campo `private_key` do JSON (mantenha os `\n`) |
| `SUPABASE_URL` | Supabase → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | idem (secreta) |
| `NEXT_PUBLIC_SUPABASE_URL` | idem (pública) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | idem (pública) |
| `CRON_SECRET` | qualquer string aleatória, ex: `openssl rand -hex 32` |

### 5. Deploy

```bash
git init
git add .
git commit -m "Dashboard Dômma Ads: estrutura inicial"
git remote add origin <url-do-seu-repositorio>
git push -u origin main
```

Depois, em [vercel.com/new](https://vercel.com/new), importe o repositório.
A Vercel detecta automaticamente que é Next.js. O cron definido em
`vercel.json` já fica ativo a partir do primeiro deploy — não precisa
configurar nada extra no painel da Vercel para isso funcionar.

### 6. Primeira sincronização

Depois do deploy, force a primeira sincronização manualmente (as próximas
acontecem sozinhas, a cada 2h):

```bash
curl -H "Authorization: Bearer SEU_CRON_SECRET" https://seu-dominio.vercel.app/api/sync
```

Ou, para testar localmente antes do deploy:

```bash
npm install
cp .env.example .env.local
# preencha .env.local com os valores reais
npm run sync:local
```

## Estrutura do projeto

```
app/
  api/sync/route.ts      → lê o Sheets, grava no Supabase (chamado pelo cron)
  api/metrics/route.ts   → lê o Supabase, agrega e devolve ao dashboard
  dashboard/page.tsx     → tela principal
  layout.tsx, page.tsx   → shell do Next.js
components/              → peças visuais do dashboard
lib/
  sheets.ts              → cliente da Google Sheets API
  supabase.ts            → clientes Supabase (server e browser)
  aggregate.ts           → toda a lógica de cálculo de métricas
  useDashboardData.ts    → hook de busca com refetch automático
  format.ts              → formatação de número/moeda/data em pt-BR
types/ads.ts              → contratos de dados (espelham as colunas da planilha)
supabase/schema.sql       → schema do banco, executar uma vez no Supabase
scripts/sync-sheet.ts     → sincronização manual via terminal, para testes
vercel.json                → configuração do cron job (a cada 2h)
```

## Nota sobre a coluna de CTR

A planilha de origem grava a coluna "CTR (All)" como data serial do Sheets
(ex: `1900-01-01`) em vez de percentual — isso é um problema de formatação
no export do Adveronix, não deste dashboard. Por enquanto, o CTR exibido é
**estimado** a partir de CPC e CPM (`lib/aggregate.ts`, função
`estimateCtr`). Quando a extensão corrigir o formato da coluna G, basta
usar o valor direto da planilha no lugar da estimativa.

## Responsividade

O layout usa grid fluido do Tailwind: 2 colunas de KPI no celular, 4 no
desktop; tabela de campanhas vira cards empilhados abaixo de `sm:`
(640px). Testado visualmente para celular, tablet (iPad) e desktop —
sem dependência de JS específico de plataforma.
