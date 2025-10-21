# Guia de Deploy - Painel sBots

## 🚀 Deploy no Vercel

### Pré-requisitos
- Conta no Vercel (https://vercel.com)
- Repositório Git (GitHub, GitLab ou Bitbucket)
- Variáveis de ambiente configuradas

### Passo 1: Preparar o Repositório

```bash
# Inicializar git (se ainda não estiver)
git init
git add .
git commit -m "Initial commit: Painel sBots"

# Fazer push para seu repositório
git push origin main
```

### Passo 2: Configurar no Vercel

1. Acesse https://vercel.com/dashboard
2. Clique em "Add New..." → "Project"
3. Selecione seu repositório
4. Configure as variáveis de ambiente:

```
DATABASE_URL=sua_url_do_banco_de_dados
JWT_SECRET=sua_chave_secreta_jwt
MERCADO_PAGO_ACCESS_TOKEN=seu_token_de_acesso_mp
MERCADO_PAGO_PUBLIC_KEY=sua_chave_publica_mp
VITE_APP_TITLE=Painel sBots
VITE_APP_LOGO=https://seu-dominio.com/logo.png
```

5. Clique em "Deploy"

### Passo 3: Configurar Webhook do Mercado Pago

Após o deploy, você precisará configurar o webhook no Mercado Pago:

1. Acesse sua conta do Mercado Pago
2. Vá para Configurações → Webhooks
3. Adicione um novo webhook com a URL:
   ```
   https://seu-dominio-vercel.com/api/webhooks/mercadopago
   ```
4. Selecione os eventos:
   - subscription_preapproval.created
   - subscription_preapproval.updated
   - subscription_preapproval.cancelled
   - subscription_authorized_payment.created
   - subscription_authorized_payment.updated

## 📋 Variáveis de Ambiente Necessárias

| Variável | Descrição | Exemplo |
|----------|-----------|---------|
| `DATABASE_URL` | URL de conexão do banco de dados | `mysql://user:pass@host/db` |
| `JWT_SECRET` | Chave secreta para assinar JWTs | `sua_chave_aleatoria_segura` |
| `MERCADO_PAGO_ACCESS_TOKEN` | Token de acesso do Mercado Pago | `APP_USR-...` |
| `MERCADO_PAGO_PUBLIC_KEY` | Chave pública do Mercado Pago | `APP_USR-...` |
| `VITE_APP_TITLE` | Título da aplicação | `Painel sBots` |
| `VITE_APP_LOGO` | URL do logo | `https://...` |
| `VITE_OAUTH_PORTAL_URL` | URL do portal OAuth | Configurado automaticamente |
| `OAUTH_SERVER_URL` | URL do servidor OAuth | Configurado automaticamente |

## 🔧 Configuração Local para Desenvolvimento

```bash
# Instalar dependências
pnpm install

# Configurar variáveis de ambiente
cp .env.example .env.local

# Executar migrações do banco de dados
pnpm db:push

# Iniciar servidor de desenvolvimento
pnpm dev
```

## 📱 Estrutura do Projeto

```
painel-sbots/
├── client/                 # Frontend React
│   └── src/
│       ├── pages/         # Páginas (Home, Dashboard, Admin, Checkout)
│       ├── components/    # Componentes reutilizáveis
│       └── lib/           # Utilitários (tRPC, etc)
├── server/                # Backend Express + tRPC
│   ├── routers.ts        # Definição de procedures tRPC
│   ├── db.ts             # Helpers de banco de dados
│   ├── mercadopago.ts    # Integração com API do MP
│   └── webhooks.ts       # Handlers de webhook
├── drizzle/              # Schema e migrações do banco
└── storage/              # Helpers de S3
```

## 🔐 Segurança

### Recomendações
1. **Nunca commitar `.env` files** - Use variáveis de ambiente do Vercel
2. **Usar HTTPS** - Vercel fornece SSL automaticamente
3. **Validar webhooks** - Verificar assinatura do Mercado Pago (implementar em produção)
4. **Rate limiting** - Adicionar rate limiting em endpoints públicos
5. **CORS** - Configurar CORS apropriadamente

### Validação de Webhook (Implementar em Produção)

```typescript
// Adicionar em server/webhooks.ts
import crypto from 'crypto';

function validateMercadoPagoSignature(req: Request): boolean {
  const signature = req.headers['x-signature'] as string;
  const timestamp = req.headers['x-timestamp'] as string;
  const secret = process.env.MERCADO_PAGO_WEBHOOK_SECRET;

  if (!signature || !timestamp || !secret) return false;

  const data = `${timestamp}.${JSON.stringify(req.body)}`;
  const hash = crypto
    .createHmac('sha256', secret)
    .update(data)
    .digest('hex');

  return hash === signature;
}
```

## 📊 Monitoramento

### Logs
- Vercel fornece logs em tempo real no dashboard
- Acesse: Dashboard → Seu Projeto → Logs

### Métricas
- Monitore performance em: Dashboard → Analytics
- Use ferramentas como Sentry para error tracking

## 🐛 Troubleshooting

### Erro: "DATABASE_URL not set"
- Verifique se a variável está configurada no Vercel
- Reinicie o deployment após adicionar variáveis

### Erro: "Cannot find module"
- Execute `pnpm install` localmente
- Verifique se todas as dependências estão no package.json

### Webhook não funciona
- Verifique a URL do webhook no Mercado Pago
- Confirme que o domínio está correto
- Teste com Postman: POST para `/api/webhooks/mercadopago`

## 📞 Suporte

Para dúvidas sobre:
- **Vercel**: https://vercel.com/docs
- **Mercado Pago**: https://www.mercadopago.com.br/developers
- **Projeto**: Entre em contato com o desenvolvedor

## 🔄 Atualizações e Manutenção

### Fazer Deploy de Atualizações
```bash
git add .
git commit -m "Descrição da mudança"
git push origin main
# Vercel fará deploy automaticamente
```

### Rollback
Se algo der errado:
1. Acesse Vercel Dashboard
2. Vá para "Deployments"
3. Clique em um deployment anterior
4. Clique em "Redeploy"

## ✅ Checklist de Deploy

- [ ] Todas as variáveis de ambiente configuradas
- [ ] Banco de dados criado e migrações executadas
- [ ] Webhook do Mercado Pago configurado
- [ ] Domínio customizado configurado (opcional)
- [ ] SSL/HTTPS funcionando
- [ ] Testes de assinatura realizados
- [ ] Testes de login funcionando
- [ ] Painel de admin acessível

---

**Última atualização**: Outubro 2025

