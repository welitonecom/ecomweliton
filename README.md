# Ecomlitycs Frontend

Uma aplicação completa de analytics e gestão para e-commerce, desenvolvida com React, TypeScript e integração com Supabase.

## 🚀 Funcionalidades

- **Dashboard Principal**: Visão geral de métricas e KPIs do negócio
- **Análise de Produtos**: Análise detalhada de performance de produtos
- **Controle Operacional**: Gestão de operações e logística
- **Planejamento Financeiro**: Break-even, custos variáveis e simulações
- **Rastreamento Tático**: Acompanhamento de metas e objetivos
- **Relatórios**: Geração de relatórios personalizados
- **Integrações**: Conexão com plataformas de e-commerce (Shopify, etc.)
- **Autenticação**: Sistema seguro com Supabase Auth

## 🛠️ Tecnologias

- **Frontend**: React 18 + TypeScript + Vite
- **UI Components**: shadcn/ui + Radix UI
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Backend**: tRPC + Express
- **Database**: PostgreSQL (via Supabase)
- **ORM**: Drizzle ORM
- **Authentication**: Supabase Auth
- **Package Manager**: pnpm

## 📋 Pré-requisitos

- Node.js 18+ 
- pnpm (recomendado) ou npm
- Conta no Supabase

## 🔧 Instalação

1. Clone o repositório:
```bash
git clone https://github.com/SEU_USUARIO/ecomlitycs-frontend.git
cd ecomlitycs-frontend
```

2. Instale as dependências:
```bash
pnpm install
```

3. Configure as variáveis de ambiente:
```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas credenciais do Supabase:
```
VITE_SUPABASE_URL=sua_url_do_supabase
VITE_SUPABASE_ANON_KEY=sua_chave_anonima
DATABASE_URL=sua_connection_string
```

4. Execute as migrações do banco de dados:
```bash
pnpm db:push
```

## 🚀 Executando o Projeto

### Modo de Desenvolvimento
```bash
pnpm dev
```

A aplicação estará disponível em `http://localhost:5000`

### Build de Produção
```bash
pnpm build
pnpm start
```

## 📁 Estrutura do Projeto

```
ecomlitycs-frontend/
├── client/              # Frontend React
│   ├── src/
│   │   ├── components/  # Componentes React
│   │   ├── contexts/    # Context API
│   │   ├── hooks/       # Custom hooks
│   │   ├── lib/         # Utilitários
│   │   ├── pages/       # Páginas da aplicação
│   │   └── styles/      # Estilos CSS
├── server/              # Backend tRPC
│   ├── _core/          # Core do servidor
│   └── routers.ts      # Rotas da API
├── shared/              # Código compartilhado
├── drizzle/            # Schemas e migrações do DB
└── dist/               # Build de produção
```

## 🔐 Autenticação

O sistema utiliza Supabase Auth com login por email/senha. Apenas usuários pré-aprovados podem acessar o sistema.

## 📊 Principais Dashboards

- **Main Dashboard**: Visão geral do negócio
- **Product Analytics**: Análise de produtos
- **Break-Even**: Análise de ponto de equilíbrio
- **Logistics**: Gestão de logística
- **Media Performance**: Performance de mídia
- **Tactical Tracking**: Acompanhamento tático

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para abrir issues e pull requests.

## 📝 Licença

Este projeto é privado e proprietário.

## 👤 Autor

Weliton

## 📞 Suporte

Para suporte, entre em contato através do email: valmiraton@gmail.com
