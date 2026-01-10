# 🐛 Debug: OAuth Callback Error 400

## 🚨 Problema:

**Loop infinito no callback + Edge Function retornando 400**

```
FunctionsHttpError: Edge Function returned a non-2xx status code
google-oauth-exchange:1 Failed to load resource: the server responded with a status of 400
```

---

## ✅ Correção #1: Loop Infinito

**Problema:**
```tsx
useEffect(() => {
  handleCallback()
}, [searchParams, exchangeToken, navigate, refetchUser]) // ❌ Loop infinito
```

**Solução:**
```tsx
const hasRun = useRef(false) // 🛡️ Proteção

useEffect(() => {
  if (hasRun.current) return // Só executa 1x
  hasRun.current = true
  
  handleCallback()
}, []) // ✅ Array vazio
```

---

## 🔍 Causa Provável do Erro 400:

### **1. Secrets não configurados no Supabase**

A Edge Function precisa de 3 secrets:
```
GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
GOOGLE_REDIRECT_URI
```

**Verificar:**
1. Dashboard Supabase → Project Settings
2. Edge Functions (ou Configuration/Secrets)
3. Confirmar que as 3 variáveis existem

---

### **2. Redirect URI não autorizada no Google Cloud**

**Verificar:**
1. Google Cloud Console → Credentials
2. OAuth 2.0 Client → Edit
3. Authorized redirect URIs deve conter:
   ```
   http://localhost:5173/oauth/callback
   ```

---

### **3. Code já foi usado (one-time use)**

Authorization codes do OAuth só podem ser usados **uma vez**.

Se houve loop, o code foi usado na primeira tentativa e as tentativas seguintes falharam.

**Solução:**
- Fazer novo OAuth flow (conectar novamente)
- Com o loop corrigido, não haverá mais tentativas múltiplas

---

## 🧪 Como testar agora:

### **Passo 1: Hard refresh no browser**
```
Cmd + Shift + R (Mac)
Ctrl + Shift + R (Windows/Linux)
```

### **Passo 2: Tentar conectar novamente**
```
1. Configurações → Google Calendar
2. Clicar "Conectar Google Calendar"
3. Autorizar no Google
4. Aguardar callback
```

### **Passo 3: Ver logs no console**

**Esperado (sucesso):**
```
🔄 Trocando authorization code por tokens...
✅ Resposta da Edge Function: { success: true, ... }
✅ Google Calendar conectado!
```

**Se erro:**
```
❌ Erro ao conectar Google Calendar: [mensagem detalhada]
❌ Error details: { error: "Missing Google OAuth credentials" }
```

---

## 🔧 Troubleshooting:

### **Erro: "Missing Google OAuth credentials"**
✅ Secrets não configurados no Supabase
→ Adicione os 3 secrets no Dashboard

### **Erro: "redirect_uri_mismatch"**
✅ URI não autorizada no Google Cloud
→ Adicione `http://localhost:5173/oauth/callback`

### **Erro: "invalid_grant" ou "authorization code used"**
✅ Code já foi usado (loop)
→ Faça novo OAuth flow (agora sem loop)

### **Erro: "Failed to exchange token"**
✅ Client ID ou Secret errados
→ Verifique os valores no Google Cloud e Supabase

---

## 📊 Melhorias aplicadas:

1. ✅ **useRef** para prevenir loop
2. ✅ **Array vazio** no useEffect
3. ✅ **Log da resposta** para debug
4. ✅ **Parsing de erro** da Edge Function
5. ✅ **Mensagens detalhadas** no toast

---

**Próximos passos:**
1. Confirmar secrets estão configurados
2. Hard refresh no browser
3. Tentar conectar novamente
4. Ver mensagem de erro específica (se houver)
