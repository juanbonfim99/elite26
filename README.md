# Meet Elite - Sistema de Gestão de Calls

Sistema web completo para gestão de calls entre clientes e especialistas do programa Elite.

## 🚀 Stack Tecnológica

- **Frontend**: React 18 + Vite + TypeScript
- **Styling**: TailwindCSS + shadcn/ui
- **Backend/Database**: Supabase (PostgreSQL + Auth + RLS)
- **State Management**: React Query v5 + Context API
- **Forms**: React Hook Form + Zod
- **Routing**: React Router v6
- **Date/Time**: date-fns
- **Icons**: lucide-react

## 📦 Produtos

- **Elite**: Individual - 2 calls
- **Scale**: Individual - 6 calls
- **Labs**: Empresarial - 12 calls (pode indicar participantes)
- **Labs Pro**: Empresarial - 24 calls (pode indicar participantes)

## 👥 Personas

### Cliente
- Ver assinaturas ativas
- Agendar, cancelar e reagendar calls
- Avaliar calls concluídas
- Ver histórico de calls

### Especialista
- Gerenciar agenda e disponibilidade
- Conectar Google Calendar
- Ver calls do dia/semana
- Marcar calls como concluídas/no-show
- Adicionar notas privadas
- Ver clientes e avaliações

### Admin
- Criar e gerenciar clientes e especialistas
- Criar assinaturas
- Transferir clientes entre especialistas
- Ver métricas globais
- Configurar substitutos temporários

## 🛠️ Setup do Projeto

### 1. Instalar Dependências

```bash
npm install
```

### 2. Configurar Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
VITE_SUPABASE_URL=https://fpyjoyddpispipvigfdc.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZweWpveWRkcGlzcGlwdmlnZmRjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDY5MjY1MzQsImV4cCI6MjA2MjUwMjUzNH0.PvShUmZeVJ6O4SodwfKpx0AzAiuXPy8If3jJzPQJXXA
```

### 3. Iniciar Servidor de Desenvolvimento

```bash
npm run dev
```

O aplicativo estará disponível em `http://localhost:5173`

### 4. Build para Produção

```bash
npm run build
```

## 📁 Estrutura de Pastas

```
src/
├── components/
│   ├── ui/                      # shadcn/ui components
│   ├── layout/                  # AppShell, Sidebar, Header
│   ├── calls/                   # Componentes de calls
│   ├── subscriptions/           # Componentes de subscriptions
│   ├── clients/                 # Componentes de clientes
│   ├── specialists/             # Componentes de especialistas
│   ├── availability/            # Componentes de disponibilidade
│   └── shared/                  # Componentes compartilhados
├── pages/                       # Páginas/Routes
│   ├── auth/                    # Login
│   ├── client/                  # Páginas do cliente
│   ├── specialist/              # Páginas do especialista
│   └── admin/                   # Páginas do admin
├── hooks/                       # Custom hooks
├── lib/                         # Utilities, configs
├── types/                       # TypeScript types
└── App.tsx
```

## 🗄️ Banco de Dados

O banco de dados Supabase já está configurado com:

- ✅ 7 tabelas (users, products, subscriptions, calls, etc.)
- ✅ ENUMs para tipos
- ✅ RLS (Row Level Security) habilitado
- ✅ Policies para cada role
- ✅ Triggers automáticos para gestão de calls
- ✅ 4 produtos pré-cadastrados

## 🔑 Usuário de Teste

Para criar um usuário admin de teste, execute no SQL do Supabase:

```sql
-- 1. Criar usuário no auth.users
-- (Faça isso pelo painel do Supabase Auth)

-- 2. Criar registro na tabela users
INSERT INTO users (auth_id, name, email, role) VALUES
  ('AUTH_ID_AQUI', 'Admin', 'admin@meetelite.com', 'admin');
```

## 📱 Funcionalidades Principais

### Cliente
- ✅ Dashboard com assinaturas e próximas calls
- 🚧 Agendar call (com integração Google Calendar)
- 🚧 Cancelar/Reagendar call
- 🚧 Avaliar call concluída

### Especialista
- ✅ Dashboard com métricas
- 🚧 Conectar Google Calendar (OAuth)
- 🚧 Configurar disponibilidade
- 🚧 Gerenciar calls do dia
- 🚧 Ver clientes e avaliações

### Admin
- ✅ Dashboard administrativo
- 🚧 Criar clientes e especialistas
- 🚧 Criar assinaturas
- 🚧 Transferir clientes
- 🚧 Ver métricas globais

## 🎨 Design System

O projeto segue um design system rigoroso com:

- **Espaçamento**: Apenas valores padronizados (p-2, p-4, p-6, p-8, p-12)
- **Cores**: Semânticas (bg-primary, text-muted-foreground, etc.)
- **Tipografia**: Classes predefinidas (text-3xl, text-xl, text-sm)
- **Mobile-First**: Desenvolvimento mobile-first com breakpoints progressivos

Ver detalhes completos em `.cursor/skills/instructions/SKILL.md`

## 📄 Licença

Propriedade de Elite Program © 2026
