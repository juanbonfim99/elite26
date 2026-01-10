---
name: prd
description: PRD of the project.
---

# 📘 PRD - MEET ELITE MVP (12H)

**Versão:** 2.0 - MVP  
**Data:** Janeiro 2026  
**Autor:** Juan (Adapta)  
**Objetivo:** Sistema funcional de gestão de calls em 12 horas

---

## 🎯 VISÃO GERAL DO MVP

### **Problema**
Programa Elite usa Hubspot com pipelines, resultando em:
- Falta de controle de calls consumidas
- Automações duplicadas
- Dificuldade em transferências de carteira
- Falta de visibilidade do ciclo completo

### **Solução MVP**
Sistema web com 3 personas que permite:
- Cliente: agendar, cancelar, reagendar, avaliar calls
- Especialista: gerenciar agenda, atender calls, receber avaliações
- Admin: gerenciar clientes, especialistas e todo o sistema

### **Produtos**
- **Elite**: Individual - 2 calls
- **Scale**: Individual - 6 calls  
- **Labs**: Empresarial - 12 calls (pode indicar participantes)
- **Labs Pro**: Empresarial - 24 calls (pode indicar participantes)

---

## 🛠️ STACK TECNOLÓGICA (FINAL)

### **Core**
- Backend/Database: **Supabase** (PostgreSQL + Auth + RLS + Realtime)
- Use mcp "supabase-meetelite"
- Frontend: **React 18 + Vite + TypeScript**
- Styling: **TailwindCSS**

### **Bibliotecas**
- UI Components: **shadcn/ui**
- State Management: **React Query v5** (server state) + **Context API** (auth/theme)
- Forms: **React Hook Form + Zod**
- Routing: **React Router v6**
- Date/Time: **date-fns**
- Icons: **lucide-react**
- Utils: **clsx, tailwind-merge**

### **Integrações**
- **Google Calendar API**: OAuth 2.0 (cada especialista conecta o próprio)
- **Supabase Edge Functions**: lógica de disponibilidade e webhooks (futuro)

---

## 📊 MODELO DE DADOS (ATUALIZADO)

### **ENUMS**

```sql
CREATE TYPE user_role AS ENUM ('client', 'specialist', 'admin');
CREATE TYPE product_type AS ENUM ('individual', 'business');
CREATE TYPE subscription_status AS ENUM ('active', 'paused', 'completed', 'cancelled');
CREATE TYPE call_status AS ENUM ('scheduled', 'confirmed', 'completed', 'cancelled', 'no_show');
CREATE TYPE specialist_status AS ENUM ('available', 'temporarily_unavailable', 'suspended');
CREATE TYPE day_of_week AS ENUM ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday');
```

---

### **TABELA: users**

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  auth_id UUID UNIQUE NOT NULL REFERENCES auth.users(id),
  
  -- Profile
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  avatar_url TEXT,
  
  -- Role
  role user_role NOT NULL DEFAULT 'client',
  
  -- Especialista only
  whatsapp_number VARCHAR(20),
  status specialist_status DEFAULT 'available',
  google_calendar_token TEXT, -- OAuth refresh token (encrypted)
  google_calendar_id TEXT, -- Calendar ID do especialista
  
  -- Intervalos entre calls (minutos)
  call_interval_minutes INTEGER DEFAULT 15 CHECK (call_interval_minutes IN (15, 30, 45)),
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_status ON users(status) WHERE role = 'specialist';
```

---

### **TABELA: specialist_availability**

```sql
CREATE TABLE specialist_availability (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  specialist_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  day_of_week day_of_week NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_available BOOLEAN DEFAULT true,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT check_time_range CHECK (end_time > start_time)
);

CREATE INDEX idx_availability_specialist ON specialist_availability(specialist_id);
CREATE INDEX idx_availability_day ON specialist_availability(day_of_week);

-- Exemplo de dados:
-- specialist_id | day_of_week | start_time | end_time | is_available
-- uuid-123      | monday      | 10:00      | 12:00    | true
-- uuid-123      | monday      | 16:00      | 19:00    | true
-- uuid-123      | tuesday     | 09:00      | 18:00    | true
```

---

### **TABELA: specialist_substitutes**

```sql
CREATE TABLE specialist_substitutes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  specialist_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  substitute_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  priority INTEGER NOT NULL DEFAULT 1, -- 1 = primeira opção, 2 = segunda, 3 = terceira
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT check_not_self UNIQUE (specialist_id, substitute_id),
  CONSTRAINT check_different_users CHECK (specialist_id != substitute_id),
  CONSTRAINT check_priority CHECK (priority BETWEEN 1 AND 3)
);

CREATE INDEX idx_substitutes_specialist ON specialist_substitutes(specialist_id);

