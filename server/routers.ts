import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { 
  getAllPlans, 
  getPlanById, 
  getProductsByPlanId,
  getTutorialsByPlanId,
  getUserSubscriptions,
  getActiveSubscription,
  createSubscription,
  updateSubscriptionStatus,
  createPayment,
  updatePaymentStatus
} from "./db";
import { 
  createPreapproval,
  getPreapproval,
  cancelPreapproval,
  pausePreapproval,
  resumePreapproval,
  handleMercadoPagoWebhook
} from "./mercadopago";
import { z } from "zod";
import { v4 as uuid } from "uuid";

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ============ PLANS ============
  plans: router({
    list: publicProcedure.query(async () => {
      const plans = await getAllPlans();
      return plans.map(plan => ({
        ...plan,
        features: plan.features ? JSON.parse(plan.features) : [],
        priceFormatted: `R$ ${(plan.priceMonthly / 100).toFixed(2)}`
      }));
    }),

    getById: publicProcedure
      .input(z.object({ planId: z.string() }))
      .query(async ({ input }) => {
        const plan = await getPlanById(input.planId);
        if (!plan) return null;
        
        const [products, tutorials] = await Promise.all([
          getProductsByPlanId(plan.id),
          getTutorialsByPlanId(plan.id)
        ]);

        return {
          ...plan,
          features: plan.features ? JSON.parse(plan.features) : [],
          priceFormatted: `R$ ${(plan.priceMonthly / 100).toFixed(2)}`,
          products,
          tutorials
        };
      }),
  }),

  // ============ SUBSCRIPTIONS ============
  subscriptions: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const subscriptions = await getUserSubscriptions(ctx.user.id);
      return subscriptions;
    }),

    getActive: protectedProcedure
      .input(z.object({ planId: z.string() }))
      .query(async ({ ctx, input }) => {
        return await getActiveSubscription(ctx.user.id, input.planId);
      }),

    create: protectedProcedure
      .input(z.object({ 
        planId: z.string(),
        paymentMethodId: z.string().optional()
      }))
      .mutation(async ({ ctx, input }) => {
        // Obter plano
        const plan = await getPlanById(input.planId);
        if (!plan) {
          throw new Error("Plano não encontrado");
        }

        // Verificar se já tem assinatura ativa
        const existingSubscription = await getActiveSubscription(ctx.user.id, input.planId);
        if (existingSubscription) {
          throw new Error("Você já tem uma assinatura ativa para este plano");
        }

        // Criar assinatura no Mercado Pago
        const mpResponse = await createPreapproval({
          preapproval_plan_id: plan.mercadoPagoPreapprovalPlanId || "",
          payer_email: ctx.user.email || "",
          external_reference: `user-${ctx.user.id}-plan-${input.planId}`,
          reason: `Assinatura do plano ${plan.name}`
        });

        // Criar assinatura no banco de dados
        const subscriptionId = uuid();
        const subscription = await createSubscription({
          id: subscriptionId,
          userId: ctx.user.id,
          planId: input.planId,
          mercadoPagoSubscriptionId: mpResponse.id,
          status: "pending",
          startDate: new Date(),
          createdAt: new Date(),
          updatedAt: new Date()
        });

        return {
          ...subscription,
          mercadoPagoSubscriptionId: mpResponse.id,
          checkoutUrl: `https://www.mercadopago.com.br/subscriptions/checkout?preapproval_plan_id=${plan.mercadoPagoPreapprovalPlanId}`
        };
      }),

    cancel: protectedProcedure
      .input(z.object({ subscriptionId: z.string() }))
      .mutation(async ({ ctx, input }) => {
        // TODO: Verificar se a assinatura pertence ao usuário
        const subscriptions = await getUserSubscriptions(ctx.user.id);
        const subscription = subscriptions.find(s => s.id === input.subscriptionId);
        
        if (!subscription) {
          throw new Error("Assinatura não encontrada");
        }

        // Cancelar no Mercado Pago
        if (subscription.mercadoPagoSubscriptionId) {
          await cancelPreapproval(subscription.mercadoPagoSubscriptionId);
        }

        // Atualizar status no banco
        await updateSubscriptionStatus(input.subscriptionId, "cancelled");

        return { success: true };
      }),

    pause: protectedProcedure
      .input(z.object({ subscriptionId: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const subscriptions = await getUserSubscriptions(ctx.user.id);
        const subscription = subscriptions.find(s => s.id === input.subscriptionId);
        
        if (!subscription) {
          throw new Error("Assinatura não encontrada");
        }

        if (subscription.mercadoPagoSubscriptionId) {
          await pausePreapproval(subscription.mercadoPagoSubscriptionId);
        }

        await updateSubscriptionStatus(input.subscriptionId, "paused");

        return { success: true };
      }),
  }),

  // ============ WEBHOOKS ============
  webhooks: router({
    mercadoPago: publicProcedure
      .input(z.object({
        id: z.string(),
        type: z.string(),
        data: z.object({
          id: z.string()
        }),
        live_mode: z.boolean(),
        timestamp: z.string(),
        user_id: z.number(),
        api_version: z.string()
      }))
      .mutation(async ({ input }) => {
        try {
          await handleMercadoPagoWebhook(input);
          return { success: true };
        } catch (error) {
          console.error("Erro ao processar webhook:", error);
          throw error;
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
