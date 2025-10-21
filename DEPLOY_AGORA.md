# 🚀 DEPLOY AGORA - Guia Rápido (5 minutos)

## Seu Domínio Final
```
https://painel-sbots.vercel.app
```

## ⚡ 3 Passos Simples

### PASSO 1: Criar Repositório GitHub (2 min)

1. Acesse https://github.com/new
2. Nome do repositório: `painel-sbots`
3. Clique em **"Create repository"**
4. Copie a URL (ex: `https://github.com/seu-usuario/painel-sbots.git`)

Agora execute no terminal:
```bash
cd /home/ubuntu/painel-sbots
git remote set-url origin https://github.com/seu-usuario/painel-sbots.git
git push -u origin main
```

### PASSO 2: Importar no Vercel (1 min)

1. Acesse https://vercel.com/dashboard
2. Clique em **"Add New"** → **"Project"**
3. Clique em **"Import Git Repository"**
4. Procure por `painel-sbots` e clique em **"Import"**

### PASSO 3: Configurar Variáveis (2 min)

No Vercel, vá para **Settings** → **Environment Variables** e adicione:

```
DATABASE_URL = (sua URL do Supabase)
JWT_SECRET = (gere com: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
MERCADO_PAGO_ACCESS_TOKEN = APP_USR-781249597198537-101906-472f599c3da1bc1e86655dcf36006787-73935811
MERCADO_PAGO_PUBLIC_KEY = APP_USR-01aea8aa-c2cb-40bb-99e4-b3514fb75a53
VITE_APP_TITLE = Painel sBots
```

Clique em **"Save"** e aguarde o deploy automático.

## ✅ Pronto!

Seu site está em: **https://painel-sbots.vercel.app**

## 🔗 Próximo: Configurar Webhook

Após confirmar que o site está funcionando:

1. Acesse Mercado Pago → Configurações → Webhooks
2. Clique em "Adicionar novo webhook"
3. URL: `https://painel-sbots.vercel.app/api/webhooks/mercadopago`
4. Selecione eventos de assinatura
5. Salve

## 🧪 Testar

1. Acesse https://painel-sbots.vercel.app
2. Clique em "Começar Agora"
3. Faça login
4. Clique em "Assinar Agora"
5. Use cartão: 4111 1111 1111 1111

## 📚 Documentação Completa

- **VERCEL_SETUP.md** - Guia detalhado de deploy
- **MERCADO_PAGO_GUIDE.md** - Como funciona a integração
- **QUICK_START.md** - Guia rápido geral
- **README_SISTEMA.md** - Documentação do sistema

---

**Dúvidas?** Veja VERCEL_SETUP.md para troubleshooting