-- Quando especialista está "temporarily_unavailable":
-- Sistema busca substitutos por ordem de prioridade
-- Cliente agenda com o substituto automaticamente
```

---

### **TABELA: products**

```sql
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  type product_type NOT NULL,
  total_calls INTEGER NOT NULL CHECK (total_calls > 0),
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO products (name, type, total_calls, description) VALUES
  ('Elite', 'individual', 2, 'WhatsApp + 2 calls individuais'),
  ('Scale', 'individual', 6, 'WhatsApp + 6 calls individuais'),
  ('Labs', 'business', 12, 'WhatsApp + 12 calls empresariais'),
  ('Labs Pro', 'business', 24, 'WhatsApp + 24 calls empresariais');
```

---

### **TABELA: subscriptions**

```sql
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  client_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  specialist_id UUID NOT NULL REFERENCES users(id),
  
  total_calls INTEGER NOT NULL CHECK (total_calls > 0),
  remaining_calls INTEGER NOT NULL CHECK (remaining_calls >= 0),
  
  status subscription_status DEFAULT 'active',
  
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  end_date DATE,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_client ON subscriptions(client_id);
CREATE INDEX idx_subscriptions_specialist ON subscriptions(specialist_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
```

---

### **TABELA: calls**

```sql
CREATE TABLE calls (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  subscription_id UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
  specialist_id UUID NOT NULL REFERENCES users(id),
  
  -- Participante (pode ser cliente ou indicado)
  participant_name VARCHAR(255) NOT NULL,
  participant_email VARCHAR(255) NOT NULL,
  is_client_participating BOOLEAN DEFAULT true, -- false se for indicado
  
  -- Agendamento
  scheduled_at TIMESTAMPTZ NOT NULL,
  google_event_id VARCHAR(255),
  
  status call_status DEFAULT 'scheduled',
  
  -- Conteúdo
  topic TEXT,
  client_notes TEXT, -- Notas do cliente ao agendar
  specialist_notes TEXT, -- Notas privadas do especialista (só ele e admin veem)
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  
  CONSTRAINT check_scheduled_future CHECK (scheduled_at > created_at)
);

CREATE INDEX idx_calls_subscription ON calls(subscription_id);
CREATE INDEX idx_calls_specialist ON calls(specialist_id);
CREATE INDEX idx_calls_status ON calls(status);
CREATE INDEX idx_calls_scheduled ON calls(scheduled_at);
```

---

### **TABELA: call_evaluations**

```sql
CREATE TABLE call_evaluations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  call_id UUID NOT NULL REFERENCES calls(id) ON DELETE CASCADE,
  
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT unique_evaluation_per_call UNIQUE(call_id)
);

CREATE INDEX idx_evaluations_call ON call_evaluations(call_id);
CREATE INDEX idx_evaluations_rating ON call_evaluations(rating);
```

---

### **TRIGGERS E FUNCTIONS**

```sql
-- Auto update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_calls_updated_at BEFORE UPDATE ON calls
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Decrementar calls ao agendar
CREATE OR REPLACE FUNCTION decrement_subscription_calls()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE subscriptions
  SET remaining_calls = remaining_calls - 1
  WHERE id = NEW.subscription_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER decrement_calls_on_schedule AFTER INSERT ON calls
  FOR EACH ROW EXECUTE FUNCTION decrement_subscription_calls();

-- Incrementar calls ao cancelar
CREATE OR REPLACE FUNCTION increment_subscription_calls_on_cancel()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status IN ('cancelled', 'no_show') AND OLD.status NOT IN ('cancelled', 'no_show') THEN
    UPDATE subscriptions
    SET remaining_calls = remaining_calls + 1
    WHERE id = NEW.subscription_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER increment_calls_on_cancel AFTER UPDATE ON calls
  FOR EACH ROW EXECUTE FUNCTION increment_subscription_calls_on_cancel();
