# 🗓️ Google Calendar Integration - Documentação Completa

## 📋 Visão Geral

Sistema completo de integração entre Meet Elite e Google Calendar, permitindo sincronização automática de calls.

---

## 🏗️ Arquitetura

### **1. Edge Functions (Supabase)**

#### `google-oauth-exchange`
- **Propósito:** Trocar authorization code por refresh token
- **Input:** `{ code, userId }`
- **Output:** `{ success, message, calendarId }`
- **Salva:** `google_calendar_token`, `google_calendar_id` na tabela `users`

#### `google-calendar-create`
- **Propósito:** Criar evento no Google Calendar
- **Input:** `{ specialistId, scheduledAt, clientEmail, clientName, topic? }`
- **Output:** `{ success, eventId, htmlLink }`
- **Duração:** 1 hora
- **Lembretes:** Email (1 dia antes), Popup (30 min antes)

#### `google-calendar-delete`
- **Propósito:** Deletar evento do Google Calendar
- **Input:** `{ specialistId, eventId }`
- **Output:** `{ success, message }`
- **Graceful:** Retorna sucesso mesmo se evento não existir (404)

#### `google-calendar-events`
- **Propósito:** Listar eventos de um dia específico
- **Input:** `{ specialistId, date }` (YYYY-MM-DD)
- **Output:** `{ success, events: [{ id, summary, start, end }] }`
- **Uso:** Calcular disponibilidade real

---

### **2. Frontend Hooks**

#### `use-google-oauth.ts`
```typescript
// Conectar/Desconectar Google Calendar
const { generateAuthUrl, exchangeToken, disconnectCalendar } = useGoogleOAuth()

// Gerar URL OAuth
const authUrl = generateAuthUrl(userId)

// Trocar code por tokens (usado no callback)
await exchangeToken.mutateAsync({ code, userId })

// Desconectar
await disconnectCalendar.mutateAsync(userId)
```

#### `use-google-calendar.ts`
```typescript
// Criar evento
const createEvent = useCreateCalendarEvent()
await createEvent.mutateAsync({
  specialistId,
  scheduledAt,
  clientEmail,
  clientName,
  topic,
})

// Deletar evento
const deleteEvent = useDeleteCalendarEvent()
await deleteEvent.mutateAsync({ specialistId, eventId })

// Buscar eventos do dia
const getEvents = useGetCalendarEvents()
const events = await getEvents.mutateAsync({ specialistId, date })
```

#### `use-calls.ts` (integrado)
```typescript
// Criar call (com sincronização automática)
const createCall = useCreateCall()
await createCall.mutateAsync({
  subscription_id,
  specialist_id,
  scheduled_at,
  participant_name,
  participant_email,
  is_client_participating,
  topic,
})
// ✅ Cria call no banco
// ✅ Cria evento no Google Calendar (se conectado)
// ✅ Salva google_event_id

// Cancelar call (com sincronização automática)
const cancelCall = useCancelCall()
await cancelCall.mutateAsync({
  callId,
  specialistId,
  googleEventId,
})
// ✅ Atualiza status para 'cancelled'
// ✅ Deleta evento do Google Calendar (se existir)
```

---

## 🔄 Fluxos Principais

### **Fluxo 1: Conectar Google Calendar**

```
1. Especialista → Configurações → Google Calendar
2. Clique "Conectar Google Calendar"
3. Frontend gera authUrl com generateAuthUrl(userId)
4. Redirect para Google OAuth consent screen
5. Usuário autoriza acesso
6. Google redirect para /oauth/callback?code=XXX&state=userId
7. Frontend chama exchangeToken({ code, userId })
8. Edge Function google-oauth-exchange:
   - Troca code por access_token + refresh_token
   - Busca calendar_id primário
   - Salva na tabela users
9. Frontend refetch user data
10. UI atualiza para "Google Calendar Conectado ✓"
```

### **Fluxo 2: Criar Call (com sincronização)**

```
1. Cliente agenda call via UI
2. Frontend chama createCall.mutateAsync(callData)
3. Hook useCreateCall():
   a) INSERT na tabela calls (status: 'scheduled')
   b) Verifica se specialist.google_calendar_id existe
   c) Se SIM:
      - Chama Edge Function google-calendar-create
      - Recebe eventId
      - UPDATE calls SET google_event_id = eventId
   d) Se NÃO: pula sincronização
4. Query invalidation (React Query)
5. UI atualiza automaticamente
```

### **Fluxo 3: Cancelar Call (com sincronização)**

```
1. Cliente/Especialista cancela call
2. Frontend chama cancelCall.mutateAsync({ callId, specialistId, googleEventId })
3. Hook useCancelCall():
   a) UPDATE calls SET status = 'cancelled'
   b) Se googleEventId existe:
      - Chama Edge Function google-calendar-delete
      - Remove evento do calendário
   c) Se NÃO existe: pula
4. Query invalidation
5. UI atualiza
```

---

## 🛡️ Segurança

