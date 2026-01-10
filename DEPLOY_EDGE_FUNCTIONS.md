# 🚀 Deploy das Edge Functions - Google Calendar

**4 Edge Functions criadas:**
1. ✅ `google-oauth-exchange` - Trocar code por tokens
2. ✅ `google-calendar-create` - Criar evento
3. ✅ `google-calendar-delete` - Deletar evento
4. ✅ `google-calendar-events` - Listar eventos do dia

---

## 📋 Pré-requisitos:

- [x] Supabase CLI instalado
- [x] Client ID e Client Secret do Google
- [x] Edge Functions criadas em `/supabase/functions/`

---

## 🔐 PASSO 1: Configurar Secrets no Supabase

### Via Supabase Dashboard (RECOMENDADO):

1. Acesse: https://supabase.com/dashboard
2. Projeto: **meetelite**
3. Vá em: **Project Settings** → **Edge Functions** (ou **Secrets**)
4. Adicione as seguintes variáveis:

```
GOOGLE_CLIENT_ID = seu_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET = seu_client_secret
GOOGLE_REDIRECT_URI = http://localhost:5173/oauth/callback
```

### Via Supabase CLI (ALTERNATIVA):

```bash
# Login no Supabase
supabase login

# Link do projeto
supabase link --project-ref fpyjoyddpispipvigfdc

# Configurar secrets
supabase secrets set GOOGLE_CLIENT_ID=seu_client_id.apps.googleusercontent.com
supabase secrets set GOOGLE_CLIENT_SECRET=seu_client_secret
supabase secrets set GOOGLE_REDIRECT_URI=http://localhost:5173/oauth/callback
```

---

## 📦 PASSO 2: Deploy das Edge Functions

### Via Supabase CLI:

```bash
# Deploy todas de uma vez
supabase functions deploy google-oauth-exchange
supabase functions deploy google-calendar-create
supabase functions deploy google-calendar-delete
supabase functions deploy google-calendar-events

# Ou deploy todas de uma vez:
supabase functions deploy
```

### Verificar deploy:

```bash
# Listar funções deployadas
supabase functions list
```

---

## 🧪 PASSO 3: Testar as Funções

### Teste 1: OAuth Exchange (depois do OAuth flow)

```bash
# Não pode testar diretamente (precisa do code do Google)
# Será testado via UI
```

### Teste 2: Create Event

```bash
curl -X POST \
  https://fpyjoyddpispipvigfdc.supabase.co/functions/v1/google-calendar-create \
  -H "Authorization: Bearer SEU_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "specialistId": "e1a3a028-314b-47d4-ad11-496eb053986b",
    "scheduledAt": "2026-01-15T14:00:00Z",
    "clientEmail": "cliente@meetelite.com",
    "clientName": "Maria Oliveira",
    "topic": "Consultoria teste"
  }'
```

### Teste 3: List Events

```bash
curl -X POST \
  https://fpyjoyddpispipvigfdc.supabase.co/functions/v1/google-calendar-events \
  -H "Authorization: Bearer SEU_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "specialistId": "e1a3a028-314b-47d4-ad11-496eb053986b",
    "date": "2026-01-15"
  }'
```

---

## 📁 Estrutura de Arquivos Criada:

```
supabase/
└── functions/
    ├── google-oauth-exchange/
    │   └── index.ts
    ├── google-calendar-create/
    │   └── index.ts
    ├── google-calendar-delete/
    │   └── index.ts
    └── google-calendar-events/
        └── index.ts
```

---

## 🔧 Troubleshooting:

### Erro: "Function not found"
**Causa:** Função não foi deployada

**Solução:**
```bash
supabase functions deploy [nome-da-funcao]
```

### Erro: "Missing environment variable"
**Causa:** Secrets não configurados

**Solução:**
1. Verifique: Dashboard → Settings → Edge Functions
2. Confirme que `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` estão lá

### Erro: "Invalid refresh token"
**Causa:** Token expirou ou foi revogado

**Solução:**
1. Desconectar e reconectar Google Calendar
2. Garantir que `access_type=offline` está na URL OAuth

---

## 🎯 Próximos Passos:

Após fazer o deploy:

1. ✅ Login como especialista
2. ✅ Configurações → Google Calendar
3. ✅ Clicar "Conectar Google Calendar"
4. ✅ Autorizar no Google
5. ✅ Ser redirecionado de volta
6. ✅ Ver "Google Calendar Conectado ✓"

---

**Quer que eu faça o deploy via MCP ou prefere fazer via CLI?** 🚀