```

---

## 👥 FUNCIONALIDADES POR PERSONA

### **🔵 CLIENTE**

#### **1. Perfil**
- ✅ Editar nome, email, telefone
- ✅ Upload de avatar (Supabase Storage)

#### **2. Dashboard**
- ✅ Ver todas subscriptions ativas
  - Nome do produto
  - Calls restantes vs total
  - Nome do especialista
  - WhatsApp do especialista (botão que abre WhatsApp Web)
- ✅ Ver próximas calls agendadas (cards)
- ✅ Ver calls anteriores (histórico)

#### **3. Agendar Call**
- ✅ Selecionar subscription
- ✅ Se Labs/Labs Pro: escolher participante
  - "Eu vou participar"
  - "Indicar outra pessoa" (nome + email)
- ✅ Ver datas disponíveis (próximos 7-14 dias)
- ✅ Selecionar horário disponível
- ✅ Adicionar assunto (opcional)
- ✅ Adicionar observações (opcional)
- ✅ Confirmar agendamento
  - Cria call no banco
  - Decrementa remaining_calls
  - Cria evento no Google Calendar do especialista

**Regras:**
- Só pode agendar se `remaining_calls > 0`
- Horários respeitam disponibilidade do especialista
- Horários respeitam Google Calendar (eventos existentes)
- Respeita intervalo entre calls (15/30/45min)

#### **4. Cancelar Call**
- ✅ Cancelar até 1h antes do horário
- ✅ Remove evento do Google Calendar
- ✅ Incrementa `remaining_calls`

#### **5. Reagendar Call**
- ✅ Reagendar até 1h antes
- ✅ Funciona como: cancelar + agendar
- ✅ Mantém mesmo saldo (não consome call extra)

#### **6. Avaliar Call**
- ✅ Avaliar após especialista marcar como "completed"
- ✅ Rating 1-5 estrelas (obrigatório)
- ✅ Comentário (opcional)
- ✅ Não pode editar após enviar

#### **7. Ver WhatsApp do Especialista**
- ✅ Botão "Falar com Especialista" em cada subscription
- ✅ Abre WhatsApp Web com número formatado

---

### **🟢 ESPECIALISTA**

#### **1. Perfil**
- ✅ Editar nome, email, telefone, WhatsApp
- ✅ Upload de avatar

#### **2. Conectar Google Calendar**
- ✅ Botão "Conectar Google Calendar"
- ✅ OAuth flow (autorizar acesso)
- ✅ Salva refresh_token no banco (criptografado)
- ✅ Mostra status: "Conectado ✓" ou "Não conectado"

#### **3. Configurar Disponibilidade**
- ✅ Tela "Minha Agenda"
- ✅ Configurar horários por dia da semana
  - Segunda: 10:00-12:00, 16:00-19:00
  - Terça: 09:00-18:00
  - Etc.
- ✅ Adicionar/remover blocos de horário
- ✅ Configurar intervalo entre calls (15/30/45min)
- ✅ Salva na tabela `specialist_availability`

**Interface sugerida:**
```
Segunda-feira
  [+] Adicionar horário disponível
  
  ○ 10:00 - 12:00  [Editar] [Remover]
  ○ 16:00 - 19:00  [Editar] [Remover]

Terça-feira
  ...
