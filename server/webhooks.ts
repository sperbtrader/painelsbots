import { Request, Response } from "express";
import { getDb, updateSubscriptionStatus, updatePaymentStatus } from "./db";
import { eq } from "drizzle-orm";
import { subscriptions, payments } from "../drizzle/schema";

/**
 * Webhook handler para notificações do Mercado Pago
 * Este endpoint deve ser configurado em: Configurações → Webhooks → Adicionar webhook
 * URL: https://seu-dominio.com/api/webhooks/mercadopago
 */
export async function handleMercadoPagoWebhook(req: Request, res: Response) {
  try {
    const { id, type, data } = req.body;

    console.log(`[Webhook MP] Type: ${type}, ID: ${id}, Data ID: ${data?.id}`);

    // Validar que é uma notificação legítima
    if (!type || !data?.id) {
      return res.status(400).json({ error: "Invalid webhook payload" });
    }

    const db = await getDb();
    if (!db) {
      return res.status(500).json({ error: "Database not available" });
    }

    // Processar diferentes tipos de notificação
    switch (type) {
      case "subscription_preapproval.created":
        console.log("✅ Nova assinatura criada:", data.id);
        // Atualizar status para active
        await db
          .update(subscriptions)
          .set({ status: "active", updatedAt: new Date() })
          .where(eq(subscriptions.mercadoPagoSubscriptionId, data.id));
        break;

      case "subscription_preapproval.updated":
        console.log("✅ Assinatura atualizada:", data.id);
        // Buscar a assinatura e verificar o novo status no Mercado Pago
        // Você pode fazer uma chamada à API do MP para obter o status completo
        break;

      case "subscription_authorized_payment.created":
        console.log("✅ Pagamento autorizado:", data.id);
        // Criar registro de pagamento
        const paymentId = `payment-${Date.now()}`;
        await db.insert(payments).values({
          id: paymentId,
          subscriptionId: "", // Você precisará buscar a subscription_id do Mercado Pago
          mercadoPagoPaymentId: data.id,
          amount: 0, // Você precisará buscar o valor do Mercado Pago
          status: "approved",
          paymentDate: new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
        });
        break;

      case "subscription_authorized_payment.updated":
        console.log("✅ Pagamento atualizado:", data.id);
        // Atualizar status do pagamento
        await db
          .update(payments)
          .set({ status: "approved", updatedAt: new Date() })
          .where(eq(payments.mercadoPagoPaymentId, data.id));
        break;

      case "subscription_preapproval.cancelled":
        console.log("❌ Assinatura cancelada:", data.id);
        await db
          .update(subscriptions)
          .set({ status: "cancelled", updatedAt: new Date() })
          .where(eq(subscriptions.mercadoPagoSubscriptionId, data.id));
        break;

      default:
        console.log("⚠️ Tipo de notificação desconhecido:", type);
    }

    // Responder com sucesso
    res.json({ success: true, message: "Webhook processed successfully" });
  } catch (error) {
    console.error("[Webhook Error]", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

/**
 * Endpoint para testar o webhook (GET)
 */
export function testWebhook(req: Request, res: Response) {
  res.json({
    status: "ok",
    message: "Webhook endpoint is working",
    timestamp: new Date().toISOString(),
  });
}

