# 🧪 Como Testar Google Calendar Integration

**Status:** ✅ TUDO DEPLOYADO E PRONTO!

---

## ✅ O que já está feito:

- [x] 4 Edge Functions deployadas no Supabase
- [x] Frontend OAuth flow criado
- [x] Página de callback OAuth
- [x] UI de configurações atualizada
- [x] Hooks criados

---

## 🔐 Configuração Necessária:

### **IMPORTANTE: Configurar Secrets no Supabase**

Você precisa adicionar as seguintes variáveis no Supabase Dashboard:

1. Acesse: https://supabase.com/dashboard
2. Projeto: **meetelite**
3. **Project Settings** → **Edge Functions** (ou **Secrets**)
4. Adicione:

```
GOOGLE_CLIENT_ID = seu_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET = seu_client_secret_aqui
GOOGLE_REDIRECT_URI = http://localhost:5173/oauth/callback
```

**Sem esses secrets, as Edge Functions não funcionarão!**

---

## 🧪 Teste 1: Conectar Google Calendar

### Passo a passo:

```
1. Faça login como especialista:
   Email: especialista@meetelite.com
   Senha: (sua senha)

2. Vá em: Configurações → Google Calendar

3. Clique no botão: "Conectar Google Calendar"

4. Será redirecionado para o Google:
   - Escolha sua conta Google
   - Clique em "Permitir" (Allow)
   - Autorize o acesso ao calendário

5. Será redirecionado de volta para:
   http://localhost:5173/oauth/callback?code=XXX&state=YYY

6. Aguarde (~2 segundos):
   ✅ Toast: "Google Calendar conectado com sucesso!"
   ✅ Redirecionado de volta para Configurações

7. Verifique:
   ✅ Status mudou para: "Google Calendar Conectado ✓"
   ✅ Aparece o Calendar ID (truncado)
   ✅ Botão mudou para: "Desconectar"
```

### Console esperado:
```
🔑 [1/4] Trocando code por tokens...
✅ [2/4] Tokens recebidos
📅 [3/4] Buscando calendar ID...
✅ Calendar ID: seu_email@gmail.com
💾 [4/4] Salvando no banco...
✅ Google Calendar conectado com sucesso!
```

### Verificar no banco:
```sql
SELECT 
  id, 
  name, 
  email,
  google_calendar_id IS NOT NULL as has_calendar_id,
  google_calendar_token IS NOT NULL as has_token
FROM users 
WHERE email = 'especialista@meetelite.com';
```

Deve mostrar:
```
has_calendar_id: true ✅
has_token: true ✅
```

---

## 🧪 Teste 2: Criar Evento no Google Calendar

### Via Console (teste manual):

```sql
-- 1. Criar uma call de teste
INSERT INTO calls (
  id,
  subscription_id,
  specialist_id,
  client_id,
  scheduled_at,
  status,
  topic
) VALUES (
  gen_random_uuid(),
  '75ed6146-2c11-40db-97e2-163c26a6e224', -- subscription existente
  'e1a3a028-314b-47d4-ad11-496eb053986b', -- Lucas Dias
  '2f4dc8cc-2e92-4b2b-be9d-0e792da8a1f5', -- Antonio Advogado
  '2026-01-15 14:00:00+00', -- Amanhã às 14h
  'scheduled',
  'Consultoria teste - Google Calendar'
)
RETURNING id;
```

### Via API (teste da Edge Function):

Use Postman ou curl:

```bash
curl -X POST \
  https://fpyjoyddpispipvigfdc.supabase.co/functions/v1/google-calendar-create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -d '{
    "specialistId": "e1a3a028-314b-47d4-ad11-496eb053986b",
    "scheduledAt": "2026-01-15T14:00:00Z",
    "clientEmail": "cliente@meetelite.com",
    "clientName": "Antonio Advogado",
    "topic": "Consultoria teste"
  }'
```

### Resposta esperada:
```json
{
  "success": true,
  "eventId": "abc123def456",
  "htmlLink": "https://calendar.google.com/calendar/event?eid=..."
}
```

### Verificar no Google Calendar:
1. Abra o Google Calendar do especialista
2. Vá para 15 de Janeiro, 14:00
3. ✅ Deve ter um evento: "Call - Antonio Advogado"
4. ✅ Descrição: "Consultoria teste"
5. ✅ Participante: cliente@meetelite.com

