# ⚡ Guia Rápido de Teste - Meet Elite

## 🎯 **TESTE RÁPIDO (5 minutos)**

### **1. Hard Refresh** 🔄
```
Cmd + Shift + R (Mac)
Ctrl + Shift + R (Windows)
```

### **2. Testar Dashboard** 📊
```
Login: cliente@meetelite.com
Ir para: Dashboard

Verificar:
✅ Card subscription mostra: "1 de 2 calls" (não mais "0 de 2")
✅ Barra de progresso: 50% preenchida
✅ Botão "Agendar Call" habilitado
```

### **3. Testar Cancelar Call** ❌
```
Ir para: "Minhas Calls"
Call agendada → Menu (⋮) → "Cancelar"
Digitar motivo: "Teste de cancelamento"
Confirmar

Verificar:
✅ Toast: "Call cancelada com sucesso"
✅ Call desaparece da lista
✅ Dashboard: "2 de 2 calls" (incrementou)
✅ Google Calendar: evento removido
```

### **4. Testar Agendar Nova Call** 📅
```
Dashboard → Card → "Agendar Call"
Wizard: Participante → Data → Horário → Confirmar

Verificar:
✅ Toast: "Call agendada com sucesso!"
✅ Dashboard: "1 de 2 calls" (decrementou)
✅ Google Calendar: evento criado
✅ Meet link: funciona
```

### **5. Testar Reagendar Call** 🔄
```
"Minhas Calls" → Call → Menu → "Reagendar"
Step 1: Escolher nova data
Step 2: Escolher novo horário
Step 3: Confirmar

Verificar:
✅ Toast: "Call reagendada com sucesso!"
✅ Call mostra nova data/hora
✅ Google Calendar: evento antigo removido, novo criado
✅ Meet link: novo link gerado
```

---

## ✅ **TUDO FUNCIONOU?**

Se todos os ✅ passaram:
- Sistema está 100% funcional! 🎉
- Booking Flow: ✅
- Cancelar: ✅
- Reagendar: ✅
- Google Calendar: ✅
- Triggers: ✅

---

## ❌ **ALGO DEU ERRADO?**

### **Dashboard ainda mostra "0 de 2":**
```
F5 (hard refresh)
Verificar se navegador não está usando cache
```

### **Call não aparece no Google Calendar:**
```
Verificar: Especialista → Configurações → Google Calendar
Status: Deve estar "Conectado"
Calendar ID: Deve ser "primary"
```

### **Erro ao cancelar/reagendar:**
```
F12 → Console
Ver mensagem de erro
Compartilhar logs
```

---

## 📝 **QUERIES ÚTEIS**

### **Ver estado da subscription:**
```sql
SELECT 
  id,
  remaining_calls,
  total_calls,
  (total_calls - remaining_calls) as calls_utilizadas
FROM subscriptions
WHERE client_id = (SELECT id FROM users WHERE email = 'cliente@meetelite.com');
```

### **Ver calls agendadas:**
```sql
SELECT 
  id,
  scheduled_at,
  status,
  participant_name,
  google_event_id,
  meet_link
FROM calls
WHERE subscription_id IN (
  SELECT id FROM subscriptions 
  WHERE client_id = (SELECT id FROM users WHERE email = 'cliente@meetelite.com')
)
ORDER BY scheduled_at DESC;
```

### **Resetar para testar novamente:**
```sql
-- Deletar todas as calls
DELETE FROM calls 
WHERE subscription_id IN (
  SELECT id FROM subscriptions 
  WHERE client_id = (SELECT id FROM users WHERE email = 'cliente@meetelite.com')
);

-- Resetar remaining_calls
UPDATE subscriptions
SET remaining_calls = total_calls
WHERE client_id = (SELECT id FROM users WHERE email = 'cliente@meetelite.com');
```

---

**Tempo estimado:** 5-10 minutos  
**Dificuldade:** Fácil  
**Pré-requisitos:** Login como cliente + subscription ativa
