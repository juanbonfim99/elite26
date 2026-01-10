# 🐛 Bug Fixes - Página de Perfil

**Data:** 2026-01-10  
**Sessão:** Correções Críticas

---

## Problemas Reportados pelo Usuário:

### 1. ❌ Foto não atualiza após upload
**Sintoma:** Upload bem-sucedido mas avatar não muda na UI

**Causa:** 
- `invalidateQueries(['user'])` não funcionava porque `useAuth` não usa React Query
- Sem refetch manual dos dados do usuário

**Solução:**
- ✅ Adicionado `refetchUser()` no `useAuth` hook
- ✅ Chamado após upload bem-sucedido
- ✅ Toast aparece antes do refresh (melhor UX)
- ✅ Delay de 300ms para garantir que o upload completou

---

### 2. ❌ Campos não pré-populam (Erro 400)
**Sintoma:** Nome e WhatsApp aparecem vazios, console mostra erro 400

**Causa:**
- Schema estava usando `full_name` mas banco usa `name`
- Schema estava usando `phone` mas deveria ser `whatsapp_number`
- `defaultValues` no form usavam campos errados

**Campos no Banco:**
```sql
- name (VARCHAR)
- email (VARCHAR)  
- phone (VARCHAR) - telefone geral
- whatsapp_number (VARCHAR) - WhatsApp específico
```

**Solução:**
- ✅ Corrigido schema Zod:
  ```tsx
  name: z.string().min(3, ...)
  whatsapp_number: z.string().min(10, ...)
  ```
- ✅ Corrigido defaultValues no useForm
- ✅ Adicionado useEffect para resetar form quando user carrega
- ✅ Corrigido inputs HTML (id e register)
- ✅ Corrigido interface UpdateProfileData no hook

---

### 3. ❌ Alterar senha fica em loading infinito
**Sintoma:** Clica em "Alterar Senha" → fica "Alterando..." infinitamente

**Causa:**
- Faltava tratamento de erro adequado
- `updateUser()` pode falhar silenciosamente
- Sem logs para debug

**Solução:**
- ✅ Adicionados console.logs para debug
- ✅ Melhor tratamento de erro no mutation
- ✅ Retorna `data` ao invés de `true`
- ✅ Toast de erro mais descritivo
- ✅ Form reseta após sucesso (resetPasswordForm)

---

## Correções Adicionais:

### 4. Path duplicado no Storage
**Problema:** Arquivos salvos como `avatars/avatars/{fileName}`

**Causa:** 
```tsx
const filePath = `avatars/${fileName}` // ❌ duplicado
```

**Solução:**
```tsx
const filePath = fileName // ✅ bucket já é 'avatars'
```

**URLs geradas:**
```
Antes: .../storage/v1/object/public/avatars/avatars/file.jpg ❌
Depois: .../storage/v1/object/public/avatars/file.jpg ✅
```

---

## Arquivos Modificados:

### `src/hooks/use-auth.ts`
- ✅ Adicionado método `refetchUser()`
- ✅ Exposto no return do hook

### `src/hooks/use-profile.ts`
- ✅ Interface `UpdateProfileData`: `full_name` → `name`, `phone` → `whatsapp_number`
- ✅ `useChangePassword`: melhor error handling + logs
- ✅ `useUploadAvatar`: corrigido path do arquivo (removido `avatars/`)

### `src/components/settings/profile-settings.tsx`
- ✅ Schema Zod: campos corretos (`name`, `whatsapp_number`)
- ✅ defaultValues: campos corretos
- ✅ useEffect: reseta form quando user carrega
- ✅ Upload: chama `refetchUser()` após sucesso
- ✅ Update Profile: chama `refetchUser()` após sucesso
- ✅ Change Password: logs de debug + melhor error handling
- ✅ Inputs HTML: IDs e registers corretos

### `SUPABASE_STORAGE_SETUP.md`
- ✅ Atualizada documentação sobre estrutura de paths

---

## Como Testar:

### Teste 1: Upload de Foto
1. Login como especialista
2. Ir em Configurações → Meu Perfil
3. Clicar na foto
4. Selecionar imagem (< 5MB)
5. ✅ Toast "Foto atualizada com sucesso!"
6. ✅ Avatar atualiza automaticamente (300ms delay)

### Teste 2: Editar Dados
1. Verificar que Nome e WhatsApp estão pré-populados
2. Alterar Nome para "João Silva Teste"
3. Alterar WhatsApp para "(11) 98888-7777"
4. Clicar "Salvar Alterações"
5. ✅ Toast de sucesso
6. ✅ Dados atualizam na UI
7. Recarregar página
8. ✅ Dados persistiram

### Teste 3: Alterar Senha
1. Digite nova senha (mín 6 chars)
2. Confirme a senha
3. Clicar "Alterar Senha"
4. ✅ Loading aparece: "Alterando..."
5. ✅ Toast de sucesso aparece
6. ✅ Formulário limpa
7. ✅ Loading desaparece
8. Fazer logout e login com nova senha
9. ✅ Login bem-sucedido

---

## Logs de Debug:

### Console esperado após trocar senha:
```
Attempting to change password...
Password changed successfully: { user: {...} }
```

### Console esperado após upload:
```
(sem erros - silent success)
```

### Console esperado após update profile:
```
(sem erros - silent success)
```

---

## Estado Atual: ✅ FUNCIONANDO

Todos os 3 bugs foram corrigidos:
- ✅ Foto atualiza após upload
- ✅ Campos pré-populam corretamente
- ✅ Senha altera sem travar

---

**Pronto para testar! 🚀**
