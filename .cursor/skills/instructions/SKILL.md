---
name: instructions
description: In all completions, follow these rules.
---

## 🚨 MANDAMENTOS ABSOLUTOS

**O agente de IA DEVE seguir estas regras em TODAS as situações:**

### **1. COMPONENTIZAÇÃO**
- ❌ **NUNCA** crie componentes de layout inline nas páginas
- ❌ **NUNCA** recrie Sidebar, Header, Footer - use `<AppShell>`
- ❌ **NUNCA** crie versões diferentes do mesmo componente
- ✅ **SEMPRE** reutilize componentes existentes
- ✅ **SEMPRE** extraia lógica repetida em componentes compartilhados
- ✅ Se um componente é usado em 2+ lugares, DEVE estar em `/components/shared/`

### **2. DESIGN CONSISTENCY**
- ❌ **NUNCA** use valores arbitrários de espaçamento (ex: `pt-[13px]`)
- ❌ **NUNCA** use cores hardcoded (ex: `bg-blue-500`)
- ❌ **NUNCA** crie estilos inline complexos
- ✅ **SEMPRE** use classes do Tailwind
- ✅ **SEMPRE** use tokens de design (spacing, colors, typography)
- ✅ **SEMPRE** use classes semânticas (ex: `bg-primary` não `bg-blue-600`)

### **3. MOBILE-FIRST**
- ❌ **NUNCA** desenvolva pensando em desktop primeiro
- ✅ **SEMPRE** comece pelo mobile
- ✅ **SEMPRE** use breakpoints progressivos (sm, md, lg, xl)
- ✅ **SEMPRE** teste responsividade em cada componente

### **4. PERFORMANCE**
- ❌ **NUNCA** faça queries desnecessárias
- ❌ **NUNCA** renderize listas sem key
- ❌ **NUNCA** use `useEffect` sem array de dependências
- ✅ **SEMPRE** use React Query para chamadas à API
- ✅ **SEMPRE** use memoization quando apropriado
- ✅ **SEMPRE** lazy load rotas e componentes pesados

### **5. TYPESCRIPT**
- ❌ **NUNCA** use `any`
- ❌ **NUNCA** ignore erros de tipo
- ✅ **SEMPRE** defina interfaces para props
- ✅ **SEMPRE** use tipos gerados do Supabase
- ✅ **SEMPRE** documente tipos complexos com JSDoc

---

## 🎨 DESIGN SYSTEM

### **TOKENS DE ESPAÇAMENTO**

**Use APENAS estes valores:**

```tsx
// Padding/Margin interno de componentes
const spacing = {
  xs: 'p-2',      // 8px  - botões pequenos, badges
  sm: 'p-4',      // 16px - cards, inputs
  md: 'p-6',      // 24px - seções, containers
  lg: 'p-8',      // 32px - páginas, modals
  xl: 'p-12',     // 48px - hero sections
};

// Gaps entre elementos
const gaps = {
  xs: 'gap-2',    // 8px  - entre ícone e texto
  sm: 'gap-4',    // 16px - entre campos de form
  md: 'gap-6',    // 24px - entre seções
  lg: 'gap-8',    // 32px - entre blocos grandes
};
```

**Exemplo de uso correto:**
```tsx
// ✅ CERTO
<div className="p-6 space-y-4">
  <h2 className="text-xl">Título</h2>
  <p className="text-sm">Texto</p>
</div>

// ❌ ERRADO
<div style={{ padding: '23px' }}>
  <h2 style={{ marginBottom: '17px' }}>Título</h2>
</div>
```

---

### **TIPOGRAFIA**

**Classes prontas - use exatamente assim:**

```tsx
// Títulos de página
<h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>

// Títulos de seção
<h2 className="text-xl font-semibold">Minhas Calls</h2>

// Títulos de card
<h3 className="text-lg font-medium">Elite</h3>

// Subtítulos
<h4 className="text-base font-medium">Detalhes</h4>

// Body text normal
<p className="text-sm">Conteúdo regular</p>

// Body text secundário (menos destaque)
<p className="text-sm text-muted-foreground">Descrição...</p>

// Texto pequeno (labels, captions)
<span className="text-xs text-muted-foreground">Atualizado há 2min</span>

// Texto extra pequeno
<span className="text-[10px] uppercase tracking-wide text-muted-foreground">
  Badge
</span>
```

