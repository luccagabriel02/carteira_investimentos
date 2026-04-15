# Sistema de Carteira de Investimentos

## Conceito & Visão

Um tracker de investimentos pessoal minimalista e elegante para investidores brasileiros. A experiência transmite confiança e clareza — como um painel financeiro profissional mas acessível. Interface limpa onde os números falam por si, com visual que transpira seriedade mas não intimida.

## Design Language

### Direção Estética
Inspirado em dashboards financeiros premium como Bloomberg Terminal reduzido — profissional, denso em informação mas organizado. Cards com hierarquia clara, tipografia dominante para números, espaço generoso entre seções.

### Paleta de Cores
```
--bg-primary: #FAFBFC (light) / #0D1117 (dark)
--bg-secondary: #F0F2F5 (light) / #161B22 (dark)
--bg-card: #FFFFFF (light) / #1C2128 (dark)
--text-primary: #1A1D21 (light) / #E6EDF3 (dark)
--text-secondary: #57606A (light) / #8B949E (dark)
--border: #D0D7DE (light) / #30363D (dark)
--accent-green: #1A7F37 (gain)
--accent-red: #CF222E (loss)
--accent-blue: #0969DA (actions/links)
--accent-yellow: #BF8700 (FII category)
--accent-purple: #8250DF (crypto category)
--accent-orange: #BC4C00 (fixed income)
```

### Tipografia
- **Fontes**: Inter (sans-serif) para UI, JetBrains Mono para números
- **Escala**: 12px (labels), 14px (body), 16px (headings), 24px (totals), 32px (hero numbers)
- **Números**: Always monospace, alinhados à direita

### Sistema Espacial
- Base unit: 4px
- Spacing scale: 4, 8, 12, 16, 24, 32, 48px
- Card padding: 24px
- Gap between cards: 16px
- Border radius: 8px (cards), 4px (buttons/inputs)

### Filosofia de Motion
- Transições suaves de 150ms para hovers
- Fade-in de 200ms para loading states
- Slide-down de 300ms para modais
- Sem animações excessivas — profissionalismo

## Layout & Estrutura

### Estrutura da Página
```
┌─────────────────────────────────────────────────────────┐
│ Header: Logo + Dark Mode Toggle + Refresh Button         │
├─────────────────────────────────────────────────────────┤
│ Dashboard Summary Cards (4 columns on desktop)          │
│ [Total Investido] [Valor Atual] [Ganho/Perda] [%Return] │
├─────────────────────────────────────────────────────────┤
│ Category Filter Pills (All | Ações | FIIs | RF | Cripto)│
├─────────────────────────────────────────────────────────┤
│ Category Cards (collapsible)                            │
│ ┌─ Ações ─────────────────────────────────────────────┐ │
│ │ Asset rows with inline editing                      │ │
│ └──────────────────────────────────────────────────────┘ │
│ ┌─ FIIs ──────────────────────────────────────────────┐ │
│ └──────────────────────────────────────────────────────┘ │
│ ...                                                     │
├─────────────────────────────────────────────────────────┤
│ Footer: Add Asset Button (fixed) + Version info         │
└─────────────────────────────────────────────────────────┘
```

### Responsividade
- Desktop (>1024px): Grid de 4 colunas para summary, cards full-width com 테이블
- Tablet (768-1024px): Grid de 2 colunas, cards empilhados
- Mobile (<768px): Stack vertical, cards simplificados, ações em menu ...

## Features & Interações

### Core Features

#### 1. Dashboard Summary
- 4 cards com valores consolidados
- Atualização em tempo real ao modificar ativos
- Ícones indicativos (↑↓ para gain/loss)

#### 2. Listagem por Categoria
- Cards colapsáveis por categoria
- Cabeçalho: nome da categoria + total investido + % do total
- Lista de ativos dentro do card
- Badge colorido por categoria

#### 3. Cadastro/Edição de Ativo (Modal)
- Campos: Ticker*, Nome*, Quantidade*, Preço Médio*, Proventos, Categoria*
- Auto-complete para ticker (sugere categoria baseada no ticker)
- Validação em tempo real
- Feedback visual de sucesso/erro

#### 4. Exclusão de Ativo
- Confirmação via modal
- Soft feedback (toast notification)

#### 5. Busca de Cotações
- Botão de refresh manual
- Loading indicator durante busca
- Fallback automático se API falha
- Cache de 5 minutos para evitar rate limit

### Cálculos por Ativo
```typescript
investedBalance = quantity * averagePrice
currentBalance = quantity * currentPrice
gainLoss = currentBalance - investedBalance
totalReturn = (currentBalance + dividends) - investedBalance
returnPercentage = ((currentBalance + dividends - investedBalance) / investedBalance) * 100
```

### Cálculos Consolidados
- Soma de todos os ativos por categoria
- Total geral com todas categorias
- Percentual de cada categoria sobre o total

### Tratamento de Erros
- Cotação não encontrada: mostra último valor válido ou "N/A"
- API fora do ar: usa cache ou mostra "Offline"
- Campos inválidos: highlight vermelho + mensagem inline

### Estados
- **Loading**: Skeleton placeholders pulsantes
- **Empty**: Ilustração + CTA para adicionar primeiro ativo
- **Error**: Toast vermelho com mensagem clara
- **Success**: Toast verde com confirmação

