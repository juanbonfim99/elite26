# 🔐 Google Cloud Console - Setup OAuth 2.0

**Status:** ✅ Projeto criado + API ativada

---

## ✅ Já Feito:
- [x] Criar projeto no Google Cloud Console
- [x] Ativar Google Calendar API

---

## 📋 Próximos Passos:

### **PASSO 1: Configurar OAuth Consent Screen**

1. No Google Cloud Console, vá para:
   ```
   APIs & Services → OAuth consent screen
   ```

2. Escolha **External** (para permitir qualquer conta Google)

3. Preencha os campos obrigatórios:
   ```
   App name: Meet Elite
   User support email: [seu email]
   Developer contact: [seu email]
   ```

4. **Scopes:** Clique em "ADD OR REMOVE SCOPES"
   - Procure por: `https://www.googleapis.com/auth/calendar`
   - Marque essa opção ✅
   - Salvar

5. **Test users (IMPORTANTE!):**
   - Adicione os emails dos especialistas que vão testar
   - Enquanto o app estiver em "Testing", só esses emails podem autorizar
   - Exemplo: `especialista@meetelite.com`

6. Salvar e continuar até o fim

---

### **PASSO 2: Criar Credenciais OAuth 2.0**

1. Vá para:
   ```
   APIs & Services → Credentials
   ```

2. Clique em **"+ CREATE CREDENTIALS"** → **"OAuth client ID"**

3. Escolha **Application type:**
   ```
   Web application
   ```

4. **Name:**
   ```
   Meet Elite Web Client
   ```

5. **Authorized JavaScript origins:**
   ```
   http://localhost:5173
   https://seu-dominio.com (se já tiver)
   ```

6. **Authorized redirect URIs:**
   ```
   http://localhost:5173/oauth/callback
   https://seu-dominio.com/oauth/callback (se já tiver)
   ```

7. Clique em **"CREATE"**

8. **COPIE AS CREDENCIAIS:**
   ```
   Client ID: xxx.apps.googleusercontent.com
   Client Secret: yyy
   ```

⚠️ **IMPORTANTE:** Guarde essas credenciais em local seguro!

---

### **PASSO 3: Configurar Variáveis de Ambiente**

Após copiar as credenciais, vamos adicionar nos arquivos:

#### **3.1. Frontend (.env)**

Arquivo: `.env` (na raiz do projeto)

```env
# Google OAuth
VITE_GOOGLE_CLIENT_ID=seu_client_id_aqui.apps.googleusercontent.com
VITE_GOOGLE_REDIRECT_URI=http://localhost:5173/oauth/callback
```

#### **3.2. Supabase Edge Functions**

No Supabase Dashboard:

1. Vá para **Project Settings** → **Edge Functions**
2. Adicione as seguintes variáveis de ambiente:

```
GOOGLE_CLIENT_ID = seu_client_id_aqui.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET = seu_client_secret_aqui
```

**Ou via CLI:**
```bash
supabase secrets set GOOGLE_CLIENT_ID=seu_client_id_aqui
supabase secrets set GOOGLE_CLIENT_SECRET=seu_client_secret_aqui
```

---

## 🧪 Verificação:

Após configurar tudo, verifique:

### ✅ Checklist:
- [ ] OAuth consent screen configurado
- [ ] Scope `calendar` adicionado
- [ ] Test users adicionados (emails dos especialistas)
- [ ] OAuth 2.0 Client ID criado
- [ ] Redirect URI: `http://localhost:5173/oauth/callback` ✅
- [ ] Client ID copiado
- [ ] Client Secret copiado
- [ ] `.env` criado com `VITE_GOOGLE_CLIENT_ID`
- [ ] Supabase secrets configurados

---

## 🔒 Segurança:

### ⚠️ NUNCA commite no Git:
- ❌ `.env` (já está no .gitignore)
- ❌ Client Secret em código

### ✅ Boas Práticas:
- Client Secret só nas Edge Functions (backend)
- Client ID pode ficar no frontend (público)
- Redirect URI deve ser EXATO (com /oauth/callback)

---

## 🚨 Troubleshooting:

### Erro: "redirect_uri_mismatch"
**Causa:** Redirect URI não está autorizada

**Solução:**
1. Volte em Credentials → seu OAuth Client
2. Adicione exatamente: `http://localhost:5173/oauth/callback`
3. Aguarde 5 minutos (propagação)

### Erro: "This app isn't verified"
**Causa:** App está em modo "Testing"

**Solução:**
- Normal para desenvolvimento
- Clique em "Continue" (unsafe)
- Ou adicione o email em "Test users"

### Erro: "Access blocked: authorization error"
**Causa:** Usuário não está na lista de test users

**Solução:**
1. OAuth consent screen → Test users
2. Adicione o email que está tentando autorizar

---

## 📝 Após Configurar:

**Me avise quando tiver:**
1. ✅ Client ID
2. ✅ Client Secret
3. ✅ Redirect URI configurada
4. ✅ `.env` criado

**Daí eu crio:**
- Edge Functions
- Frontend OAuth flow
- Integração completa

---

## 🎯 Próxima Etapa:

Depois que você configurar tudo acima, vou criar:

1. **Edge Function:** `google-oauth-exchange`
   - Troca `code` por `refresh_token`
   - Salva no banco

2. **Frontend:** 
   - Página de callback
   - Hook `useGoogleOAuth`
   - UI na página de Configurações

3. **Edge Functions de Events:**
   - Create event
   - Delete event
   - Get events

---

**Conseguiu copiar o Client ID e Client Secret? Se sim, me mande só pra confirmar que está tudo certo! 🔑**
