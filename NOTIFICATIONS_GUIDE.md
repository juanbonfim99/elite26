# 🔔 Guia de Notificações e Modais - Meet Elite

## Sistema de Feedback Implementado

### 📦 Componentes Disponíveis

#### 1. **Toast Notifications** (Sonner)
Sistema de notificações não-intrusivas no canto superior direito.

#### 2. **Confirm Modal** (Alert Dialog)
Modais de confirmação para ações importantes.

---

## 🎯 Quando Usar Cada Um

### **Toasts** - Feedback Rápido
✅ **Use para:**
- Confirmação de ações (salvou, deletou, atualizou)
- Erros de API
- Validações
- Informações rápidas

❌ **NÃO use para:**
- Confirmações de ações destrutivas (use Modal)
- Textos longos
- Decisões importantes

### **Modals** - Confirmações Importantes
✅ **Use para:**
- Deletar/remover dados
- Cancelar ações irreversíveis
- Confirmar mudanças críticas
- Avisos importantes

❌ **NÃO use para:**
- Feedback simples (use Toast)
- Informações que não precisam de ação

---

## 📝 Exemplos de Uso

### **Toasts**

```tsx
import { toast } from 'sonner'

// ✅ Sucesso
toast.success('Horário adicionado!', {
  description: '09:00 - 12:00'
})

// ❌ Erro
toast.error('Erro ao adicionar horário', {
  description: 'Tente novamente em alguns instantes'
})

// ℹ️ Informação
toast.info('Sincronizando com Google Calendar')

// ⚠️ Aviso
toast.warning('Atenção', {
  description: 'Você tem apenas 1 call restante'
})

// 📝 Simples
toast('Call reagendada')
```

---

### **Confirm Modal**

```tsx
import { ConfirmModal } from '@/components/shared/confirm-modal'
import { useState } from 'react'

function MyComponent() {
  const [modalOpen, setModalOpen] = useState(false)
  
  const handleDelete = () => {
    // Executar ação destrutiva
    deleteItem()
  }

  return (
    <>
      <Button onClick={() => setModalOpen(true)}>
        Deletar
      </Button>

      <ConfirmModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onConfirm={handleDelete}
        variant="destructive"
        title="Remover horário?"
        description="Esta ação não pode ser desfeita. O horário será removido permanentemente."
        confirmText="Remover"
        cancelText="Cancelar"
      />
    </>
  )
}
```

---

## 🎨 Variants de Modais

### **1. Destructive (Vermelho)**
Para ações perigosas/irreversíveis.

```tsx
<ConfirmModal
  variant="destructive"
  title="Deletar conta?"
  description="Todos os seus dados serão perdidos permanentemente."
  confirmText="Deletar"
/>
```

### **2. Warning (Laranja)**
Para avisos que precisam de atenção.

```tsx
<ConfirmModal
  variant="warning"
  title="Atenção!"
  description="Esta ação pode afetar suas calls agendadas."
  confirmText="Continuar"
/>
```

### **3. Info (Azul)**
Para informações importantes.

```tsx
<ConfirmModal
  variant="info"
  title="Informação"
  description="Você tem 5 calls agendadas para esta semana."
  confirmText="Ok, entendi"
/>
```

### **4. Success (Verde)**
Para confirmações positivas.

```tsx
<ConfirmModal
  variant="success"
  title="Sincronização completa!"
  description="Seu calendário está atualizado com todas as calls."
  confirmText="Ótimo!"
/>
```

---

## 🔄 Fluxo Completo - Exemplo Real

```tsx
import { useState } from 'react'
import { toast } from 'sonner'
import { ConfirmModal } from '@/components/shared/confirm-modal'

function AvailabilityDay() {
  const [modalOpen, setModalOpen] = useState(false)
  const [blockToDelete, setBlockToDelete] = useState(null)

  const handleDeleteClick = (block) => {
    setBlockToDelete(block)
    setModalOpen(true)
  }

  const handleConfirmDelete = async () => {
    try {
      await deleteBlock(blockToDelete)
      toast.success('Horário removido com sucesso')
    } catch (error) {
      toast.error('Erro ao remover horário', {
        description: 'Tente novamente em alguns instantes'
      })
    }
  }

  return (
    <>
      <Button onClick={() => handleDeleteClick(block)}>
        Deletar
      </Button>

      <ConfirmModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onConfirm={handleConfirmDelete}
        variant="destructive"
        title="Remover horário?"
        description="Esta ação não pode ser desfeita."
        confirmText="Remover"
        cancelText="Cancelar"
      />
    </>
  )
}
```

---

## ✅ Boas Práticas

### **DO ✅**

1. **Sempre** dê feedback visual para ações do usuário
2. **Sempre** use modal para ações destrutivas
3. **Sempre** inclua descrição nos toasts de erro
4. **Sempre** seja específico nas mensagens

```tsx
// ✅ BOM - Específico e útil
toast.success('Horário adicionado!', {
  description: '09:00 - 12:00'
})

// ✅ BOM - Dá contexto do erro
toast.error('Erro ao adicionar horário', {
  description: 'Tente novamente em alguns instantes'
})
```

### **DON'T ❌**

1. **Nunca** delete sem confirmação
2. **Nunca** use alert() ou confirm() nativos
3. **Nunca** deixe ações sem feedback
4. **Nunca** seja vago nas mensagens

```tsx
// ❌ RUIM - Usa confirm nativo
if (confirm('Deletar?')) { delete() }

// ❌ RUIM - Sem feedback
deleteItem() // Usuário não sabe se funcionou

// ❌ RUIM - Mensagem vaga
toast.error('Erro')
```

---

## 🎯 Casos de Uso Comuns

### Deletar Item
```tsx
Modal: variant="destructive"
Success: toast.success('Item removido')
Error: toast.error('Erro ao remover item')
```

### Salvar Alterações
```tsx
Success: toast.success('Alterações salvas')
Error: toast.error('Erro ao salvar alterações')
```

### Adicionar Item
```tsx
Success: toast.success('Item adicionado!')
Error: toast.error('Erro ao adicionar item')
```

### Sincronização
```tsx
Info: toast.info('Sincronizando...')
Success: toast.success('Sincronização completa')
Error: toast.error('Erro na sincronização')
```

---

## 📍 Localização dos Componentes

```
src/
├── components/
│   ├── ui/
│   │   ├── alert-dialog.tsx      # Primitivo do Radix
│   │   └── sonner.tsx            # Configuração do Sonner
│   └── shared/
│       └── confirm-modal.tsx     # Modal de confirmação (USE ESTE!)
└── App.tsx                       # <Toaster /> configurado aqui
```

---

**Desenvolvido para Meet Elite © 2026**