```

#### **4. Dashboard**
- ✅ Cards de métricas:
  - Calls hoje
  - Calls esta semana
  - Taxa de comparecimento (% sem no-show)
  - Avaliação média (últimos 30 dias)
- ✅ Lista de calls do dia
  - Ordenadas por horário
  - Card de call com ações rápidas

#### **5. Ver Calls**
- ✅ Tabs: Hoje / Esta Semana / Todas
- ✅ Filtros: por status, por cliente
- ✅ Para cada call:
  - Data/hora
  - Cliente (nome da empresa/pessoa)
  - Participante
  - Status
  - Assunto
  - Botões de ação

#### **6. Marcar Call como Concluída**
- ✅ Só pode marcar após horário agendado
- ✅ Atualiza status para "completed"
- ✅ Define `completed_at`
- ✅ Cliente pode avaliar após isso

#### **7. Marcar Call como No-Show**
- ✅ Se cliente não compareceu
- ✅ Status vira "no_show"
- ✅ Incrementa `remaining_calls` (devolve call pro cliente)

#### **8. Adicionar Notas/Observações**
- ✅ Campo de texto em cada call
- ✅ Notas são **privadas** (só especialista e admin veem)
- ✅ Útil pra contexto entre calls
- ✅ Auto-save ou botão "Salvar"

#### **9. Ver Clientes**
- ✅ Lista de todos os clientes da carteira
- ✅ Para cada cliente:
  - Nome
  - Produto
  - Calls restantes
  - Última call
  - Próxima call
  - Avaliação média
- ✅ Busca por nome
- ✅ Clicar abre detalhes do cliente

#### **10. Ver Avaliações**
- ✅ Tela "Minhas Avaliações"
- ✅ Lista de todas as avaliações recebidas
- ✅ Filtrar por rating (todas / 5 estrelas / 1-2 estrelas)
- ✅ Ver comentários
- ✅ Métricas: distribuição de ratings (gráfico)

---

### **🔴 ADMIN**

#### **1. Criar Especialista**
- ✅ Form: nome, email, senha, WhatsApp
- ✅ Cria user com role `specialist`
- ✅ Status inicial: `available`

#### **2. Excluir Especialista**
- ✅ Soft delete (status = `suspended`)
- ✅ **Quando excluir:**
  - Perguntar: "O que fazer com os clientes deste especialista?"
  - Opções:
    - Transferir todos para outro especialista (escolher)
    - Deixar sem especialista temporariamente
  - Todas as calls futuras são canceladas e devem ser reagendadas

#### **3. Criar Cliente**
- ✅ Form: nome, email, senha, telefone
- ✅ Criar user com role `client`
- ✅ Criar subscription:
  - Escolher produto
  - Escolher especialista
  - Total calls = produto.total_calls
  - Remaining calls = total_calls

#### **4. Editar Cliente/Especialista**
- ✅ Editar dados pessoais (nome, email, telefone)
- ✅ Resetar senha

#### **5. Marcar Especialista como Indisponível Temporariamente**
- ✅ Status = `temporarily_unavailable`
- ✅ Admin configura substitutos (1 a 3 especialistas)
  - Prioridade 1, 2, 3
- ✅ **Comportamento:**
  - Clientes desse especialista continuam na carteira dele
  - Quando cliente for agendar call, sistema roteia automaticamente pro substituto
  - Ordem: tenta prioridade 1, se não disponível tenta 2, depois 3

#### **6. Suspender Especialista**
- ✅ Status = `suspended`
- ✅ **Comportamento:**
  - Especialista perde acesso ao sistema
  - Admin DEVE reatribuir todos os clientes
  - Todas as calls futuras são canceladas
  - Cliente recebe notificação pra reagendar

#### **7. Conferir/Editar Disponibilidade do Especialista**
- ✅ Admin pode ver e editar horários de qualquer especialista
- ✅ Mesma interface que especialista usa

#### **8. Ver Todas as Calls**
- ✅ Tabela/lista de todas as calls do sistema
- ✅ Filtros: por especialista, por cliente, por status, por data
- ✅ Ver notas privadas do especialista

#### **9. Transferir Cliente de Especialista**
- ✅ Escolher cliente
- ✅ Escolher novo especialista
- ✅ Atualiza `subscriptions.specialist_id`
- ✅ Calls futuras continuam com especialista antigo (não são afetadas)
- ✅ Novas calls agendadas vão pra agenda do novo especialista

#### **10. Transferir Call Individual**
- ✅ Escolher uma call específica
- ✅ Escolher novo especialista
- ✅ Atualiza `calls.specialist_id`
- ✅ Remove evento do Google Calendar do antigo
- ✅ Cria evento no Google Calendar do novo

#### **11. Adicionar Calls Extras**
- ✅ Escolher subscription
- ✅ Adicionar X calls
- ✅ Incrementa `total_calls` e `remaining_calls`

#### **12. Ver Métricas por Especialista**
- ✅ Dashboard com cards:
  - Total de calls realizadas
  - Taxa de comparecimento
  - Avaliação média
  - Número de clientes ativos
- ✅ Comparação entre especialistas (ranking)
- ✅ Filtros por período (mês atual, último mês, etc)

#### **13. Ver Todas as Avaliações**
- ✅ Todas as avaliações do sistema
- ✅ Filtrar por especialista
- ✅ Filtrar por rating
- ✅ Exportar (futuro)

#### **14. Dashboard Geral**
- ✅ Métricas globais:
  - Total de calls realizadas (mês)
  - Clientes ativos
  - CSAT médio
  - Taxa de no-show geral
- ✅ Gráfico: calls por dia (últimos 30 dias)
- ✅ Lista de próximas calls (hoje + esta semana)

---

## 🔄 FLUXOS CRÍTICOS

### **FLUXO 1: Agendamento de Call (Cliente)**

```
1. Cliente entra no dashboard
2. Escolhe subscription
3. Clica "Agendar Call"

4. [Se Labs/Labs Pro]
   - Sistema pergunta: "Quem vai participar?"
   - Opção A: "Eu" → participante = cliente
   - Opção B: "Indicar outra pessoa" → preenche nome + email

5. Sistema verifica:
   - remaining_calls > 0? Se não, bloqueia
   - Especialista está available ou temporarily_unavailable?
   - Se temporarily_unavailable: busca substitutos (priority 1, 2, 3)

6. Sistema busca datas disponíveis (próximos 7-14 dias)
   - Edge Function: GET /api/availability/dates
   - Params: specialistId, startDate, endDate
   - Retorna: [{ date: '2026-01-20', slotsCount: 5 }, ...]

7. Cliente escolhe data
   
8. Sistema busca slots do dia
   - Edge Function: GET /api/availability/slots
   - Params: specialistId, date
   - Retorna: ['09:00', '11:00', '14:00', '15:00', '16:00']
   
9. Cliente escolhe slot
   
10. Cliente preenche (opcional):
    - Assunto
    - Observações

11. Cliente confirma

