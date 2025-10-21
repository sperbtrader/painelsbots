import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useRoute } from "wouter";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { useState } from "react";

export default function Checkout() {
  const { user, isAuthenticated } = useAuth();
  const [, params] = useRoute("/checkout/:planId");
  const planId = params?.planId;

  const { data: plan, isLoading: planLoading } = trpc.plans.getById.useQuery(
    { planId: planId || "" },
    { enabled: !!planId }
  );

  const createSubscriptionMutation = trpc.subscriptions.create.useMutation();
  const [error, setError] = useState<string | null>(null);

  const handleSubscribe = async () => {
    if (!planId) return;

    setError(null);
    try {
      const result = await createSubscriptionMutation.mutateAsync({
        planId,
      });

      // Redirecionar para Mercado Pago
      if (result.checkoutUrl) {
        window.location.href = result.checkoutUrl;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao criar assinatura");
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white flex items-center justify-center">
        <Card className="border-slate-700 bg-slate-800/50 max-w-md">
          <CardHeader>
            <CardTitle>Acesso Necessário</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-300 mb-4">
              Você precisa estar logado para assinar um plano.
            </p>
            <a href="/">
              <Button className="w-full">Voltar para Home</Button>
            </a>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (planLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white flex items-center justify-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400"></div>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white flex items-center justify-center">
        <Card className="border-slate-700 bg-slate-800/50 max-w-md">
          <CardHeader>
            <CardTitle>Plano não encontrado</CardTitle>
          </CardHeader>
          <CardContent>
            <a href="/">
              <Button className="w-full">Voltar para Home</Button>
            </a>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white py-12">
      <div className="container mx-auto px-4 max-w-2xl">
        <a href="/" className="text-blue-400 hover:text-blue-300 mb-8 inline-block">
          ← Voltar
        </a>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Plan Details */}
          <Card className="border-slate-700 bg-slate-800/50">
            <CardHeader>
              <CardTitle className="text-3xl">{plan.name}</CardTitle>
              <CardDescription className="text-slate-400">
                {plan.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <div className="text-5xl font-bold text-blue-400">
                  R$ {(plan.priceMonthly / 100).toFixed(0)}
                </div>
                <p className="text-slate-400">por mês</p>
              </div>

              <div>
                <h3 className="font-bold mb-4">Incluso neste plano:</h3>
                <ul className="space-y-3">
                  {plan.features?.map((feature: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                      <span className="text-slate-300">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {plan.products && plan.products.length > 0 && (
                <div>
                  <h3 className="font-bold mb-3">Robôs Inclusos:</h3>
                  <ul className="space-y-2">
                    {plan.products.map((product) => (
                      <li key={product.id} className="text-slate-300 text-sm">
                        • {product.name}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Checkout Form */}
          <Card className="border-slate-700 bg-slate-800/50 h-fit">
            <CardHeader>
              <CardTitle>Resumo da Assinatura</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-slate-400">Plano</span>
                  <span className="font-semibold">{plan.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Valor mensal</span>
                  <span className="font-semibold">R$ {(plan.priceMonthly / 100).toFixed(2)}</span>
                </div>
                <div className="border-t border-slate-700 pt-3 flex justify-between">
                  <span className="font-bold">Total</span>
                  <span className="font-bold text-blue-400">R$ {(plan.priceMonthly / 100).toFixed(2)}</span>
                </div>
              </div>

              <div className="bg-slate-700/50 rounded p-4">
                <p className="text-sm text-slate-300">
                  Você será redirecionado para o Mercado Pago para completar o pagamento. Sua assinatura começará imediatamente após a aprovação.
                </p>
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/50 rounded p-4 flex gap-3">
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                  <p className="text-red-300 text-sm">{error}</p>
                </div>
              )}

              <Button
                onClick={handleSubscribe}
                disabled={createSubscriptionMutation.isPending}
                className="w-full"
                size="lg"
              >
                {createSubscriptionMutation.isPending ? "Processando..." : "Continuar para Pagamento"}
              </Button>

              <p className="text-xs text-slate-400 text-center">
                Ao continuar, você concorda com nossos Termos de Serviço
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

