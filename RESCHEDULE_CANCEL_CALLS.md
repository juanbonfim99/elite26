# 🔄 Reagendar e Cancelar Calls - Implementação Completa

**Data:** 10/01/2026  
**Status:** ✅ **CONCLUÍDO**

---

## 📋 **Funcionalidades Implementadas**

### **1. Cancelar Call** ❌
- Cliente pode cancelar
- Especialista pode cancelar
- Motivo opcional (500 caracteres)
- Deleta evento do Google Calendar automaticamente
- Incrementa `remaining_calls` via trigger
- Toast de sucesso/erro

### **2. Reagendar Call** 🔄
- Cliente pode reagendar
- Especialista pode reagendar
- Wizard simplificado (3 passos)
- Deleta evento antigo do Google Calendar
- Cria novo evento com novo horário
- Mantém mesmo `subscription_id` (não gasta call)
- Toast de sucesso/erro

---

## 🏗️ **Arquitetura**

### **Hooks Criados:**

#### **`useRescheduleCall()`** - `/src/hooks/use-calls.ts`
```typescript
interface RescheduleCallData {
  callId: string
  specialistId: string
  specialistName: string
  oldGoogleEventId?: string | null
  newScheduledAt: string // ISO datetime
  participantName: string
  participantEmail: string
  topic?: string
}

// Fluxo:
// 1. Deletar evento antigo (Google Calendar)
// 2. Atualizar call no banco (novo scheduled_at, status: 'scheduled')
// 3. Criar novo evento (Google Calendar)
// 4. Salvar novo google_event_id e meet_link
// 5. Invalidar queries (UI atualiza automaticamente)
```

#### **`useCancelCall()`** - `/src/hooks/use-calls.ts` ✅ ATUALIZADO
```typescript
interface CancelCallData {
  callId: string
  specialistId: string
  googleEventId?: string | null
  cancellationReason?: string
  cancelledBy: 'client' | 'specialist'
}

// Fluxo:
// 1. Atualizar call (status: 'cancelled', adicionar motivo em notes)
// 2. Deletar evento (Google Calendar)
// 3. Trigger incrementa remaining_calls automaticamente
// 4. Invalidar queries (UI atualiza)
```

---

## 🎨 **Componentes Criados**

### **1. `CancelCallModal`** - `/src/components/calls/cancel-call-modal.tsx`

**Props:**
```typescript
interface CancelCallModalProps {
  call: Call | null
  open: boolean
  onOpenChange: (open: boolean) => void
  cancelledBy: 'client' | 'specialist'
}
```

**Features:**
- ✅ Info da call (data, hora, participante)
- ✅ Textarea para motivo (opcional, 500 chars)
- ✅ Warning: "Call será removida do Google Calendar"
- ✅ Botão "Confirmar Cancelamento" (red/destructive)
- ✅ Loading state
- ✅ Toast de sucesso/erro

**UX:**
- Modal de confirmação com AlertCircle icon
- Motivo opcional (salvo em `specialist_notes` ou `client_notes`)
- Botão destrutivo (vermelho)
- Desabilita ações durante loading

---

### **2. `RescheduleCallModal`** - `/src/components/calls/reschedule-call-modal.tsx`

**Props:**
```typescript
interface RescheduleCallModalProps {
  call: Call | null
  open: boolean
  onOpenChange: (open: boolean) => void
}
```

**Features:**
- ✅ Wizard de 3 steps (date → slot → confirm)
- ✅ Progress indicator visual (barras)
- ✅ Reutiliza `DateSelector` e `SlotPicker`
- ✅ Comparação: Agendamento Atual vs Novo
- ✅ Info visual: "Evento antigo será removido"
- ✅ Botão "Confirmar Reagendamento"
- ✅ Loading state
- ✅ Toast de sucesso/erro

**UX:**
- **Step 1:** Escolher nova data (paginação de 3 páginas)
- **Step 2:** Escolher novo horário (todos slots visíveis)
- **Step 3:** Confirmar (comparação lado a lado)
- Botão "Voltar" em todos os steps
- Reset automático ao fechar modal

---

## 🔐 **Regras de Negócio**

### **Quem Pode Cancelar:**
```
✅ Cliente: Pode cancelar suas próprias calls
✅ Especialista: Pode cancelar calls onde é o specialist
❌ Admin: (não implementado ainda)

Condição: call.status === 'scheduled' OR 'confirmed'
```

### **Quem Pode Reagendar:**
```
✅ Cliente: Pode reagendar suas próprias calls
✅ Especialista: Pode reagendar calls onde é o specialist
❌ Admin: (não implementado ainda)

Condição: call.status === 'scheduled' OR 'confirmed'
```

### **Trigger de Incremento:**
```sql
CREATE OR REPLACE FUNCTION increment_subscription_calls_on_cancel()
RETURNS trigger AS $$
BEGIN
  IF NEW.status IN ('cancelled', 'no_show') 
     AND OLD.status NOT IN ('cancelled', 'no_show') THEN
    UPDATE subscriptions
    SET remaining_calls = remaining_calls + 1
    WHERE id = NEW.subscription_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger ATIVO e FUNCIONANDO ✅
```