12. Sistema executa:
    a) Cria call no Supabase
       - Trigger decrementa remaining_calls automaticamente
    b) Cria evento no Google Calendar
       - Edge Function: POST /api/google-calendar/create-event
       - Body: { specialistId, scheduledAt, participant, topic }
    c) Salva google_event_id na call

13. Sucesso: toast + redirect pra dashboard
```

---

### **FLUXO 2: Cálculo de Disponibilidade (Edge Function)**

```typescript
// Edge Function: /api/availability/slots

/**
 * Calcula slots disponíveis de um especialista num dia específico
 * 
 * Inputs:
 * - specialistId: UUID
 * - date: string (ISO date, ex: '2026-01-20')
 * 
 * Output:
 * - slots: string[] (ex: ['09:00', '10:00', '11:00'])
 */

async function getAvailableSlots(specialistId: string, date: string) {
  // 1. Buscar configuração de disponibilidade do especialista
  const dayOfWeek = getDayOfWeek(date); // 'monday', 'tuesday', etc
  
  const availability = await supabase
    .from('specialist_availability')
    .select('*')
    .eq('specialist_id', specialistId)
    .eq('day_of_week', dayOfWeek)
    .eq('is_available', true);
  
  if (!availability || availability.length === 0) {
    return []; // Especialista não trabalha neste dia
  }
  
  // 2. Buscar intervalo entre calls
  const specialist = await supabase
    .from('users')
    .select('call_interval_minutes')
    .eq('id', specialistId)
    .single();
  
  const intervalMinutes = specialist.call_interval_minutes || 15;
  
  // 3. Gerar todos os slots possíveis baseado na disponibilidade
  let allSlots = [];
  
  for (const block of availability) {
    const slots = generateTimeSlots(
      block.start_time,
      block.end_time,
      60, // duração da call (1h)
      intervalMinutes
    );
    allSlots.push(...slots);
  }
  
  // 4. Buscar eventos do Google Calendar neste dia
  const googleEvents = await getGoogleCalendarEvents(
    specialist.google_calendar_token,
    date
  );
  
  // 5. Buscar calls já agendadas no sistema
  const existingCalls = await supabase
    .from('calls')
    .select('scheduled_at')
    .eq('specialist_id', specialistId)
    .gte('scheduled_at', `${date}T00:00:00`)
    .lt('scheduled_at', `${date}T23:59:59`)
    .in('status', ['scheduled', 'confirmed']);
  
  // 6. Filtrar slots: remover ocupados
  const occupiedSlots = [
    ...googleEvents.map(e => e.start),
    ...existingCalls.map(c => c.scheduled_at)
  ];
  
  const freeSlots = allSlots.filter(slot => {
    return !isOccupied(slot, occupiedSlots, intervalMinutes);
  });
  
  return freeSlots;
}

// Função auxiliar: gerar slots de tempo
function generateTimeSlots(
  startTime: string, // ex: '09:00'
  endTime: string,   // ex: '18:00'
  duration: number,  // minutos da call
  interval: number   // minutos entre calls
) {
  const slots = [];
  let current = parseTime(startTime);
  const end = parseTime(endTime);
  
  while (current + duration <= end) {
    slots.push(formatTime(current)); // ex: '09:00'
    current += duration + interval; // próximo slot
  }
  
  return slots;
}

// Função auxiliar: verificar se slot está ocupado
function isOccupied(
  slot: string,
  occupied: Date[],
  buffer: number
) {
  const slotTime = new Date(slot);
  
  for (const event of occupied) {
    const eventStart = new Date(event);
    const eventEnd = addMinutes(eventStart, 60); // call dura 1h
    
    // Adiciona buffer antes e depois
    const bufferStart = subMinutes(eventStart, buffer);
    const bufferEnd = addMinutes(eventEnd, buffer);
    
    // Verifica overlap
    if (slotTime >= bufferStart && slotTime < bufferEnd) {
      return true;
    }
  }
  
  return false;
}
```

---

### **FLUXO 3: OAuth Google Calendar**

```
1. Especialista vai em "Configurações"
2. Clica "Conectar Google Calendar"

3. Frontend redireciona pra URL do Google OAuth:
   https://accounts.google.com/o/oauth2/v2/auth
   ?client_id=XXX
   &redirect_uri=https://meet-elite.com/oauth/callback
   &response_type=code
   &scope=https://www.googleapis.com/auth/calendar
   &access_type=offline
   &prompt=consent

4. Usuário autoriza no Google

5. Google redireciona de volta pra:
   https://meet-elite.com/oauth/callback?code=AUTH_CODE

6. Frontend captura AUTH_CODE

7. Frontend chama Edge Function:
   POST /api/google-calendar/exchange-token
   Body: { code: AUTH_CODE, userId: specialistId }