---

## 🧪 Teste 3: Listar Eventos do Dia

```bash
curl -X POST \
  https://fpyjoyddpispipvigfdc.supabase.co/functions/v1/google-calendar-events \
  -H "Content-Type: application/json" \
  -d '{
    "specialistId": "e1a3a028-314b-47d4-ad11-496eb053986b",
    "date": "2026-01-15"
  }'
```

### Resposta esperada:
```json
{
  "success": true,
  "events": [
    {
      "id": "abc123",
      "summary": "Call - Antonio Advogado",
      "start": "2026-01-15T14:00:00-03:00",
      "end": "2026-01-15T15:00:00-03:00"
    }
  ]
}
```

---

## 🧪 Teste 4: Deletar Evento

```bash
curl -X POST \
  https://fpyjoyddpispipvigfdc.supabase.co/functions/v1/google-calendar-delete \
  -H "Content-Type: application/json" \
  -d '{
    "specialistId": "e1a3a028-314b-47d4-ad11-496eb053986b",
    "eventId": "abc123def456"
  }'
```

### Resposta esperada:
```json
{
  "success": true,
  "message": "Event deleted successfully"
}
```

### Verificar no Google Calendar:
1. Abra o Google Calendar
2. ✅ Evento deve ter desaparecido

---

## 🧪 Teste 5: Desconectar Google Calendar

```
1. Configurações → Google Calendar
2. Clique em "Desconectar"
3. ⚠️ Modal de confirmação aparece
4. Confirme
5. ✅ Toast: "Google Calendar desconectado"
6. ✅ Status volta para: "Não Conectado"
7. ✅ Botão volta para: "Conectar Google Calendar"
```

### Verificar no banco:
```sql
SELECT google_calendar_id, google_calendar_token 
FROM users 
WHERE email = 'especialista@meetelite.com';
```

Deve mostrar:
```
google_calendar_id: NULL ✅
google_calendar_token: NULL ✅
```

---

## 🚨 Troubleshooting:

### Erro: "Missing Google OAuth credentials"
**Causa:** Secrets não configurados no Supabase

**Solução:**
1. Dashboard → Project Settings → Edge Functions
2. Adicionar: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`

### Erro: "redirect_uri_mismatch"
**Causa:** URI não está autorizada no Google Cloud

**Solução:**
1. Google Cloud Console → Credentials
2. Editar OAuth client
3. Adicionar: `http://localhost:5173/oauth/callback`

### Erro: "This app isn't verified"
**Causa:** App em modo Testing

**Solução:**
- Normal! Clique em "Continue" (unsafe)
- Ou adicione seu email em Test users

### Erro: "Invalid refresh token"
**Causa:** Token expirou ou foi revogado

**Solução:**
1. Desconectar Google Calendar
2. Reconectar (novo OAuth flow)

### Erro: "Calendar not connected"
**Causa:** Especialista ainda não conectou

**Solução:**
- Complete o OAuth flow primeiro

---

## 📊 Status das Edge Functions:

### Deployadas e ativas:
1. ✅ `google-oauth-exchange` - v1 ACTIVE
2. ✅ `google-calendar-create` - v1 ACTIVE
3. ✅ `google-calendar-delete` - v1 ACTIVE
4. ✅ `google-calendar-events` - v1 ACTIVE

### URLs:
```
https://fpyjoyddpispipvigfdc.supabase.co/functions/v1/google-oauth-exchange
https://fpyjoyddpispipvigfdc.supabase.co/functions/v1/google-calendar-create
https://fpyjoyddpispipvigfdc.supabase.co/functions/v1/google-calendar-delete
https://fpyjoyddpispipvigfdc.supabase.co/functions/v1/google-calendar-events
```

---

## ⚠️ ANTES DE TESTAR:

**OBRIGATÓRIO:**
1. [ ] Configurar secrets no Supabase Dashboard
2. [ ] Adicionar test user no Google Cloud Console
3. [ ] Verificar redirect URI está autorizada

**Depois:**
1. ✅ Teste OAuth flow (conectar)
2. ✅ Verifique dados no banco
3. ✅ Teste criar evento (via curl ou UI futura)
4. ✅ Verifique no Google Calendar
5. ✅ Teste deletar evento
6. ✅ Teste desconectar

---

**PRÓXIMO PASSO:** Configure os secrets no Supabase Dashboard e me avise! 🚀
