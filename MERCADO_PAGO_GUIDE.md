# 🔐 Guia Técnico: Integração Mercado Pago e Controle de Acesso

## 📋 Índice

1. [Como Funciona o Fluxo de Assinatura](#fluxo-de-assinatura)
2. [Integração com Mercado Pago](#integração-com-mercado-pago)
3. [Sistema de Controle de Acesso](#sistema-de-controle-de-acesso)
4. [Webhook e Sincronização](#webhook-e-sincronização)
5. [Estrutura do Banco de Dados](#estrutura-do-banco-de-dados)
6. [Exemplos Práticos](#exemplos-práticos)

---

## Fluxo de Assinatura

### 1. Usuário Clica em "Assinar Agora"

```
┌─────────────────┐
│   Landing Page  │
│   (Home.tsx)    │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────────┐
│ Usuário não autenticado?            │
│ → Redireciona para login            │
│                                     │
│ Usuário autenticado?                │
│ → Vai para Checkout                 │
└────────┬────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────┐
│   Checkout.tsx                      │
│   - Exibe detalhes do plano         │
│   - Mostra resumo da assinatura     │
│   - Botão "Continuar para Pagamento"│
└────────┬────────────────────────────┘
         │
         ▼
```

### 2. Criar Assinatura no Banco de Dados

Quando o usuário clica em "Continuar para Pagamento", o sistema:

```typescript
// 1. Valida o plano
const plan = await getPlanById(planId);

// 2. Verifica se já tem assinatura ativa
const existing = await getActiveSubscription(userId, planId);

// 3. Cria assinatura no Mercado Pago
const mpResponse = await createPreapproval({
  preapproval_plan_id: plan.mercadoPagoPreapprovalPlanId,
  payer_email: user.email,
  external_reference: `user-${userId}-plan-${planId}`,
  reason: `Assinatura do plano ${plan.name}`
});

// 4. Salva no banco de dados
const subscription = await createSubscription({
  id: uuid(),
  userId: userId,
  planId: planId,
  mercadoPagoSubscriptionId: mpResponse.id,
  status: "pending",  // Aguardando pagamento
  startDate: new Date(),
  createdAt: new Date()
});

// 5. Redireciona para Mercado Pago
window.location.href = `https://www.mercadopago.com.br/subscriptions/checkout?preapproval_plan_id=${plan.mercadoPagoPreapprovalPlanId}`;
```

### 3. Usuário Paga no Mercado Pago

O usuário é redirecionado para o Mercado Pago onde:
- Seleciona método de pagamento
- Insere dados do cartão (ou usa conta)
- Confirma a assinatura

### 4. Mercado Pago Envia Webhook

Após o pagamento, o Mercado Pago envia uma notificação para seu servidor:

```
POST /api/webhooks/mercadopago
{
  "id": "12345",
  "type": "subscription_preapproval.created",
  "data": {
    "id": "subscription-id-from-mp"
  },
  "live_mode": true,
  "timestamp": "2025-10-21T10:30:00Z"
}
```

### 5. Sistema Atualiza Status

O webhook handler atualiza o status da assinatura:

```typescript
// Webhook recebido
if (type === "subscription_preapproval.created") {
  // Atualiza status para "active"
  await updateSubscriptionStatus(subscriptionId, "active");
}
```

### 6. Usuário Acessa o Painel

Agora o usuário pode:
- Ver sua assinatura ativa
- Baixar robôs do plano
- Assistir tutoriais

---

## Integração com Mercado Pago

### Arquitetura

```
┌─────────────────────────────────────────────────────────┐
│                    Seu Servidor                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │  server/mercadopago.ts                           │  │
│  │  - Funções para chamar API do MP                 │  │
│  │  - createPreapproval()                           │  │
│  │  - getPreapproval()                              │  │
│  │  - cancelPreapproval()                           │  │
│  │  - pausePreapproval()                            │  │
│  └──────────────────────────────────────────────────┘  │
│                      ▲                                  │
│                      │                                  │
│  ┌──────────────────────────────────────────────────┐  │
│  │  server/routers.ts                               │  │
│  │  - subscriptions.create (tRPC procedure)         │  │
│  │  - subscriptions.cancel                          │  │
│  │  - subscriptions.pause                           │  │
│  └──────────────────────────────────────────────────┘  │
│                      ▲                                  │
│                      │                                  │
│  ┌──────────────────────────────────────────────────┐  │
│  │  server/webhooks.ts                              │  │
│  │  - handleMercadoPagoWebhook()                    │  │
│  │  - Processa notificações do MP                   │  │
│  └──────────────────────────────────────────────────┘  │
│                                                         │
└─────────────────────────────────────────────────────────┘
         ▲                                    ▲
         │                                    │
         │ API Calls                          │ Webhooks
         │                                    │
┌────────┴────────────────────────────────────┴──────────┐
│         API do Mercado Pago                            │
│  https://api.mercadopago.com                           │
└───────────────────────────────────────────────────────┘
```

### Fluxo de Chamadas API

#### 1. Criar Assinatura (createPreapproval)

```typescript
// Arquivo: server/mercadopago.ts

export async function createPreapproval(data: {
  preapproval_plan_id: string;
  payer_email: string;
  external_reference?: string;
  reason?: string;
}): Promise<MercadoPagoSubscriptionResponse> {
  return mercadoPagoRequest("/preapprovals", "POST", data);
}

// Exemplo de resposta:
{
  "id": "subscription-12345",
  "preapproval_plan_id": "e796292e70d0410fa3cdb8eebaed72b3",
  "payer_email": "usuario@example.com",
  "status": "pending",
  "reason": "Assinatura do plano Starter"
}
```

#### 2. Obter Detalhes da Assinatura (getPreapproval)

```typescript
export async function getPreapproval(preapprovalId: string) {
  return mercadoPagoRequest(`/preapprovals/${preapprovalId}`);
}

// Retorna status atual, datas, próximo pagamento, etc
```

#### 3. Cancelar Assinatura (cancelPreapproval)

```typescript
export async function cancelPreapproval(preapprovalId: string) {
  await mercadoPagoRequest(`/preapprovals/${preapprovalId}`, "PUT", {
    status: "cancelled"
  });
}
```

#### 4. Pausar Assinatura (pausePreapproval)

```typescript
export async function pausePreapproval(preapprovalId: string) {
  await mercadoPagoRequest(`/preapprovals/${preapprovalId}`, "PUT", {
    status: "paused"
  });
}
```

### Autenticação com Mercado Pago

```typescript
// Arquivo: server/mercadopago.ts

async function mercadoPagoRequest<T>(
  endpoint: string,
  method: "GET" | "POST" | "PUT" = "GET",
  body?: Record<string, unknown>
): Promise<T> {
  const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
  
  const options: RequestInit = {
    method,
    headers: {
      "Authorization": `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined
  };

  const response = await fetch(
    `https://api.mercadopago.com${endpoint}`,
    options
  );

  if (!response.ok) {
    throw new Error(`MP API Error: ${response.status}`);
  }

  return response.json();
}
```

**Importante**: O `MERCADO_PAGO_ACCESS_TOKEN` é mantido seguro no servidor e **nunca** é exposto ao frontend.

---

## Sistema de Controle de Acesso

### 1. Verificação de Autenticação

```typescript
// Arquivo: server/_core/trpc.ts

export const protectedProcedure = baseProcedure.use(async (opts) => {
  if (!opts.ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }
  return opts.next({
    ctx: {
      ...opts.ctx,
      user: opts.ctx.user,
    },
  });
});
```

Qualquer procedure marcado com `protectedProcedure` requer autenticação.

### 2. Verificação de Assinatura Ativa

Quando um usuário tenta acessar um produto, o sistema verifica:

```typescript
// Arquivo: server/routers.ts

subscriptions: router({
  getActive: protectedProcedure
    .input(z.object({ planId: z.string() }))
    .query(async ({ ctx, input }) => {
      // Busca assinatura ativa do usuário para este plano
      return await getActiveSubscription(ctx.user.id, input.planId);
    }),
}),
```

### 3. Fluxo de Controle de Acesso no Frontend

```
┌──────────────────────────────────────────────┐
│  Usuário tenta acessar /dashboard            │
└────────────┬─────────────────────────────────┘
             │
             ▼
┌──────────────────────────────────────────────┐
│  useAuth() verifica se está autenticado      │
│  - Não? → Redireciona para login             │
│  - Sim? → Continua                           │
└────────────┬─────────────────────────────────┘
             │
             ▼
┌──────────────────────────────────────────────┐
│  trpc.subscriptions.list.useQuery()          │
│  Busca assinaturas do usuário                │
└────────────┬─────────────────────────────────┘
             │
             ▼
┌──────────────────────────────────────────────┐
│  Para cada assinatura, verifica status       │
│  - status === "active"? → Mostra conteúdo    │
│  - status !== "active"? → Mostra mensagem    │
└──────────────────────────────────────────────┘
```

### 4. Exemplo: Acessar Robôs

```typescript
// Arquivo: client/src/pages/Dashboard.tsx

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  
  // 1. Verifica autenticação
  if (!isAuthenticated) {
    return <AccessDenied />;
  }

  // 2. Busca assinaturas
  const { data: subscriptions } = trpc.subscriptions.list.useQuery();

  return (
    <div>
      {subscriptions?.map((sub) => {
        // 3. Verifica status
        if (sub.status !== "active") {
          return <SubscriptionInactive />;
        }

        // 4. Mostra conteúdo do plano
        return <PlanContent planId={sub.planId} />;
      })}
    </div>
  );
}
```

### 5. Matriz de Acesso

| Recurso | Público | Autenticado | Com Assinatura Ativa |
|---------|---------|-------------|----------------------|
| Landing Page | ✅ | ✅ | ✅ |
| Login | ✅ | ❌ | ❌ |
| Checkout | ❌ | ✅ | ✅ |
| Dashboard | ❌ | ✅ | ✅ |
| Robôs (download) | ❌ | ❌ | ✅ |
| Tutoriais (vídeos) | ❌ | ❌ | ✅ |
| Painel Admin | ❌ | ❌ | ✅* |
| *Apenas se role === "admin" | | | |

---

## Webhook e Sincronização

### 1. Configurar Webhook no Mercado Pago

1. Acesse sua conta Mercado Pago
2. Vá para **Configurações → Webhooks**
3. Clique em **Adicionar novo webhook**
4. Configure:
   - **URL**: `https://seu-dominio.com/api/webhooks/mercadopago`
   - **Eventos**:
     - `subscription_preapproval.created`
     - `subscription_preapproval.updated`
     - `subscription_preapproval.cancelled`
     - `subscription_authorized_payment.created`
     - `subscription_authorized_payment.updated`

### 2. Tipos de Notificação

#### subscription_preapproval.created
Enviado quando uma assinatura é criada com sucesso.

```json
{
  "id": "webhook-123",
  "type": "subscription_preapproval.created",
  "data": {
    "id": "subscription-456"
  },
  "live_mode": true,
  "timestamp": "2025-10-21T10:30:00Z"
}
```

**Ação do Sistema**: Atualiza status para `"active"`

#### subscription_preapproval.updated
Enviado quando uma assinatura é atualizada (status mudou).

```json
{
  "id": "webhook-124",
  "type": "subscription_preapproval.updated",
  "data": {
    "id": "subscription-456"
  }
}
```

**Ação do Sistema**: Busca detalhes atualizados no Mercado Pago

#### subscription_preapproval.cancelled
Enviado quando uma assinatura é cancelada.

```json
{
  "id": "webhook-125",
  "type": "subscription_preapproval.cancelled",
  "data": {
    "id": "subscription-456"
  }
}
```

**Ação do Sistema**: Atualiza status para `"cancelled"`

#### subscription_authorized_payment.created
Enviado quando um pagamento é autorizado.

```json
{
  "id": "webhook-126",
  "type": "subscription_authorized_payment.created",
  "data": {
    "id": "payment-789"
  }
}
```

**Ação do Sistema**: Cria registro de pagamento com status `"approved"`

### 3. Processamento do Webhook

```typescript
// Arquivo: server/webhooks.ts

export async function handleMercadoPagoWebhook(req: Request, res: Response) {
  try {
    const { id, type, data } = req.body;

    console.log(`[Webhook] Type: ${type}, ID: ${data.id}`);

    const db = await getDb();

    switch (type) {
      case "subscription_preapproval.created":
        // Atualizar status para active
        await db.update(subscriptions)
          .set({ status: "active", updatedAt: new Date() })
          .where(eq(subscriptions.mercadoPagoSubscriptionId, data.id));
        break;

      case "subscription_preapproval.cancelled":
        // Atualizar status para cancelled
        await db.update(subscriptions)
          .set({ status: "cancelled", updatedAt: new Date() })
          .where(eq(subscriptions.mercadoPagoSubscriptionId, data.id));
        break;

      case "subscription_authorized_payment.created":
        // Criar registro de pagamento
        await db.insert(payments).values({
          id: uuid(),
          subscriptionId: "...", // Buscar do MP
          mercadoPagoPaymentId: data.id,
          amount: 0, // Buscar do MP
          status: "approved",
          paymentDate: new Date(),
          createdAt: new Date()
        });
        break;
    }

    res.json({ success: true });
  } catch (error) {
    console.error("[Webhook Error]", error);
    res.status(500).json({ error: "Internal server error" });
  }
}
```

### 4. Validação de Webhook (Segurança)

Para produção, valide a assinatura do webhook:

```typescript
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

// Usar no webhook handler
if (!validateMercadoPagoSignature(req)) {
  return res.status(401).json({ error: "Invalid signature" });
}
```

---

## Estrutura do Banco de Dados

### Tabela: subscriptions

```sql
CREATE TABLE subscriptions (
  id VARCHAR(64) PRIMARY KEY,
  userId VARCHAR(64) NOT NULL,
  planId VARCHAR(64) NOT NULL,
  mercadoPagoSubscriptionId VARCHAR(255),
  status ENUM('active', 'paused', 'cancelled', 'pending'),
  startDate TIMESTAMP,
  endDate TIMESTAMP,
  nextBillingDate TIMESTAMP,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Campos Importantes**:
- `mercadoPagoSubscriptionId`: ID da assinatura no Mercado Pago (usado para sincronização)
- `status`: Estado atual da assinatura
- `nextBillingDate`: Data do próximo pagamento

### Tabela: payments

```sql
CREATE TABLE payments (
  id VARCHAR(64) PRIMARY KEY,
  subscriptionId VARCHAR(64) NOT NULL,
  mercadoPagoPaymentId VARCHAR(255),
  amount INT NOT NULL,
  status ENUM('approved', 'pending', 'failed', 'cancelled'),
  paymentDate TIMESTAMP,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Relacionamentos

```
users (1) ──────── (N) subscriptions
           userId

plans (1) ──────── (N) subscriptions
           planId

subscriptions (1) ──────── (N) payments
           subscriptionId
```

---

## Exemplos Práticos

### Exemplo 1: Usuário Assina um Plano

```typescript
// Frontend: client/src/pages/Checkout.tsx
const handleSubscribe = async () => {
  const result = await trpc.subscriptions.create.mutateAsync({
    planId: "plan-starter-123"
  });
  
  // Redireciona para Mercado Pago
  window.location.href = result.checkoutUrl;
};

// Backend: server/routers.ts
create: protectedProcedure
  .input(z.object({ planId: z.string() }))
  .mutation(async ({ ctx, input }) => {
    // 1. Obter plano
    const plan = await getPlanById(input.planId);
    
    // 2. Criar no Mercado Pago
    const mpResponse = await createPreapproval({
      preapproval_plan_id: plan.mercadoPagoPreapprovalPlanId,
      payer_email: ctx.user.email
    });
    
    // 3. Salvar no banco
    await createSubscription({
      id: uuid(),
      userId: ctx.user.id,
      planId: input.planId,
      mercadoPagoSubscriptionId: mpResponse.id,
      status: "pending"
    });
    
    // 4. Retornar URL de checkout
    return {
      checkoutUrl: `https://www.mercadopago.com.br/subscriptions/checkout?preapproval_plan_id=${plan.mercadoPagoPreapprovalPlanId}`
    };
  })
```

### Exemplo 2: Webhook Atualiza Status

```typescript
// Mercado Pago envia:
POST /api/webhooks/mercadopago
{
  "type": "subscription_preapproval.created",
  "data": { "id": "sub-123" }
}

// Backend processa:
if (type === "subscription_preapproval.created") {
  await updateSubscriptionStatus("sub-123", "active");
  // Agora o usuário pode acessar os robôs!
}
```

### Exemplo 3: Usuário Acessa Robôs

```typescript
// Frontend: client/src/pages/Dashboard.tsx
const { data: subscriptions } = trpc.subscriptions.list.useQuery();

subscriptions?.forEach(sub => {
  if (sub.status === "active") {
    // Mostrar robôs do plano
    const plan = plansMap.get(sub.planId);
    plan?.products?.forEach(product => {
      // Mostrar botão de download
    });
  }
});
```

### Exemplo 4: Usuário Cancela Assinatura

```typescript
// Frontend
const handleCancel = async () => {
  await trpc.subscriptions.cancel.mutateAsync({
    subscriptionId: "sub-123"
  });
};

// Backend
cancel: protectedProcedure
  .input(z.object({ subscriptionId: z.string() }))
  .mutation(async ({ ctx, input }) => {
    const sub = await getUserSubscription(ctx.user.id, input.subscriptionId);
    
    // Cancelar no Mercado Pago
    await cancelPreapproval(sub.mercadoPagoSubscriptionId);
    
    // Atualizar banco
    await updateSubscriptionStatus(input.subscriptionId, "cancelled");
    
    return { success: true };
  })
```

---

## Resumo do Fluxo Completo

```
1. Usuário clica "Assinar Agora"
   ↓
2. Sistema cria assinatura no banco (status: "pending")
   ↓
3. Sistema chama API do Mercado Pago
   ↓
4. Usuário é redirecionado para Mercado Pago
   ↓
5. Usuário paga
   ↓
6. Mercado Pago envia webhook
   ↓
7. Sistema atualiza status para "active"
   ↓
8. Usuário pode acessar robôs e tutoriais
   ↓
9. Próximos pagamentos são automáticos
   ↓
10. Webhooks continuam sincronizando status
```

---

## Segurança

### ✅ Implementado

- Token do Mercado Pago mantido no servidor
- Validação de autenticação em todos os endpoints protegidos
- Verificação de propriedade (usuário só vê suas assinaturas)
- HTTPS obrigatório em produção

### ⚠️ Recomendações para Produção

- Validar assinatura do webhook (HMAC-SHA256)
- Implementar rate limiting
- Adicionar logging detalhado
- Monitorar falhas de webhook
- Ter sistema de retry para webhooks falhados
- Fazer backup regular do banco de dados

---

**Versão**: 1.0.0  
**Última atualização**: Outubro 2025

