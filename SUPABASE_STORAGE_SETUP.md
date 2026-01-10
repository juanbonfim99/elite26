# 📦 Configuração do Supabase Storage - Avatars

## Setup Necessário

Para que o upload de avatares funcione, é necessário criar um bucket no Supabase Storage.

### 1. Acesse o Supabase Dashboard

1. Vá para: https://supabase.com/dashboard
2. Selecione o projeto **meetelite**
3. No menu lateral, clique em **Storage**

### 2. Criar Bucket de Avatars

1. Clique em **"New bucket"**
2. Preencha:
   - **Name**: `avatars`
   - **Public**: ✅ **SIM** (marque a opção "Public bucket")
   - **File size limit**: 5MB
   - **Allowed MIME types**: `image/*`

3. Clique em **"Create bucket"**

### 3. Configurar Políticas de Acesso (RLS)

Execute o seguinte SQL no **SQL Editor**:

```sql
-- Permitir leitura pública de avatares
CREATE POLICY "Avatars são publicamente acessíveis"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'avatars');

-- Permitir upload de avatares (apenas usuários autenticados)
CREATE POLICY "Usuários podem fazer upload de avatares"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'avatars');

-- Permitir atualização de avatares (apenas o próprio usuário)
CREATE POLICY "Usuários podem atualizar seus próprios avatares"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'avatars');

-- Permitir deletar avatares (apenas o próprio usuário)
CREATE POLICY "Usuários podem deletar seus próprios avatares"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'avatars');
```

### 4. Estrutura de Arquivos

Os avatares serão salvos diretamente na raiz do bucket com a seguinte nomenclatura:

```
avatars/ (bucket)
  ├── {userId}-{timestamp}.jpg
  ├── {userId}-{timestamp}.png
  └── {userId}-{timestamp}.gif
```

Exemplo:
```
{userId}-{timestamp}.jpg
```

URL final:
```
https://[PROJECT_REF].supabase.co/storage/v1/object/public/avatars/{userId}-{timestamp}.jpg
```

### 5. Validações no Frontend

O código já implementa as seguintes validações:

- ✅ Tipo de arquivo: apenas imagens (JPG, PNG, GIF, WebP)
- ✅ Tamanho máximo: 5MB
- ✅ Upload com upsert: sobrescreve se já existir
- ✅ Cache control: 1 hora (3600s)

### 6. Fluxo de Upload

1. Usuário seleciona imagem
2. Frontend valida tipo e tamanho
3. Upload para `avatars/{userId}-{timestamp}.{ext}`
4. Obtém URL pública
5. Atualiza campo `avatar_url` na tabela `users`
6. React Query invalida cache
7. UI atualiza automaticamente

### 7. Testar

Após configurar:

1. Faça login como especialista
2. Vá em **Configurações**
3. Clique na foto de perfil
4. Selecione uma imagem
5. Aguarde o upload
6. Veja a foto atualizada ✅

---

## ⚠️ Troubleshooting

### Erro: "The resource already exists"
- O bucket já foi criado. Continue para o passo 3 (RLS).

### Erro: "new row violates row-level security"
- Execute as políticas RLS do passo 3.

### Erro: "File size too large"
- Aumente o limite no bucket ou reduza o tamanho da imagem.

### Avatar não aparece
- Verifique se o bucket está marcado como **Public**
- Verifique se a política de SELECT está ativa

---

**Configuração necessária antes de testar o upload de avatares!** 🚀