---

### **CORES SEMÂNTICAS**

**NUNCA use cores diretas, SEMPRE use classes semânticas:**

```tsx
// ✅ CERTO - Classes semânticas
<div className="bg-primary text-primary-foreground">Botão</div>
<div className="bg-secondary text-secondary-foreground">Card</div>
<div className="bg-muted text-muted-foreground">Info</div>
<div className="bg-destructive text-destructive-foreground">Erro</div>

// ❌ ERRADO - Cores hardcoded
<div className="bg-blue-600 text-white">Botão</div>
<div className="bg-gray-100 text-gray-800">Card</div>
```

**Status Colors (componentes específicos):**

```tsx
const statusColors = {
  scheduled: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  confirmed: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  completed: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
  cancelled: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  no_show: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
};
```

---

### **BREAKPOINTS RESPONSIVOS**

**Mobile-first progression:**

```tsx
// Base (mobile): sem prefixo
<div className="grid grid-cols-1">

// Small (640px+): prefixo sm:
<div className="grid grid-cols-1 sm:grid-cols-2">

// Medium (768px+): prefixo md:
<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3">

// Large (1024px+): prefixo lg:
<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">

// Extra Large (1280px+): prefixo xl:
<div className="hidden lg:block xl:w-1/4">
```

**Padrões comuns:**

```tsx
// Sidebar: mobile hidden, desktop fixed
<aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64">

// Botões: mobile full-width, desktop auto
<Button className="w-full sm:w-auto">Confirmar</Button>

// Grid responsivo de cards
<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

// Padding responsivo
<main className="px-4 py-6 sm:px-6 lg:px-8">
```

---

## 🏗️ ARQUITETURA DE COMPONENTES

### **ESTRUTURA DE PASTAS (IMUTÁVEL)**

```
src/
├── components/
│   ├── ui/                      # shadcn/ui (gerados, não editar)
│   ├── layout/                  # Layout global (AppShell, Sidebar, Header)
│   ├── calls/                   # Componentes de calls
│   ├── subscriptions/           # Componentes de subscriptions
│   ├── clients/                 # Componentes de clientes
│   ├── specialists/             # Componentes de especialistas (admin)
│   ├── availability/            # Componentes de disponibilidade
│   └── shared/                  # Componentes compartilhados
│
├── pages/                       # Páginas/Routes
│   ├── auth/
│   ├── client/
│   ├── specialist/
│   └── admin/
│
├── hooks/                       # Custom hooks
├── lib/                         # Utilities, configs
├── types/                       # TypeScript types
└── App.tsx
```

---

### **CAMADAS DE COMPONENTES**

#### **Camada 1: Primitivos (shadcn/ui)**

**Localização:** `/components/ui/`

**Componentes disponíveis:**
- `button.tsx` - Botões
- `card.tsx` - Cards
- `badge.tsx` - Badges
- `dialog.tsx` - Modals
- `dropdown-menu.tsx` - Menus dropdown
- `input.tsx` - Inputs
- `label.tsx` - Labels
- `select.tsx` - Selects
- `textarea.tsx` - Textareas
- `skeleton.tsx` - Loading skeletons
- `alert.tsx` - Alertas
- `toast.tsx` - Notificações

**Regras:**
- ✅ Use diretamente sem modificar
- ✅ Customize apenas via `className`
- ❌ NUNCA edite arquivos em `/components/ui/`
- ✅ Se precisar de variante customizada, crie wrapper

**Exemplo:**
```tsx
// ✅ CERTO - Uso direto
import { Button } from '@/components/ui/button';
<Button variant="default" size="lg">Confirmar</Button>

// ✅ CERTO - Customização via className
<Button className="w-full">Agendar Call</Button>

// ❌ ERRADO - Editando arquivo ui/button.tsx
// Não faça isso!
```

---

#### **Camada 2: Layout (Container Global)**

**Localização:** `/components/layout/`

**Componentes:**

**1. `<AppShell>` - Container Mestre**