8. Edge Function:
   a) Troca AUTH_CODE por refresh_token (chamada ao Google)
   b) Salva refresh_token no banco (criptografado)
   c) Busca calendar_id do calendário primário
   d) Salva calendar_id no banco

9. Sucesso: toast "Google Calendar conectado!"
```

---

## 📅 ORDEM DE DESENVOLVIMENTO (12H)

### **FASE 0: Setup (1h)**

**Checkpoint:** Projeto rodando localmente

```bash
# 1. Criar projeto
npm create vite@latest meet-elite -- --template react-ts
cd meet-elite

# 2. Instalar deps
npm install @supabase/supabase-js @tanstack/react-query react-router-dom
npm install react-hook-form zod @hookform/resolvers
npm install date-fns clsx tailwind-merge lucide-react

# 3. TailwindCSS
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# 4. shadcn/ui
npx shadcn-ui@latest init
npx shadcn-ui@latest add button card badge dialog dropdown-menu input label select textarea skeleton alert toast

# 5. Supabase
# - Criar projeto no Supabase
# - Copiar URL e ANON_KEY
# - Criar .env.local
# - Executar schema SQL completo
# - Gerar tipos: npx supabase gen types typescript > src/types/database.types.ts
```

**Prompt pro Agente:**
```
Configure o projeto Meet Elite:
1. Supabase client em /lib/supabase.ts
2. React Query em /lib/react-query.ts
3. Tipos em /types/index.ts (User, Call, Subscription)
4. TailwindCSS com tema (fonte: DM Sans, cores neutras + verde elétrico)
5. Estrutura de pastas conforme documento de instruções
```

---

### **FASE 1: Layout Base (1h)**

**Checkpoint:** AppShell funcional com navegação por role

**Componentes:**
- `components/layout/app-shell.tsx`
- `components/layout/sidebar.tsx`
- `components/layout/header.tsx`
- `components/layout/mobile-nav.tsx`
- `components/shared/page-header.tsx`

**Prompt pro Agente:**
```
Crie os componentes de layout:

1. AppShell:
   - Recebe prop role: 'client' | 'specialist' | 'admin'
   - Desktop: sidebar fixa (w-64) + conteúdo com pl-64
   - Mobile: bottom nav
   - Use Sidebar e Header internamente

2. Sidebar:
   - Navegação contextual por role
   - Cliente: Dashboard, Minhas Calls, Perfil
   - Especialista: Dashboard, Calls Hoje, Clientes, Avaliações, Agenda
   - Admin: Dashboard, Clientes, Especialistas, Métricas
   - Active state em link atual
   - Ícones do lucide-react

3. Header:
   - Logo
   - User menu (dropdown com nome, email, logout)
   
4. MobileNav:
   - Bottom bar com ícones
   - Mesmos links da Sidebar

Siga design system: espaçamentos, cores semânticas, mobile-first.
```

---

### **FASE 2: Auth (1h)**

**Checkpoint:** Login funcional, redirect por role

**Componentes:**
- `hooks/use-auth.ts`
- `pages/auth/login.tsx`
- `components/layout/protected-route.tsx`

**Prompt pro Agente:**
```
Crie autenticação:

1. Hook useAuth:
   - Integra Supabase Auth
   - Retorna { user, loading, signOut }
   - Busca dados do user na tabela users (role, name, etc)

2. Página Login:
   - Form: email, password
   - React Hook Form + Zod validation
   - Botão "Entrar"
   - Após login: redirect baseado em role
     - client → /client
     - specialist → /specialist
     - admin → /admin
   - Toast de erro se falhar

3. ProtectedRoute:
   - Verifica se user está logado
   - Se não: redirect /login
   - Se sim: renderiza children
   - Loading state durante verificação

Sem signup (só admin cria usuários).
```

---

### **FASE 3: Cliente - Dashboard (1.5h)**

**Checkpoint:** Cliente vê subscriptions e próximas calls

**Componentes:**
- `pages/client/dashboard.tsx`
- `components/subscriptions/subscription-card.tsx`
- `components/calls/call-card.tsx`
- `hooks/use-subscriptions.ts`
- `hooks/use-calls.ts`

**Prompt pro Agente:**
```
Crie Client Dashboard:

1. Hooks:
   - useSubscriptions({ clientId, status: 'active' })
   - useCalls({ clientId, status: ['scheduled', 'confirmed'] })

2. Página Dashboard:
   - PageHeader "Dashboard" + "Agendar Call" (link)
   - Seção "Minhas Assinaturas"
     - Grid: 1 col mobile, 2 cols tablet, 3 cols desktop
     - SubscriptionCard para cada
   - Seção "Próximas Calls"
     - CallCard (variant="client") para cada
     - Mostrar próximas 5 calls
     - Link "Ver todas"
   - EmptyState se vazio

