# ⚡ Teste Rápido - Regras Dinâmicas

## 🎯 **TESTE EM 2 MINUTOS**

### **1. Ver Regras no Banco** 📊
```sql
SELECT 
  name,
  days_between_calls,
  availability_window_days,
  days_between_calls + availability_window_days as total_wait
FROM products
ORDER BY name;
```

**Resultado esperado:**
```
Elite     | 30 | 21 | 51 dias
Labs      |  7 | 14 | 21 dias
Labs Pro  |  7 | 14 | 21 dias
Scale     | 15 | 21 | 36 dias
```

---

### **2. Testar Agendamento (Elite)** 🚀
```
Login: cliente@meetelite.com
→ "Agendar Call"
→ Ver datas disponíveis

✅ Primeira call: 21 dias a partir de hoje
✅ Logs mostram: "Regras: { daysBetweenCalls: 30, availabilityWindowDays: 21 }"
```

---

### **3. Alterar Regra (Sem Deploy!)** ⚡
```sql
-- Mudar Elite para 60 dias entre calls
UPDATE products
SET days_between_calls = 60
WHERE name = 'Elite';
```

**Testar novamente:**
```
→ "Agendar Call" (mesma tela)
✅ Logs mostram: "Regras: { daysBetweenCalls: 60, availabilityWindowDays: 21 }"
✅ Datas mudaram automaticamente!
```

---

### **4. Ver Logs da Edge Function** 🔍
```
Console do Supabase → Edge Functions → availability-dates

Logs:
✅ Produto: Elite
✅ Regras: { daysBetweenCalls: 30, availabilityWindowDays: 21 }
✅ Primeira call - disponível a partir de: 2026-01-31 (21 dias)
```

---

## 📊 **COMPARAÇÃO**

### **Antes (Hardcoded):**
```typescript
❌ if (product.name === 'Elite') { ... }
❌ Precisa deploy para alterar
❌ Não escalável
```

### **Agora (Banco):**
```sql
✅ days_between_calls = 30
✅ Altera direto no banco
✅ Funciona imediatamente
✅ Escalável para qualquer produto
```

---

## 🎉 **RESULTADO**

```
✅ Regras configuráveis no banco
✅ Sem hardcode no código
✅ Alterações sem deploy
✅ Logs mostram regras aplicadas
✅ Sistema dinâmico 100%
```

**Tempo:** 2 minutos  
**Complexidade:** Baixa  
**Impacto:** Alto! 🚀
