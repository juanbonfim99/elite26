# Configuração de Autenticação - Meet Elite

## ⚠️ Importante

Para fazer login no sistema, você precisa criar usuários no **Supabase Authentication** primeiro.

## 🔐 Criar Usuários de Teste

### 1. Acessar o Painel do Supabase

1. Acesse: https://supabase.com/dashboard
2. Selecione o projeto **meetelite**
3. No menu lateral, clique em **Authentication** > **Users**

### 2. Criar Usuário Admin

1. Clique em **Add User** > **Create new user**
2. Preencha:
   - **Email**: `admin@meetelite.com`
   - **Password**: `admin123` (ou outra senha de sua preferência)
   - **Auto Confirm User**: ✅ Marque esta opção
3. Clique em **Create user**
4. Copie o **UUID** do usuário criado

### 3. Associar Usuário Admin ao Sistema

Execute no **SQL Editor** do Supabase:

```sql
-- Substitua 'UUID_COPIADO' pelo UUID real do usuário criado
UPDATE users 
SET auth_id = 'UUID_COPIADO'
WHERE email = 'admin@meetelite.com';
```

### 4. Criar Usuário Especialista (Opcional)

1. Repita o processo acima com:
   - **Email**: `especialista@meetelite.com`
   - **Password**: `especialista123`
2. Execute no SQL Editor:

```sql
-- Substitua 'UUID_COPIADO' pelo UUID do especialista
UPDATE users 
SET auth_id = 'UUID_COPIADO'
WHERE email = 'especialista@meetelite.com';
```

### 5. Criar Usuário Cliente (Opcional)

1. Repita o processo com:
   - **Email**: `cliente@meetelite.com`
   - **Password**: `cliente123`
2. Execute no SQL Editor:

```sql
-- Substitua 'UUID_COPIADO' pelo UUID do cliente
UPDATE users 
SET auth_id = 'UUID_COPIADO'
WHERE email = 'cliente@meetelite.com';
```

## ✅ Testar Login

Após configurar os usuários:

1. Acesse: http://localhost:5173
2. Você será redirecionado para `/login`
3. Entre com as credenciais:

**Admin:**
- Email: `admin@meetelite.com`
- Senha: `admin123`

**Especialista:**
- Email: `especialista@meetelite.com`
- Senha: `especialista123`

**Cliente:**
- Email: `cliente@meetelite.com`
- Senha: `cliente123`

## 📊 Dados de Teste Disponíveis

O banco já possui:

✅ **4 Produtos cadastrados:**
- Elite (2 calls)
- Scale (6 calls)
- Labs (12 calls)
- Labs Pro (24 calls)

✅ **3 Usuários cadastrados:**
- Admin Teste (admin@meetelite.com)
- Dr. Carlos Silva (especialista@meetelite.com)
- Maria Oliveira (cliente@meetelite.com)

✅ **1 Subscription ativa:**
- Cliente: Maria Oliveira
- Produto: Elite (2 calls)
- Especialista: Dr. Carlos Silva
- Calls restantes: 2

## 🚨 Troubleshooting

### Erro: "Invalid login credentials"
- Verifique se o usuário foi criado no Supabase Auth
- Verifique se a senha está correta
- Verifique se o usuário foi confirmado (Auto Confirm User)

### Erro: "User not found"
- Verifique se o `auth_id` foi associado corretamente na tabela `users`
- Execute: `SELECT * FROM users WHERE email = 'seu@email.com';`

### Redirect para login após autenticar
- Verifique se o `auth_id` do usuário está correto
- Verifique se o role está configurado corretamente

## 📝 Próximos Passos

Após configurar a autenticação:

1. ✅ Fazer login como Admin
2. 🚧 Implementar criação de clientes/especialistas (CRUD)
3. 🚧 Implementar booking flow de calls
4. 🚧 Integrar Google Calendar
5. 🚧 Implementar gestão de disponibilidade

---

**Desenvolvido por:** Elite Program © 2026