### **OAuth 2.0**
- Authorization Code Flow
- Refresh token armazenado (bcrypt)
- Access token gerado sob demanda (nunca armazenado)
- State parameter para CSRF protection

### **Edge Functions**
- Service Role Key para DB updates
- CORS configurado
- Validação de parâmetros
- Exception handling

### **Tokens**
```
✅ Armazenado: refresh_token (criptografado)
❌ Nunca armazenado: access_token (TTL: 1 hora)
🔄 Refresh: Automático via Edge Functions
```

---

## 🗄️ Schema do Banco

### **Tabela: users**
```sql
google_calendar_token TEXT NULL  -- refresh_token (criptografado)
google_calendar_id TEXT NULL     -- email@gmail.com ou calendar ID
```

### **Tabela: calls**
```sql
google_event_id TEXT NULL        -- ID do evento no Google Calendar
```

---

## 📊 Estados e Tratamento de Erros

### **Estados do Sistema**

| Estado | Google Calendar | Comportamento |
|--------|-----------------|---------------|
| Não conectado | `google_calendar_id = NULL` | Calls criadas normalmente, sem sincronização |
| Conectado | `google_calendar_id != NULL` | Sincronização automática |
| Desconectado | `google_calendar_id → NULL` | Novas calls sem sincronização, antigas mantidas |

### **Tratamento de Erros (Graceful Degradation)**

#### Criar Call:
```
✅ Call criada no banco
❌ Falha ao criar evento
→ Call permanece válida
→ Log de warning
→ google_event_id = NULL
```

#### Cancelar Call:
```
✅ Call cancelada no banco
❌ Falha ao deletar evento
→ Cancelamento permanece válido
→ Log de warning
→ Evento pode ficar órfão (pode ser limpo manualmente)
```

---

## 🧪 Como Testar

### **1. Conectar Google Calendar**
```typescript
// Configurações → Google Calendar → Conectar
// Verificar:
// - Status: "Google Calendar Conectado ✓"
// - Calendar ID aparece
// - Botão muda para "Desconectar"
```

### **2. Criar Call com Sincronização**
```typescript
const createCall = useCreateCall()
await createCall.mutateAsync({
  subscription_id: 'uuid',
  specialist_id: 'uuid',
  scheduled_at: '2026-01-15T14:00:00Z',
  participant_name: 'Cliente Teste',
  participant_email: 'cliente@test.com',
  is_client_participating: true,
  topic: 'Teste de integração',
})

// Verificar:
// 1. Call criada no banco (status: 'scheduled')
// 2. google_event_id preenchido
// 3. Evento no Google Calendar (abrir agenda)
// 4. Título: "Call - Cliente Teste"
// 5. Participante: cliente@test.com
```

### **3. Cancelar Call com Sincronização**
```typescript
const cancelCall = useCancelCall()
await cancelCall.mutateAsync({
  callId: 'uuid',
  specialistId: 'uuid',
  googleEventId: 'event_id_from_db',
})

// Verificar:
// 1. Status da call: 'cancelled'
// 2. Evento deletado do Google Calendar
```

---

## 🔧 Troubleshooting

### **Erro: "Missing Google OAuth credentials"**
**Causa:** Secrets não configurados no Supabase

**Solução:**
```bash
# Via Dashboard:
Supabase → Settings → Edge Functions → Secrets
Adicionar:
- GOOGLE_CLIENT_ID
- GOOGLE_CLIENT_SECRET
- GOOGLE_REDIRECT_URI
```

### **Erro: "redirect_uri_mismatch"**
**Causa:** URI não autorizada no Google Cloud

**Solução:**
```
Google Cloud Console → Credentials → OAuth 2.0 Client
Authorized redirect URIs:
+ http://localhost:5173/oauth/callback
+ https://seu-dominio.com/oauth/callback (produção)
```

### **Erro: "Failed to exchange token"**
**Causa:** Authorization code já foi usado

**Solução:**
- Authorization codes são one-time use
- Fazer novo OAuth flow (conectar novamente)

### **Erro: "Google Calendar not connected"**
**Causa:** Especialista não conectou Google Calendar

**Solução:**
- Especialista deve conectar primeiro
- Ou sistema continua funcionando sem sincronização

---

## 🚀 Melhorias Futuras

### **Opcionais:**
- [ ] Webhook para sync bidirecional (Google → Supabase)
- [ ] Sincronizar reagendamentos
- [ ] Opção de criar Meet link automaticamente
- [ ] Notificações por email via Google Calendar
- [ ] Sincronização em lote (bulk operations)
- [ ] Logs de auditoria de sincronização

### **Performance:**
- [ ] Queue system para operações de calendário
- [ ] Retry logic com exponential backoff
- [ ] Caching de access tokens (Redis)

---

## 📚 Referências

- [Google Calendar API Docs](https://developers.google.com/calendar/api/guides/overview)
- [OAuth 2.0 for Web Server Apps](https://developers.google.com/identity/protocols/oauth2/web-server)
- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)

---

**Status:** ✅ Implementado e funcional
**Última atualização:** 2026-01-10