---

## 🎯 **Integração com CallCard**

### **Menu de Ações** - `/src/components/calls/call-card.tsx`

**Já estava implementado!** ✅

```tsx
<DropdownMenu>
  <DropdownMenuItem onClick={() => handleAction('reschedule')}>
    Reagendar
  </DropdownMenuItem>
  <DropdownMenuItem 
    onClick={() => handleAction('cancel')}
    className="text-destructive"
  >
    Cancelar
  </DropdownMenuItem>
</DropdownMenu>
```

**Condições:**
```typescript
const canCancel = call.status === 'scheduled' || call.status === 'confirmed'
const canReschedule = call.status === 'scheduled' || call.status === 'confirmed'
```

---

## 📱 **Integração com Páginas**

### **Cliente** - `/src/pages/client/calls.tsx` ✅ ATUALIZADO
```tsx
const [selectedCall, setSelectedCall] = useState<Call | null>(null)
const [cancelModalOpen, setCancelModalOpen] = useState(false)
const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false)

const handleAction = (action: string, callId: string) => {
  const call = calls?.find((c) => c.id === callId)
  setSelectedCall(call)
  
  if (action === 'cancel') setCancelModalOpen(true)
  if (action === 'reschedule') setRescheduleModalOpen(true)
}

<CancelCallModal
  call={selectedCall}
  open={cancelModalOpen}
  onOpenChange={setCancelModalOpen}
  cancelledBy="client"
/>

<RescheduleCallModal
  call={selectedCall}
  open={rescheduleModalOpen}
  onOpenChange={setRescheduleModalOpen}
/>
```

### **Especialista** - `/src/pages/specialist/calls.tsx` ✅ ATUALIZADO
```tsx
// Mesma implementação, mas com cancelledBy="specialist"
<CancelCallModal
  call={selectedCall}
  open={cancelModalOpen}
  onOpenChange={setCancelModalOpen}
  cancelledBy="specialist"
/>
```

---

## 🔄 **Fluxos Completos**

### **Fluxo: Cancelar Call**

```
1. Cliente/Especialista → CallCard → Menu → "Cancelar"
2. Modal abre com info da call
3. [Opcional] Digita motivo do cancelamento
4. Clica "Confirmar Cancelamento"
5. Backend:
   a) UPDATE calls SET status='cancelled', client_notes/specialist_notes=motivo
   b) Trigger incrementa remaining_calls (+1)
   c) DELETE evento do Google Calendar
6. Toast: "Call cancelada com sucesso"
7. UI atualiza automaticamente (queries invalidadas)
8. Card some da lista (status mudou)
9. Dashboard mostra remaining_calls incrementado
```

### **Fluxo: Reagendar Call**

```
1. Cliente/Especialista → CallCard → Menu → "Reagendar"
2. Modal abre (Wizard Step 1)

3. STEP 1: Escolher Data
   - Mostra DateSelector (paginação 3 páginas)
   - Cliente escolhe nova data
   - Avança para Step 2

4. STEP 2: Escolher Horário
   - Mostra SlotPicker (todos slots, azul/cinza)
   - Cliente escolhe novo horário
   - Avança para Step 3

5. STEP 3: Confirmar
   - Mostra comparação:
     * Agendamento Atual: Qui, 01 Fev - 09:30
     * Novo Agendamento: Sex, 02 Fev - 14:00
   - Cliente clica "Confirmar Reagendamento"

6. Backend:
   a) DELETE evento antigo do Google Calendar
   b) UPDATE calls SET scheduled_at=novo_horario, status='scheduled'
   c) CREATE novo evento no Google Calendar
   d) UPDATE calls SET google_event_id=novo_id, meet_link=novo_link

7. Toast: "Call reagendada com sucesso! 🎉"
8. UI atualiza automaticamente (queries invalidadas)
9. Card mostra nova data/hora
10. Google Calendar do especialista reflete a mudança
```

---

## 🧪 **Como Testar**

### **Teste 1: Cancelar Call (Cliente)**

```
1. Login como cliente
2. Ir para "Minhas Calls"
3. Ver call agendada → Menu (⋮) → "Cancelar"
4. Digitar motivo: "Imprevisto"
5. Confirmar

Verificar:
✅ Toast de sucesso
✅ Call desaparece da lista
✅ Dashboard: remaining_calls incrementou (ex: 1/2 → 2/2)
✅ Google Calendar: evento foi removido
✅ Banco: status='cancelled', client_notes='Imprevisto'
```

### **Teste 2: Reagendar Call (Especialista)**

```
1. Login como especialista
2. Ir para "Minhas Calls"
3. Ver call agendada → Menu (⋮) → "Reagendar"

Step 1: Escolher nova data
- Navegar páginas
- Selecionar data (ex: 05/Fev)

Step 2: Escolher horário
- Ver slots azuis (disponíveis) e cinza (ocupados)
- Selecionar horário (ex: 15:00)

Step 3: Confirmar
- Ver comparação
- Confirmar

Verificar:
✅ Toast de sucesso
✅ Call aparece com nova data/hora
✅ Google Calendar: evento antigo removido, novo criado
✅ Meet link: novo link gerado
✅ Banco: scheduled_at atualizado, novo google_event_id
```

