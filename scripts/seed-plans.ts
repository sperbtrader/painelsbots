import { drizzle } from "drizzle-orm/mysql2";
import { plans } from "../drizzle/schema";
import { v4 as uuid } from "uuid";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error("DATABASE_URL not set");
  process.exit(1);
}

const db = drizzle(DATABASE_URL);

const plansData = [
  {
    id: uuid(),
    name: "Starter",
    description: "Plano básico para iniciantes",
    priceMonthly: 29700, // R$ 297,00
    mercadoPagoPreapprovalPlanId: "e796292e70d0410fa3cdb8eebaed72b3",
    features: JSON.stringify([
      "Acesso ao robô Starter",
      "Suporte básico",
      "Atualizações mensais"
    ])
  },
  {
    id: uuid(),
    name: "AlfaSharksFlow",
    description: "Robô de trading flow avançado",
    priceMonthly: 49700, // R$ 497,00
    mercadoPagoPreapprovalPlanId: "93b20b72bbe3472d9a1f68e094f4530e",
    features: JSON.stringify([
      "Acesso ao robô AlfaSharksFlow",
      "Análise de fluxo em tempo real",
      "Suporte prioritário",
      "Atualizações semanais"
    ])
  },
  {
    id: uuid(),
    name: "AlfaSharkScalping",
    description: "Robô especializado em scalping",
    priceMonthly: 49700, // R$ 497,00
    mercadoPagoPreapprovalPlanId: "e10a948957a54469b1851e5396a233d1",
    features: JSON.stringify([
      "Acesso ao robô AlfaSharkScalping",
      "Estratégia de scalping otimizada",
      "Suporte prioritário",
      "Atualizações semanais"
    ])
  },
  {
    id: uuid(),
    name: "Combo AlfaSharks",
    description: "Combo com AlfaSharksFlow + AlfaSharkScalping",
    priceMonthly: 89700, // R$ 897,00
    mercadoPagoPreapprovalPlanId: "a2b3ab0eb7fb48bab03dce974969f2e6",
    features: JSON.stringify([
      "Acesso ao robô AlfaSharksFlow",
      "Acesso ao robô AlfaSharkScalping",
      "Análise de fluxo em tempo real",
      "Estratégia de scalping otimizada",
      "Suporte VIP 24/7",
      "Atualizações semanais",
      "Consultoria mensal"
    ])
  }
];

async function seed() {
  try {
    console.log("🌱 Iniciando seed dos planos...");
    
    // Limpar planos existentes
    await db.delete(plans);
    
    // Inserir novos planos
    await db.insert(plans).values(plansData);
    
    console.log("✅ Planos criados com sucesso!");
    console.log(plansData.map(p => `${p.name}: R$ ${(p.priceMonthly / 100).toFixed(2)}`).join("\n"));
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Erro ao fazer seed:", error);
    process.exit(1);
  }
}

seed();

