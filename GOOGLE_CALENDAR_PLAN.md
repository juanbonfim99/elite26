# 📅 FASE 6: Integração com Google Calendar - Plano Completo

**Tempo estimado:** 2-3 horas  
**Prioridade:** ALTA (necessário para booking flow funcionar)

---

## 🎯 Objetivos:

1. ✅ Especialista conecta sua conta Google
2. ✅ Calls criadas aparecem automaticamente no Google Calendar
3. ✅ Calls canceladas são removidas do Google Calendar
4. ✅ Sistema verifica disponibilidade real do calendário
5. ✅ Sincronização bidirecional

---

## 📋 Checklist de Implementação:

### **1. Setup no Google Cloud Console** (~15min)
- [ ] Criar projeto no Google Cloud
- [ ] Ativar Google Calendar API
- [ ] Configurar OAuth consent screen
- [ ] Criar credenciais OAuth 2.0 (Client ID + Secret)
- [ ] Adicionar redirect URI autorizada
- [ ] Copiar Client ID e Client Secret

### **2. Variáveis de Ambiente** (~5min)
- [ ] Adicionar no `.env`:
  - `VITE_GOOGLE_CLIENT_ID`
  - `VITE_GOOGLE_REDIRECT_URI`
- [ ] Adicionar no Supabase (Edge Functions):
  - `GOOGLE_CLIENT_ID`
  - `GOOGLE_CLIENT_SECRET`

### **3. Edge Functions** (~60min)

#### **3.1. Exchange Token (OAuth callback)**
- [ ] `supabase/functions/google-oauth-exchange/index.ts`
- [ ] Recebe `code` do OAuth
- [ ] Troca por `refresh_token` e `access_token`
- [ ] Busca `calendar_id` primário
- [ ] Salva no banco: `google_calendar_token` + `google_calendar_id`
- [ ] Criptografa tokens (opcional mas recomendado)

#### **3.2. Create Event**
- [ ] `supabase/functions/google-calendar-create/index.ts`
- [ ] Recebe: `specialistId`, `scheduledAt`, `clientEmail`, `topic`
- [ ] Busca `refresh_token` do especialista
- [ ] Cria evento via Google Calendar API
- [ ] Retorna `google_event_id`

#### **3.3. Delete Event**
- [ ] `supabase/functions/google-calendar-delete/index.ts`
- [ ] Recebe: `specialistId`, `eventId`
- [ ] Remove evento do calendário

#### **3.4. Get Events (para disponibilidade)**
- [ ] `supabase/functions/google-calendar-events/index.ts`
- [ ] Recebe: `specialistId`, `date`
- [ ] Retorna eventos do dia (para bloquear slots ocupados)

### **4. Frontend - UI de Conexão** (~30min)
- [ ] Atualizar `GoogleCalendarSettings.tsx`
- [ ] Botão "Conectar Google Calendar"
- [ ] Status visual: Conectado ✓ / Não conectado
- [ ] Botão "Desconectar" (limpa tokens)
- [ ] Loading states
- [ ] Tratamento de erros

### **5. Frontend - OAuth Flow** (~15min)
- [ ] Hook `useGoogleOAuth.ts`
- [ ] Gerar URL de autorização
- [ ] Redirecionar para Google
- [ ] Página de callback `/oauth/callback`
- [ ] Capturar `code` da URL
- [ ] Chamar Edge Function de troca
- [ ] Toast de sucesso/erro

### **6. Integração com Calls** (~30min)
- [ ] Ao criar call → chamar `google-calendar-create`
- [ ] Salvar `google_event_id` na call
- [ ] Ao cancelar call → chamar `google-calendar-delete`
- [ ] Verificar se especialista tem calendar conectado

### **7. Testes** (~30min)
- [ ] Conectar conta Google
- [ ] Ver token salvo no banco
- [ ] Criar call manualmente → ver evento no Google Calendar
- [ ] Cancelar call → evento desaparece
- [ ] Desconectar → tokens limpos

---

## 🔐 Segurança:

### **Tokens no Banco:**
```sql
-- Já existem as colunas:
google_calendar_token TEXT -- Armazena refresh_token
google_calendar_id TEXT    -- Calendar ID primário
```

### **Criptografia (Opcional mas Recomendado):**
```sql
-- Usar pgcrypto para criptografar tokens
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Função para criptografar
CREATE OR REPLACE FUNCTION encrypt_token(token TEXT)
RETURNS TEXT AS $$
BEGIN
  RETURN encode(
    pgp_sym_encrypt(token, current_setting('app.encryption_key')),
    'base64'
  );
END;
$$ LANGUAGE plpgsql;

-- Função para descriptografar
CREATE OR REPLACE FUNCTION decrypt_token(encrypted TEXT)
RETURNS TEXT AS $$
BEGIN
  RETURN pgp_sym_decrypt(
    decode(encrypted, 'base64'),
    current_setting('app.encryption_key')
  );
END;
$$ LANGUAGE plpgsql;
```

