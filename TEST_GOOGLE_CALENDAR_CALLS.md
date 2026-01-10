# 🧪 Teste End-to-End: Google Calendar + Calls

## 📋 Pré-requisitos

- [x] Google Calendar conectado (especialista)
- [x] Subscription ativa (cliente)
- [x] Edge Functions deployadas
- [x] Secrets configurados no Supabase

---

## 🎯 Teste 1: Criar Call com Sincronização Automática

### **Via Console do Browser:**

```javascript
// 1. Login como cliente
// 2. Abrir console (F12)
// 3. Copiar e rodar:

const { useCreateCall } = await import('/src/hooks/use-calls')
const createCall = useCreateCall()

const callData = {
  subscription_id: '75ed6146-2c11-40db-97e2-163c26a6e224', // UUID da subscription
  specialist_id: 'e1a3a028-314b-47d4-ad11-496eb053986b', // Lucas Dias
  scheduled_at: '2026-01-15T14:00:00-03:00',
  participant_name: 'Antonio Advogado',
  participant_email: 'antonio@meetelite.com',
  is_client_participating: true,
  topic: 'Teste de integração Google Calendar',
  client_notes: 'Este é um teste automatizado',
}

await createCall.mutateAsync(callData)
```

### **Verificações:**

#### 1. Console Esperado:
```
📞 [1/3] Criando call no banco...
✅ [2/3] Call criada: uuid-da-call
ℹ️  Especialista tem Google Calendar conectado
📅 [3/3] Criando evento no Google Calendar...
📅 Criando evento no Google Calendar... { specialistId, scheduledAt, ... }
✅ Evento criado: event_id_do_google
✅ [3/3] Evento criado e sincronizado: event_id_do_google
```

#### 2. Verificar no Banco:
```sql
SELECT 
  id,
  status,
  scheduled_at,
  participant_name,
  google_event_id,
  created_at
FROM calls
WHERE id = 'uuid-da-call';

-- Esperado:
-- status: 'scheduled'
-- google_event_id: 'abc123...'
```

#### 3. Verificar no Google Calendar:
```
1. Abrir Google Calendar do especialista
2. Navegar para 15 de Janeiro, 14:00
3. Deve existir um evento:
   - Título: "Call - Antonio Advogado"
   - Horário: 14:00 - 15:00 (1 hora)
   - Participante: antonio@meetelite.com
   - Descrição: "Teste de integração Google Calendar"
   - Lembretes configurados
```

---

## 🎯 Teste 2: Cancelar Call com Deleção Automática

### **Via Console do Browser:**

```javascript
const { useCancelCall } = await import('/src/hooks/use-calls')
const cancelCall = useCancelCall()

await cancelCall.mutateAsync({
  callId: 'uuid-da-call',  // ID da call criada no teste 1
  specialistId: 'e1a3a028-314b-47d4-ad11-496eb053986b',
  googleEventId: 'event_id_do_google',  // Pegar do banco
})
```

### **Verificações:**

#### 1. Console Esperado:
```
🚫 [1/2] Cancelando call...
✅ [1/2] Call cancelada
🗑️ [2/2] Deletando evento do Google Calendar...
🗑️ Deletando evento do Google Calendar... { specialistId, eventId }
✅ Evento deletado
✅ [2/2] Evento deletado do calendário
```

#### 2. Verificar no Banco:
```sql
SELECT status FROM calls WHERE id = 'uuid-da-call';
-- Esperado: status = 'cancelled'
```

#### 3. Verificar no Google Calendar:
```
1. Abrir Google Calendar do especialista
2. Navegar para 15 de Janeiro, 14:00
3. Evento deve ter DESAPARECIDO ✅
```

---

## 🎯 Teste 3: Criar Call SEM Google Calendar

**Cenário:** Especialista NÃO tem Google Calendar conectado

### **Teste:**

```javascript
const { useCreateCall } = await import('/src/hooks/use-calls')
const createCall = useCreateCall()

await createCall.mutateAsync({
  subscription_id: 'uuid',
  specialist_id: 'uuid-especialista-sem-calendar',
  scheduled_at: '2026-01-16T10:00:00-03:00',
  participant_name: 'Cliente Teste',
  participant_email: 'teste@meetelite.com',
  is_client_participating: false,
  topic: 'Call sem Google Calendar',
})
```

### **Verificações:**

#### 1. Console Esperado:
```
📞 [1/3] Criando call no banco...
✅ [2/3] Call criada: uuid-da-call
ℹ️ [3/3] Especialista sem Google Calendar conectado - pulando
```

#### 2. Verificar no Banco:
```sql
SELECT google_event_id FROM calls WHERE id = 'uuid-da-call';
-- Esperado: google_event_id = NULL
```

#### 3. Resultado:
```
✅ Call criada com sucesso
❌ SEM sincronização com Google Calendar
ℹ️  Sistema continua funcionando normalmente
```

---

