# 🔐 Configuração do Supabase Auth - Mudança de Senha

## 🐛 Problema Identificado:

**`supabase.auth.updateUser()` trava por 10+ segundos até dar timeout.**

### Causa:
O Supabase Auth está tentando enviar um **email de confirmação de mudança de senha**, mas:
- Servidor de email pode não estar configurado
- Email pode estar travando
- Configuração de "Secure Password Change" está habilitada

---

## ✅ Solução: Desabilitar "Secure Password Change"

### Passo 1: Acesse o Supabase Dashboard

1. Vá para: https://supabase.com/dashboard
2. Selecione o projeto **meetelite**

### Passo 2: Desabilitar Confirmação de Email para Mudança de Senha

1. No menu lateral, clique em **Authentication**
2. Clique em **Settings** (configurações de Auth)
3. Role até a seção **"Password Settings"**
4. Procure por:
   - **"Secure password change"** ou
   - **"Enable email confirmations"** ou
   - **"Require email confirmation for password changes"**

5. **DESABILITE** esta opção (toggle para OFF)

6. Clique em **Save** (Salvar)

### Passo 3: Configurar SMTP (Alternativa)

Se preferir MANTER a confirmação de email, configure o SMTP:

1. **Authentication** → **Email Templates** → **SMTP Settings**
2. Configure com seu provedor de email:
   - **SendGrid** (recomendado)
   - **Mailgun**
   - **AWS SES**
   - **Gmail** (apenas para dev)

---

## 🔧 Workaround Temporário (Se não puder mudar config)

### Opção 1: Usar Service Role Key

Se você tem acesso ao service role key (NUNCA use no frontend!), pode criar uma Edge Function para mudar senha:

```sql
-- Função SQL para admin mudar senha de usuário
CREATE OR REPLACE FUNCTION admin_change_user_password(
  user_id UUID,
  new_password TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Atualizar senha diretamente no auth.users
  UPDATE auth.users
  SET encrypted_password = crypt(new_password, gen_salt('bf'))
  WHERE id = user_id;
END;
$$;
```

### Opção 2: Reset via Email (Fluxo Padrão)

Use o fluxo de "Esqueci minha senha":

```tsx
// Enviar email de reset
await supabase.auth.resetPasswordForEmail(email, {
  redirectTo: `${window.location.origin}/reset-password`,
})
```

---

## 📋 Checklist de Diagnóstico:

- [x] Email do usuário está confirmado ✅
- [x] Sessão é válida ✅
- [ ] SMTP está configurado? ❓
- [ ] "Secure password change" está desabilitado? ❓
- [ ] Logs do Supabase mostram erros? ❓

---

## 🧪 Teste após Configuração:

1. Desabilite "Secure password change"
2. Aguarde 1-2 minutos (propagação)
3. Tente alterar senha novamente
4. Deve funcionar instantaneamente ✅

---

## 📞 Se Nada Funcionar:

1. Verifique os **Logs do Supabase**:
   - Dashboard → Project → Logs
   - Procure por erros de Auth

2. Verifique **Rate Limits**:
   - Pode estar bloqueando requisições

3. **Crie um ticket de suporte** no Supabase:
   - Informe que `auth.updateUser()` trava
   - Mencione projeto: `meetelite`

---

**IMPORTANTE:** Por enquanto, a senha **PODE ESTAR MUDANDO** mesmo com o timeout!

Teste: após dar timeout, tente fazer **logout e login com a nova senha**. Se funcionar, significa que a senha foi alterada mas o servidor não respondeu a tempo.