---

## 📊 Fluxo OAuth Completo:

```
1. Usuário clica "Conectar Google Calendar"
   ↓
2. Frontend redireciona para:
   https://accounts.google.com/o/oauth2/v2/auth
   ?client_id=XXX
   &redirect_uri=https://localhost:5173/oauth/callback
   &response_type=code
   &scope=https://www.googleapis.com/auth/calendar
   &access_type=offline
   &prompt=consent
   ↓
3. Usuário autoriza no Google
   ↓
4. Google redireciona de volta:
   https://localhost:5173/oauth/callback?code=AUTH_CODE
   ↓
5. Frontend captura AUTH_CODE
   ↓
6. Frontend chama Edge Function:
   POST /google-oauth-exchange
   Body: { code: AUTH_CODE, userId: SPECIALIST_ID }
   ↓
7. Edge Function:
   a) POST https://oauth2.googleapis.com/token
      { code, client_id, client_secret, redirect_uri, grant_type }
   b) Google retorna:
      { access_token, refresh_token, expires_in }
   c) GET https://www.googleapis.com/calendar/v3/users/me/calendarList
      (busca calendar_id primário)
   d) UPDATE users SET 
        google_calendar_token = refresh_token,
        google_calendar_id = primary_calendar_id
      WHERE id = userId
   ↓
8. Frontend mostra: "✓ Google Calendar conectado!"
```

---

## 🔄 Fluxo Create Event:

```
1. Sistema cria call no banco
   ↓
2. Chama Edge Function:
   POST /google-calendar-create
   Body: {
     specialistId: UUID,
     scheduledAt: '2026-01-20T14:00:00Z',
     clientEmail: 'cliente@email.com',
     clientName: 'João Silva',
     topic: 'Consultoria jurídica'
   }
   ↓
3. Edge Function:
   a) Busca refresh_token do especialista
   b) Troca por access_token (se expirado):
      POST https://oauth2.googleapis.com/token
      { refresh_token, client_id, client_secret, grant_type: 'refresh_token' }
   c) Cria evento:
      POST https://www.googleapis.com/calendar/v3/calendars/{calendarId}/events
      Body: {
        summary: 'Call - João Silva',
        description: 'Consultoria jurídica',
        start: { dateTime: '2026-01-20T14:00:00Z', timeZone: 'America/Sao_Paulo' },
        end: { dateTime: '2026-01-20T15:00:00Z', timeZone: 'America/Sao_Paulo' },
        attendees: [{ email: 'cliente@email.com' }],
        reminders: { useDefault: true }
      }
   d) Google retorna: { id: 'google_event_id_xyz' }
   ↓
4. Edge Function retorna: { success: true, eventId: 'xyz' }
   ↓
5. Sistema salva:
   UPDATE calls SET google_event_id = 'xyz' WHERE id = call_id
```

---

## 📦 Dependências Necessárias:

### **Edge Functions:**
```json
{
  "dependencies": {
    "googleapis": "^128.0.0"
  }
}
```

### **Frontend:**
Nenhuma dependência adicional (usaremos fetch nativo)

---

## 🧪 Como Testar:

### **Teste 1: OAuth Flow**
```
1. Login como especialista
2. Configurações → Google Calendar
3. Clicar "Conectar Google Calendar"
4. Autorizar no Google
5. Verificar toast: "Google Calendar conectado!"
6. Verificar banco:
   SELECT google_calendar_token, google_calendar_id 
   FROM users WHERE id = 'specialist_id';
   ✓ Deve ter valores
```

### **Teste 2: Create Event**
```
1. Criar call manualmente no banco (ou via UI futura)
2. Verificar Google Calendar do especialista
3. ✓ Evento deve aparecer no horário correto
```

### **Teste 3: Delete Event**
```
1. Cancelar call
2. Verificar Google Calendar
3. ✓ Evento deve desaparecer
```

---

## ⚠️ Limitações Conhecidas:

1. **Refresh Token pode expirar:**
   - Solução: Re-pedir autorização (prompt=consent)

2. **Rate Limits do Google:**
   - 1 milhão requests/dia (suficiente)
   - 10 requests/segundo/usuário

3. **Timezone:**
   - Sempre usar 'America/Sao_Paulo'
   - Converter UTC ↔ Local conforme necessário

---

## 🎯 Ordem de Implementação:

1. ✅ **Setup Google Cloud** (configurar projeto)
2. ✅ **Variáveis de ambiente** (adicionar keys)
3. ✅ **Edge Function: Exchange Token** (OAuth)
4. ✅ **Frontend: OAuth UI** (botão + callback)
5. ✅ **Edge Function: Create Event** (criar evento)
6. ✅ **Edge Function: Delete Event** (remover evento)
7. ✅ **Integrar com Calls** (criar/cancelar)
8. ✅ **Testar tudo** (end-to-end)

---

**Quer que eu comece pelo Setup no Google Cloud ou prefere que eu crie os Edge Functions primeiro?** 🚀
