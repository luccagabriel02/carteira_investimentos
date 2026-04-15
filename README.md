# Carteira de Investimentos

Sistema web para acompanhamento de carteira de investimentos pessoais.

## Stack

- **Frontend**: React + Vite + TypeScript
- **Backend**: Node.js + Express + TypeScript
- **Banco de Dados**: PostgreSQL via Supabase

## Funcionalidades

- Cadastro de ativos (ticker, nome, quantidade, preço médio, proventos, categoria)
- Categorias: Ações, FIIs, Renda Fixa, Cripto
- Busca automática de cotações (CoinGecko para cripto, Yahoo/Brapi para brasileiros)
- Cálculos: saldo investido, saldo atual, ganho/prejuízo, rentabilidade %
- Dashboard com totais consolidados
- Dark mode (automático + toggle manual)
- Interface responsiva

## Pré-requisitos

- Node.js 18+
- Conta no [Supabase](https://supabase.com) (free tier)

## Configuração

### 1. Setup do Supabase

1. Crie um projeto em [supabase.com](https://supabase.com)
2. No SQL Editor, execute:

```sql
CREATE TABLE assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticker VARCHAR(20) NOT NULL,
  name VARCHAR(100) NOT NULL,
  quantity DECIMAL(15, 4) NOT NULL,
  average_price DECIMAL(15, 4) NOT NULL,
  dividends DECIMAL(15, 4) DEFAULT 0,
  category VARCHAR(20) NOT NULL CHECK (category IN ('stocks', 'fiis', 'fixed_income', 'crypto')),
  current_price DECIMAL(15, 4),
  last_updated TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_assets_category ON assets(category);
CREATE INDEX idx_assets_ticker ON assets(ticker);

-- Para ambiente de desenvolvimento, desabilite RLS (Row Level Security)
ALTER TABLE assets DISABLE ROW LEVEL SECURITY;
```

3. Copie a URL e a Anon Key do projeto em Settings > API

### 2. Setup do Backend

```bash
cd backend
cp .env.example .env
```

Edite o `.env` com suas credenciais:

```
PORT=3001
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_ANON_KEY=sua-chave-aqui
```

```bash
npm install
npm run dev
```

### 3. Setup do Frontend

```bash
cd frontend
npm install
npm run dev
```

### 4. Acessar

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001/api

## API Endpoints

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/assets` | Lista todos os ativos |
| GET | `/api/assets/:id` | Busca ativo por ID |
| POST | `/api/assets` | Cria novo ativo |
| PUT | `/api/assets/:id` | Atualiza ativo |
| DELETE | `/api/assets/:id` | Remove ativo |
| GET | `/api/assets/summary` | Retorna totais consolidados |
| POST | `/api/quotes/refresh` | Atualiza todas as cotações |
| GET | `/api/health` | Health check |

## Cálculos

```
Saldo Investido = Quantidade × Preço Médio
Saldo Atual = Quantidade × Cotação Atual
Ganho/Perda = Saldo Atual - Saldo Investido
Retorno Total = (Saldo Atual + Proventos) - Saldo Investido
Rentabilidade % = ((Saldo Atual + Proventos - Saldo Investido) / Saldo Investido) × 100
```

## Categorias de Ativos

- **stocks**: Ações brasileiras (PETR4, VALE3, etc.)
- **fiis**: Fundos Imobiliários (MXRF11, HGLG11, etc.)
- **fixed_income**: Renda fixa (CDB, Tesouro, etc.)
- **crypto**: Criptomoedas (BTC, ETH, SOL, etc.)

## Cotações

- **Ações/FIIs**: Yahoo Finance (principal) → Brapi (fallback)
- **Cripto**: CoinGecko API

O sistema tenta buscar cotações atualizadas automaticamente. Você também pode forçar atualização manual pelo botão de refresh.

## Estrutura do Projeto

```
carteira/
├── backend/
│   ├── src/
│   │   ├── controllers/  # Lógica de requisições
│   │   ├── routes/        # Definição de rotas
│   │   ├── services/      # Lógica de negócio
│   │   ├── db/            # Cliente Supabase
│   │   ├── types/         # TypeScript types
│   │   └── index.ts       # Entry point
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/    # Componentes React
│   │   ├── hooks/         # Custom hooks
│   │   ├── services/      # API client
│   │   ├── context/       # React Context
│   │   ├── types/         # TypeScript types
│   │   ├── utils/         # Utilitários
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
├── SPEC.md
└── README.md
```

## Notas

- O projeto não possui autenticação (escopo inicial)
- Cotações são cacheadas por 5 minutos
- Dados são persistidos no Supabase
- Interface responsiva (desktop, tablet, mobile)
