import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { CheckCircle2, ArrowRight, Zap } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const { data: plans, isLoading } = trpc.plans.list.useQuery();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Navigation */}
      <nav className="border-b border-slate-700 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            {APP_LOGO && <img src={APP_LOGO} alt={APP_TITLE} className="h-8 w-8" />}
            <span className="text-xl font-bold">{APP_TITLE}</span>
          </div>
          <div className="flex gap-3">
            {isAuthenticated ? (
              <Link href="/dashboard">
                <Button variant="default">Meu Painel</Button>
              </Link>
            ) : (
              <>
                <a href={getLoginUrl()}>
                  <Button variant="outline">Entrar</Button>
                </a>
                <a href={getLoginUrl()}>
                  <Button variant="default">Começar Agora</Button>
                </a>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
            Robôs de Investimento Inteligentes
          </h1>
          <p className="text-xl text-slate-300 mb-8">
            Automatize suas estratégias de trading com nossos robôs de investimento. Acesso a múltiplas estratégias em um único painel.
          </p>
          <div className="flex gap-4 justify-center">
            <a href="#plans">
              <Button size="lg" className="gap-2">
                Ver Planos <ArrowRight className="w-4 h-4" />
              </Button>
            </a>
            <a href={getLoginUrl()}>
              <Button size="lg" variant="outline">
                Teste Grátis
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16 bg-slate-800/50 rounded-lg my-12">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <Zap className="w-12 h-12 mx-auto mb-4 text-blue-400" />
            <h3 className="text-xl font-bold mb-2">Automação Total</h3>
            <p className="text-slate-400">Seus robôs funcionam 24/7 sem necessidade de intervenção manual</p>
          </div>
          <div className="text-center">
            <CheckCircle2 className="w-12 h-12 mx-auto mb-4 text-green-400" />
            <h3 className="text-xl font-bold mb-2">Estratégias Comprovadas</h3>
            <p className="text-slate-400">Backtesting rigoroso e resultados reais de nossos traders</p>
          </div>
          <div className="text-center">
            <Zap className="w-12 h-12 mx-auto mb-4 text-purple-400" />
            <h3 className="text-xl font-bold mb-2">Suporte Dedicado</h3>
            <p className="text-slate-400">Equipe pronta para ajudar na configuração e otimização</p>
          </div>
        </div>
      </section>

      {/* Plans Section */}
      <section id="plans" className="container mx-auto px-4 py-20">
        <h2 className="text-4xl font-bold text-center mb-4">Escolha Seu Plano</h2>
        <p className="text-center text-slate-400 mb-12">Todos os planos incluem suporte e atualizações regulares</p>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400"></div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {plans?.map((plan) => (
              <Card
                key={plan.id}
                className="relative border-slate-700 bg-slate-800/50 hover:bg-slate-800 transition-all hover:border-blue-500"
              >
                <CardHeader>
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <CardDescription className="text-slate-400">
                    {plan.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <div className="text-4xl font-bold text-blue-400">
                      R$ {(plan.priceMonthly / 100).toFixed(0)}
                    </div>
                    <p className="text-slate-400 text-sm">por mês</p>
                  </div>

                  <ul className="space-y-3">
                    {plan.features?.map((feature: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                        <span className="text-slate-300">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {isAuthenticated ? (
                    <Link href={`/checkout/${plan.id}`}>
                      <Button className="w-full" variant="default">
                        Assinar Agora
                      </Button>
                    </Link>
                  ) : (
                    <a href={getLoginUrl()}>
                      <Button className="w-full" variant="default">
                        Assinar Agora
                      </Button>
                    </a>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-3xl font-bold mb-6">Pronto para começar?</h2>
        <p className="text-slate-400 mb-8 max-w-2xl mx-auto">
          Junte-se a centenas de traders que já estão automatizando suas estratégias com nossos robôs.
        </p>
        <a href={getLoginUrl()}>
          <Button size="lg">Comece Agora - Grátis</Button>
        </a>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-700 bg-slate-900/50 mt-20">
        <div className="container mx-auto px-4 py-12 text-center text-slate-400">
          <p>&copy; 2025 {APP_TITLE}. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}