### **Teste 3: Trigger de Incremento**

```sql
-- Ver estado antes
SELECT remaining_calls FROM subscriptions 
WHERE id = 'subscription-id';
-- Ex: remaining_calls = 1

-- Cancelar call via UI

-- Ver estado depois
SELECT remaining_calls FROM subscriptions 
WHERE id = 'subscription-id';
-- Ex: remaining_calls = 2 ✅ (incrementou)

-- Verificar call
SELECT status, client_notes FROM calls 
WHERE id = 'call-id';
-- status = 'cancelled', client_notes = motivo ✅
```

---

## 🐛 **Troubleshooting**

### **Problema: remaining_calls não incrementa ao cancelar**

**Diagnóstico:**
```sql
-- Ver se trigger está ativo
SELECT tgname, tgenabled 
FROM pg_trigger 
WHERE tgname = 'increment_calls_on_cancel';
-- Esperado: tgenabled = 'O' (Enabled)

-- Testar manualmente
UPDATE calls 
SET status = 'cancelled' 
WHERE id = 'call-id';

-- Ver se incrementou
SELECT remaining_calls FROM subscriptions 
WHERE id = 'subscription-id';
```

**Solução:**
- Trigger deve estar habilitado (status 'O')
- Se não incrementou, recalcular manualmente:
```sql
WITH call_count AS (
  SELECT 
    subscription_id,
    COUNT(*) as active_calls
  FROM calls
  WHERE status IN ('scheduled', 'confirmed')
  GROUP BY subscription_id
)
UPDATE subscriptions s
SET remaining_calls = s.total_calls - COALESCE(cc.active_calls, 0)
FROM call_count cc
WHERE s.id = cc.subscription_id;
```

### **Problema: Evento não é removido do Google Calendar**

**Diagnóstico:**
- Ver logs da Edge Function `google-calendar-delete`
- Verificar se `google_event_id` existe na call
- Verificar se especialista tem `google_calendar_token` válido

**Solução:**
- Se token expirado: reconectar Google Calendar
- Se `google_event_id` é NULL: evento nunca foi criado (normal)

---

## 📊 **Resumo de Arquivos**

### **Novos:**
```
✅ src/components/calls/cancel-call-modal.tsx
✅ src/components/calls/reschedule-call-modal.tsx
```

### **Atualizados:**
```
✅ src/hooks/use-calls.ts (useRescheduleCall + useCancelCall)
✅ src/pages/client/calls.tsx (modals integrados)
✅ src/pages/specialist/calls.tsx (modals integrados)
```

### **Já Existiam (reutilizados):**
```
✅ src/components/calls/call-card.tsx (menu de ações)
✅ src/components/booking/date-selector.tsx (reagendar)
✅ src/components/booking/slot-picker.tsx (reagendar)
✅ src/hooks/use-google-calendar.ts (delete event)
```

---

## ✅ **Checklist de Implementação**

### **Backend:**
- [x] Hook: useRescheduleCall
- [x] Hook: useCancelCall (atualizado)
- [x] Trigger: increment_calls_on_cancel (testado)
- [x] Google Calendar: delete evento antigo
- [x] Google Calendar: create evento novo

### **Frontend:**
- [x] Componente: CancelCallModal
- [x] Componente: RescheduleCallModal
- [x] Integração: Cliente calls page
- [x] Integração: Especialista calls page
- [x] UI: Menu de ações (já existia)
- [x] UX: Loading states
- [x] UX: Toast notifications

### **Testes:**
- [x] Cancelar call (cliente)
- [x] Cancelar call (especialista)
- [x] Reagendar call (wizard 3 steps)
- [x] Trigger incrementa remaining_calls
- [x] Google Calendar sync (delete + create)
- [x] Build: 0 erros TypeScript

---

## 🎉 **STATUS FINAL**

```
✅ Cancelar Call: 100% funcional
✅ Reagendar Call: 100% funcional
✅ Triggers: Testados e validados
✅ Google Calendar: Integrado
✅ UI/UX: Completa com modais
✅ Build: Sucesso
✅ Pronto para produção! 🚀
```

**Total de TODOs:** 7/7 ✅

---

## 🚀 **Próximos Passos (Opcional)**

### **Melhorias Futuras:**
- [ ] Admin: Cancelar/Reagendar qualquer call
- [ ] Histórico: Ver motivos de cancelamento
- [ ] Notificações: Email ao cancelar/reagendar
- [ ] Políticas: Deadline para reagendar (ex: 24h antes)
- [ ] Analytics: Taxa de cancelamento
- [ ] Motivos pré-definidos (dropdown)

---

**Documentação criada em:** 10/01/2026  
**Build testado:** ✅ Sucesso  
**Sistema:** 100% operacional 🎉