```tsx
/**
 * APP SHELL - Container principal da aplicação
 * 
 * INSTRUÇÕES:
 * - TODAS as páginas autenticadas DEVEM usar este componente
 * - NUNCA crie sidebars ou headers manualmente
 * - Ele gerencia: navegação, responsividade, tema
 * 
 * Props:
 * - role: 'client' | 'specialist' | 'admin' (muda navegação)
 * - children: conteúdo da página
 */

interface AppShellProps {
  role: 'client' | 'specialist' | 'admin';
  children: React.ReactNode;
}

// USO EM PÁGINAS:
function ClientDashboard() {
  return (
    <AppShell role="client">
      <PageHeader title="Dashboard" />
      {/* Conteúdo da página */}
    </AppShell>
  );
}
```

**2. `<Sidebar>` - Navegação Lateral**

```tsx
/**
 * SIDEBAR - Navegação contextual por role
 * 
 * INSTRUÇÕES:
 * - NUNCA use este componente diretamente em páginas
 * - Ele é renderizado automaticamente por <AppShell>
 * - Links mudam baseado no role do usuário
 * 
 * Navegação por role:
 * - client: Dashboard, Minhas Calls, Perfil
 * - specialist: Dashboard, Calls Hoje, Clientes, Avaliações, Agenda
 * - admin: Dashboard, Clientes, Especialistas, Métricas
 */
```

**3. `<Header>` - Barra Superior**

```tsx
/**
 * HEADER - Barra superior
 * 
 * INSTRUÇÕES:
 * - Renderizado automaticamente por <AppShell>
 * - Contém: logo, user menu, notifications (futuro)
 */
```

**4. `<MobileNav>` - Navegação Mobile**

```tsx
/**
 * MOBILE NAV - Bottom navigation bar
 * 
 * INSTRUÇÕES:
 * - Renderizado automaticamente por <AppShell>
 * - Aparece apenas em mobile (<lg)
 * - Usa mesmos links da Sidebar
 */
```

---

#### **Camada 3: Componentes de Domínio**

**Princípios:**
- ✅ Um componente = uma responsabilidade
- ✅ Usado em 2+ lugares? Vai pra `/shared/`
- ✅ Específico de um domínio? Fica na pasta do domínio

**Localização:** `/components/[dominio]/`

**Exemplo - Calls:**

```
/components/calls/
├── call-card.tsx              # Card universal de call
├── call-list.tsx              # Lista de calls (filtrável)
├── call-status-badge.tsx      # Badge de status
├── call-actions-menu.tsx      # Menu de ações (dropdown)
├── booking-flow/              # Sub-pasta: fluxo de agendamento
│   ├── date-selector.tsx
│   ├── slot-picker.tsx
│   ├── booking-form.tsx
│   └── booking-summary.tsx
└── evaluation-form.tsx        # Formulário de avaliação
```

---

### **COMPONENTE UNIVERSAL - CALL CARD**

**Template completo com todas as regras:**