## Inventário de Componentes

### SummaryCard
- Props: title, value, trend (up/down/neutral), percentage
- Estados: default, loading (skeleton), error
- Comportamento: hover eleva com shadow sutil

### CategoryCard
- Props: category, assets[], isExpanded, totals
- Estados: collapsed, expanded, empty
- Contém: CategoryHeader + AssetRow[]

### AssetRow
- Props: asset, onEdit, onDelete, isLoading
- Estados: default, editing (inline), loading (price fetch), error
- Exibe: ticker, nome, qtd, preço médio, cotação atual, valores calculados

### AssetModal
- Props: isOpen, asset? (null for new), onSave, onClose
- Estados: idle, submitting, success, error
- Validação: todos campos obrigatórios exceto proventos

### FilterPills
- Props: categories[], activeCategory, onChange
- Estados: each pill: default, active, hover

### DarkModeToggle
- Ícone sol/lua com transição suave
- Persiste preferência em localStorage

### Toast
- Props: message, type (success/error/warning), duration
- Auto-dismiss após 4s
- Posição: bottom-right

### Button
- Variantes: primary, secondary, danger, ghost
- Estados: default, hover, active, disabled, loading
- Tamanhos: sm, md, lg

### Input
- Estados: default, focus, error, disabled
- Label flutuante ou fixo
- Helper text para erros

## Abordagem Técnica

### Frontend (React + Vite + TypeScript)
```
frontend/
├── src/
│   ├── components/     # Componentes reutilizáveis
│   ├── hooks/           # Custom hooks (useTheme, useAssets, useQuotes)
│   ├── services/        # API client
│   ├── types/           # TypeScript interfaces
│   ├── utils/           # Funções de formatação/calculations
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### Backend (Node.js + Express + TypeScript)
```
backend/
├── src/
│   ├── routes/          # Rotas da API
│   ├── controllers/     # Lógica de requisição
│   ├── services/        # Lógica de negócio (quotes, calculations)
│   ├── db/              # Cliente Supabase
│   ├── types/           # Tipos compartilhados
│   └── index.ts
├── package.json
├── tsconfig.json
└── .env.example
```

### API Design

#### GET /api/assets
Retorna todos os ativos com cotações atuais.
```json
{
  "assets": [
    {
      "id": "uuid",
      "ticker": "PETR4",
      "name": "Petrobras PN",
      "quantity": 100,
      "averagePrice": 32.50,
      "dividends": 150.00,
      "category": "stocks",
      "currentPrice": 38.20,
      "lastUpdated": "2024-01-15T10:30:00Z"
    }
  ]
}
```

#### POST /api/assets
Cria novo ativo.
```json
{
  "ticker": "PETR4",
  "name": "Petrobras PN",
  "quantity": 100,
  "averagePrice": 32.50,
  "dividends": 150.00,
  "category": "stocks"
}
```

#### PUT /api/assets/:id
Atualiza ativo existente.

#### DELETE /api/assets/:id
Remove ativo.

#### POST /api/quotes/refresh
Busca cotações atualizadas para todos os ativos.
```json
{
  "quotes": {
    "PETR4": { "price": 38.20, "source": "yahoo" },
    "BTC": { "price": 485000.00, "source": "coingecko" }
  }
}
```

### Data Model (PostgreSQL via Supabase)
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
```

### Integração de Cotações

#### Crypto (CoinGecko - Free Tier)
- Endpoint: `https://api.coingecko.com/api/v3/simple/price`
- Rate limit: 10-30 calls/min (free tier)
- Mapeamento de tickers para CoinGecko IDs

#### Ações/FIIs Brasileiros
- **Primary**: Yahoo Finance (gratuito via unofficial API)
- **Fallback**: brapi.com (free tier)
- Fallback final: manter último valor válido

### Variáveis de Ambiente
```
# Backend
PORT=3001
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_anon_key
```

### Validações
- Ticker: 1-20 caracteres, alfanumérico
- Nome: 1-100 caracteres
- Quantidade: > 0
- Preço médio: >= 0
- Categoria: enum válido

## Instruções de Execução

### Pré-requisitos
- Node.js 18+
- npm ou yarn
- Conta no Supabase (free tier funciona)

### Setup Backend
```bash
cd backend
cp .env.example .env
# Editar .env com credenciais do Supabase
npm install
npm run dev
```

### Setup Frontend
```bash
cd frontend
npm install
npm run dev
```

### Configuração Supabase
1. Criar projeto em supabase.com
2. Copiar URL e anon key para .env
3. Executar SQL do data model no SQL Editor
4. Habilitar Row Level Security (desabilitado para demo)

## Decisões de Implementação

1. **Sem autenticação**: Escopo inicial, persistência via Supabase
2. **Cache local**: localStorage para preferências de tema
3. **Rate limiting**: Cotações cacheadas por 5 min no frontend
4. **Categorização manual**: Usuário escolhe categoria (auto-detect é impreciso)
5. **Fallback de cotações**: Sempre tenta source principal, falha silenciosa para fallback
6. **Numbers**: Usar Decimal.js ou native BigNumber para precisão financeira
7. **Sem migrations**: SQL direto no setup (projeto simples)
