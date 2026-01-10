# ⚡ Teste Rápido - Correções

## 🎯 **TESTE EM 5 MINUTOS**

### **1. Hard Refresh** 🔄
```
Cmd + Shift + R (Mac)
Ctrl + Shift + R (Windows)
```

---

### **2. Testar Agendamento Simplificado** 📅

#### **Cenário 1: Primeira Call**
```
Login: cliente@meetelite.com
→ "Agendar Call"

Console (logs):
✅ Produto: Elite
✅ Dias entre calls: 30
✅ Primeira call - disponível a partir de HOJE

Resultado:
✅ Datas disponíveis A PARTIR DE HOJE
✅ Não precisa esperar 21 dias!
```

#### **Cenário 2: Segunda Call (Elite)**
```
Última call completada: 31/01/2026

Console (logs):
✅ Última call em: 2026-01-31
✅ Próxima call permitida a partir de: 2026-03-02 (30 dias depois)

Resultado:
✅ Datas disponíveis a partir de 02/03
✅ Simples: última + 30 dias
```

---

### **3. Testar Avaliação Corrigida** ⭐

#### **Passo 1: Avaliar Call**
```
Dashboard → "Calls Anteriores"
→ Call concluída (status verde)
→ Menu (⋮) → "Avaliar Call"

Modal:
1. Clicar 5 estrelas
2. Digitar: "Excelente consultoria! Aprendi muito sobre contratos."
3. "Enviar Avaliação"

Console (logs):
⭐ [1/5] Iniciando avaliação...
⭐ [2/5] Call encontrada: {evaluation: null}
⭐ [3/5] Dados da avaliação: {rating: 5, comment: "..."}
⭐ [4/5] Executando UPDATE...
⭐ [5/5] Resultado: {data: {...}, error: null}
🎉 Sucesso!

Resultado:
✅ Toast: "Avaliação enviada com sucesso! 🎉"
✅ Card atualiza COM estrelas + comentário
✅ Botão "Avaliar Call" DESAPARECE
```

#### **Passo 2: Verificar no Banco**
```sql
SELECT 
  id,
  scheduled_at,
  status,
  evaluation
FROM calls
WHERE evaluation IS NOT NULL
ORDER BY scheduled_at DESC
LIMIT 1;
```

**Resultado esperado:**
```json
{
  "evaluation": {
    "rating": 5,
    "comment": "Excelente consultoria! Aprendi muito sobre contratos.",
    "evaluated_at": "2026-01-10T..."
  }
}
```

#### **Passo 3: Tentar Reavaliar (Bloqueado)**
```
Ver mesma call → Menu (⋮)

Resultado:
✅ Botão "Avaliar Call" NÃO aparece
✅ Avaliação continua visível
✅ Não pode avaliar 2x
```

---

## 🔍 **VERIFICAÇÕES RÁPIDAS**

### **✅ Agendamento:**
- [ ] Primeira call: disponível HOJE (não espera 21 dias)
- [ ] Segunda call: última + 30 dias (Elite)
- [ ] Logs mostram cálculo simplificado

### **✅ Avaliação:**
- [ ] Toast de sucesso aparece
- [ ] Estrelas aparecem no card
- [ ] Comentário visível (truncado)
- [ ] Salvou no banco (verificar SQL)
- [ ] Botão "Avaliar" desaparece
- [ ] Não pode reavaliar

---

## 🐛 **SE ALGO DER ERRADO**

### **Avaliação não salva:**
```
1. Abrir Console (F12)
2. Procurar logs:
   ⭐ [1/5] até ⭐ [5/5]
3. Ver se tem erro:
   ❌ Erro: ...
4. Copiar erro e me enviar
```

### **Agendamento confuso:**
```
1. Ver logs da Edge Function:
   Supabase → Edge Functions → availability-dates → Logs

2. Procurar:
   ✅ Dias entre calls: X
   ✅ Primeira call / Última call...

3. Copiar logs e me enviar
```

---

## 📊 **RESUMO**

```
✅ AGENDAMENTO SIMPLIFICADO:
   - Primeira call: HOJE
   - Segunda call: última + X dias
   - SEM confusão de "janela de antecedência"

✅ AVALIAÇÃO CORRIGIDA:
   - Salva no banco
   - Logs detalhados (5 passos)
   - Bloqueio de reavaliação
   - UI atualiza corretamente
```

---

**Tempo estimado:** 5 minutos  
**Dificuldade:** Baixa  
**Tudo funcionando:** 🎉