```tsx
// components/calls/call-card.tsx

/**
 * CALL CARD - Componente Universal
 * 
 * CONTEXTO:
 * Este componente é usado em TODO o sistema:
 * - Cliente: vê próprias calls
 * - Especialista: vê calls que vai atender
 * - Admin: vê todas as calls
 * 
 * ADAPTAÇÃO CONTEXTUAL:
 * Usa prop 'variant' para mudar o que é exibido
 * 
 * DESIGN:
 * - Mobile-first
 * - Card com hover subtle
 * - Status badge sempre visível
 * - Ações contextuais via dropdown
 */

import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { CallStatusBadge } from './call-status-badge';
import { CallActionsMenu } from './call-actions-menu';
import { User, Briefcase, Building, Clock } from 'lucide-react';

interface CallCardProps {
  call: {
    id: string;
    scheduled_at: string;
    participant_name: string;
    participant_email: string;
    status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';
    topic?: string;
    specialist?: { id: string; name: string };
    client?: { id: string; name: string };
    evaluation?: { rating: number };
  };
  variant: 'client' | 'specialist' | 'admin';
  onAction?: (action: string, callId: string) => void;
}

export function CallCard({ call, variant, onAction }: CallCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        {/* Status + Horário */}
        <div className="flex items-center gap-2">
          <CallStatusBadge status={call.status} />
          <div className="flex items-center gap-1 text-sm font-medium">
            <Clock className="h-3 w-3 text-muted-foreground" />
            <time>
              {format(new Date(call.scheduled_at), 'HH:mm', { locale: ptBR })}
            </time>
          </div>
        </div>
        
        {/* Menu de ações */}
        <CallActionsMenu 
          call={call} 
          variant={variant} 
          onAction={onAction} 
        />
      </CardHeader>
      
      <CardContent className="space-y-3">
        {/* Data (destaque se for hoje ou futuro próximo) */}
        <div className="text-sm text-muted-foreground">
          {format(new Date(call.scheduled_at), "EEEE, d 'de' MMMM", { locale: ptBR })}
        </div>
        
        {/* Participante (sempre aparece) */}
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-muted-foreground" />
          <div>
            <p className="text-sm font-medium">{call.participant_name}</p>
            <p className="text-xs text-muted-foreground">{call.participant_email}</p>
          </div>
        </div>
        
        {/* Especialista (cliente e admin veem) */}
        {(variant === 'client' || variant === 'admin') && call.specialist && (
          <div className="flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">{call.specialist.name}</span>
          </div>
        )}
        
        {/* Cliente (especialista e admin veem) */}
        {(variant === 'specialist' || variant === 'admin') && call.client && (
          <div className="flex items-center gap-2">
            <Building className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">{call.client.name}</span>
          </div>
        )}
        
        {/* Assunto (se existir) */}
        {call.topic && (
          <p className="text-sm text-muted-foreground line-clamp-2 pt-2 border-t">
            {call.topic}
          </p>
        )}
        
        {/* Avaliação (se existir e call concluída) */}
        {call.evaluation && call.status === 'completed' && (
          <div className="flex items-center gap-1 pt-2 border-t">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={cn(
                  "h-4 w-4",
                  i < call.evaluation!.rating
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-gray-300"
                )}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
```

---

### **COMPONENTES COMPARTILHADOS**

**Localização:** `/components/shared/`

**1. `<PageHeader>` - Header de Página**

```tsx
/**
 * PAGE HEADER - Usado em TODAS as páginas
 * 
 * INSTRUÇÕES:
 * - SEMPRE use no topo de cada página
 * - Garante consistência visual
 * - Pode ter ação opcional (botão)
 */

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        {description && (
          <p className="text-muted-foreground">{description}</p>
        )}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}

// USO:
<PageHeader 
  title="Dashboard" 
  description="Bem-vindo de volta!"
  action={<Button>Agendar Call</Button>}
/>
```

**2. `<StatCard>` - Card de Métrica**

```tsx
/**
 * STAT CARD - Métricas em dashboards
 * 
 * INSTRUÇÕES:
 * - Usado em dashboards (Client, Specialist, Admin)
 * - Design consistente
 * - Pode ter trend opcional
 */

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  trend?: {
    value: number;
    isPositive: boolean;
    label: string;
  };
}

export function StatCard({ title, value, icon: Icon, trend }: StatCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {trend && (
          <p className={cn(
            "text-xs flex items-center gap-1 mt-1",
            trend.isPositive ? "text-green-600" : "text-red-600"
          )}>
            {trend.isPositive ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            {Math.abs(trend.value)}% {trend.label}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
```

**3. `<EmptyState>` - Estado Vazio**

```tsx
/**
 * EMPTY STATE - Quando não há dados
 * 
 * INSTRUÇÕES:
 * - Use quando lista/tabela está vazia
 * - Sempre ofereça ação (botão)
 * - Mensagem amigável e clara
 */

interface EmptyStateProps {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="rounded-full bg-muted p-3 mb-4">
        <Icon className="h-6 w-6 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-muted-foreground mb-4 max-w-sm">
          {description}
        </p>
      )}
      {action && (
        <Button onClick={action.onClick}>{action.label}</Button>
      )}
    </div>
  );
}
```

---

## 🎣 CUSTOM HOOKS

### **PADRÕES DE HOOKS**

**1. `useAuth` - Autenticação**

