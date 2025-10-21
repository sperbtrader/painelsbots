import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { Download, Play, Settings, LogOut } from "lucide-react";
import { Link, useLocation } from "wouter";

export default function Dashboard() {
  const { user, logout, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const { data: subscriptions, isLoading: subsLoading } = trpc.subscriptions.list.useQuery();
  const { data: plans } = trpc.plans.list.useQuery();
  const { data: plansWithDetails } = trpc.plans.list.useQuery();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white flex items-center justify-center">
        <Card className="border-slate-700 bg-slate-800/50 max-w-md">
          <CardHeader>
            <CardTitle>Acesso Necessário</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-300">Você precisa estar logado para acessar o painel.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  // Mapear planos por ID para fácil acesso
  const plansMap = new Map(plans?.map(p => [p.id, p]) || []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Header */}
      <header className="border-b border-slate-700 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Meu Painel</h1>
            <p className="text-slate-400 text-sm">Bem-vindo, {user?.name || "usuário"}</p>
          </div>
          <div className="flex gap-3">
            <Link href="/">
              <Button variant="outline" size="sm">Voltar</Button>
            </Link>
            <Button onClick={handleLogout} variant="outline" size="sm" className="gap-2">
              <LogOut className="w-4 h-4" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        {/* User Info Card */}
        <Card className="border-slate-700 bg-slate-800/50 mb-8">
          <CardHeader>
            <CardTitle>Informações da Conta</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-slate-400 text-sm">Nome</p>
                <p className="font-semibold">{user?.name || "N/A"}</p>
              </div>
              <div>
                <p className="text-slate-400 text-sm">Email</p>
                <p className="font-semibold">{user?.email || "N/A"}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Subscriptions Section */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold mb-6">Minhas Assinaturas</h2>

          {subsLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400"></div>
            </div>
          ) : subscriptions && subscriptions.length > 0 ? (
            <div className="grid gap-6">
              {subscriptions.map((sub) => {
                const plan = plansMap.get(sub.planId);
                return (
                  <Card key={sub.id} className="border-slate-700 bg-slate-800/50">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle>{plan?.name || "Plano Desconhecido"}</CardTitle>
                          <CardDescription className="text-slate-400">
                            Status: <span className="capitalize font-semibold">{sub.status}</span>
                          </CardDescription>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-blue-400">
                            R$ {(plan?.priceMonthly || 0) / 100}
                          </p>
                          <p className="text-slate-400 text-sm">por mês</p>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Tabs defaultValue="products" className="w-full">
                        <TabsList className="grid w-full grid-cols-2 bg-slate-700/50">
                          <TabsTrigger value="products">Robôs</TabsTrigger>
                          <TabsTrigger value="tutorials">Tutoriais</TabsTrigger>
                        </TabsList>

                        <TabsContent value="products" className="space-y-4">
                          <p className="text-slate-400 text-sm">Os robôs estarão disponíveis para download em breve.</p>
                        </TabsContent>

                        <TabsContent value="tutorials" className="space-y-4">
                          <p className="text-slate-400 text-sm">Os tutoriais em vídeo estarão disponíveis em breve.</p>
                        </TabsContent>
                      </Tabs>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="border-slate-700 bg-slate-800/50">
              <CardContent className="py-12 text-center">
                <p className="text-slate-400 mb-6">Você ainda não tem nenhuma assinatura ativa.</p>
                <Link href="/">
                  <Button>Ver Planos Disponíveis</Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Available Plans Section */}
        {(!subscriptions || subscriptions.length === 0) && (
          <div className="mb-12">
            <h2 className="text-3xl font-bold mb-6">Planos Disponíveis</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {plans?.map((plan) => (
                <Card
                  key={plan.id}
                  className="border-slate-700 bg-slate-800/50 hover:bg-slate-800 transition-all"
                >
                  <CardHeader>
                    <CardTitle>{plan.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="text-3xl font-bold text-blue-400">
                        R$ {(plan.priceMonthly / 100).toFixed(0)}
                      </div>
                      <p className="text-slate-400 text-sm">por mês</p>
                    </div>
                    <Link href={`/checkout/${plan.id}`}>
                      <Button className="w-full" variant="default">
                        Assinar
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