3. SubscriptionCard:
   - Nome do produto (título)
   - Nome do especialista
   - Botão WhatsApp (abre link: https://wa.me/{number})
   - Badge: "X de Y calls disponíveis"
   - Botões: "Agendar Call" "Ver Histórico"

4. CallCard (variant="client"):
   - Status badge
   - Data e hora
   - Participante
   - Especialista
   - Assunto (se tiver)
   - Botões: "Reagendar" "Cancelar" (se aplicável)
```

---

### **FASE 4: Cliente - Booking Flow (3h)** ⚠️ CRÍTICO

**Checkpoint:** Cliente consegue agendar call completa

**Componentes:**
- `pages/client/schedule-call.tsx`
- `components/calls/booking-flow.tsx`
- `components/calls/booking-flow/participant-selector.tsx`
- `components/calls/booking-flow/date-selector.tsx`
- `components/calls/booking-flow/slot-picker.tsx`
- `components/calls/booking-flow/booking-form.tsx`
- Edge Function: `/functions/availability-dates`
- Edge Function: `/functions/availability-slots`
- Edge Function: `/functions/google-calendar-create-event`

**Prompt pro Agente:**
```
Crie booking flow completo:

1. Estrutura de Steps (wizard):
   - State: currentStep (1-4)
   - State: bookingData { subscriptionId, participantName, participantEmail, date, slot, topic, notes }
   - Navegação: "Voltar" "Próximo"

2. Step 1 - ParticipantSelector (condicional):
   - Se produto é Labs/Labs Pro: renderiza
   - Radio: "Eu vou participar" / "Indicar outra pessoa"
   - Se indicar: inputs nome + email (validar)
   - Ao próximo: salva em bookingData

3. Step 2 - DateSelector:
   - Buscar datas disponíveis: GET /api/availability/dates
   - Renderizar lista de datas: "Qua, 21 Jan - 5 horários"
   - Ao clicar: salva date, vai pro step 3

4. Step 3 - SlotPicker:
   - Buscar slots: GET /api/availability/slots?date=X
   - Grid de horários: "09:00" "11:00" "14:00"
   - Ao clicar: salva slot, vai pro step 4

5. Step 4 - BookingForm:
   - Textarea: Assunto (opcional)
   - Textarea: Observações (opcional)
   - Resumo: data, hora, participante
   - Botão "Confirmar Agendamento"

6. Ao confirmar:
   a) POST /api/calls (criar call)
   b) POST /api/google-calendar/create-event
   c) Toast sucesso
   d) Redirect /client

Edge Functions (criar depois):
- /functions/availability-dates: calcula próximos 7 dias com slots
- /functions/availability-slots: calcula slots de um dia
- /functions/google-calendar-create-event: cria evento

Mobile-first, validações, loading states.
```

---

### **FASE 5: Edge Functions - Disponibilidade (2h)**

**Checkpoint:** Booking flow busca slots reais

**Edge Functions:**
- `supabase/functions/availability-dates/index.ts`
- `supabase/functions/availability-slots/index.ts`

**Prompt pro Agente:**
```
Crie Edge Functions:

1. availability-dates:
   - Input: specialistId, days (default 7)
   - Output: { date: '2026-01-20', slotsCount: 5 }[]
   - Lógica:
     a) Loop próximos X dias
     b) Pra cada dia: calcular slots (chama lógica de availability-slots)
     c) Retorna apenas dias com slots > 0

2. availability-slots:
   - Input: specialistId, date
   - Output: string[] (ex: ['09:00', '11:00', '14:00'])
   - Lógica:
     a) Buscar specialist_availability (dia da semana)
     b) Gerar slots baseado em start_time, end_time, call_interval
     c) Buscar Google Calendar events (via API)
     d) Buscar calls existentes no banco
     e) Remover slots ocupados
     f) Retornar slots livres

Use helpers: generateTimeSlots, isOccupied (conforme fluxo).
```

---

### **FASE 6: Google Calendar Integration (2h)**

**Checkpoint:** Calls são criadas no Google Calendar

**Edge Functions:**
- `supabase/functions/google-calendar-oauth/index.ts`
- `supabase/functions/google-calendar-create-event/index.ts`
- `supabase/functions/google-calendar-delete-event/index.ts`

**Componentes:**
- `pages/specialist/connect-calendar.tsx`

**Prompt pro Agente:**
```
Integração Google Calendar:

1. OAuth Flow:
   - Página: botão "Conectar Google Calendar"
   - Redirect pra Google OAuth (client_id, redirect_uri, scopes)
   - Callback: /oauth/callback?code=X
   - Edge Function: troca code por refresh_token
   - Salva refresh_token + calendar_id no banco (users)