```tsx
/**
 * useAuth - Hook de autenticação
 * 
 * RETORNA:
 * - user: dados do usuário logado (null se não logado)
 * - loading: true durante verificação inicial
 * - signOut: função para fazer logout
 * 
 * USO:
 * - Em ProtectedRoute (verificar se tá logado)
 * - Em componentes que precisam de user.id, user.role
 */

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    // Busca sessão inicial
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });
    
    // Listener de mudanças
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );
    
    return () => subscription.unsubscribe();
  }, []);
  
  const signOut = async () => {
    await supabase.auth.signOut();
  };
  
  return { user, loading, signOut };
}
```

**2. `useCalls` - Buscar Calls**

```tsx
/**
 * useCalls - Hook para buscar calls
 * 
 * INSTRUÇÕES:
 * - SEMPRE use React Query (useQuery)
 * - NUNCA faça fetch manual
 * - Inclui joins automáticos (specialist, client, evaluation)
 * 
 * FILTROS:
 * - specialistId: calls de um especialista específico
 * - clientId: calls de um cliente específico
 * - status: filtrar por status
 * - dateRange: { start, end }
 */

interface UseCallsParams {
  specialistId?: string;
  clientId?: string;
  status?: CallStatus;
  dateRange?: { start: Date; end: Date };
}

export function useCalls(params?: UseCallsParams) {
  return useQuery({
    queryKey: ['calls', params],
    queryFn: async () => {
      let query = supabase
        .from('calls')
        .select(`
          *,
          subscription:subscriptions(
            client:users!subscriptions_client_id_fkey(id, name, email),
            product:products(name, type)
          ),
          specialist:users!calls_specialist_id_fkey(id, name, whatsapp_number),
          evaluation:call_evaluations(rating, comment)
        `)
        .order('scheduled_at', { ascending: true });
      
      // Aplicar filtros
      if (params?.specialistId) {
        query = query.eq('specialist_id', params.specialistId);
      }
      
      if (params?.status) {
        query = query.eq('status', params.status);
      }
      
      if (params?.dateRange) {
        query = query
          .gte('scheduled_at', params.dateRange.start.toISOString())
          .lte('scheduled_at', params.dateRange.end.toISOString());
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });
}

// USO:
const { data: calls, isLoading } = useCalls({ 
  specialistId: user.id,
  dateRange: { start: startOfDay(new Date()), end: endOfDay(new Date()) }
});
```

---

## ⚡ PERFORMANCE & OTIMIZAÇÃO

### **REGRAS DE PERFORMANCE**

**1. React Query - SEMPRE**

```tsx
// ✅ CERTO - Com React Query
const { data, isLoading } = useQuery({
  queryKey: ['subscriptions', userId],
  queryFn: () => getSubscriptions(userId),
});

// ❌ ERRADO - Fetch manual
const [data, setData] = useState([]);
useEffect(() => {
  fetch('/api/subscriptions').then(r => r.json()).then(setData);
}, []);
```

**2. Listas - SEMPRE com key**

```tsx
// ✅ CERTO
{calls.map(call => (
  <CallCard key={call.id} call={call} />
))}

// ❌ ERRADO
{calls.map((call, index) => (
  <CallCard key={index} call={call} />
))}
```

**3. Lazy Loading - Rotas**

```tsx
// App.tsx

// ✅ CERTO - Lazy load páginas
const ClientDashboard = lazy(() => import('@/pages/client/dashboard'));
const SpecialistDashboard = lazy(() => import('@/pages/specialist/dashboard'));

<Suspense fallback={<LoadingScreen />}>
  <Routes>
    <Route path="/client" element={<ClientDashboard />} />
  </Routes>
</Suspense>
```

**4. Memoization - Quando Apropriado**

```tsx
// ✅ CERTO - Computações caras
const sortedCalls = useMemo(() => {
  return calls.sort((a, b) => 
    new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime()
  );
}, [calls]);

// ❌ ERRADO - Memoizar tudo
const name = useMemo(() => user.name, [user]); // Desnecessário
```

**5. Debounce - Inputs de Busca**

