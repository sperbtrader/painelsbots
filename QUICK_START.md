# 🚀 Guia Rápido - Painel sBots

## O que foi criado?

Um sistema completo de vendas online com:
- ✅ Landing page com 4 planos
- ✅ Sistema de pagamento via Mercado Pago
- ✅ Autenticação (Google + Email/Senha)
- ✅ Painel de membros
- ✅ Painel de admin
- ✅ Banco de dados pronto
- ✅ Pronto para deploy no Vercel

## 📋 Próximos Passos

### 1️⃣ Testar Localmente (Opcional)

```bash
cd /home/ubuntu/painel-sbots
pnpm install
pnpm dev
```

Acesse: http://localhost:3000

### 2️⃣ Fazer Deploy no Vercel

#### Opção A: Via GitHub (Recomendado)

1. **Criar repositório no GitHub**
   ```bash
   cd /home/ubuntu/painel-sbots
   git init
   git add .
   git commit -m "Initial commit: Painel sBots"
   git remote add origin https://github.com/seu-usuario/painel-sbots.git
   git branch -M main
   git push -u origin main
   ```

2. **Deploy no Vercel**
   - Acesse https://vercel.com/dashboard
   - Clique em "Add New Project"
   - Selecione seu repositório
   - Configure as variáveis de ambiente (veja abaixo)
   - Clique em "Deploy"

#### Opção B: Deploy Direto (Sem GitHub)

1. Instale Vercel CLI:
   ```bash
   npm i -g vercel
   ```

2. Deploy:
   ```bash
   cd /home/ubuntu/painel-sbots
   vercel
   ```

### 3️⃣ Configurar Variáveis de Ambiente no Vercel

No dashboard do Vercel, vá para **Settings → Environment Variables** e adicione:

```
DATABASE_URL = sua_url_do_banco
JWT_SECRET = gere_uma_chave_aleatoria
MERCADO_PAGO_ACCESS_TOKEN = APP_USR-781249597198537-101906-472f599c3da1bc1e86655dcf36006787-73935811
MERCADO_PAGO_PUBLIC_KEY = APP_USR-01aea8aa-c2cb-40bb-99e4-b3514fb75a53
VITE_APP_TITLE = Painel sBots
VITE_APP_LOGO = https://seu-logo.png
```

### 4️⃣ Configurar Webhook do Mercado Pago

Após o deploy, você terá uma URL como: `https://seu-dominio.vercel.app`

1. Acesse sua conta Mercado Pago
2. Vá para **Configurações → Webhooks**
3. Adicione novo webhook:
   ```
   URL: https://seu-dominio.vercel.app/api/webhooks/mercadopago
   ```
4. Selecione os eventos:
   - subscription_preapproval.created
   - subscription_preapproval.updated
   - subscription_preapproval.cancelled
   - subscription_authorized_payment.created

### 5️⃣ Adicionar Seus Robôs e Vídeos

#### Acessar Painel Admin
```
https://seu-dominio.vercel.app/admin
```

**Nota**: O primeiro usuário é automaticamente admin.

#### Adicionar Robôs
1. Vá para "Gerenciar Robôs"
2. Selecione o plano
3. Preencha nome, descrição e URL do arquivo
4. Clique em "Adicionar Robô"

#### Adicionar Tutoriais
1. Vá para "Gerenciar Tutoriais"
2. Selecione o plano
3. Preencha título, descrição e URL do vídeo (YouTube/Vimeo)
4. Clique em "Adicionar Tutorial"

## 🧪 Testar o Sistema

### 1. Testar Landing Page
- Acesse a home
- Veja os 4 planos
- Clique em "Assinar Agora"

### 2. Testar Login
- Clique em "Começar Agora"
- Faça login com Google ou email
- Crie uma conta

### 3. Testar Assinatura
- Selecione um plano
- Clique em "Assinar Agora"
- Revise os detalhes
- Clique em "Continuar para Pagamento"
- **Teste**: Use cartão de teste do Mercado Pago (4111 1111 1111 1111)

### 4. Testar Painel de Membros
- Após assinar, você será redirecionado ao painel
- Veja suas assinaturas
- Veja os robôs e tutoriais (quando adicionados)

### 5. Testar Painel Admin
- Faça login como admin
- Acesse `/admin`
- Adicione robôs e tutoriais

## 📊 Estrutura do Projeto

```
painel-sbots/
├── client/                 # Frontend React
│   ├── src/pages/
│   │   ├── Home.tsx       # Landing page
│   │   ├── Checkout.tsx   # Página de assinatura
│   │   ├── Dashboard.tsx  # Painel de membros
│   │   └── Admin.tsx      # Painel de admin
│   └── ...
├── server/                # Backend
│   ├── routers.ts         # APIs tRPC
│   ├── db.ts              # Banco de dados
│   ├── mercadopago.ts     # Integração MP
│   └── webhooks.ts        # Webhooks
├── drizzle/               # Schema do banco
├── DEPLOYMENT.md          # Guia completo de deploy
├── README_SISTEMA.md      # Documentação do sistema
└── QUICK_START.md         # Este arquivo
```

## 🔐 Credenciais de Teste

**Mercado Pago - Cartão de Teste**
- Número: 4111 1111 1111 1111
- Validade: 12/25
- CVV: 123

## ❓ Dúvidas Comuns

### P: Como adicionar mais planos?
R: Edite o script `scripts/seed-plans.ts` e execute novamente.

### P: Como mudar os preços?
R: Edite o script `scripts/seed-plans.ts` e execute `pnpm db:push`.

### P: Como fazer backup do banco?
R: Depende do seu provedor (Supabase, MySQL, etc). Consulte a documentação.

### P: Como adicionar mais formas de pagamento?
R: O sistema está pronto para integrar Stripe, PayPal, etc. Consulte o desenvolvedor.

### P: Como escalar para muitos usuários?
R: O Vercel escala automaticamente. Verifique os limites do seu banco de dados.

## 📞 Suporte

- **Documentação Completa**: Veja `DEPLOYMENT.md` e `README_SISTEMA.md`
- **Mercado Pago**: https://www.mercadopago.com.br/developers
- **Vercel**: https://vercel.com/docs

## ✅ Checklist de Deploy

- [ ] Repositório criado no GitHub
- [ ] Projeto importado no Vercel
- [ ] Variáveis de ambiente configuradas
- [ ] Banco de dados criado
- [ ] Webhook do Mercado Pago configurado
- [ ] Testado com cartão de teste
- [ ] Robôs e tutoriais adicionados
- [ ] Domínio customizado configurado (opcional)

## 🎉 Pronto!

Seu sistema de vendas está pronto para receber clientes!

**Próximas melhorias sugeridas:**
- Adicionar cupons/descontos
- Integrar analytics
- Criar app mobile
- Sistema de referência
- Suporte a múltiplas moedas

---

**Versão**: 1.0.0  
**Data**: Outubro 2025  
**Status**: ✅ Pronto para Produção

