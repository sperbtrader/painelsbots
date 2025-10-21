import { ENV } from './_core/env';

const MERCADO_PAGO_API_BASE = "https://api.mercadopago.com";

interface MercadoPagoPreapprovalResponse {
  id: string;
  status: string;
  reason?: string;
}

interface MercadoPagoPaymentResponse {
  id: string;
  status: string;
  external_reference?: string;
}

interface MercadoPagoSubscriptionResponse {
  id: string;
  preapproval_plan_id: string;
  payer_email: string;
  status: string;
  reason?: string;
}

/**
 * Fazer requisição para API do Mercado Pago
 */
async function mercadoPagoRequest<T>(
  endpoint: string,
  method: "GET" | "POST" | "PUT" | "DELETE" = "GET",
  body?: Record<string, unknown>
): Promise<T> {
  const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
  
  if (!accessToken) {
    throw new Error("MERCADO_PAGO_ACCESS_TOKEN not configured");
  }

  const url = `${MERCADO_PAGO_API_BASE}${endpoint}`;
  
  const options: RequestInit = {
    method,
    headers: {
      "Authorization": `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);
  
  if (!response.ok) {
    const errorData = await response.text();
    console.error(`Mercado Pago API Error [${response.status}]:`, errorData);
    throw new Error(`Mercado Pago API Error: ${response.status} - ${errorData}`);
  }

  return response.json() as Promise<T>;
}

/**
 * Obter informações de um plano de pré-aprovação
 */
export async function getPreapprovalPlan(planId: string): Promise<MercadoPagoPreapprovalResponse> {
  return mercadoPagoRequest(`/preapproval_plan/${planId}`);
}

/**
 * Criar uma nova assinatura (pré-aprovação)
 */
export async function createPreapproval(data: {
  preapproval_plan_id: string;
  payer_email: string;
  external_reference?: string;
  reason?: string;
}): Promise<MercadoPagoSubscriptionResponse> {
  return mercadoPagoRequest("/preapprovals", "POST", data);
}

/**
 * Obter detalhes de uma assinatura
 */
export async function getPreapproval(preapprovalId: string): Promise<MercadoPagoSubscriptionResponse> {
  return mercadoPagoRequest(`/preapprovals/${preapprovalId}`);
}

/**
 * Cancelar uma assinatura
 */
export async function cancelPreapproval(preapprovalId: string): Promise<void> {
  await mercadoPagoRequest(`/preapprovals/${preapprovalId}`, "PUT", {
    status: "cancelled"
  });
}

/**
 * Pausar uma assinatura
 */
export async function pausePreapproval(preapprovalId: string): Promise<void> {
  await mercadoPagoRequest(`/preapprovals/${preapprovalId}`, "PUT", {
    status: "paused"
  });
}

/**
 * Retomar uma assinatura pausada
 */
export async function resumePreapproval(preapprovalId: string): Promise<void> {
  await mercadoPagoRequest(`/preapprovals/${preapprovalId}`, "PUT", {
    status: "active"
  });
}

/**
 * Obter pagamentos de uma assinatura
 */
export async function getPreapprovalPayments(preapprovalId: string): Promise<{
  payer_id: number;
  id: string;
  preapproval_id: string;
  money_release_date: string;
  money_release_status: string;
  transaction_amount: number;
  currency_id: string;
  reason: string;
  external_reference: string;
  collection_method: string;
  date_created: string;
  last_modified: string;
  free_trial: boolean;
  payment_method_id: string;
  payment_status: string;
}[]> {
  return mercadoPagoRequest(`/preapprovals/${preapprovalId}/payments`);
}

/**
 * Webhook para processar notificações do Mercado Pago
 * Tipos de notificação: payment, plan, subscription, invoice
 */
export interface MercadoPagoWebhookPayload {
  id: string;
  type: string;
  data: {
    id: string;
  };
  live_mode: boolean;
  timestamp: string;
  user_id: number;
  api_version: string;
}

/**
 * Processar notificação de webhook do Mercado Pago
 */
export async function handleMercadoPagoWebhook(payload: MercadoPagoWebhookPayload): Promise<void> {
  console.log(`[Mercado Pago Webhook] Type: ${payload.type}, ID: ${payload.data.id}`);
  
  // Tipos de notificação:
  // - payment: notificação de pagamento
  // - plan: notificação de plano
  // - subscription: notificação de assinatura/pré-aprovação
  // - invoice: notificação de fatura
  
  switch (payload.type) {
    case "subscription_preapproval.created":
      console.log("Nova assinatura criada:", payload.data.id);
      break;
    case "subscription_preapproval.updated":
      console.log("Assinatura atualizada:", payload.data.id);
      break;
    case "subscription_authorized_payment.created":
      console.log("Pagamento autorizado:", payload.data.id);
      break;
    case "subscription_authorized_payment.updated":
      console.log("Pagamento atualizado:", payload.data.id);
      break;
    default:
      console.log("Tipo de notificação desconhecido:", payload.type);
  }
}