## 🎯 Teste 4: Graceful Degradation (Erro no Google)

**Cenário:** Google Calendar API retorna erro

### **Como Simular:**

```javascript
// 1. Desconectar Google Calendar temporariamente
// 2. Tentar criar call
// 3. Verificar comportamento
```

### **Resultado Esperado:**

```
✅ Call criada no banco
⚠️  Erro ao criar evento no calendário (log de warning)
❌ google_event_id = NULL
ℹ️  Sistema continua funcionando
```

### **Princípio: Call SEMPRE é criada**
```
Banco de dados é a fonte da verdade
Google Calendar é um "nice-to-have"
Erros de sincronização não bloqueiam operação
```

---

## 🎯 Teste 5: Buscar Eventos do Dia

**Uso:** Verificar disponibilidade real do especialista

### **Teste:**

```javascript
const { useGetCalendarEvents } = await import('/src/hooks/use-google-calendar')
const getEvents = useGetCalendarEvents()

const events = await getEvents.mutateAsync({
  specialistId: 'e1a3a028-314b-47d4-ad11-496eb053986b',
  date: '2026-01-15',  // YYYY-MM-DD
})

console.log('Eventos do dia:', events)
```

### **Resultado Esperado:**

```javascript
[
  {
    id: 'event_abc123',
    summary: 'Call - Antonio Advogado',
    start: '2026-01-15T14:00:00-03:00',
    end: '2026-01-15T15:00:00-03:00'
  },
  {
    id: 'event_xyz789',
    summary: 'Reunião Externa',
    start: '2026-01-15T16:00:00-03:00',
    end: '2026-01-15T17:00:00-03:00'
  }
]
```

### **Uso no Sistema:**

```typescript
// Ao exibir horários disponíveis, filtrar slots ocupados
const occupiedSlots = events.map(event => ({
  start: new Date(event.start),
  end: new Date(event.end),
}))

// Mostrar apenas slots livres
const availableSlots = allSlots.filter(slot => 
  !occupiedSlots.some(occupied => 
    slot.start < occupied.end && slot.end > occupied.start
  )
)
```

---

## 📊 Checklist Completo

### **Setup Inicial:**
- [x] Google Cloud Console configurado
- [x] OAuth credentials criadas
- [x] Secrets no Supabase
- [x] Edge Functions deployadas
- [x] .env.local no frontend

### **Fluxo OAuth:**
- [ ] Conectar Google Calendar (especialista)
- [ ] Verificar `google_calendar_id` no banco
- [ ] UI mostra "Conectado ✓"

### **Criar Call:**
- [ ] Call criada no banco
- [ ] `google_event_id` preenchido
- [ ] Evento no Google Calendar
- [ ] Participante recebe email (Google)

### **Cancelar Call:**
- [ ] Status atualizado para 'cancelled'
- [ ] Evento deletado do calendário
- [ ] UI atualizada

### **Edge Cases:**
- [ ] Criar call sem Google Calendar (OK)
- [ ] Erro na API do Google (graceful)
- [ ] Token expirado (refresh automático)
- [ ] Especialista desconecta calendário (calls antigas OK)

---

## 🚨 Troubleshooting

### **Problema: Call criada mas evento não aparece no calendário**

**Diagnóstico:**
```sql
-- Verificar se google_event_id foi salvo
SELECT google_event_id FROM calls WHERE id = 'uuid';

-- Verificar se especialista tem calendário conectado
SELECT google_calendar_id FROM users WHERE id = 'specialist_id';
```

**Soluções:**
1. Se `google_calendar_id = NULL`: Especialista precisa conectar
2. Se `google_event_id = NULL`: Erro na Edge Function (ver logs)
3. Se ambos preenchidos: Verificar no Google Calendar manualmente

### **Problema: Erro 401 ao criar evento**

**Causa:** Refresh token inválido ou expirado

**Solução:**
```
1. Especialista deve desconectar Google Calendar
2. Reconectar (novo OAuth flow)
3. Novo refresh token será gerado
```

### **Problema: Evento criado mas não deletado no cancelamento**

**Causa:** `google_event_id` incorreto ou evento já foi deletado

**Solução:**
```
Edge Function retorna sucesso mesmo com 404
Call é cancelada normalmente
Evento órfão pode ser deletado manualmente no Google Calendar
```

---

## ✅ Critérios de Sucesso

**O sistema está funcionando corretamente se:**

1. ✅ Call é criada no banco SEMPRE (independente do calendário)
2. ✅ Evento é criado no calendário SE especialista tiver conectado
3. ✅ `google_event_id` é salvo quando evento é criado
4. ✅ Call pode ser cancelada SEMPRE
5. ✅ Evento é deletado SE existir `google_event_id`
6. ✅ Sistema não quebra se API do Google falhar
7. ✅ Logs informativos aparecem no console
8. ✅ UI reflete o estado correto

---

**Próximo passo:** Implementar booking flow completo no cliente! 🚀
