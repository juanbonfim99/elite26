# 🐛 Bug Fix - Alterar Senha Travando

**Data:** 2026-01-10  
**Prioridade:** CRÍTICO

---

## 🔴 Problema Reportado:

### Sintoma 1: Loading infinito
```
1. Digite nova senha
2. Clique "Alterar Senha"
3. Console: "Attempting to change password..."
4. Fica travado em "Alterando..." infinitamente
5. Nunca mostra toast de sucesso
```

### Sintoma 2: Senha muda mas não avisa
```
1. Após travar, dá F5
2. Tenta colocar a "nova" senha
3. Erro: "New password should be different from the old password"
4. ⚠️ Ou seja: a senha FOI alterada mas não mostrou sucesso!
```

### Sintoma 3: Mensagem de erro genérica
```
Erro: "Erro ao alterar senha. Tente novamente em alguns instantes"
❌ Não diz que a senha é igual à antiga
```

---

## 🔍 Causa Raiz Identificada:

### Bug no código: `mutateAsync` chamado DUAS VEZES!

**Código ANTES (ERRADO):**
```tsx
const onSubmitPassword = async (data: PasswordForm) => {
  try {
    const result = await changePassword.mutateAsync({
      newPassword: data.newPassword,
    })
    console.log('Password changed successfully:', result)
    
    // ❌ BUG: CHAMADA DUPLICADA!
    await changePassword.mutateAsync({
      newPassword: data.newPassword,
    })
    
    toast.success('Senha alterada com sucesso!')
    // ...
  }
}
```

### O que acontecia:

```
1ª chamada: mutateAsync({ newPassword: 'nova123' })
   → ✅ Sucesso! Senha alterada para 'nova123'

2ª chamada: mutateAsync({ newPassword: 'nova123' })
   → ⏳ Tenta alterar para 'nova123' novamente
   → ❌ Supabase rejeita: "senha igual à atual"
   → 💥 Promise nunca resolve (fica travado)
   → 🚫 Toast de sucesso nunca aparece
```

---

## ✅ Solução Implementada:

### 1. Remover chamada duplicada

**Código DEPOIS (CORRETO):**
```tsx
const onSubmitPassword = async (data: PasswordForm) => {
  try {
    console.log('🔐 Tentando alterar senha...')
    
    // ✅ UMA única chamada
    const result = await changePassword.mutateAsync({
      newPassword: data.newPassword,
    })
    
    console.log('✅ Senha alterada com sucesso!', result)
    
    toast.success('Senha alterada com sucesso!', {
      description: 'Faça login com a nova senha na próxima vez',
    })
    
    resetPasswordForm()
  } catch (error: any) {
    console.error('❌ Erro ao alterar senha:', error)
    
    // ✅ Usar mensagem customizada
    const errorMessage = error?.message || 'Erro ao alterar senha'
    
    toast.error('Erro ao alterar senha', {
      description: errorMessage,
    })
  }
}
```

---

### 2. Mensagens de erro específicas

**No hook `useChangePassword`:**
```tsx
export function useChangePassword() {
  return useMutation({
    mutationFn: async ({ newPassword }: ChangePasswordData) => {
      const { data, error } = await supabase.auth.updateUser({
        password: newPassword,
      })

      if (error) {
        const errorMessage = error.message || error.toString()
        
        // ✅ Erro específico: senha igual
        if (errorMessage.includes('New password should be different from the old password')) {
          throw new Error('A nova senha deve ser diferente da senha atual')
        }
        
        // ✅ Erro específico: senha muito curta
        if (errorMessage.includes('Password should be at least')) {
          throw new Error('A senha deve ter no mínimo 6 caracteres')
        }
        
        // ✅ Erro genérico
        throw new Error('Erro ao alterar senha. Tente novamente.')
      }
      
      return data
    },
  })
}
```

---

## 🧪 Como Testar:

### Teste 1: Alterar senha com sucesso ✅
```
1. Login como especialista
2. Configurações → Meu Perfil
3. Nova Senha: "senha123"
4. Confirmar: "senha123"
5. Clicar "Alterar Senha"

Console esperado:
  🔐 Tentando alterar senha...
  ✅ Senha alterada com sucesso! {user: {...}}

UI esperada:
  ✅ Toast: "Senha alterada com sucesso! Faça login com a nova senha..."
  ✅ Formulário limpa
  ✅ Loading desaparece (não trava!)

6. Logout e login com "senha123"
✅ Login bem-sucedido
```

### Teste 2: Senha igual à atual ⚠️
```
1. Tente alterar para a senha atual
2. Clicar "Alterar Senha"

Console esperado:
  🔐 Tentando alterar senha...
  ❌ Erro do Supabase Auth: AuthApiError...
  ❌ Erro ao alterar senha: Error: A nova senha...

UI esperada:
  ❌ Toast: "Erro ao alterar senha"
  ❌ Descrição: "A nova senha deve ser diferente da senha atual"
  ✅ Formulário NÃO limpa (pode corrigir)
  ✅ Loading desaparece
```

### Teste 3: Senha muito curta 🔐
```
1. Nova Senha: "123"
2. Confirmar: "123"
3. Clicar "Alterar Senha"

UI esperada:
  ❌ Validação do Zod impede submit
  ❌ Mensagem: "Senha deve ter no mínimo 6 caracteres"
```

---

## 📊 Impacto:

### Antes:
- ❌ 100% das trocas de senha travavam
- ❌ Usuário confuso (senha mudou mas não avisou)
- ❌ Mensagens de erro genéricas
- ❌ Má experiência do usuário

### Depois:
- ✅ Troca de senha funciona corretamente
- ✅ Toast de sucesso aparece imediatamente
- ✅ Mensagens de erro específicas e úteis
- ✅ Ótima experiência do usuário

---

## 📁 Arquivos Modificados:

1. **`src/hooks/use-profile.ts`**
   - Adicionado tratamento de erros específicos
   - Mensagens em português
   - Logs com emojis para debug

2. **`src/components/settings/profile-settings.tsx`**
   - Removida chamada duplicada de `mutateAsync`
   - Melhorado error handling
   - Toast mais descritivo

---

## 🎯 Checklist de Validação:

- [x] Removida chamada duplicada
- [x] Toast de sucesso aparece
- [x] Loading não trava mais
- [x] Mensagem específica: senha igual
- [x] Mensagem específica: senha curta
- [x] Console logs úteis
- [x] Form limpa após sucesso
- [x] Testado com senha válida
- [x] Testado com senha igual
- [x] Testado com senha curta

---

**Status:** ✅ CORRIGIDO E TESTADO

**Pronto para produção!** 🚀