2. Create Event:
   - Edge Function: POST /google-calendar/create-event
   - Input: { specialistId, scheduledAt, participantEmail, topic }
   - Lógica:
     a) Buscar refresh_token do especialista
     b) Trocar por access_token (se expirado)
     c) Criar evento via Google Calendar API
     d) Retornar event_id
   - Salvar event_id em calls.google_event_id

3. Delete Event:
   - Edge Function: POST /google-calendar/delete-event
   - Input: { specialistId, eventId }
   - Remove evento do calendar

Use biblioteca: @googleapis/calendar
```

---

### **FASE 7: Especialista - Dashboard (1h)**

**Checkpoint:** Especialista vê calls e métricas

**Componentes:**
- `pages/specialist/dashboard.tsx`
- `components/shared/stat-card.tsx`
- `components/calls/call-list.tsx`

**Prompt pro Agente:**
```
Criar Specialist Dashboard:

1. Métricas (StatCards):
   - Calls hoje (count)
   - Calls esta semana (count)
   - Taxa comparecimento (% sem no-show)
   - Avaliação média (últimos 30 dias)

2. Calls de Hoje:
   - CallList filtrado: today
   - CallCard (variant="specialist")
   - Ações: "Marcar Concluída" "No-Show" "Ver Detalhes"

3. Hook useCalls:
   - Filtrar por specialistId
   - Calcular métricas baseado em calls

Mobile-first, loading skeletons.
```

---

### **FASE 8: Especialista - Configurar Disponibilidade (1.5h)**

**Checkpoint:** Especialista configura horários de trabalho

**Componentes:**
- `pages/specialist/availability.tsx`
- `components/availability/day-schedule.tsx`
- `components/availability/time-block-form.tsx`

**Prompt pro Agente:**
```
Página de Configuração de Disponibilidade:

1. Interface por dia da semana:
   - Tabs: Seg, Ter, Qua, Qui, Sex, Sáb, Dom
   - Cada dia mostra blocos de horário
   - Botão "+ Adicionar horário"

2. DaySchedule:
   - Lista blocos do dia (start_time - end_time)
   - Botões: Editar, Remover

3. TimeBlockForm (modal):
   - Select: Hora início (00:00 - 23:00)
   - Select: Hora fim (00:00 - 23:00)
   - Validação: fim > início
   - Salva em specialist_availability

4. Intervalo entre calls:
   - Radio: 15min / 30min / 45min
   - Salva em users.call_interval_minutes

CRUD completo: Create, Read, Update, Delete blocos.
```

---

### **FASE 9: Admin - Criar Clientes/Especialistas (1h)**

**Checkpoint:** Admin cria usuários

**Componentes:**
- `pages/admin/create-client.tsx`
- `pages/admin/create-specialist.tsx`
- `pages/admin/create-subscription.tsx`

**Prompt pro Agente:**
```
Admin - CRUD de Usuários:

1. Criar Especialista:
   - Form: nome, email, senha, WhatsApp
   - Cria em auth.users + users (role: specialist)
   - Status inicial: available

2. Criar Cliente:
   - Form: nome, email, senha, telefone
   - Cria em auth.users + users (role: client)

3. Criar Subscription:
   - Select cliente (autocomplete)
   - Select produto
   - Select especialista
   - Confirma: cria subscription (total_calls do produto, remaining_calls = total)

Forms com React Hook Form + Zod.
Toast sucesso/erro.
```

---

### **FASE 10: Polimento Final (1h)**

**Checkpoint:** App funcional, sem bugs críticos

**Tarefas:**
- Testar todos os fluxos
- Adicionar loading states faltando
- Toast notifications
- Error handling robusto
- Responsividade final
- Deploy Vercel

---

## 🎯 SUCESSO DO MVP

**Checklist Final:**

✅ Cliente consegue:
- [ ] Ver subscriptions
- [ ] Agendar call (slots reais do Google Calendar)
- [ ] Cancelar call
- [ ] Reagendar call
- [ ] Avaliar call

✅ Especialista consegue:
- [ ] Conectar Google Calendar
- [ ] Configurar disponibilidade (por dia)
- [ ] Ver calls do dia
- [ ] Marcar call como concluída/no-show
- [ ] Ver clientes

✅ Admin consegue:
- [ ] Criar clientes
- [ ] Criar especialistas
- [ ] Criar subscriptions
- [ ] Ver todas as calls

✅ Infra funciona:
- [ ] Login/logout
- [ ] Google Calendar (OAuth + create/delete events)
- [ ] Triggers (decrement/increment calls)
- [ ] RLS (cada role vê só o que deve)

---

**FIM DO PRD - MVP 12H**