```tsx
// ✅ CERTO - Busca com debounce
const [searchTerm, setSearchTerm] = useState('');
const debouncedSearch = useDebounce(searchTerm, 300);

const { data } = useQuery({
  queryKey: ['clients', debouncedSearch],
  queryFn: () => searchClients(debouncedSearch),
  enabled: debouncedSearch.length >= 3,
});
```

---

## 🔔 NOTIFICAÇÕES E FEEDBACK

### **Sistema de Toasts (Sonner)**

**SEMPRE use toasts para feedback de ações:**

```tsx
import { toast } from 'sonner'

// Sucesso
toast.success('Título', {
  description: 'Descrição opcional'
})

// Erro
toast.error('Erro ao salvar', {
  description: 'Tente novamente'
})

// Info
toast.info('Informação importante')

// Warning
toast.warning('Atenção!')
```

---

### **Modais de Confirmação (ConfirmModal)**

**Use ConfirmModal para ações destrutivas ou importantes:**

```tsx
import { ConfirmModal } from '@/components/shared/confirm-modal'

const [modalOpen, setModalOpen] = useState(false)

<ConfirmModal
  open={modalOpen}
  onOpenChange={setModalOpen}
  onConfirm={handleDelete}
  variant="destructive" // ou 'info', 'success', 'warning'
  title="Remover item?"
  description="Esta ação não pode ser desfeita."
  confirmText="Remover"
  cancelText="Cancelar"
/>
```

**Variants disponíveis:**
- `destructive` - Ações perigosas (deletar, remover) - Vermelho
- `warning` - Avisos importantes - Laranja
- `info` - Informações gerais - Azul
- `success` - Confirmações positivas - Verde

**Quando usar:**
- ✅ Deletar/remover dados
- ✅ Cancelar ações importantes
- ✅ Confirmar mudanças significativas
- ❌ Não use para ações simples/reversíveis

---

## ✅ CHECKLIST DE VALIDAÇÃO

**Antes de entregar cada componente, verificar:**

### **COMPONENTIZAÇÃO**
- [ ] Componente está na pasta correta?
- [ ] Se usado em 2+ lugares, está em /shared/?
- [ ] Não recria componentes existentes?
- [ ] Usa AppShell e não cria layout inline?

### **DESIGN**
- [ ] Usa apenas tokens de espaçamento (p-2, p-4, p-6, p-8, p-12)?
- [ ] Usa cores semânticas (bg-primary, não bg-blue-600)?
- [ ] Tipografia segue padrões (text-3xl, text-xl, text-sm)?
- [ ] Mobile-first (base sem prefixo, sm:, md:, lg:)?

### **TYPESCRIPT**
- [ ] Props têm interface definida?
- [ ] Sem uso de `any`?
- [ ] Tipos gerados do Supabase sendo usados?
- [ ] JSDoc documentando componentes complexos?

### **PERFORMANCE**
- [ ] Usa React Query para chamadas à API?
- [ ] Listas têm key única (id, não index)?
- [ ] useEffect tem array de dependências correto?
- [ ] Não há queries desnecessárias?

### **ACESSIBILIDADE**
- [ ] Inputs têm labels?
- [ ] Botões têm texto ou aria-label?
- [ ] Cores têm contraste adequado?
- [ ] Navegação por teclado funciona?

### **RESPONSIVIDADE**
- [ ] Testado em mobile (375px)?
- [ ] Testado em desktop (1280px)?
- [ ] Sem scroll horizontal?

### **FEEDBACK DO USUÁRIO**
- [ ] Ações destrutivas usam ConfirmModal?
- [ ] Sucessos mostram toast.success?
- [ ] Erros mostram toast.error?
- [ ] Loading states implementados?

---

## 📋 RESUMO FINAL

**Agente de IA deve:**

1. ✅ **Seguir mandamentos absolutos** (componentização, design, mobile-first, performance, TypeScript)
2. ✅ **Usar design system** (tokens, cores semânticas, tipografia)
3. ✅ **Reutilizar componentes** (nunca recriar, extrair quando repetido)
4. ✅ **Mobile-first sempre** (base mobile, breakpoints progressivos)
5. ✅ **React Query para dados** (nunca fetch manual)
6. ✅ **Validar antes de entregar** (checklist completo)

