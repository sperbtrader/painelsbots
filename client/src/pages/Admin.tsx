import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { LogOut } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";

export default function Admin() {
  const { user, logout, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const { data: plans } = trpc.plans.list.useQuery();
  
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");
  const [productName, setProductName] = useState("");
  const [productDesc, setProductDesc] = useState("");
  const [tutorialTitle, setTutorialTitle] = useState("");
  const [tutorialDesc, setTutorialDesc] = useState("");
  const [tutorialUrl, setTutorialUrl] = useState("");

  if (!isAuthenticated || user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white flex items-center justify-center">
        <Card className="border-slate-700 bg-slate-800/50 max-w-md">
          <CardHeader>
            <CardTitle>Acesso Restrito</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-300">Apenas administradores podem acessar esta página.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Header */}
      <header className="border-b border-slate-700 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Painel Admin</h1>
            <p className="text-slate-400 text-sm">Gerenciar produtos e tutoriais</p>
          </div>
          <Button onClick={handleLogout} variant="outline" size="sm" className="gap-2">
            <LogOut className="w-4 h-4" />
            Sair
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <Tabs defaultValue="products" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-slate-700/50 mb-8">
            <TabsTrigger value="products">Gerenciar Robôs</TabsTrigger>
            <TabsTrigger value="tutorials">Gerenciar Tutoriais</TabsTrigger>
          </TabsList>

          {/* Products Tab */}
          <TabsContent value="products" className="space-y-6">
            <Card className="border-slate-700 bg-slate-800/50">
              <CardHeader>
                <CardTitle>Adicionar Novo Robô</CardTitle>
                <CardDescription className="text-slate-400">
                  Adicione robôs aos planos disponíveis
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Selecione o Plano</label>
                  <select
                    value={selectedPlanId}
                    onChange={(e) => setSelectedPlanId(e.target.value)}
                    className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white"
                  >
                    <option value="">Escolha um plano...</option>
                    {plans?.map((plan) => (
                      <option key={plan.id} value={plan.id}>
                        {plan.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Nome do Robô</label>
                  <Input
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    placeholder="Ex: AlfaSharksFlow v1.0"
                    className="bg-slate-700 border-slate-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Descrição</label>
                  <Textarea
                    value={productDesc}
                    onChange={(e) => setProductDesc(e.target.value)}
                    placeholder="Descrição do robô..."
                    className="bg-slate-700 border-slate-600"
                    rows={3}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">URL do Arquivo (S3 ou outro)</label>
                  <Input
                    type="url"
                    placeholder="https://..."
                    className="bg-slate-700 border-slate-600"
                  />
                </div>

                <Button className="w-full">
                  Adicionar Robô
                </Button>

                <div className="bg-blue-500/10 border border-blue-500/50 rounded p-4">
                  <p className="text-sm text-blue-300">
                    💡 <strong>Dica:</strong> Você pode fazer upload dos arquivos dos robôs e obter URLs para adicionar aqui. 
                    Atualmente, o sistema está em modo de demonstração. Para adicionar produtos, entre em contato com o suporte.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tutorials Tab */}
          <TabsContent value="tutorials" className="space-y-6">
            <Card className="border-slate-700 bg-slate-800/50">
              <CardHeader>
                <CardTitle>Adicionar Novo Tutorial</CardTitle>
                <CardDescription className="text-slate-400">
                  Adicione vídeos tutoriais aos planos
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Selecione o Plano</label>
                  <select
                    value={selectedPlanId}
                    onChange={(e) => setSelectedPlanId(e.target.value)}
                    className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white"
                  >
                    <option value="">Escolha um plano...</option>
                    {plans?.map((plan) => (
                      <option key={plan.id} value={plan.id}>
                        {plan.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Título do Tutorial</label>
                  <Input
                    value={tutorialTitle}
                    onChange={(e) => setTutorialTitle(e.target.value)}
                    placeholder="Ex: Como instalar o robô"
                    className="bg-slate-700 border-slate-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Descrição</label>
                  <Textarea
                    value={tutorialDesc}
                    onChange={(e) => setTutorialDesc(e.target.value)}
                    placeholder="Descrição do tutorial..."
                    className="bg-slate-700 border-slate-600"
                    rows={3}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">URL do Vídeo (YouTube, Vimeo, etc)</label>
                  <Input
                    value={tutorialUrl}
                    onChange={(e) => setTutorialUrl(e.target.value)}
                    type="url"
                    placeholder="https://youtube.com/watch?v=..."
                    className="bg-slate-700 border-slate-600"
                  />
                </div>

                <Button className="w-full">
                  Adicionar Tutorial
                </Button>

                <div className="bg-blue-500/10 border border-blue-500/50 rounded p-4">
                  <p className="text-sm text-blue-300">
                    💡 <strong>Dica:</strong> Cole o link do seu vídeo do YouTube ou Vimeo aqui. 
                    Quando você tiver os vídeos prontos, poderá adicioná-los facilmente através desta interface.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Info Card */}
        <Card className="border-slate-700 bg-slate-800/50 mt-12">
          <CardHeader>
            <CardTitle>Como Usar Este Painel</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-slate-300">
            <div>
              <h4 className="font-semibold mb-2">Adicionar Robôs:</h4>
              <ol className="list-decimal list-inside space-y-1 text-sm">
                <li>Selecione o plano ao qual deseja adicionar o robô</li>
                <li>Preencha o nome e descrição do robô</li>
                <li>Cole a URL do arquivo (você pode fazer upload em S3 ou outro serviço)</li>
                <li>Clique em "Adicionar Robô"</li>
              </ol>
            </div>

            <div>
              <h4 className="font-semibold mb-2">Adicionar Tutoriais:</h4>
              <ol className="list-decimal list-inside space-y-1 text-sm">
                <li>Selecione o plano ao qual deseja adicionar o tutorial</li>
                <li>Preencha o título e descrição do tutorial</li>
                <li>Cole a URL do vídeo (YouTube, Vimeo, etc)</li>
                <li>Clique em "Adicionar Tutorial"</li>
              </ol>
            </div>

            <div className="bg-yellow-500/10 border border-yellow-500/50 rounded p-3">
              <p className="text-sm text-yellow-300">
                ⚠️ <strong>Nota:</strong> Este é um painel de demonstração. Para implementar a funcionalidade completa de upload e gerenciamento, 
                você pode entrar em contato com o suporte ou fazer um upgrade do sistema.
              </p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

