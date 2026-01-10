# ⚡ Teste Rápido - Sistema de Avaliação

## 🎯 **TESTE EM 3 MINUTOS**

### **1. Hard Refresh** 🔄
```
Cmd + Shift + R (Mac)
Ctrl + Shift + R (Windows)
```

### **2. Ver Calls com Números** #️⃣
```
Login: cliente@meetelite.com
Ir para: "Minhas Calls"

Verificar:
✅ Cada call mostra "Call #1", "Call #2", etc.
✅ Nome do produto aparece (ex: "Elite")
✅ Link do Google Meet (se call agendada)
```

### **3. Avaliar Call Concluída** ⭐
```
Ver call com status "Concluída"
→ Menu (⋮) → "Avaliar Call"

Modal abre:
1. Clicar nas estrelas (1-5)
   ✅ Hover funciona
   ✅ Emoji muda:
      1⭐ = 😞 Ruim
      2⭐ = 😐 Regular
      3⭐ = 🙂 Bom
      4⭐ = 😊 Muito bom
      5⭐ = 🤩 Excelente

2. Digitar comentário (mín 10 chars)
   "Excelente consultoria! Aprendi muito sobre contratos."

3. Clicar "Enviar Avaliação"

Resultado:
✅ Toast: "Avaliação enviada com sucesso! 🎉"
✅ Modal fecha
✅ Card atualiza
✅ Botão "Avaliar Call" desaparece
✅ Avaliação aparece no card: ⭐⭐⭐⭐⭐ "Excelente..."
```

---

## 📊 **VERIFICAR NO BANCO**

```sql
-- Ver avaliação salva
SELECT 
  id,
  scheduled_at,
  status,
  evaluation
FROM calls
WHERE evaluation IS NOT NULL;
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

---

## ✅ **VALIDAÇÕES**

### **Erro: Menos de 10 caracteres**
```
Digitar: "Ótimo"
✅ Mensagem: "Escreva pelo menos 10 caracteres"
✅ Botão desabilitado
```

### **Erro: Sem estrelas**
```
Não clicar em nenhuma estrela
Tentar enviar
✅ Mensagem: "Selecione uma avaliação"
✅ Botão desabilitado
```

### **Erro: Avaliar call já avaliada**
```
Tentar avaliar call que já tem avaliação
✅ Botão "Avaliar Call" não aparece no menu
```

---

## 🎨 **DESIGN**

### **Estrelas:**
- Tamanho: Grande (10x10)
- Hover: Escala 125%
- Preenchidas: Amarelo (#FCD34D)
- Vazias: Cinza (#D1D5DB)
- Transição suave

### **Card do Produto:**
- Ícone: 📦 Package
- Cor: Primary
- Badge: "Call #1" (fundo primary/10)
- Border-bottom: Separador visual

### **Link do Google Meet:**
- Fundo: Azul claro
- Logo: Oficial do Google Meet
- Hover: Escala ícone de vídeo
- Target: Nova aba

---

## 🚀 **STATUS**

```
✅ Número da Call: Funcionando
✅ Nome do Produto: Funcionando
✅ Link do Google Meet: Funcionando
✅ Sistema de Avaliação: Funcionando
✅ Build: 0 erros
✅ Pronto! 🎉
```

**Tempo estimado:** 3 minutos  
**Dificuldade:** Fácil  
**Pré-requisitos:** Call completed no banco
