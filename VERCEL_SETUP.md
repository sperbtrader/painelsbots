# 🚀 Deploy no Vercel - Passo a Passo

## Seu Domínio
```
https://painel-sbots.vercel.app
```

## Pré-requisitos
- ✅ Conta Vercel (https://vercel.com)
- ✅ Conta GitHub (para repositório)
- ✅ Credenciais Mercado Pago
- ✅ Banco de dados Supabase

## Passo 1: Preparar o Repositório

### Opção A: Usar GitHub (Recomendado)

```bash
# 1. Criar repositório no GitHub
# Acesse https://github.com/new
# Nome: painel-sbots
# Descrição: Sistema de vendas com Mercado Pago

# 2. Adicionar repositório remoto
cd /home/ubuntu/painel-sbots
git remote add origin https://github.com/seu-usuario/painel-sbots.git
git branch -M main
git push -u origin main
```

### Opção B: Deploy Direto (Sem GitHub)

```bash
cd /home/ubuntu/painel-sbots
vercel --prod
```

## Passo 2: Conectar ao Vercel

### Via GitHub (Recomendado)

1. Acesse https://vercel.com/dashboard
2. Clique em **"Add New..."** → **"Project"**
3. Clique em **"Import Git Repository"**
4. Procure por **"painel-sbots"**
5. Clique em **"Import"**

### Via CLI

```bash
cd /home/ubuntu/painel-sbots
vercel --prod --name painel-sbots
```

## Passo 3: Configurar Variáveis de Ambiente

No dashboard do Vercel, vá para seu projeto → **Settings** → **Environment Variables**

Adicione as seguintes variáveis:

### 1. Banco de Dados (Supabase)

```
DATABASE_URL = postgresql://user:password@host:5432/database
```

**Como obter:**
- Acesse https://supabase.com
- Vá para seu projeto
- Clique em **"Settings"** → **"Database"**
- Copie a **"Connection string"** (URI)
- Substitua `[YOUR-PASSWORD]` pela sua senha

### 2. JWT Secret

```
JWT_SECRET = gere_uma_chave_aleatoria_aqui
```

**Como gerar:**
```bash
# No terminal
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copie o resultado e cole em `JWT_SECRET`

### 3. Mercado Pago

```
MERCADO_PAGO_ACCESS_TOKEN = APP_USR-781249597198537-101906-472f599c3da1bc1e86655dcf36006787-73935811
MERCADO_PAGO_PUBLIC_KEY = APP_USR-01aea8aa-c2cb-40bb-99e4-b3514fb75a53
```

**Já fornecido por você ✅**

### 4. App Configuration

```
VITE_APP_TITLE = Painel sBots
VITE_APP_LOGO = https://seu-logo.png (opcional)
VITE_APP_ID = seu_app_id
```

### 5. OAuth (Já Configurado)

```
VITE_OAUTH_PORTAL_URL = https://oauth.manus.im
OAUTH_SERVER_URL = https://api.manus.im
```

### 6. Manus APIs (Já Configurado)

```
BUILT_IN_FORGE_API_URL = https://api.manus.im
BUILT_IN_FORGE_API_KEY = (fornecido pelo sistema)
```

## Passo 4: Fazer Deploy

### Se usou GitHub:
1. Após importar o repositório, o Vercel fará deploy automaticamente
2. Aguarde a conclusão (geralmente 2-3 minutos)
3. Acesse https://painel-sbots.vercel.app

### Se usou CLI:
```bash
vercel --prod
```

## Passo 5: Configurar Webhook do Mercado Pago

Após o deploy estar ativo:

1. Acesse sua conta Mercado Pago
2. Vá para **Configurações** → **Webhooks**
3. Clique em **"Adicionar novo webhook"**
4. Configure:
   - **URL**: `https://painel-sbots.vercel.app/api/webhooks/mercadopago`
   - **Eventos**:
     - ✅ subscription_preapproval.created
     - ✅ subscription_preapproval.updated
     - ✅ subscription_preapproval.cancelled
     - ✅ subscription_authorized_payment.created
     - ✅ subscription_authorized_payment.updated

5. Clique em **"Salvar"**

## Passo 6: Testar o Sistema

### 1. Acessar a Landing Page
```
https://painel-sbots.vercel.app
```

Você deve ver:
- ✅ Logo e título do app
- ✅ 4 planos com preços
- ✅ Botões de assinatura

### 2. Testar Login
1. Clique em **"Começar Agora"**
2. Faça login com Google ou email
3. Você deve ser redirecionado para o painel

### 3. Testar Assinatura
1. Clique em **"Assinar Agora"** em um plano
2. Revise os detalhes
3. Clique em **"Continuar para Pagamento"**
4. Use cartão de teste do Mercado Pago:
   - **Número**: 4111 1111 1111 1111
   - **Validade**: 12/25
   - **CVV**: 123

### 4. Verificar Webhook
1. Faça uma assinatura de teste
2. Vá para Mercado Pago → Webhooks
3. Clique no webhook criado
4. Veja os logs das notificações enviadas

## Passo 7: Adicionar Robôs e Tutoriais

### Acessar Painel Admin
```
https://painel-sbots.vercel.app/admin
```

**Nota**: O primeiro usuário é automaticamente admin.

### Adicionar Robôs
1. Vá para **"Gerenciar Robôs"**
2. Selecione o plano
3. Preencha:
   - Nome do robô
   - Descrição
   - URL do arquivo (S3, Google Drive, etc)
4. Clique em **"Adicionar Robô"**

### Adicionar Tutoriais
1. Vá para **"Gerenciar Tutoriais"**
2. Selecione o plano
3. Preencha:
   - Título do tutorial
   - Descrição
   - URL do vídeo (YouTube, Vimeo, etc)
4. Clique em **"Adicionar Tutorial"**

## Troubleshooting

### Erro: "DATABASE_URL not set"
- Verifique se a variável está em **Settings** → **Environment Variables**
- Reinicie o deployment após adicionar

### Erro: "Cannot find module"
- Execute `pnpm install` localmente
- Faça commit e push para GitHub
- Vercel refará o build

### Webhook não funciona
- Verifique a URL do webhook no Mercado Pago
- Confirme que o domínio está correto
- Teste com Postman: `POST https://painel-sbots.vercel.app/api/webhooks/mercadopago`

### Login não funciona
- Verifique se `OAUTH_SERVER_URL` está correto
- Limpe cookies do navegador
- Tente em modo incógnito

## Monitoramento

### Logs do Vercel
1. Acesse seu projeto no Vercel
2. Vá para **"Deployments"**
3. Clique no deployment ativo
4. Vá para **"Logs"** para ver erros em tempo real

### Métricas
1. Vá para **"Analytics"**
2. Veja:
   - Requisições por segundo
   - Tempo de resposta
   - Taxa de erro

## Próximas Melhorias

- [ ] Domínio customizado (ex: painel.seudominio.com)
- [ ] SSL/HTTPS (automático no Vercel)
- [ ] Backup automático do banco
- [ ] Monitoramento com Sentry
- [ ] Analytics com Plausible

## Suporte

- **Vercel Docs**: https://vercel.com/docs
- **Supabase Docs**: https://supabase.com/docs
- **Mercado Pago Docs**: https://www.mercadopago.com.br/developers

---

**Status**: ✅ Pronto para Produção  
**Data**: Outubro 2025

